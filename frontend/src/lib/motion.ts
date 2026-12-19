import type { Transition } from 'framer-motion';

/**
 * Shared editorial paper-motion presets.
 * Compositor-friendly springs and curves tuned for crisp tactile settling.
 */
export const EASINGS = {
  editorial: [0.16, 1, 0.3, 1] as const,
  paperOut: [0.22, 1, 0.36, 1] as const,
  snap: [0.34, 1.56, 0.64, 1] as const,
};

export const SPRINGS: Record<'crisp' | 'tactile' | 'paper' | 'magnetic' | 'stamp', Transition> = {
  crisp: { type: 'spring', stiffness: 320, damping: 28, mass: 0.7 },
  tactile: { type: 'spring', stiffness: 220, damping: 22, mass: 0.85 },
  paper: { type: 'spring', stiffness: 140, damping: 20, mass: 1 },
  magnetic: { type: 'spring', stiffness: 380, damping: 24, mass: 0.5 },
  stamp: { type: 'spring', stiffness: 300, damping: 16, mass: 0.8 },
};

export const VIEWPORT_ONCE = { once: true, margin: '-60px' } as const;

export const MOTION_PREF_KEY = 'paper-portfolio-reduce-motion-v1';

export function readMotionPref(): boolean {
  try {
    return window.localStorage.getItem(MOTION_PREF_KEY) === '1';
  } catch {
    return false;
  }
}

export function writeMotionPref(reduced: boolean): void {
  try {
    window.localStorage.setItem(MOTION_PREF_KEY, reduced ? '1' : '0');
  } catch {
    /* ignore storage errors */
  }
}
