import type { Mode } from './store';

const KEY = 'ks-view';

export function savedPreference(): Mode | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'flat' || v === 'full' || v === 'lite' ? v : null;
  } catch {
    return null;
  }
}

export function savePreference(m: Mode) {
  try {
    localStorage.setItem(KEY, m);
  } catch {
    /* storage blocked: preference lasts for this visit only */
  }
}

function webgl(): { ok: boolean; software: boolean } {
  try {
    const c = document.createElement('canvas');
    const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null;
    if (!gl) return { ok: false, software: false };
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return { ok: true, software: /swiftshader|llvmpipe|software|basic render/i.test(renderer) };
  } catch {
    return { ok: false, software: false };
  }
}

/** Decide how much of the 3D world this device should get. */
export function detectMode(): Mode {
  const saved = savedPreference();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = webgl();
  if (!gl.ok) return 'flat';
  if (saved) return saved;
  if (reduced || gl.software) return 'flat';
  const nav = navigator as Navigator & { deviceMemory?: number };
  const small = window.matchMedia('(max-width: 820px), (pointer: coarse)').matches;
  const weak = (nav.deviceMemory ?? 8) <= 4 || (navigator.hardwareConcurrency ?? 8) <= 4;
  return small || weak ? 'lite' : 'full';
}
