import { create } from 'zustand';
import type { GamePhase } from '@engines';

interface GameStore {
  phase: GamePhase;
  setPhase: (phase: GamePhase) => void;
}

/** The current high-level game phase (derived by `useGameFlow`). */
export const useGameStore = create<GameStore>((set) => ({
  phase: 'idle',
  setPhase: (phase) => set({ phase }),
}));

export const selectPhase = (s: GameStore): GamePhase => s.phase;
