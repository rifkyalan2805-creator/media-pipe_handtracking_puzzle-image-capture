import { create } from 'zustand';
import type { AppPhase } from '@types';

interface AppStore {
  phase: AppPhase;
  setPhase: (phase: AppPhase) => void;
}

/** Global orchestration state: which phase the app is currently in. */
export const useAppStore = create<AppStore>((set) => ({
  phase: 'boot',
  setPhase: (phase) => set({ phase }),
}));
