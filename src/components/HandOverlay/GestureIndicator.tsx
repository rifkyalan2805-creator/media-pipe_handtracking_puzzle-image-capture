import type { GestureType, Vec2 } from '@types';
import { useGestureRecognition } from '@hooks';
import { cn } from '@utils';

/**
 * Floating gesture icons — one per active hand — shown near each hand.
 * Runs gesture recognition (via the hook) and renders a glyph at each hand's
 * anchor. The webcam is CSS-mirrored, so x is flipped to line up with the hand
 * the user sees.
 */
export function GestureIndicator() {
  const { gestures } = useGestureRecognition();

  if (gestures.length === 0) return null;

  return (
    <div className="layer layer--gesture" aria-hidden="true">
      {gestures.map((g) =>
        g.pinchPosition ? (
          <GestureBadge
            key={g.handIndex}
            gesture={g.gesture}
            position={g.pinchPosition}
            holding={g.isHolding}
          />
        ) : null,
      )}
    </div>
  );
}

interface GestureBadgeProps {
  gesture: GestureType;
  position: Vec2;
  holding: boolean;
}

function GestureBadge({ gesture, position, holding }: GestureBadgeProps) {
  const style = {
    left: `${(1 - position.x) * 100}%`,
    top: `${position.y * 100}%`,
  };
  const className = cn(
    'gesture-indicator',
    `gesture-indicator--${gesture}`,
    holding && 'is-holding',
  );

  return (
    <div className={className} style={style}>
      <GestureIcon gesture={gesture} />
    </div>
  );
}

function GestureIcon({ gesture }: { gesture: GestureType }) {
  const common = {
    viewBox: '0 0 24 24',
    width: 24,
    height: 24,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  switch (gesture) {
    case 'pinch':
      // Thumb and index converging onto a point.
      return (
        <svg {...common}>
          <path d="M5 4l5 6" />
          <path d="M19 4l-5 6" />
          <circle cx="12" cy="14" r="3" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'fist':
      // Palm block with curled finger nubs.
      return (
        <svg {...common}>
          <rect x="6" y="9" width="12" height="9" rx="3" />
          <path d="M9 9V7M12 9V6M15 9V7M17.5 10V9" />
        </svg>
      );
    case 'open':
      // Palm with extended fingers.
      return (
        <svg {...common}>
          <rect x="7" y="12" width="10" height="7" rx="3" />
          <path d="M8.5 12V4M11.5 12V3M14.5 12V4M17 13V6" />
        </svg>
      );
    default:
      return null;
  }
}
