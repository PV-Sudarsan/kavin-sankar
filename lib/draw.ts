import type { Project, Role } from '@/content/site';

/**
 * Procedural 2D drawings that become textures in the 3D world, and previews in
 * the flat view. Generating them at runtime keeps the download tiny and means
 * there are no third-party images to license.
 */

export const palette = {
  ink: '#07080F',
  haze: '#1A1D2E',
  amber: '#FFB36B',
  rim: '#6F8BFF',
  paper: '#F2F0EB',
  muted: '#9A9CB0',
  wireBg: '#0B0D16',
  wire: '#3B4060',
  wireFill: '#22263D',
  glass: '#10121E',
};

export function fontFamily(kind: 'display' | 'body') {
  if (typeof document === 'undefined') return 'sans-serif';
  const v = getComputedStyle(document.documentElement).getPropertyValue(kind === 'display' ? '--font-display' : '--font-body');
  return (v && v.trim()) || 'sans-serif';
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  // Older Safari and WebViews lack roundRect.
  const k = Math.min(r, w / 2, h / 2);
  ctx.moveTo(x + k, y);
  ctx.arcTo(x + w, y, x + w, y + h, k);
  ctx.arcTo(x + w, y + h, x, y + h, k);
  ctx.arcTo(x, y + h, x, y, k);
  ctx.arcTo(x, y, x + w, y, k);
  ctx.closePath();
}

export const roundedPath = rr;

function fillRR(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, color: string) {
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
}

function strokeRR(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, color: string, lw = 3) {
  rr(ctx, x, y, w, h, r);
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.stroke();
}

/** Image placeholder: box with a cross, the universal wireframe sign. */
function imageBox(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, wire: boolean, color: string, accent: string) {
  if (wire) {
    strokeRR(ctx, x, y, w, h, r, palette.wire);
    ctx.beginPath();
    ctx.moveTo(x + r, y + r);
    ctx.lineTo(x + w - r, y + h - r);
    ctx.moveTo(x + w - r, y + r);
    ctx.lineTo(x + r, y + h - r);
    ctx.strokeStyle = palette.wire;
    ctx.lineWidth = 2;
    ctx.stroke();
    return;
  }
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, color);
  g.addColorStop(1, accent);
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = g;
  ctx.fill();
  // soft abstract shapes so the "photo" has depth
  ctx.save();
  rr(ctx, x, y, w, h, r);
  ctx.clip();
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x + w * 0.72, y + h * 0.35, Math.min(w, h) * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.18;
  ctx.beginPath();
  ctx.arc(x + w * 0.2, y + h * 0.95, Math.min(w, h) * 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function textLine(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, wire: boolean, color: string) {
  fillRR(ctx, x, y, w, h, h / 2, wire ? palette.wireFill : color);
}

function words(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lineH: number) {
  const parts = text.split(' ');
  let line = '';
  let yy = y;
  for (const p of parts) {
    const test = line ? `${line} ${p}` : p;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = p;
      yy += lineH;
    } else line = test;
  }
  ctx.fillText(line, x, yy);
  return yy;
}

export const SCREEN = {
  web: { w: 1280, h: 800 },
  mobile: { w: 560, h: 1160 },
};

export function drawScreen(ctx: CanvasRenderingContext2D, p: Project, wire: boolean) {
  const { w, h } = SCREEN[p.kind];
  const c = p.palette;
  const display = fontFamily('display');
  const body = fontFamily('body');
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = wire ? palette.wireBg : c.bg;
  ctx.fillRect(0, 0, w, h);
  const dark = !wire && isDark(c.bg);
  const textCol = wire ? palette.wire : c.ink;
  const soft = wire ? palette.wireFill : dark ? 'rgba(255,255,255,.22)' : 'rgba(0,0,0,.12)';

  if (p.kind === 'web') {
    // nav
    fillRR(ctx, 64, 44, 44, 44, 12, wire ? palette.wire : c.primary);
    if (!wire) {
      ctx.fillStyle = c.ink;
      ctx.font = `700 26px ${display}`;
      ctx.fillText(p.title.split(' ')[0], 124, 76);
    } else textLine(ctx, 124, 58, 120, 16, true, '');
    for (let i = 0; i < 4; i++) textLine(ctx, 640 + i * 110, 60, 80, 12, wire, soft);
    if (wire) strokeRR(ctx, 1080, 44, 136, 46, 23, palette.wire);
    else fillRR(ctx, 1080, 44, 136, 46, 23, c.primary);

    // hero
    if (wire) {
      for (let i = 0; i < 3; i++) textLine(ctx, 64, 190 + i * 70, i === 2 ? 340 : 520, 44, true, '');
      for (let i = 0; i < 3; i++) textLine(ctx, 64, 430 + i * 30, 460 - i * 60, 12, true, '');
      strokeRR(ctx, 64, 540, 200, 64, 32, palette.wire);
    } else {
      ctx.fillStyle = c.ink;
      ctx.font = `700 68px ${display}`;
      const last = words(ctx, p.title, 64, 240, 560, 76);
      ctx.fillStyle = dark ? 'rgba(255,255,255,.7)' : 'rgba(0,0,0,.55)';
      ctx.font = `400 24px ${body}`;
      words(ctx, p.type + ' crafted in ' + p.tool + '.', 64, last + 60, 520, 34);
      fillRR(ctx, 64, 540, 200, 64, 32, c.primary);
      ctx.fillStyle = isDark(c.primary) ? '#fff' : c.ink;
      ctx.font = `600 22px ${body}`;
      ctx.fillText('Get started', 104, 580);
    }
    imageBox(ctx, 700, 150, 516, 460, 28, wire, c.primary, c.accent);
    // cards row
    for (let i = 0; i < 3; i++) {
      const x = 64 + i * 392;
      if (wire) strokeRR(ctx, x, 660, 368, 110, 18, palette.wire);
      else fillRR(ctx, x, 660, 368, 110, 18, dark ? 'rgba(255,255,255,.07)' : '#ffffff');
      fillRR(ctx, x + 24, 684, 56, 56, 14, wire ? palette.wireFill : i === 1 ? c.accent : c.primary);
      textLine(ctx, x + 100, 694, 200, 14, wire, soft);
      textLine(ctx, x + 100, 720, 140, 10, wire, soft);
    }
  } else {
    // status bar
    textLine(ctx, 40, 30, 60, 12, wire, soft);
    fillRR(ctx, w - 100, 28, 60, 16, 8, wire ? palette.wireFill : soft);
    // header
    if (wire) textLine(ctx, 40, 90, 300, 34, true, '');
    else {
      ctx.fillStyle = textCol;
      ctx.font = `700 44px ${display}`;
      words(ctx, p.title, 40, 124, w - 140, 50);
    }
    imageBox(ctx, w - 96, 86, 56, 56, 28, wire, c.primary, c.accent);
    // search
    if (wire) strokeRR(ctx, 40, 240, w - 80, 64, 32, palette.wire);
    else fillRR(ctx, 40, 240, w - 80, 64, 32, dark ? 'rgba(255,255,255,.08)' : '#ffffff');
    textLine(ctx, 80, 266, 180, 12, wire, soft);
    // banner
    imageBox(ctx, 40, 336, w - 80, 250, 28, wire, c.primary, c.accent);
    if (!wire) {
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 34px ${display}`;
      ctx.fillText(p.slug === 'abc-health' ? 'Book a check-up' : p.slug === 'data-center' ? 'Team overview' : 'New arrivals', 72, 420);
      fillRR(ctx, 72, 470, 150, 50, 25, '#ffffff');
      ctx.fillStyle = c.ink;
      ctx.font = `600 20px ${body}`;
      ctx.fillText('Explore', 108, 502);
    }
    // grid
    for (let i = 0; i < 4; i++) {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 40 + col * ((w - 100) / 2 + 20);
      const y = 620 + row * 210;
      const cw = (w - 100) / 2;
      if (wire) strokeRR(ctx, x, y, cw, 190, 22, palette.wire);
      else fillRR(ctx, x, y, cw, 190, 22, dark ? 'rgba(255,255,255,.07)' : '#ffffff');
      imageBox(ctx, x + 14, y + 14, cw - 28, 100, 14, wire, i % 2 ? c.accent : c.primary, c.bg);
      textLine(ctx, x + 14, y + 134, cw - 80, 12, wire, soft);
      textLine(ctx, x + 14, y + 158, cw - 140, 10, wire, soft);
    }
    // tab bar
    if (wire) strokeRR(ctx, 24, h - 120, w - 48, 92, 46, palette.wire);
    else fillRR(ctx, 24, h - 120, w - 48, 92, 46, dark ? 'rgba(255,255,255,.1)' : c.ink);
    for (let i = 0; i < 4; i++) {
      const x = 80 + i * ((w - 160) / 3);
      ctx.beginPath();
      ctx.arc(x, h - 74, 16, 0, Math.PI * 2);
      ctx.fillStyle = wire ? palette.wireFill : i === 0 ? c.primary : 'rgba(255,255,255,.45)';
      ctx.fill();
    }
  }
}

function isDark(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255,
    g = (n >> 8) & 255,
    b = n & 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 128;
}

export function makeCanvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

/** Small text tag, used for Figma-style frame names and dimension pills. */
export function drawLabel(text: string, opts: { color?: string; bg?: string; size?: number; weight?: number; pad?: number; radius?: number } = {}) {
  const size = opts.size ?? 40;
  const pad = opts.pad ?? (opts.bg ? size * 0.5 : 0);
  const probe = makeCanvas(4, 4).getContext('2d')!;
  const font = `${opts.weight ?? 500} ${size}px ${fontFamily('body')}`;
  probe.font = font;
  const tw = Math.ceil(probe.measureText(text).width);
  const w = tw + pad * 2 + 4;
  const h = Math.ceil(size * 1.5 + (opts.bg ? pad * 0.6 : 0));
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d')!;
  if (opts.bg) fillRR(ctx, 0, 0, w, h, opts.radius ?? h / 2, opts.bg);
  ctx.font = font;
  ctx.fillStyle = opts.color ?? palette.muted;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, pad + 2, h / 2 + 1);
  return c;
}

/** A square tool tile: short mark plus name, on dark glass. Own design, not product logos. */
export function drawTool(mark: string, name: string, color: string) {
  const s = 512;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d')!;
  fillRR(ctx, 0, 0, s, s, 96, 'rgba(16,18,30,0.92)');
  strokeRR(ctx, 3, 3, s - 6, s - 6, 94, 'rgba(255,255,255,0.14)', 3);
  fillRR(ctx, 56, 56, 180, 180, 48, color);
  ctx.fillStyle = '#fff';
  ctx.font = `700 84px ${fontFamily('display')}`;
  ctx.textAlign = 'center';
  ctx.fillText(mark, 146, 176);
  ctx.textAlign = 'left';
  ctx.fillStyle = palette.paper;
  ctx.font = `600 62px ${fontFamily('body')}`;
  ctx.fillText(name, 56, 390);
  return c;
}

export function drawRole(r: Role, index: number) {
  const w = 900,
    h = 520;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d')!;
  fillRR(ctx, 0, 0, w, h, 40, 'rgba(14,16,27,0.94)');
  strokeRR(ctx, 2, 2, w - 4, h - 4, 38, 'rgba(255,255,255,0.12)', 3);
  ctx.fillStyle = palette.amber;
  ctx.font = `600 34px ${fontFamily('body')}`;
  ctx.fillText(r.period, 56, 100);
  ctx.fillStyle = palette.paper;
  ctx.font = `700 64px ${fontFamily('display')}`;
  const y = words(ctx, r.company, 56, 210, w - 112, 70);
  ctx.fillStyle = palette.muted;
  ctx.font = `500 38px ${fontFamily('body')}`;
  ctx.fillText(r.role, 56, y + 76);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.font = `700 260px ${fontFamily('display')}`;
  ctx.textAlign = 'right';
  ctx.fillText(String(index + 1).padStart(2, '0'), w - 40, h - 40);
  ctx.textAlign = 'left';
  return c;
}

export function drawDoc(title: string, date: string) {
  const w = 680,
    h = 880;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d')!;
  fillRR(ctx, 0, 0, w, h, 20, palette.paper);
  ctx.fillStyle = '#6B6A66';
  ctx.font = `500 26px ${fontFamily('body')}`;
  ctx.fillText(date, 56, 90);
  ctx.fillStyle = '#12131A';
  ctx.font = `700 62px ${fontFamily('display')}`;
  const y = words(ctx, title, 56, 180, w - 112, 64);
  for (let i = 0; i < 9; i++) textLine(ctx, 56, y + 80 + i * 44, i % 4 === 3 ? 320 : w - 112, 14, false, '#DAD7CF');
  return c;
}
