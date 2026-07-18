import { create } from 'zustand';
import type { Hand, HandTrackingStatus } from '@types';

interface HandState {
  /** Latest detected hands (max 2). Empty array when no hand is visible. */
  hands: Hand[];
  /** Timestamp (ms) of the latest detection. */
  timestamp: number;
  status: HandTrackingStatus;
  error: string | null;
  /** True while the tracking pipeline is actively running (status === 'running'). */
  isDetecting: boolean;
}

interface HandActions {
  setHands: (hands: Hand[], timestamp: number) => void;
  setStatus: (status: HandTrackingStatus, error?: string | null) => void;
  clear: () => void;
}

export type HandStore = HandState & HandActions;

const initialState: HandState = {
  hands: [],
  timestamp: 0,
  status: 'idle',
  error: null,
  isDetecting: false,
};

/**
 * Live hand-tracking output. Written every frame by `useHandTracking` and read
 * by any consumer (gesture recognition, overlay, puzzle) via the selectors.
 * Gesture state lives in its own store (`useGestureStore`).
 */
export const useHandStore = create<HandStore>((set) => ({
  ...initialState,
  setHands: (hands, timestamp) => set({ hands, timestamp }),
  setStatus: (status, error = null) =>
    set({ status, error, isDetecting: status === 'running' }),
  clear: () => set({ hands: [], timestamp: 0 }),
}));

/* --- Selectors ------------------------------------------------------------
 * Subscribe to the smallest slice you need. Primitive/stable-ref selectors
 * keep React re-renders minimal even though `hands` updates every frame.
 * ------------------------------------------------------------------------- */
export const selectHands = (s: HandStore): Hand[] => s.hands;
export const selectPrimaryHand = (s: HandStore): Hand | null => s.hands[0] ?? null;
export const selectHandCount = (s: HandStore): number => s.hands.length;
export const selectTrackingStatus = (s: HandStore): HandTrackingStatus => s.status;
export const selectTrackingError = (s: HandStore): string | null => s.error;
export const selectIsDetecting = (s: HandStore): boolean => s.isDetecting;
