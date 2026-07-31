/**
 * Lostland — journal audio store (IndexedDB, one clip per day).
 *
 * The journal is DELIBERATELY separate from the counting microphone: counting
 * audio is analysed as raw loudness numbers and never retained, while a
 * journal clip only exists because the user pressed Record. Clips are blobs,
 * so they live in IndexedDB (localStorage would blow its quota); the journal
 * TEXT rides along with the day's practice record instead.
 *
 * Pure browser helper — no React (logic stays out of components).
 */

const DB_NAME = 'lostland-journal';
const STORE = 'clips';

function openDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    try {
      if (typeof indexedDB === 'undefined') return resolve(null);
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

/** Save (or replace) the day's journal clip. */
export async function saveJournalClip(dateKey: string, blob: Blob): Promise<void> {
  const db = await openDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(blob, dateKey);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
  db.close();
}

/** Load the day's journal clip (null when there isn't one). */
export async function loadJournalClip(dateKey: string): Promise<Blob | null> {
  const db = await openDb();
  if (!db) return null;
  const blob = await new Promise<Blob | null>((resolve) => {
    try {
      const req = db.transaction(STORE, 'readonly').objectStore(STORE).get(dateKey);
      req.onsuccess = () => resolve((req.result as Blob) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  db.close();
  return blob;
}

/** Delete the day's journal clip. */
export async function deleteJournalClip(dateKey: string): Promise<void> {
  const db = await openDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).delete(dateKey);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
  db.close();
}
