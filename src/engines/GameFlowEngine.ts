/** High-level phases of a play session. */
export type GamePhase =
  | 'idle' // waiting; hand tracking active
  | 'countdown' // 3-2-1
  | 'capturing' // grabbing the frame
  | 'processing' // grayscale + slice (brief)
  | 'puzzle' // playing
  | 'complete' // solved; waiting for a fist
  | 'shattering' // 3D shatter
  | 'saving' // storing to the strip
  | 'strip_full' // 3/3 → modal
  | 'done'; // finished

/** Snapshot of the feature stores used to derive the current phase. */
export interface GameContext {
  handCount: number;
  capturePhase: 'idle' | 'counting' | 'capturing' | 'done';
  pieceCount: number;
  isComplete: boolean;
  isShattering: boolean;
  modalOpen: boolean;
}

/** How long a hand must be visible in `idle` before the countdown auto-starts. */
export const AUTO_START_DELAY_MS = 5000;

/**
 * Derives the game phase from a snapshot of the feature stores. The feature
 * stores remain the source of truth; this engine just gives the UI one coherent
 * phase to drive transitions/toasts, and owns the auto-start timing constant.
 */
export class GameFlowEngine {
  resolve(ctx: GameContext): GamePhase {
    if (ctx.modalOpen) return 'strip_full';
    if (ctx.isShattering) return 'shattering';
    if (ctx.capturePhase === 'counting') return 'countdown';
    if (ctx.capturePhase === 'capturing') return 'capturing';
    if (ctx.isComplete) return 'complete';
    if (ctx.pieceCount > 0) return 'puzzle';
    // Note: capturePhase stays 'done' after a capture; once the puzzle resets
    // (pieceCount 0) we must fall through to 'idle' so the auto-start can rearm.
    return 'idle';
  }
}
