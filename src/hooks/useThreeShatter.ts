import { useCallback, useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import type { Piece } from '@types';
import { ShatterScene } from '@engines';

export interface UseThreeShatterOptions {
  onComplete?: () => void;
}

export interface UseThreeShatterResult {
  isAnimating: boolean;
  triggerShatter: (pieces: Piece[]) => void;
}

/**
 * Sets up a `ShatterScene` on the given canvas and exposes `triggerShatter`.
 * Three.js lives in the scene class; this hook only bridges it to React's
 * lifecycle (setup/dispose) and tracks the animating flag.
 */
export function useThreeShatter(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  options: UseThreeShatterOptions = {},
): UseThreeShatterResult {
  const [isAnimating, setIsAnimating] = useState(false);
  const sceneRef = useRef<ShatterScene | null>(null);
  const onCompleteRef = useRef(options.onComplete);
  onCompleteRef.current = options.onComplete;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const scene = new ShatterScene(canvas);
    sceneRef.current = scene;
    return () => {
      scene.dispose();
      sceneRef.current = null;
    };
  }, [canvasRef]);

  const triggerShatter = useCallback((pieces: Piece[]) => {
    const scene = sceneRef.current;
    if (!scene || pieces.length === 0) return;
    setIsAnimating(true);
    scene.start(pieces, () => {
      setIsAnimating(false);
      onCompleteRef.current?.();
    });
  }, []);

  return { isAnimating, triggerShatter };
}
