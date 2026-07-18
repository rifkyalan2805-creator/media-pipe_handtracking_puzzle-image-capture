import { DownloadService, StorageService, stripFilename } from '@services';
import { usePhotoStore, usePuzzleStore, selectCurrentPhotos } from '@state';
import { cn } from '@utils';

const downloadService = new DownloadService();
const storageService = new StorageService();

/**
 * Actions under the PhotoStrip: download the current strip, (future) download a
 * session video, and reset all state.
 */
export function ActionButtons() {
  const currentPhotos = usePhotoStore(selectCurrentPhotos);

  const handleDownloadStrip = (): void => {
    const photos = usePhotoStore.getState().currentPhotos;
    if (photos.length === 0) return;
    void (async () => {
      const blob = await downloadService.generateStripImage(photos);
      const index = usePhotoStore.getState().savedStrips.length + 1;
      downloadService.download(blob, stripFilename(index));
    })();
  };

  const handleResetAll = (): void => {
    void (async () => {
      await storageService.clearStrips();
      usePhotoStore.getState().reset();
      usePuzzleStore.getState().resetPuzzle();
    })();
  };

  const base =
    'w-full rounded px-3 py-2 text-xs font-bold tracking-wide transition disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={handleDownloadStrip}
        disabled={currentPhotos.length === 0}
        className={cn(base, 'bg-yellow-400 text-black hover:bg-yellow-300')}
      >
        DOWNLOAD STRIP
      </button>
      <button
        type="button"
        disabled
        title="Coming soon"
        className={cn(base, 'bg-white/15 text-white')}
      >
        DOWNLOAD VIDEO
      </button>
      <button
        type="button"
        onClick={handleResetAll}
        className={cn(base, 'bg-neutral-600 text-white hover:bg-neutral-500')}
      >
        RESET ALL
      </button>
    </div>
  );
}
