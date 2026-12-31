/**
 * Native HTML5 Canvas Story Exporter (1080 x 1920 PNG).
 * Renders the drawn Omikuji Fortune Slip with the vintage framed inspector photo
 * and circular red "ĐÃ DUYỆT" rubber stamp.
 */

function wrapLines(ctx, text, maxWidth) {
  const words = text.split(/\s+/);
  const lines = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawCoverImage(ctx, img, x, y, w, h, focusY = 0.28) {
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) * focusY;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function drawCircularStamp(ctx, cx, cy, radius) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.2);

  // Outer & Inner Red Ink Rings
  ctx.strokeStyle = '#A6141C';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, radius - 8, 0, Math.PI * 2);
  ctx.stroke();

  ctx.save();
  ctx.setLineDash([4, 4]);
  ctx.globalAlpha = 0.72;
  ctx.beginPath();
  ctx.arc(0, 0, radius - 28, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Top & Bottom Stamp Text
  ctx.fillStyle = '#A6141C';
  ctx.textAlign = 'center';
  ctx.font = '700 13px "Be Vietnam Pro", sans-serif';
  ctx.fillText('★ TRỌNG TRUNG ★', 0, -radius + 24);
  ctx.font = '600 11.5px "Be Vietnam Pro", sans-serif';
  ctx.fillText('ĐINH MÙI • 2027', 0, radius - 16);

  // Center Banner Box "ĐÃ DUYỆT"
  drawRoundedRect(ctx, -radius + 10, -21, (radius - 10) * 2, 42, 6);
  ctx.fillStyle = '#FFFDF5';
  ctx.fill();
  ctx.strokeStyle = '#A6141C';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#A6141C';
  ctx.font = '700 22px "Be Vietnam Pro", sans-serif';
  ctx.fillText('ĐÃ DUYỆT', 0, 8);

  ctx.restore();
}

export async function exportFortuneStory(fortune, config) {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const stampImg = await loadImage(config.images?.stampAvatar);

  // 1. Deep Festive Lacquer Backdrop
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, '#9E1019');
  bgGrad.addColorStop(0.5, '#7E0A12');
  bgGrad.addColorStop(1, '#58050B');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(W / 2, 340, 40, W / 2, 340, 560);
  glow.addColorStop(0, 'rgba(244, 217, 140, 0.20)');
  glow.addColorStop(1, 'rgba(244, 217, 140, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Top Header Text
  ctx.fillStyle = '#F3D88E';
  ctx.font = '600 24px "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('◆   XUÂN ĐINH MÙI • 2027   ◆', W / 2, 86);

  // 2. Washi Paper Omikuji Slip Sheet
  const sx = 82;
  const sy = 132;
  const sw = W - sx * 2;
  const sh = H - 252;

  ctx.save();
  ctx.shadowColor = 'rgba(30, 4, 6, 0.42)';
  ctx.shadowBlur = 46;
  ctx.shadowOffsetY = 20;
  drawRoundedRect(ctx, sx, sy, sw, sh, 24);
  ctx.fillStyle = '#FFFBF0';
  ctx.fill();
  ctx.restore();

  // Inner double crimson & gold frame
  drawRoundedRect(ctx, sx + 22, sy + 22, sw - 44, sh - 44, 16);
  ctx.strokeStyle = '#9D161E';
  ctx.lineWidth = 3;
  ctx.stroke();

  drawRoundedRect(ctx, sx + 34, sy + 34, sw - 68, sh - 68, 12);
  ctx.strokeStyle = '#D7AD56';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Top metadata row inside slip
  ctx.fillStyle = '#826C5E';
  ctx.font = '500 22px "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('OMIKUJI • ĐINH MÙI', sx + 66, sy + 90);

  drawRoundedRect(ctx, sx + sw - 244, sy + 60, 178, 44, 22);
  ctx.fillStyle = '#9D161E';
  ctx.fill();
  ctx.fillStyle = '#FBEFD2';
  ctx.font = '600 20px "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`QUẺ SỐ ${fortune.id}`, sx + sw - 155, sy + 89);

  // 3. Kanji & Vietnamese Fortune Rank
  const isGoldTier = fortune.tier === 'daikichi' || fortune.tier === 'special';
  ctx.fillStyle = isGoldTier ? '#A4131B' : '#8E171E';
  ctx.font = '700 124px "Noto Serif JP", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(fortune.kanjiRank, W / 2, sy + 244);

  drawRoundedRect(ctx, W / 2 - 190, sy + 276, 380, 60, 30);
  ctx.fillStyle = isGoldTier ? '#D8AA4B' : '#9D161E';
  ctx.fill();
  ctx.fillStyle = isGoldTier ? '#2D1408' : '#FFF8E8';
  ctx.font = '700 27px "Be Vietnam Pro", sans-serif';
  ctx.fillText(fortune.rankVi, W / 2, sy + 316);

  // 4. Poetic Couplet Band
  const poemY = sy + 370;
  drawRoundedRect(ctx, sx + 64, poemY, sw - 128, 122, 14);
  ctx.fillStyle = '#F6ECD4';
  ctx.fill();
  ctx.strokeStyle = 'rgba(202, 155, 67, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#33221B';
  ctx.font = 'italic 600 27px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`“${fortune.poem[0] || ''}”`, W / 2, poemY + 52);
  ctx.fillText(`“${fortune.poem[1] || ''}”`, W / 2, poemY + 94);

  // 5. Four Omikuji Aspects
  let cursorY = poemY + 150;
  const contentWidth = sw - 180;

  for (const item of fortune.aspects) {
    drawRoundedRect(ctx, sx + 64, cursorY, sw - 128, 152, 14);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#EADCC1';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#96171F';
    ctx.font = '600 23px "Be Vietnam Pro", sans-serif';
    ctx.fillText(`${item.label}  ·  ${item.kanji}`, sx + 92, cursorY + 40);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#D19D37';
    ctx.font = '21px "Be Vietnam Pro", sans-serif';
    const starsStr = '★'.repeat(item.stars) + '☆'.repeat(5 - item.stars);
    ctx.fillText(starsStr, sx + sw - 92, cursorY + 40);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#4B3A32';
    ctx.font = '400 21px "Be Vietnam Pro", sans-serif';
    const lines = wrapLines(ctx, item.text, contentWidth).slice(0, 3);
    lines.forEach((line, idx) => {
      ctx.fillText(line, sx + 92, cursorY + 78 + idx * 30);
    });

    cursorY += 168;
  }

  // 6. Lucky Bar
  const luckyY = cursorY + 6;
  drawRoundedRect(ctx, sx + 64, luckyY, sw - 128, 92, 14);
  ctx.fillStyle = '#F8EFE0';
  ctx.fill();

  const cols = [
    { k: 'CON SỐ MAY MẮN', v: fortune.lucky.number },
    { k: 'MÀU KHAI XUÂN', v: fortune.lucky.color },
    { k: 'MẸO KHAI XUÂN', v: fortune.lucky.tip },
  ];
  const colW = (sw - 128) / 3;
  cols.forEach((c, idx) => {
    const cx = sx + 64 + colW * idx + colW / 2;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#8F6A4A';
    ctx.font = '600 15px "Be Vietnam Pro", sans-serif';
    ctx.fillText(c.k, cx, luckyY + 32);
    ctx.fillStyle = '#2A1D18';
    ctx.font = '500 18px "Be Vietnam Pro", sans-serif';
    const trimmed = c.v.length > 24 ? `${c.v.slice(0, 22)}…` : c.v;
    ctx.fillText(trimmed, cx, luckyY + 66);
  });

  // 7. Bottom Vintage Inspector Card + Circular Red Rubber Stamp
  const footY = sy + sh - 216;
  ctx.strokeStyle = '#E6D3B3';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(sx + 64, footY - 12);
  ctx.lineTo(sx + sw - 64, footY - 12);
  ctx.stroke();

  // Tilted Vintage Inspector Polaroid Frame (Ảnh 2)
  ctx.save();
  ctx.translate(sx + 132, footY + 90);
  ctx.rotate(-0.08);

  ctx.shadowColor = 'rgba(60, 20, 14, 0.24)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  drawRoundedRect(ctx, -56, -72, 112, 142, 6);
  ctx.fillStyle = '#FFFDF7';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#D5AC58';
  ctx.lineWidth = 2;
  ctx.stroke();

  if (stampImg) {
    ctx.save();
    drawRoundedRect(ctx, -46, -62, 92, 102, 3);
    ctx.clip();
    drawCoverImage(ctx, stampImg, -46, -62, 92, 102, 0.26);
    ctx.restore();
  }

  ctx.fillStyle = '#8F1018';
  ctx.textAlign = 'center';
  ctx.font = '700 11px "Be Vietnam Pro", sans-serif';
  ctx.fillText('CHỨNG NHẬN • 2027', 0, 58);

  // Small decorative washi tape at top of card
  ctx.fillStyle = 'rgba(218, 175, 86, 0.65)';
  ctx.fillRect(-26, -80, 52, 16);
  ctx.restore();

  // Center Certification Copy
  ctx.textAlign = 'left';
  ctx.fillStyle = '#A07432';
  ctx.font = '600 17px "Be Vietnam Pro", sans-serif';
  ctx.fillText('XÁC NHẬN CHÍNH CHỦ', sx + 224, footY + 68);

  ctx.fillStyle = '#2A1B16';
  ctx.font = '600 26px "Be Vietnam Pro", sans-serif';
  ctx.fillText('Kiểm duyệt độ uy tín', sx + 224, footY + 104);
  ctx.fillStyle = '#92141C';
  ctx.font = '700 27px "Be Vietnam Pro", sans-serif';
  ctx.fillText(`bởi ${config.senderName}`, sx + 224, footY + 138);

  // Circular Red Rubber Stamp "ĐÃ DUYỆT"
  drawCircularStamp(ctx, sx + sw - 142, footY + 90, 74);

  // Bottom Watermark Footer
  ctx.fillStyle = 'rgba(246, 223, 154, 0.85)';
  ctx.textAlign = 'center';
  ctx.font = '500 22px "Be Vietnam Pro", sans-serif';
  ctx.fillText(`Thiệp Chúc Mừng Năm Mới 2027 • Từ ${config.senderName}`, W / 2, H - 56);

  const filename = `que-xuan-2027-so-${fortune.id}.png`;
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  const dataUrl = canvas.toDataURL('image/png');
  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  if (isMobile) {
    if (blob && typeof File !== 'undefined' && navigator.share && navigator.canShare) {
      const file = new File([blob], filename, { type: 'image/png' });
      try {
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: `Quẻ số ${fortune.id} — ${fortune.rankVi} (Xuân Đinh Mùi 2027)`,
          });
          return { mode: 'shared', dataUrl, file };
        }
      } catch (err) {
        if (err && err.name === 'AbortError') {
          return { mode: 'cancelled', dataUrl, file };
        }
      }
      return { mode: 'modal', dataUrl, file };
    }
    return { mode: 'modal', dataUrl, file: null };
  }

  // Desktop: direct PNG download
  const link = document.createElement('a');
  link.download = filename;
  if (blob) {
    const objectUrl = URL.createObjectURL(blob);
    link.href = objectUrl;
    link.click();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 4000);
  } else {
    link.href = dataUrl;
    link.click();
  }
  return { mode: 'downloaded', dataUrl, file: null };
}
