import type { PhotoCapturePhase } from '@hooks';
import {
  usePuzzleStore,
  useEffectStore,
  selectProgress,
  selectIsComplete,
} from '@state';
import { cn } from '@utils';

interface StatusBarProps {
  capturePhase: PhotoCapturePhase;
  captureCount: number;
}

type Tone = 'yellow' | 'cyan' | 'white' | 'green';

const TONE_CLASS: Record<Tone, string> = {
  yellow: 'bg-black/55 text-tracking-yellow',
  cyan: 'bg-black/55 text-cyan-300',
  white: 'bg-black/55 text-white',
  green: 'bg-complete-green/85 text-white',
};

/**
 * Top-center status banner whose message follows the game state:
 * tracking → countdown → arrange → progress → complete.
 */
export function StatusBar({ capturePhase, captureCount }: StatusBarProps) {
  const pieceCount = usePuzzleStore((s) => s.pieces.length);
  const progress = usePuzzleStore(selectProgress);
  const complete = usePuzzleStore(selectIsComplete);
  const shattering = useEffectStore((s) => s.isShattering);

  const { text, tone } = resolveStatus({
    shattering,
    capturePhase,
    captureCount,
    pieceCount,
    progress,
    complete,
  });

  return (
    <div className="layer layer--ui pointer-events-none">
      <div
        className={cn(
          'absolute left-1/2 top-6 -translate-x-1/2 overflow-hidden rounded-full px-5 py-2 text-sm font-bold uppercase tracking-wide backdrop-blur',
          TONE_CLASS[tone],
        )}
      >
        {/* key replays the slide-up animation whenever the message changes. */}
        <span key={text} className="status-text block">
          {text}
        </span>
      </div>
    </div>
  );
}

function resolveStatus(s: {
  shattering: boolean;
  capturePhase: PhotoCapturePhase;
  captureCount: number;
  pieceCount: number;
  progress: number;
  complete: boolean;
}): { text: string; tone: Tone } {
  if (s.shattering) {
    return { text: 'SAVING...', tone: 'green' };
  }
  if (s.capturePhase === 'counting') {
    return { text: `CAPTURING IN ${s.captureCount}...`, tone: 'yellow' };
  }
  if (s.pieceCount === 0) {
    return { text: 'HANDS TRACKING', tone: 'yellow' };
  }
  if (s.complete) {
    return { text: 'PUZZLE COMPLETE! MAKE A FIST TO SAVE', tone: 'green' };
  }
  if (s.progress === 0) {
    return { text: 'ARRANGE THE PUZZLE WITH PINCH', tone: 'cyan' };
  }
  return { text: `${s.progress}/${s.pieceCount} PIECES PLACED`, tone: 'white' };
}
