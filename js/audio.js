/**
 * Synthesized sound effects via Web Audio API (no external MP3 files required).
 * Starts muted by default for polite viewing in public spaces.
 */
class SoundEngine {
  constructor() {
    this.enabled = false;
    this.ctx = null;
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this._ensureContext();
      this.playTone(587.33, 0.16, 'sine', 0.06);
    }
    return this.enabled;
  }

  playTone(freq, duration = 0.25, type = 'sine', volume = 0.08, delay = 0) {
    if (!this.enabled) return;
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playOpenChime() {
    if (!this.enabled) return;
    // Gentle spring pentatonic bell arpeggio (D5, F#5, A5, D6)
    const notes = [587.33, 739.99, 880.0, 1174.66];
    notes.forEach((freq, i) => {
      this.playTone(freq, 0.55, 'triangle', 0.065, i * 0.075);
      this.playTone(freq * 2, 0.35, 'sine', 0.02, i * 0.075);
    });
  }

  playWoodRattle() {
    if (!this.enabled) return;
    const ctx = this._ensureContext();
    if (!ctx) return;

    // Simulate bamboo sticks rattling inside a wooden Omikuji cylinder
    const clickTimes = [0.02, 0.11, 0.19, 0.28, 0.38, 0.46, 0.57, 0.66, 0.77, 0.88];
    clickTimes.forEach((offset, idx) => {
      const now = ctx.currentTime + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'triangle';
      const baseFreq = 260 + (idx % 3) * 85 + Math.random() * 65;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.55, now + 0.045);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(900 + Math.random() * 500, now);
      filter.Q.setValueAtTime(2.5, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.09, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.065);
    });
  }

  playStickPop() {
    if (!this.enabled) return;
    this.playTone(440, 0.09, 'triangle', 0.09, 0);
    this.playTone(698.46, 0.14, 'sine', 0.06, 0.05);
  }

  playRevealChime(isGrand = false) {
    if (!this.enabled) return;
    const notes = isGrand
      ? [523.25, 659.25, 783.99, 1046.5, 1318.51]
      : [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      this.playTone(freq, isGrand ? 0.7 : 0.45, 'sine', 0.06, i * 0.07);
    });
  }

  playFireworkSparkle() {
    if (!this.enabled) return;
    const freqs = [880, 1174.66, 1396.91, 1760];
    freqs.forEach((f, idx) => {
      this.playTone(f + Math.random() * 60, 0.25, 'sine', 0.03, idx * 0.045);
    });
  }
}

export const soundEngine = new SoundEngine();
