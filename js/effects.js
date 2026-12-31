/**
 * Ambient Canvas Engine: drifting golden apricot petals, soft gold motes,
 * Đại Cát celebratory foil confetti, and interactive Tết 2027 fireworks.
 */
class EffectsEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.petals = [];
    this.sparks = [];
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = 0;
    this.height = 0;

    this._resize = this._resize.bind(this);
    this._tick = this._tick.bind(this);

    this._resize();
    this._seedAmbient();
    window.addEventListener('resize', this._resize);
    requestAnimationFrame(this._tick);
  }

  _resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  _seedAmbient() {
    if (this.reducedMotion) return;
    const count = this.width < 640 ? 16 : 26;
    this.petals = [];
    for (let i = 0; i < count; i++) {
      this.petals.push(this._makePetal(true));
    }
  }

  _makePetal(randomY = false) {
    const isGoldMote = Math.random() < 0.42;
    return {
      isGoldMote,
      x: Math.random() * this.width,
      y: randomY ? Math.random() * this.height : -20 - Math.random() * 60,
      size: isGoldMote ? 1.8 + Math.random() * 2.2 : 4.5 + Math.random() * 4.5,
      vx: -0.25 + Math.random() * 0.6,
      vy: isGoldMote ? 0.25 + Math.random() * 0.35 : 0.45 + Math.random() * 0.55,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.008 + Math.random() * 0.015,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.025,
      alpha: isGoldMote ? 0.28 + Math.random() * 0.35 : 0.22 + Math.random() * 0.28,
      color: isGoldMote
        ? '#E7C16C'
        : Math.random() < 0.55
          ? '#E9B95B'
          : '#D4605A',
    };
  }

  burstConfetti(originX = this.width * 0.5, originY = this.height * 0.42) {
    const palette = ['#E9C46A', '#F6DF9A', '#C41E27', '#FFF2CC', '#D69F3A'];
    const total = this.width < 640 ? 48 : 74;
    for (let i = 0; i < total; i++) {
      const angle = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.4;
      const speed = 2.6 + Math.random() * 6.5;
      this.sparks.push({
        kind: 'confetti',
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.2,
        gravity: 0.11,
        drag: 0.975,
        size: 4 + Math.random() * 5,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.22,
        alpha: 1,
        decay: 0.011 + Math.random() * 0.008,
        color: palette[Math.floor(Math.random() * palette.length)],
      });
    }
  }

  launchFireworks(onPop) {
    const bursts = [
      { x: this.width * 0.26, y: this.height * 0.26, delay: 0 },
      { x: this.width * 0.72, y: this.height * 0.22, delay: 260 },
      { x: this.width * 0.5, y: this.height * 0.18, delay: 560 },
      { x: this.width * 0.34, y: this.height * 0.34, delay: 900 },
      { x: this.width * 0.68, y: this.height * 0.32, delay: 1180 },
    ];
    const palettes = [
      ['#F6DF9A', '#E5B24C', '#FFF7DD'],
      ['#E8464B', '#F6DF9A', '#FF9F68'],
      ['#F2D27C', '#D82E36', '#FFF3CF'],
    ];

    bursts.forEach((b, idx) => {
      setTimeout(() => {
        const colors = palettes[idx % palettes.length];
        const count = this.width < 640 ? 44 : 64;
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.12;
          const speed = 1.8 + Math.random() * 5.2;
          this.sparks.push({
            kind: 'firework',
            x: b.x,
            y: b.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            gravity: 0.055,
            drag: 0.965,
            size: 2.2 + Math.random() * 2.2,
            alpha: 1,
            decay: 0.014 + Math.random() * 0.01,
            color: colors[Math.floor(Math.random() * colors.length)],
          });
        }
        if (typeof onPop === 'function') onPop();
      }, b.delay);
    });
  }

  _tick() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // Draw drifting ambient petals & gold dust
    for (let i = 0; i < this.petals.length; i++) {
      const p = this.petals[i];
      p.swayPhase += p.swaySpeed;
      p.x += p.vx + Math.sin(p.swayPhase) * 0.35;
      p.y += p.vy;
      p.rotation += p.rotSpeed;

      if (p.y > this.height + 24 || p.x < -30 || p.x > this.width + 30) {
        this.petals[i] = this._makePetal(false);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;

      if (p.isGoldMote) {
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Delicate tapered blossom petal shape
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.bezierCurveTo(p.size * 0.85, -p.size * 0.4, p.size * 0.7, p.size * 0.8, 0, p.size);
        ctx.bezierCurveTo(-p.size * 0.7, p.size * 0.8, -p.size * 0.85, -p.size * 0.4, 0, -p.size);
        ctx.fill();
      }
      ctx.restore();
    }

    // Draw active bursts (confetti & fireworks)
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.vx *= s.drag;
      s.vy = s.vy * s.drag + s.gravity;
      s.x += s.vx;
      s.y += s.vy;
      s.alpha -= s.decay;

      if (s.alpha <= 0.01) {
        this.sparks.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, s.alpha);
      ctx.fillStyle = s.color;
      ctx.translate(s.x, s.y);

      if (s.kind === 'confetti') {
        s.rotation += s.rotSpeed;
        ctx.rotate(s.rotation);
        ctx.fillRect(-s.size * 0.5, -s.size * 0.3, s.size, s.size * 0.6);
      } else {
        ctx.shadowBlur = 10;
        ctx.shadowColor = s.color;
        ctx.beginPath();
        ctx.arc(0, 0, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    requestAnimationFrame(this._tick);
  }
}

export function initEffects(canvas) {
  return new EffectsEngine(canvas);
}
