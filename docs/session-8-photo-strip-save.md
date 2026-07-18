# Session 8 — Photo Strip & Save System

Completed puzzles are saved as photos, collected into strips of 3, persisted to
IndexedDB, previewed in a modal, and downloadable as a photo-booth PNG.

## Save flow (fist-hold)

```
puzzle complete → StatusBar "MAKE A FIST TO SAVE"
hold a fist ~1s (usePhotoSave)
   → assemblePieces(9) → solved image → toDataURL
   → usePhotoStore.addPhoto           (strip counter N/3)
   → useEffectStore.startShatter()    (shatter + "SAVING...")
   when the strip hits 3 photos:
   → StorageService.saveStrip(photos) (IndexedDB, else localStorage)
   → PhotoStripModal opens with the 3 photos, new strip starts
```

The fist now drives **both** the save (Session 8) and the shatter (Session 7):
`usePhotoSave` replaced `useShatterTrigger`.

## Files

| File | Role |
| --- | --- |
| `src/types/photo.ts` | `PhotoStrip { id, timestamp, photos }` |
| `src/services/StorageService.ts` | `saveStrip` / `getStrips` / `clearStrips` — IndexedDB + localStorage fallback |
| `src/services/DownloadService.ts` | `generateStripImage(photos)` (vertical composite) + `download(blob, name)` |
| `src/services/ImageProcessingService.ts` | + `assemblePieces` (reassemble solved puzzle) |
| `src/state/usePhotoStore.ts` | `currentPhotos`, `savedStrips`, `modalPhotos` + actions |
| `src/hooks/usePhotoSave.ts` | fist-hold → save → shatter |
| `src/components/PhotoBooth/PhotoStrip.tsx` | right sidebar: counter + thumbnails |
| `src/components/PhotoBooth/ActionButtons.tsx` | DOWNLOAD STRIP / DOWNLOAD VIDEO (future) / RESET ALL |
| `src/components/PhotoBooth/PhotoStripModal.tsx` | fullscreen strip preview + DOWNLOAD / CLOSE |

## Storage

- **IndexedDB** `hand-puzzle` → store `photoStrips` (keyPath `id`, autoIncrement).
  Records: `{ timestamp, photos: string[] }` (data URLs).
- **Fallback:** `localStorage` JSON under `hand-puzzle:photoStrips` when
  IndexedDB is unavailable or throws (quota errors are swallowed).

## Download

`generateStripImage` loads the 3 data URLs, stacks them vertically on a dark
canvas with white borders and `DD.MM.YYYY — #NN` labels, and returns a PNG blob.
Filename: `photostrip_YYYYMMDD_NNN.png`.

## Notes

- The saved "photo" is the **reassembled solved puzzle** (`assemblePieces` places
  each piece at `piece.id`), i.e. the original cropped grayscale image.
- The modal opens over the shatter (its dark overlay covers it); on the 1st/2nd
  puzzle the shatter plays fully, on the 3rd the strip modal takes focus.
- `RESET ALL` clears storage + photo state + the puzzle.
- Bundle is still ~870 kB (three.js) — Session 10 can code-split.
