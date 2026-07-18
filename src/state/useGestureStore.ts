import { create } from 'zustand';
import type { GestureData } from '@types';

interface GestureStoreState {
  /** One entry per hand currently making a gesture (excludes 'none'). */
  gestures: GestureData[];
}

interface GestureStoreActions {
  setGestures: (gestures: GestureData[]) => void;
  clearGestures: () => void;
}

export type GestureStore = GestureStoreState & GestureStoreActions;

const initialState: GestureStoreState = { gestures: [] };

/** Latest recognized gestures (per hand), written by `useGestureRecognition`. */
export const useGestureStore = create<GestureStore>((set) => ({
  ...initialState,
  setGestures: (gestures) => set({ gestures }),
  clearGestures: () => set({ gestures: [] }),
}));

/* --- Selectors ----------------------------------------------------------- */
export const selectGestures = (s: GestureStore): GestureData[] => s.gestures;
/** Primary (first) gesture, for consumers that only care about one hand. */
export const selectPrimaryGesture = (s: GestureStore): GestureData | null =>
  s.gestures[0] ?? null;
/** The gesture for a specific hand index, or null. */
export const selectGestureForHand =
  (handIndex: number) =>
  (s: GestureStore): GestureData | null =>
    s.gestures.find((g) => g.handIndex === handIndex) ?? null;
