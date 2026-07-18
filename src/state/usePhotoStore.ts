import { create } from 'zustand';
import type { PhotoStrip } from '@types';

const STRIP_SIZE = 3;

interface PhotoStoreState {
  /** Photos in the in-progress strip (data URLs, 0..3). */
  currentPhotos: string[];
  /** Strips persisted to storage. */
  savedStrips: PhotoStrip[];
  /** Photos shown in the modal, or null when closed. */
  modalPhotos: string[] | null;
}

interface PhotoStoreActions {
  addPhoto: (dataURL: string) => void;
  setSavedStrips: (strips: PhotoStrip[]) => void;
  startNewStrip: () => void;
  openModal: (photos: string[]) => void;
  closeModal: () => void;
  reset: () => void;
}

export type PhotoStore = PhotoStoreState & PhotoStoreActions;

const initialState: PhotoStoreState = {
  currentPhotos: [],
  savedStrips: [],
  modalPhotos: null,
};

/** Photo-strip state (current strip, saved strips, modal). */
export const usePhotoStore = create<PhotoStore>((set) => ({
  ...initialState,
  addPhoto: (dataURL) =>
    set((s) => ({ currentPhotos: [...s.currentPhotos, dataURL].slice(0, STRIP_SIZE) })),
  setSavedStrips: (savedStrips) => set({ savedStrips }),
  startNewStrip: () => set({ currentPhotos: [] }),
  openModal: (photos) => set({ modalPhotos: photos }),
  closeModal: () => set({ modalPhotos: null }),
  reset: () => set({ ...initialState }),
}));

export const STRIP_CAPACITY = STRIP_SIZE;

/* --- Selectors ------------------------------------------------------------ */
export const selectCurrentPhotos = (s: PhotoStore): string[] => s.currentPhotos;
export const selectSavedStrips = (s: PhotoStore): PhotoStrip[] => s.savedStrips;
export const selectModalPhotos = (s: PhotoStore): string[] | null => s.modalPhotos;
