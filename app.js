/**
 * AQUA ZEN: LIQUID SORT — Promotional Website Interactive Script
 * Renders live animated glass bottles on HTML5 Canvas matching exact in-game geometry.
 */

const THEMES = {
  twilight: {
    skyTop: '#0E1326',
    skyBottom: '#182240',
    glassRim: 'rgba(255, 255, 255, 0.78)',
    glassRimActive: '#7DD3FC',
    glassFill: 'rgba(255, 255, 255, 0.05)',
    glassHighlight: 'rgba(255, 255, 255, 0.25)',
    corkBase: '#D97706',
    corkTop: '#F59E0B',
    corkShadow: '#92400E'
  },
  rain: {
    skyTop: '#0F2537',
    skyBottom: '#16384B',
    glassRim: 'rgba(224, 242, 254, 0.80)',
    glassRimActive: '#5EEAD4',
    glassFill: 'rgba(224, 242, 254, 0.05)',
    glassHighlight: 'rgba(255, 255, 255, 0.26)',
    corkBase: '#C27838',
    corkTop: '#E59A54',
    corkShadow: '#854D1E'
  },
  zen: {
    skyTop: '#263830',
    skyBottom: '#385245',
    glassRim: 'rgba(254, 243, 199, 0.82)',
    glassRimActive: '#FDE68A',
    glassFill: 'rgba(255, 255, 255, 0.08)',
    glassHighlight: 'rgba(255, 255, 255, 0.30)',
    corkBase: '#B45309',
    corkTop: '#D97706',
    corkShadow: '#78350F'
  },
  sunset: {
    skyTop: '#2E1A3B',
    skyBottom: '#572447',
    glassRim: 'rgba(255, 237, 213, 0.82)',
    glassRimActive: '#FDBA74',
    glassFill: 'rgba(255, 255, 255, 0.07)',
    glassHighlight: 'rgba(255, 255, 255, 0.28)',
    corkBase: '#D97706',
    corkTop: '#FBBF24',
    corkShadow: '#92400E'
  }
};

const LIQUIDS = {
  1: { hex: '#F43F5E', highlight: '#FDA4AF', shadow: '#BE123C' },
  2: { hex: '#3B82F6', highlight: '#93C5FD', shadow: '#1D4ED8' },
  3: { hex: '#10B981', highlight: '#6EE7B7', shadow: '#047857' },
  4: { hex: '#F59E0B', highlight: '#FCD34D', shadow: '#B45309' },
  5: { hex: '#8B5CF6', highlight: '#C4B5FD', shadow: '#5B21B6' },
  6: { hex: '#06B6D4', highlight: '#67E8F9', shadow: '#0E7490' },
  7: { hex: '#EC4899', highlight: '#F9A8D4', shadow: '#9D174D' },
  9: { hex: '#F97316', highlight: '#FDBA74', shadow: '#C2410C' }
};

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

function traceBottleBody(ctx, shapeId, x, y, w, h) {
  ctx.beginPath();
  if (shapeId === 'flask') {
    const neckHalf = w * 0.24;
    const cx = x + w * 0.5;
    const neckEndY = y + h * 0.28;
    const r = w * 0.36;
    ctx.moveTo(cx - neckHalf, y);
    ctx.lineTo(cx + neckHalf, y);
    ctx.lineTo(cx + neckHalf, neckEndY);
    ctx.bezierCurveTo(cx + w * 0.52, neckEndY + h * 0.14, x + w, y + h * 0.62, x + w, y + h - r);
    ctx.arcTo(x + w, y + h, cx, y + h, r);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.bezierCurveTo(x, y + h * 0.62, cx - w * 0.52, neckEndY + h * 0.14, cx - neckHalf, neckEndY);
    ctx.closePath();
  } else if (shapeId === 'crystal') {
    const cx = x + w * 0.5;
    const shoulderY = y + h * 0.26;
    const r = w * 0.18;
    ctx.moveTo(cx - w * 0.26, y);
    ctx.lineTo(cx + w * 0.26, y);
    ctx.lineTo(x + w, shoulderY);
    ctx.lineTo(x + w * 0.82, y + h - r);
    ctx.arcTo(x + w * 0.82, y + h, cx, y + h, r);
    ctx.arcTo(x + w * 0.18, y + h, x + w * 0.18, y + h - r, r);
    ctx.lineTo(x, shoulderY);
    ctx.closePath();
  } else if (shapeId === 'potion') {
    const cx = x + w * 0.5;
    const neckHalf = w * 0.22;
    const neckEndY = y + h * 0.24;
    const radius = w * 0.5;
    const cy = y + h - radius;
    ctx.moveTo(cx - neckHalf, y);
    ctx.lineTo(cx + neckHalf, y);
    ctx.lineTo(cx + neckHalf, neckEndY);
    ctx.arc(cx, cy, radius, -Math.PI * 0.35, Math.PI + Math.PI * 0.35, false);
    ctx.lineTo(cx - neckHalf, neckEndY);
    ctx.closePath();
  } else {
    const r = Math.min(w * 0.48, w * 0.5, h * 0.5);
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.closePath();
  }
}

function drawBottle(ctx, { shapeId, x, y, w, h, layers, theme, timeSec, hasCork = false, isActive = false }) {
  const lipH = Math.max(5, h * 0.055);
  const lipExtra = w * 0.08;
  const bodyTop = y + lipH;
  const bodyH = h - lipH;
  const inset = Math.min(3, Math.max(2, w * 0.065));
  const ix = x + inset;
  const iy = bodyTop + 2;
  const iw = w - inset * 2;
  const ih = bodyH - inset - 2;

  ctx.save();
  if (isActive) {
    ctx.shadowColor = 'rgba(125, 211, 252, 0.38)';
    ctx.shadowBlur = 18;
  }

  ctx.save();
  traceBottleBody(ctx, shapeId, ix, iy, iw, ih);
  ctx.clip();

  ctx.fillStyle = theme.glassFill;
  ctx.fillRect(ix, iy, iw, ih);

  const unitH = (ih - 6) / 4;
  layers.forEach((colorId, idx) => {
    const spec = LIQUIDS[colorId] || LIQUIDS[2];
    const bottomY = iy + ih - idx * unitH;
    const topY = bottomY - unitH;
    const isTop = idx === layers.length - 1;

    const grad = ctx.createLinearGradient(ix, topY, ix + iw, topY);
    grad.addColorStop(0, spec.shadow);
    grad.addColorStop(0.3, spec.hex);
    grad.addColorStop(0.85, spec.hex);
    grad.addColorStop(1, spec.shadow);
    ctx.fillStyle = grad;

    if (isTop) {
      ctx.beginPath();
      ctx.moveTo(ix - 2, bottomY + 2);
      const segs = 14;
      for (let s = 0; s <= segs; s++) {
        const u = s / segs;
        const px = ix - 2 + u * (iw + 4);
        const py = topY + Math.sin(u * Math.PI * 2 + timeSec * 3.5) * 1.6;
        ctx.lineTo(px, py);
      }
      ctx.lineTo(ix + iw + 2, bottomY + 2);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = spec.highlight;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let s = 0; s <= segs; s++) {
        const u = s / segs;
        const px = ix + u * iw;
        const py = topY + Math.sin(u * Math.PI * 2 + timeSec * 3.5) * 1.6 + 1;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    } else {
      ctx.fillRect(ix - 2, topY, iw + 4, unitH + 1.5);
    }
  });

  // Left specular highlight streak
  const streakW = Math.max(2.5, iw * 0.11);
  ctx.fillStyle = theme.glassHighlight;
  roundRect(ctx, ix + iw * 0.12, iy + 6, streakW, Math.max(10, ih - iw * 0.5), streakW * 0.5);
  ctx.fill();
  ctx.restore();

  // Glass outline & lip (match neck width for narrow-neck bottles)
  const neckFactor =
    shapeId === 'flask' ? 0.48 :
    shapeId === 'crystal' ? 0.52 :
    shapeId === 'potion' ? 0.44 : 1.0;
  const lipW = w * neckFactor + lipExtra * 1.4;
  const lipX = x + (w - lipW) * 0.5;

  ctx.strokeStyle = isActive ? theme.glassRimActive : theme.glassRim;
  ctx.lineWidth = Math.min(2.4, Math.max(1.6, w * 0.05));
  traceBottleBody(ctx, shapeId, x, bodyTop, w, bodyH);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
  roundRect(ctx, lipX, y, lipW, lipH + 1, lipH * 0.45);
  ctx.fill();
  ctx.stroke();

  if (hasCork) {
    const corkW = w * neckFactor * 0.74;
    const corkH = Math.max(12, lipH * 2.1);
    const cy = y - corkH * 0.5;
    const cx = x + (w - corkW) * 0.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + corkW, cy);
    ctx.lineTo(cx + corkW * 0.88, cy + corkH);
    ctx.lineTo(cx + corkW * 0.12, cy + corkH);
    ctx.closePath();
    const grad = ctx.createLinearGradient(cx, cy, cx + corkW, cy);
    grad.addColorStop(0, theme.corkShadow);
    grad.addColorStop(0.4, theme.corkTop);
    grad.addColorStop(1, theme.corkShadow);
    ctx.fillStyle = grad;
    ctx.fill();
  }

  ctx.restore();
}

function initHeroStage() {
  const canvas = document.getElementById('hero-preview-canvas');
  const stageScreen = document.getElementById('stage-screen');
  const chips = document.querySelectorAll('.theme-chip');
  if (!canvas || !stageScreen) return;

  let activeThemeKey = 'twilight';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      activeThemeKey = chip.dataset.theme || 'twilight';
      chips.forEach((c) => c.classList.toggle('active', c === chip));
      const t = THEMES[activeThemeKey];
      stageScreen.style.background = `linear-gradient(180deg, ${t.skyTop} 0%, ${t.skyBottom} 100%)`;
    });
  });

  const renderFrame = (ms) => {
    const timeSec = reduceMotion ? 0 : ms * 0.001;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(260, rect.width || 360);
    const h = 240;

    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const theme = THEMES[activeThemeKey];
    const items = [
      { shapeId: 'tube', w: 46, h: 152, layers: [2, 6, 4], cork: false, active: false },
      { shapeId: 'flask', w: 58, h: 156, layers: [3, 3, 3, 3], cork: true, active: true },
      { shapeId: 'potion', w: 58, h: 150, layers: [1, 7, 5], cork: false, active: false }
    ];

    const gap = Math.min(34, Math.max(16, (w - 180) * 0.25));
    const totalW = items.reduce((sum, it) => sum + it.w, 0) + gap * 2;
    let cursorX = (w - totalW) * 0.5;

    items.forEach((item, idx) => {
      const bob = reduceMotion ? 0 : Math.sin(timeSec * 2 + idx * 1.3) * 4;
      const baseY = (h - item.h) * 0.5 + 8 + bob;
      drawBottle(ctx, {
        shapeId: item.shapeId,
        x: cursorX,
        y: baseY,
        w: item.w,
        h: item.h,
        layers: item.layers,
        theme,
        timeSec,
        hasCork: item.cork,
        isActive: item.active
      });
      cursorX += item.w + gap;
    });

    ctx.restore();
    if (!reduceMotion) {
      requestAnimationFrame(renderFrame);
    }
  };

  requestAnimationFrame(renderFrame);
}

function initBottleGallery() {
  const canvases = document.querySelectorAll('.gallery-bottle-canvas');
  const configs = {
    tube: { w: 32, h: 86, layers: [2, 6, 4] },
    flask: { w: 48, h: 86, layers: [5, 7, 1] },
    crystal: { w: 42, h: 86, layers: [3, 6, 2] },
    potion: { w: 48, h: 86, layers: [9, 4, 5] }
  };

  canvases.forEach((canvas) => {
    const shapeId = canvas.dataset.shape || 'tube';
    const cfg = configs[shapeId] || configs.tube;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = 120;
    const h = 104;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;

    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);
    drawBottle(ctx, {
      shapeId,
      x: (w - cfg.w) * 0.5,
      y: (h - cfg.h) * 0.5,
      w: cfg.w,
      h: cfg.h,
      layers: cfg.layers,
      theme: THEMES.twilight,
      timeSec: 0.4
    });
    ctx.restore();
  });
}

function initUI() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const drawer = document.getElementById('mobile-drawer');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  document.querySelectorAll('.faq-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(isOpen));
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initUI();
  initHeroStage();
  initBottleGallery();
});
