import type { HandTrackingStatus } from '@types';
import { APP_NAME, cn } from '@utils';
import {
  useHandStore,
  useSettingsStore,
  selectHandCount,
  selectTrackingStatus,
  selectTrackingError,
  selectGrayscale,
} from '@state';

const BADGE_BASE =
  'absolute top-4 px-3 py-1.5 rounded-full text-[13px] font-semibold text-white backdrop-blur';

const STATUS_BG: Record<HandTrackingStatus, string> = {
  idle: 'bg-black/45',
  loading: 'bg-yellow-600/55',
  ready: 'bg-black/45',
  running: 'bg-green-600/55',
  error: 'bg-red-600/60',
};

/**
 * Foreground UI layer: app title, a Color/B&W toggle (for the next capture),
 * and a live tracking status read from the hand store.
 */
export function ControlPanel() {
  const status = useHandStore(selectTrackingStatus);
  const error = useHandStore(selectTrackingError);
  const handCount = useHandStore(selectHandCount);
  const grayscale = useSettingsStore(selectGrayscale);
  const toggleGrayscale = useSettingsStore((s) => s.toggleGrayscale);

  return (
    <div className="layer layer--ui pointer-events-none">
      <span className={cn(BADGE_BASE, 'left-4 bg-black/45')}>{APP_NAME}</span>

      <button
        type="button"
        onClick={toggleGrayscale}
        title="Puzzle color mode — applies to the next capture"
        className={cn(
          BADGE_BASE,
          'pointer-events-auto left-4 top-14 transition active:scale-95',
          grayscale ? 'bg-black/45' : 'bg-white/85 text-black',
        )}
      >
        {grayscale ? '⬜ B&W' : '🎨 Color'}
      </button>

      <span
        className={cn(
          BADGE_BASE,
          'right-4',
          STATUS_BG[status],
          error ? 'normal-case' : 'capitalize',
        )}
      >
        {error ?? `${status} · ${handCount} hand${handCount === 1 ? '' : 's'}`}
      </span>
    </div>
  );
}
