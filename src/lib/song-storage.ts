// The visitor's own song, kept in this browser only.
const DB_NAME = "raviteja-forever-memory-v1";
const STORE = "personal-song";
const KEY = "custom-song";

export type SavedSong = { id: string; name: string; blob: Blob };

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("The song box could not be opened."));
  });
}

function run<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>) {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(STORE, mode);
        const request = action(tx.objectStore(STORE));
        request.onsuccess = () => resolve(request.result);
        request.onerror = () =>
          reject(request.error ?? new Error("The change could not be saved."));
        tx.oncomplete = () => db.close();
        tx.onabort = () => {
          db.close();
          reject(tx.error ?? new Error("The change could not be saved."));
        };
      }),
  );
}

export function loadSong() {
  return run<SavedSong | undefined>("readonly", (store) => store.get(KEY));
}

export async function saveSong(file: File) {
  const record: SavedSong = { id: KEY, name: file.name, blob: file };
  await run("readwrite", (store) => store.put(record));
}

export async function clearSong() {
  await run("readwrite", (store) => store.delete(KEY));
}
