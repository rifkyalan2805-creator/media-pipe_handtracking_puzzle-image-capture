import { usePhotoStore, selectCurrentPhotos, STRIP_CAPACITY } from '@state';
import { ActionButtons } from './ActionButtons';

/**
 * Photo strip panel. Desktop: fixed right sidebar. Mobile: a bottom sheet with
 * the thumbnails laid out horizontally.
 */
export function PhotoStrip() {
  const photos = usePhotoStore(selectCurrentPhotos);

  return (
    <aside
      className="fixed z-[4] flex gap-3 bg-black/45 p-3 backdrop-blur
        inset-x-0 bottom-0 max-h-[42vh] flex-row items-stretch
        md:inset-x-auto md:right-0 md:top-0 md:bottom-0 md:h-full md:w-[200px] md:flex-col"
    >
      <header className="flex shrink-0 items-center justify-between text-white md:w-full">
        <span className="text-sm font-bold tracking-widest">STRIP</span>
        <span className="ml-2 rounded-full bg-white/15 px-2 py-0.5 text-xs font-semibold">
          {photos.length}/{STRIP_CAPACITY}
        </span>
      </header>

      <div className="flex flex-1 gap-2 overflow-auto flex-row md:flex-col">
        {photos.length === 0 ? (
          <p className="m-auto px-2 text-center text-xs leading-relaxed text-white/50">
            Your completed puzzles will appear here
          </p>
        ) : (
          photos.map((src, i) => (
            <img
              key={i}
              src={src}
              alt={`Completed puzzle ${i + 1}`}
              className="h-full w-auto rounded border-2 border-white/70 md:h-auto md:w-full"
            />
          ))
        )}
      </div>

      <div className="shrink-0 md:w-full">
        <ActionButtons />
      </div>
    </aside>
  );
}
