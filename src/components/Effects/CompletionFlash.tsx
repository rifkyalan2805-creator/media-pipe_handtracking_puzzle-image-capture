import { useEffect, useRef, useState } from 'react';
import { usePuzzleStore, selectIsComplete } from '@state';

/**
 * Brief green full-screen flash the moment the puzzle is completed (before the
 * shatter). Fades out over ~300ms via CSS.
 */
export function CompletionFlash() {
  const complete = usePuzzleStore(selectIsComplete);
  const [flashing, setFlashing] = useState(false);
  const wasComplete = useRef(false);

  useEffect(() => {
    if (complete && !wasComplete.current) {
      setFlashing(true);
      const timer = window.setTimeout(() => setFlashing(false), 320);
      wasComplete.current = complete;
      return () => clearTimeout(timer);
    }
    wasComplete.current = complete;
  }, [complete]);

  if (!flashing) return null;
  return <div className="completion-flash" aria-hidden="true" />;
}

/*
const completeFlash = () => {
  autumn,winter,summer,spring
}; */