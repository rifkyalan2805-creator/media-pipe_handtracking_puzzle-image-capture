import { create } from 'zustand';

interface EffectStore {
  /** True from the moment the shatter starts until it finishes. */
  isShattering: boolean;
  startShatter: () => void;
  finishShatter: () => void;
}

/** Visual-effects orchestration (shatter). */
export const useEffectStore = create<EffectStore>((set) => ({
  isShattering: false,
  startShatter: () => set({ isShattering: true }),
  finishShatter: () => set({ isShattering: false }),
}));

export const selectIsShattering = (s: EffectStore): boolean => s.isShattering;
