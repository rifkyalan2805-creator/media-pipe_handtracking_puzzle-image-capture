/**
 * Heuristic device detection used to tune performance defaults (camera
 * resolution, target FPS). Treats touch/coarse-pointer devices as "mobile".
 */
export function isMobileDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const coarsePointer =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  return coarsePointer || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
}
