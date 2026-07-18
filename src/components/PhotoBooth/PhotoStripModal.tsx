import { useEffect, useState } from 'react';
import { DownloadService, stripFilename, photoFilename } from '@services';
import { usePhotoStore, selectModalPhotos } from '@state';
import { cn } from '@utils';

const downloadService = new DownloadService();
/** Gap between staggered downloads to avoid the browser's multi-download block. */
const DOWNLOAD_STAGGER_MS = 300;

/**
 * Fullscreen modal previewing a completed strip. Each photo has a checkbox;
 * "Download Selected" saves the chosen photos as individual PNGs, while
 * "Download Strip" still exports the composite photo-booth image.
 */
export function PhotoStripModal() {
  const photos = usePhotoStore(selectModalPhotos);
  const [selected, setSelected] = useState<Set<number>>(new Set());

  // Select every photo whenever a new strip opens.
  useEffect(() => {
    if (photos) setSelected(new Set(photos.map((_, i) => i)));
  }, [photos]);

  if (!photos) return null;

  const label = formatDate(new Date());
  const selectedCount = selected.size;
  const allSelected = selectedCount === photos.length;

  const toggle = (i: number): void => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  const toggleAll = (): void => {
    setSelected(allSelected ? new Set() : new Set(photos.map((_, i) => i)));
  };

  const handleDownloadSelected = (): void => {
    const indices = photos.map((_, i) => i).filter((i) => selected.has(i));
    indices.forEach((i, k) => {
      window.setTimeout(
        () => downloadService.downloadPhoto(photos[i], photoFilename(i + 1)),
        k * DOWNLOAD_STAGGER_MS,
      );
    });
  };

  const handleDownloadStrip = (): void => {
    void (async () => {
      const blob = await downloadService.generateStripImage(photos);
      const index = usePhotoStore.getState().savedStrips.length;
      downloadService.download(blob, stripFilename(index));
    })();
  };

  return (
    <div className="fixed inset-0 z-[8] grid place-items-center bg-black/85 p-4">
      <div className="flex max-h-full flex-col items-center gap-4 overflow-y-auto">
        <div className="flex flex-col gap-3 rounded-lg bg-neutral-900 p-4 shadow-2xl">
          <div className="flex items-center justify-between px-1 text-xs text-white/70">
            <span>
              {selectedCount}/{photos.length} selected
            </span>
            <button
              type="button"
              onClick={toggleAll}
              className="font-semibold text-yellow-400 transition hover:text-yellow-300"
            >
              {allSelected ? 'Clear' : 'Select all'}
            </button>
          </div>
          {photos.map((src, i) => {
            const isSelected = selected.has(i);
            return (
              <figure key={i} className="flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => toggle(i)}
                  aria-pressed={isSelected}
                  className="relative block"
                >
                  <img
                    src={src}
                    alt={`Strip photo ${i + 1}`}
                    className={cn(
                      'w-52 border-2 transition',
                      isSelected ? 'border-yellow-400' : 'border-white/30 opacity-50',
                    )}
                  />
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full border-2 text-xs font-bold',
                      isSelected
                        ? 'border-yellow-400 bg-yellow-400 text-black'
                        : 'border-white/70 bg-black/40 text-transparent',
                    )}
                  >
                    ✓
                  </span>
                </button>
                <figcaption className="text-xs font-medium text-white/80">
                  {label} — #{String(i + 1).padStart(2, '0')}
                </figcaption>
              </figure>
            );
          })}
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={handleDownloadSelected}
            disabled={selectedCount === 0}
            className="rounded bg-yellow-400 px-5 py-2 text-sm font-bold text-black transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            DOWNLOAD SELECTED ({selectedCount})
          </button>
          <button
            type="button"
            onClick={handleDownloadStrip}
            className="rounded bg-white/15 px-5 py-2 text-sm font-bold text-white transition hover:bg-white/25"
          >
            DOWNLOAD STRIP
          </button>
          <button
            type="button"
            onClick={() => usePhotoStore.getState().closeModal()}
            className="rounded bg-neutral-600 px-5 py-2 text-sm font-bold text-white transition hover:bg-neutral-500"
          >
            CLOSE
          </button>
        </div>
      </div>
    </div>
  );
}

function formatDate(date: Date): string {
  const p = (n: number): string => String(n).padStart(2, '0');
  return `${p(date.getDate())}.${p(date.getMonth() + 1)}.${date.getFullYear()}`;
}
