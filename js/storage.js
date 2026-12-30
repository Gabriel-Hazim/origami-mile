/* Almacenamiento seguro — IndexedDB (fotos, proyectos y canciones) + localStorage resiliente */
window.MileStorage = (function () {
  const DB_NAME = 'MileNovaDB';
  const DB_VERSION = 2;
  const STORE_PHOTOS = 'photos';
  const STORE_ACH_PHOTOS = 'ach_photos';
  const STORE_TRACKS = 'tracks';
  const AUDIO_EXT_RE = /\.(mp3|m4a|wav|ogg|aac|flac|opus|webm)$/i;

  let dbPromise = null;
  const memoryFallback = {
    photos: [],
    ach_photos: [],
    tracks: []
  };

  function safeJsonGet(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return fallback;
      const parsed = JSON.parse(raw);
      return parsed === null || parsed === undefined ? fallback : parsed;
    } catch (_err) {
      return fallback;
    }
  }

  function safeJsonSet(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return { ok: true, error: null };
    } catch (err) {
      return { ok: false, error: err && err.name ? err.name : 'StorageError' };
    }
  }

  function safeArrayGet(key, fallback) {
    const val = safeJsonGet(key, fallback);
    return Array.isArray(val) ? val : fallback;
  }

  function isValidAudioFile(file) {
    if (!file) return false;
    const type = (file.type || '').toLowerCase();
    const name = (file.name || '').toLowerCase();
    if (type.startsWith('audio/')) return true;
    if (type === '' || type === 'application/octet-stream') {
      return AUDIO_EXT_RE.test(name);
    }
    return false;
  }

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve) => {
      if (!('indexedDB' in window)) {
        resolve(null);
        return;
      }
      try {
        const req = window.indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = (ev) => {
          const db = ev.target.result;
          if (!db.objectStoreNames.contains(STORE_PHOTOS)) {
            db.createObjectStore(STORE_PHOTOS, { keyPath: 'id' });
          }
          if (!db.objectStoreNames.contains(STORE_ACH_PHOTOS)) {
            db.createObjectStore(STORE_ACH_PHOTOS, { keyPath: 'id' });
          }
          if (!db.objectStoreNames.contains(STORE_TRACKS)) {
            db.createObjectStore(STORE_TRACKS, { keyPath: 'id' });
          }
        };
        req.onsuccess = () => {
          const db = req.result;
          db.onversionchange = () => {
            try { db.close(); } catch (_err) {}
            dbPromise = null;
          };
          db.onclose = () => { dbPromise = null; };
          resolve(db);
        };
        req.onerror = () => {
          dbPromise = null;
          resolve(null);
        };
        req.onblocked = () => {
          dbPromise = null;
          resolve(null);
        };
      } catch (_err) {
        dbPromise = null;
        resolve(null);
      }
    });
    return dbPromise;
  }

  function mergeRecords(dbItems, memItems) {
    const map = new Map();
    for (const item of (Array.isArray(dbItems) ? dbItems : [])) {
      if (item && item.id) map.set(item.id, item);
    }
    for (const item of (Array.isArray(memItems) ? memItems : [])) {
      if (item && item.id && !map.has(item.id)) map.set(item.id, item);
    }
    return Array.from(map.values());
  }

  async function putRecord(storeName, record) {
    const db = await openDB();
    if (!db) {
      const memItem = Object.assign({}, record, { volatile: true });
      memoryFallback[storeName] = memoryFallback[storeName].filter((x) => x.id !== record.id);
      memoryFallback[storeName].push(memItem);
      return { ok: false, mode: 'memory', error: 'IndexedDBUnavailable', record: memItem };
    }
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        store.put(record);
        tx.oncomplete = () => {
          memoryFallback[storeName] = memoryFallback[storeName].filter((x) => x.id !== record.id);
          resolve({ ok: true, mode: 'indexeddb', error: null, record });
        };
        const onFail = (ev) => {
          const err = (ev && ev.target && ev.target.error) || tx.error;
          const errName = err && err.name ? err.name : 'IDBWriteError';
          const memItem = Object.assign({}, record, { volatile: true });
          memoryFallback[storeName] = memoryFallback[storeName].filter((x) => x.id !== record.id);
          memoryFallback[storeName].push(memItem);
          resolve({ ok: false, mode: 'memory', error: errName, record: memItem });
        };
        tx.onerror = onFail;
        tx.onabort = onFail;
      } catch (err) {
        const memItem = Object.assign({}, record, { volatile: true });
        memoryFallback[storeName] = memoryFallback[storeName].filter((x) => x.id !== record.id);
        memoryFallback[storeName].push(memItem);
        resolve({ ok: false, mode: 'memory', error: err && err.name ? err.name : 'IDBWriteError', record: memItem });
      }
    });
  }

  async function getAllRecords(storeName) {
    const db = await openDB();
    if (!db) return mergeRecords([], memoryFallback[storeName]);
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(storeName, 'readonly');
        const req = tx.objectStore(storeName).getAll();
        req.onsuccess = () => resolve(mergeRecords(req.result, memoryFallback[storeName]));
        req.onerror = () => resolve(mergeRecords([], memoryFallback[storeName]));
      } catch (_err) {
        resolve(mergeRecords([], memoryFallback[storeName]));
      }
    });
  }

  async function deleteRecord(storeName, id) {
    memoryFallback[storeName] = memoryFallback[storeName].filter((x) => x.id !== id);
    const db = await openDB();
    if (!db) return { ok: true, mode: 'memory' };
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).delete(id);
        tx.oncomplete = () => resolve({ ok: true, mode: 'indexeddb' });
        tx.onerror = () => resolve({ ok: false, mode: 'indexeddb' });
        tx.onabort = () => resolve({ ok: false, mode: 'indexeddb' });
      } catch (_err) {
        resolve({ ok: false, mode: 'memory' });
      }
    });
  }

  function resizeImageToDataUrl(file, maxEdge) {
    const limit = maxEdge || 720;
    return new Promise((resolve, reject) => {
      const objUrl = URL.createObjectURL(file);
      const img = new Image();
      const cleanup = () => { try { URL.revokeObjectURL(objUrl); } catch (_err) {} };
      img.onerror = () => {
        cleanup();
        reject(new Error('El archivo no parece ser una imagen válida.'));
      };
      img.onload = () => {
        cleanup();
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        if (!w || !h) {
          reject(new Error('Imagen vacía o dañada.'));
          return;
        }
        const scale = Math.min(1, limit / Math.max(w, h));
        const tw = Math.max(1, Math.round(w * scale));
        const th = Math.max(1, Math.round(h * scale));
        const c = document.createElement('canvas');
        c.width = tw;
        c.height = th;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#EFF8F5';
        ctx.fillRect(0, 0, tw, th);
        ctx.drawImage(img, 0, 0, tw, th);
        resolve(c.toDataURL('image/jpeg', 0.86));
      };
      img.src = objUrl;
    });
  }

  return {
    STORE_PHOTOS,
    STORE_ACH_PHOTOS,
    STORE_TRACKS,
    safeJsonGet,
    safeJsonSet,
    safeArrayGet,
    isValidAudioFile,
    mergeRecords,
    putPhoto: (rec) => putRecord(STORE_PHOTOS, rec),
    getPhotos: () => getAllRecords(STORE_PHOTOS),
    deletePhoto: (id) => deleteRecord(STORE_PHOTOS, id),
    putAchPhoto: (rec) => putRecord(STORE_ACH_PHOTOS, rec),
    getAchPhotos: () => getAllRecords(STORE_ACH_PHOTOS),
    deleteAchPhoto: (id) => deleteRecord(STORE_ACH_PHOTOS, id),
    putTrack: (rec) => putRecord(STORE_TRACKS, rec),
    getTracks: () => getAllRecords(STORE_TRACKS),
    deleteTrack: (id) => deleteRecord(STORE_TRACKS, id),
    resizeImageToDataUrl
  };
})();
