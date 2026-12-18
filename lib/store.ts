'use client';
import { create } from 'zustand';

export type Mode = 'pending' | 'full' | 'lite' | 'flat';

interface State {
  mode: Mode;
  entered: boolean;
  sound: boolean;
  active: number;
  progress: number; // 0..1 asset readiness
  /** The project whose case study is open, or being flown into. */
  caseSlug: string | null;
  /** True once the case study is on screen (after the camera's dive, in 3D). */
  caseOpen: boolean;
  openCase: (slug: string, immediate: boolean) => void;
  showCase: () => void;
  closeCase: () => void;
  setMode: (m: Mode) => void;
  enter: (sound: boolean) => void;
  setSound: (s: boolean) => void;
  setActive: (i: number) => void;
  setProgress: (p: number) => void;
}

export const useStore = create<State>((set) => ({
  mode: 'pending',
  entered: false,
  sound: false,
  active: 0,
  progress: 0,
  caseSlug: null,
  caseOpen: false,
  openCase: (slug, immediate) => set({ caseSlug: slug, caseOpen: immediate }),
  showCase: () => set({ caseOpen: true }),
  closeCase: () => set({ caseSlug: null, caseOpen: false }),
  setMode: (mode) => set({ mode }),
  enter: (sound) => set({ entered: true, sound }),
  setSound: (sound) => set({ sound }),
  setActive: (active) => set({ active }),
  setProgress: (p) => set((s) => ({ progress: Math.max(s.progress, p) })),
}));

/**
 * Scroll position mapped onto the stop sequence. Mutable on purpose: the 3D
 * loop reads it every frame and must not trigger React renders.
 * t === i when stop i is centred in the viewport.
 */
export const scrollState = { t: 0, count: 1 };
