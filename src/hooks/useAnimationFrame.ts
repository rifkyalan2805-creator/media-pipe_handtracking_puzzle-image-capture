import { useEffect, useRef } from 'react';

/**
 * Runs `callback` once per animation frame while `enabled` is true, passing the
 * delta (ms) since the previous frame. The callback is kept in a ref so the rAF
 * loop never goes stale and the effect doesn't restart when it changes.
 */
export function useAnimationFrame(
  callback: (deltaMs: number) => void,
  enabled = true,
): void {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    if (!enabled) return;

    let rafId = 0;
    let previous = performance.now();

    const loop = (now: number): void => {
      rafId = requestAnimationFrame(loop);
      const delta = now - previous;
      previous = now;
      callbackRef.current(delta);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [enabled]);
}
