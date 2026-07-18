import type { PhotoStrip } from '@types';

const DB_NAME = 'hand-puzzle';
const STORE = 'photoStrips';
const LS_KEY = 'hand-puzzle:photoStrips';

type StripRecord = Omit<PhotoStrip, 'id'> & { id?: number };

/**
 * Persists completed photo strips. Prefers IndexedDB; transparently falls back
 * to localStorage (base64 JSON) when IndexedDB is unavailable or errors.
 */
export class StorageService {
  private dbPromise: Promise<IDBDatabase> | null = null;

  private get hasIndexedDb(): boolean {
    return typeof indexedDB !== 'undefined';
  }

  private openDb(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;
    this.dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE, { keyPath: 'id', autoIncrement: true });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    return this.dbPromise;
  }

  async saveStrip(photos: string[]): Promise<void> {
    const record: StripRecord = { timestamp: Date.now(), photos };
    if (!this.hasIndexedDb) {
      this.saveLocal(record);
      return;
    }
    try {
      const db = await this.openDb();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).add(record);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      this.saveLocal(record);
    }
  }

  async getStrips(): Promise<PhotoStrip[]> {
    if (!this.hasIndexedDb) return this.getLocal();
    try {
      const db = await this.openDb();
      return await new Promise<PhotoStrip[]>((resolve, reject) => {
        const tx = db.transaction(STORE, 'readonly');
        const request = tx.objectStore(STORE).getAll();
        request.onsuccess = () => resolve(request.result as PhotoStrip[]);
        request.onerror = () => reject(request.error);
      });
    } catch {
      return this.getLocal();
    }
  }

  async clearStrips(): Promise<void> {
    this.clearLocal();
    if (!this.hasIndexedDb) return;
    try {
      const db = await this.openDb();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // already cleared local; ignore
    }
  }

  // --- localStorage fallback -------------------------------------------------

  private saveLocal(record: StripRecord): void {
    const strips = this.getLocal();
    strips.push({ id: Date.now(), timestamp: record.timestamp, photos: record.photos });
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(strips));
    } catch {
      // quota exceeded — drop silently
    }
  }

  private getLocal(): PhotoStrip[] {
    try {
      const raw = localStorage.getItem(LS_KEY);
      return raw ? (JSON.parse(raw) as PhotoStrip[]) : [];
    } catch {
      return [];
    }
  }

  private clearLocal(): void {
    try {
      localStorage.removeItem(LS_KEY);
    } catch {
      // ignore
    }
  }
}
