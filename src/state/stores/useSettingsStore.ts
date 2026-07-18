import { create } from 'zustand';
import { DEFAULT_MAX_HANDS } from '@utils';

interface SettingsStore {
  mirror: boolean;
  showLandmarks: boolean;
  maxHands: number;
  /** Convert captured puzzle photos to grayscale (default true, per Session 4). */
  grayscale: boolean;
  toggleMirror: () => void;
  toggleLandmarks: () => void;
  setMaxHands: (n: number) => void;
  toggleGrayscale: () => void;
}

/** User-adjustable settings (persisted later if needed). */
export const useSettingsStore = create<SettingsStore>((set) => ({
  mirror: true,
  showLandmarks: true,
  maxHands: DEFAULT_MAX_HANDS,
  grayscale: true,
  toggleMirror: () => set((s) => ({ mirror: !s.mirror })),
  toggleLandmarks: () => set((s) => ({ showLandmarks: !s.showLandmarks })),
  setMaxHands: (n) => set({ maxHands: n }),
  toggleGrayscale: () => set((s) => ({ grayscale: !s.grayscale })),
}));

export const selectGrayscale = (s: SettingsStore): boolean => s.grayscale;
