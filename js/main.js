import { CARD_CONFIG } from './config.js';
import { FORTUNES } from './fortunes.js';
import { soundEngine } from './audio.js';
import { initEffects } from './effects.js';
import { exportFortuneStory } from './exporter.js';

const els = {
  body: document.body,
  fxCanvas: document.getElementById('fx-canvas'),
  coverStage: document.getElementById('cover-stage'),
  coverGoatImg: document.getElementById('cover-goat-img'),
  openCardBtn: document.getElementById('open-card-btn'),
  mainExperience: document.getElementById('main-experience'),
  soundToggleBtn: document.getElementById('sound-toggle-btn'),
  soundLabel: document.getElementById('sound-label'),

  portraitSlot: document.getElementById('portrait-slot'),
  greetingSalutation: document.getElementById('greeting-salutation'),
  greetingParagraphs: document.getElementById('greeting-paragraphs'),
  greetingSignoff: document.getElementById('greeting-signoff'),
  greetingSender: document.getElementById('greeting-sender'),
  greetingDate: document.getElementById('greeting-date'),

  omikujiCylinderBtn: document.getElementById('omikuji-cylinder-btn'),
  cylinderRig: document.getElementById('cylinder-rig'),
  stickChar1: document.getElementById('stick-char-1'),
  stickChar2: document.getElementById('stick-char-2'),
  drawFortuneBtn: document.getElementById('draw-fortune-btn'),
  drawBtnText: document.getElementById('draw-btn-text'),
  redrawToast: document.getElementById('redraw-toast'),

  fortuneResultWrap: document.getElementById('fortune-result-wrap'),
  fortuneSlip: document.getElementById('fortune-slip'),
  slipNumber: document.getElementById('slip-number'),
  slipKanji: document.getElementById('slip-kanji'),
  slipRankVi: document.getElementById('slip-rank-vi'),
  slipPoem: document.getElementById('slip-poem'),
  slipAspects: document.getElementById('slip-aspects'),
  slipLuckyStrip: document.getElementById('slip-lucky-strip'),
  stampPhotoSlot: document.getElementById('stamp-photo-slot'),

  downloadSlipBtn: document.getElementById('download-slip-btn'),
  redrawFortuneBtn: document.getElementById('redraw-fortune-btn'),

  footerClosingNote: document.getElementById('footer-closing-note'),
  fireworksBtn: document.getElementById('fireworks-btn'),
  replayCoverBtn: document.getElementById('replay-cover-btn'),
  globalToast: document.getElementById('global-toast'),

  storyModal: document.getElementById('story-modal'),
  storyModalBackdrop: document.getElementById('story-modal-backdrop'),
  storyModalClose: document.getElementById('story-modal-close'),
  storyModalDoneBtn: document.getElementById('story-modal-done-btn'),
  storyModalImg: document.getElementById('story-modal-img'),
  storyModalShareBtn: document.getElementById('story-modal-share-btn'),
};

const state = {
  isCoverOpen: true,
  isDrawing: false,
  drawCount: 0,
  lastFortuneId: null,
  currentFortune: null,
  lastExportFile: null,
  lastShakeAt: 0,
  toastTimer: null,
};

const fx = initEffects(els.fxCanvas);

/* =========================================================
   POPULATE CONTENT & DEFAULT PHOTO PLACEHOLDERS
   ========================================================= */
function renderConfiguredContent() {
  if (CARD_CONFIG.goatArtwork && els.coverGoatImg) {
    els.coverGoatImg.src = CARD_CONFIG.goatArtwork;
  }

  // Slot 1: Tilted Postage Stamp Portrait or Refined Stamp Placeholder
  if (CARD_CONFIG.images.portrait) {
    els.portraitSlot.innerHTML = `<img src="${CARD_CONFIG.images.portrait}" alt="${CARD_CONFIG.senderName}" class="stamp-portrait-img" />`;
  } else {
    els.portraitSlot.innerHTML = `
      <div class="stamp-placeholder-art">
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="24" r="10.5" stroke="#C79A43" stroke-width="1.4" stroke-dasharray="2.5 2.5" />
          <circle cx="32" cy="22" r="4.2" stroke="#9D1A21" stroke-width="1.4" />
          <path d="M23 36 C24.5 30.5, 39.5 30.5, 41 36" stroke="#9D1A21" stroke-width="1.4" stroke-linecap="round" />
          <path d="M12 49 Q32 42 52 49" stroke="#D5A851" stroke-width="1.1" opacity="0.7" />
        </svg>
        <span class="stamp-ph-label">ẢNH 1</span>
        <small class="stamp-ph-sub">Tem chân dung</small>
      </div>
    `;
  }

  // Greeting Letter Copy
  els.greetingSalutation.textContent = CARD_CONFIG.greeting.salutation;
  els.greetingParagraphs.innerHTML = '';

  if (CARD_CONFIG.greeting.isPlaceholder) {
    const tag = document.createElement('span');
    tag.className = 'placeholder-tag';
    tag.textContent = 'Mẫu bố cục lời chúc • Sẽ điền nội dung sau';
    els.greetingParagraphs.appendChild(tag);
    els.greetingParagraphs.classList.add('is-placeholder-box');
  }

  CARD_CONFIG.greeting.paragraphs.forEach((text) => {
    const p = document.createElement('p');
    p.textContent = text;
    els.greetingParagraphs.appendChild(p);
  });

  els.greetingSignoff.textContent = CARD_CONFIG.greeting.signOff;
  els.greetingSender.textContent = CARD_CONFIG.senderName;
  els.greetingDate.textContent = CARD_CONFIG.greeting.dateLine;

  // Slot 2: Special Certificate Portrait on Omikuji Slip
  if (CARD_CONFIG.images.stampAvatar) {
    els.stampPhotoSlot.innerHTML = `<img src="${CARD_CONFIG.images.stampAvatar}" alt="${CARD_CONFIG.senderName}" class="inspector-real-img" />`;
  } else {
    els.stampPhotoSlot.innerHTML = `
      <div class="stamp-ph">
        <span>ẢNH 2</span>
        <small>Kiểm duyệt</small>
      </div>
    `;
  }

  els.footerClosingNote.textContent = CARD_CONFIG.footerClosingNote;
}

/* =========================================================
   ENVELOPE COVER TRANSITIONS
   ========================================================= */
function openEnvelope() {
  if (!state.isCoverOpen) return;
  state.isCoverOpen = false;

  soundEngine.playOpenChime();
  els.coverStage.classList.add('is-opening');
  els.mainExperience.setAttribute('aria-hidden', 'false');

  setTimeout(() => {
    els.body.classList.remove('is-cover-open');
    els.body.classList.add('is-card-revealed');
    els.coverStage.hidden = true;
    window.scrollTo({ top: 0, behavior: 'instant' });
    triggerInitialReveals();
  }, 560);
}

function replayCover() {
  state.isCoverOpen = true;
  els.coverStage.hidden = false;
  els.coverStage.classList.remove('is-opening');
  els.body.classList.add('is-cover-open');
  els.body.classList.remove('is-card-revealed');
  els.mainExperience.setAttribute('aria-hidden', 'true');
  window.scrollTo({ top: 0, behavior: 'instant' });
}

/* =========================================================
   OMIKUJI FORTUNE DRAW MECHANIC
   ========================================================= */
function pickRandomFortune() {
  const pool = FORTUNES.filter((f) => f.id !== state.lastFortuneId);
  const chosen = pool[Math.floor(Math.random() * pool.length)] || FORTUNES[0];
  state.lastFortuneId = chosen.id;
  return chosen;
}

function renderFortuneSlip(fortune) {
  els.slipNumber.textContent = `QUẺ SỐ ${fortune.id}`;
  els.slipKanji.textContent = fortune.kanjiRank;
  els.slipRankVi.textContent = fortune.rankVi;

  els.fortuneSlip.dataset.tier = fortune.tier;

  els.slipPoem.innerHTML = fortune.poem
    .map((line) => `<p>${line}</p>`)
    .join('');

  els.slipAspects.innerHTML = fortune.aspects
    .map((item) => {
      const stars = Array.from({ length: 5 }, (_, i) =>
        `<span class="star ${i < item.stars ? 'is-filled' : ''}" aria-hidden="true">★</span>`
      ).join('');

      return `
        <div class="aspect-card">
          <div class="aspect-head">
            <span class="aspect-title">${item.label} <small>${item.kanji}</small></span>
            <span class="aspect-stars" aria-label="${item.stars} trên 5 sao">${stars}</span>
          </div>
          <p class="aspect-text">${item.text}</p>
        </div>
      `;
    })
    .join('');

  els.slipLuckyStrip.innerHTML = `
    <div class="lucky-chip">
      <span class="lucky-k">Con số may mắn</span>
      <strong class="lucky-v">${fortune.lucky.number}</strong>
    </div>
    <div class="lucky-chip">
      <span class="lucky-k">Màu khai xuân</span>
      <strong class="lucky-v">${fortune.lucky.color}</strong>
    </div>
    <div class="lucky-chip">
      <span class="lucky-k">Mẹo khai xuân</span>
      <strong class="lucky-v">${fortune.lucky.tip}</strong>
    </div>
  `;
}

function drawFortune() {
  if (state.isDrawing) return;
  state.isDrawing = true;
  state.drawCount += 1;

  // Show polite-humorous message on repeat draws
  if (state.drawCount >= 2) {
    const msgs = CARD_CONFIG.redrawMessages;
    const msg = msgs[(state.drawCount - 2) % msgs.length];
    els.redrawToast.textContent = msg;
    els.redrawToast.hidden = false;
  }

  // Softly dim existing slip instead of abruptly collapsing page height (prevents iOS scroll jump / black flash)
  const hadSlipVisible = !els.fortuneResultWrap.hidden;
  if (hadSlipVisible) {
    els.fortuneResultWrap.classList.add('is-refreshing');
  } else {
    els.fortuneResultWrap.classList.remove('is-unfolded');
  }

  // Lock button & start shaking physics
  els.drawFortuneBtn.disabled = true;
  els.omikujiCylinderBtn.disabled = true;
  els.drawBtnText.textContent = 'Đang lắc ống xăm…';

  els.cylinderRig.classList.remove('stick-emerged');
  els.cylinderRig.classList.add('is-shaking');
  soundEngine.playWoodRattle();

  const chosen = pickRandomFortune();
  state.currentFortune = chosen;

  // Update the 2 vertical kanji numerals painted on the SVG bamboo stick
  const chars = Array.from(chosen.kanjiNumber || '〇一');
  if (els.stickChar1) els.stickChar1.textContent = chars[0] || '〇';
  if (els.stickChar2) els.stickChar2.textContent = chars[1] || '一';

  // Stage 2: Stop shake & slide bamboo stick directly out of the oval hole
  setTimeout(() => {
    els.cylinderRig.classList.remove('is-shaking');
    els.cylinderRig.classList.add('stick-emerged');
    soundEngine.playStickPop();
    els.drawBtnText.textContent = `Rút trúng Quẻ số ${chosen.id}!`;
  }, 1000);

  // Stage 3: Unfold the Omikuji paper slip
  setTimeout(() => {
    renderFortuneSlip(chosen);
    els.fortuneResultWrap.hidden = false;
    els.fortuneResultWrap.classList.remove('is-refreshing');

    requestAnimationFrame(() => {
      els.fortuneResultWrap.classList.add('is-unfolded');
    });

    const isGrand = chosen.tier === 'daikichi' || chosen.tier === 'special';
    soundEngine.playRevealChime(isGrand);

    if (isGrand) {
      const rect = els.fortuneResultWrap.getBoundingClientRect();
      const burstY = Math.max(160, Math.min(window.innerHeight * 0.45, rect.top + 140));
      fx.burstConfetti(window.innerWidth * 0.5, burstY);
    }

    els.fortuneResultWrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    // Re-enable controls
    els.drawFortuneBtn.disabled = false;
    els.omikujiCylinderBtn.disabled = false;
    els.drawBtnText.textContent = 'Lắc Ống Xăm Lần Nữa';
    state.isDrawing = false;
  }, 1580);
}

/* =========================================================
   MOBILE SHAKE SENSOR SUPPORT
   ========================================================= */
function initShakeDetection() {
  if (!('DeviceMotionEvent' in window)) return;

  window.addEventListener('devicemotion', (event) => {
    if (state.isCoverOpen || state.isDrawing) return;
    const acc = event.accelerationIncludingGravity;
    if (!acc) return;

    const magnitude = Math.abs(acc.x || 0) + Math.abs(acc.y || 0) + Math.abs(acc.z || 0);
    const now = Date.now();
    if (magnitude > 34 && now - state.lastShakeAt > 2600) {
      state.lastShakeAt = now;
      drawFortune();
    }
  });
}

/* =========================================================
   UTILITIES & SCROLL REVEAL
   ========================================================= */
function showToast(message) {
  els.globalToast.textContent = message;
  els.globalToast.hidden = false;
  els.globalToast.classList.add('is-visible');

  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => {
    els.globalToast.classList.remove('is-visible');
    setTimeout(() => {
      els.globalToast.hidden = true;
    }, 260);
  }, 2800);
}

function openStoryModal(dataUrl, file) {
  state.lastExportFile = file || null;
  els.storyModalImg.src = dataUrl;
  const canShareFile = Boolean(file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] }));
  els.storyModalShareBtn.hidden = !canShareFile;
  els.storyModal.hidden = false;
}

function closeStoryModal() {
  els.storyModal.hidden = true;
}

function triggerInitialReveals() {
  const items = document.querySelectorAll('.reveal-item');
  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  items.forEach((el) => observer.observe(el));
}

/* =========================================================
   EVENT BINDINGS
   ========================================================= */
function bindEvents() {
  els.openCardBtn.addEventListener('click', openEnvelope);

  els.soundToggleBtn.addEventListener('click', () => {
    const enabled = soundEngine.toggle();
    els.soundToggleBtn.setAttribute('aria-pressed', String(enabled));
    els.soundToggleBtn.classList.toggle('is-active', enabled);
    els.soundLabel.textContent = enabled ? 'Đang bật' : 'Âm thanh';
  });

  els.drawFortuneBtn.addEventListener('click', drawFortune);
  els.omikujiCylinderBtn.addEventListener('click', drawFortune);

  els.redrawFortuneBtn.addEventListener('click', () => {
    document.getElementById('omikuji-box-panel').scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
    setTimeout(drawFortune, 320);
  });

  els.downloadSlipBtn.addEventListener('click', async () => {
    if (!state.currentFortune) return;
    try {
      els.downloadSlipBtn.disabled = true;
      const result = await exportFortuneStory(state.currentFortune, CARD_CONFIG);
      if (result.mode === 'downloaded') {
        showToast('Đã tải ảnh quẻ Story 9:16 thành công!');
      } else if (result.mode === 'shared') {
        showToast('Đã lưu / chia sẻ ảnh quẻ thành công!');
      } else if (result.mode === 'modal') {
        openStoryModal(result.dataUrl, result.file);
      }
    } catch {
      showToast('Không thể xuất ảnh lúc này, bạn thử chụp màn hình nhé.');
    } finally {
      els.downloadSlipBtn.disabled = false;
    }
  });

  els.storyModalClose.addEventListener('click', closeStoryModal);
  els.storyModalDoneBtn.addEventListener('click', closeStoryModal);
  els.storyModalBackdrop.addEventListener('click', closeStoryModal);
  els.storyModalShareBtn.addEventListener('click', async () => {
    if (!state.lastExportFile || !navigator.share) return;
    try {
      await navigator.share({
        files: [state.lastExportFile],
        title: 'Quẻ Xuân Đinh Mùi 2027',
      });
    } catch {
      // User dismissed share sheet; they can still long-press the image
    }
  });

  els.fireworksBtn.addEventListener('click', () => {
    fx.launchFireworks(() => soundEngine.playFireworkSparkle());
    showToast('Chúc Mừng Năm Mới Xuân Đinh Mùi 2027!');
  });

  els.replayCoverBtn.addEventListener('click', replayCover);
}

renderConfiguredContent();
bindEvents();
initShakeDetection();
