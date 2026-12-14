// Caché con vencimiento. En Netlify usa Netlify Blobs (persistente entre
// invocaciones). En local, o si Blobs no está disponible, usa memoria.

export const DAY_MS = 24 * 60 * 60 * 1000;
const memory = new Map();
let storePromise;

async function getBlobStore() {
  if (!storePromise) {
    storePromise = (async () => {
      try {
        const { getStore } = await import('@netlify/blobs');
        const store = getStore('catalogo-b3d');
        await store.get('__ping__'); // falla rápido si no hay contexto de Netlify
        return store;
      } catch {
        return null;
      }
    })();
  }
  return storePromise;
}

export async function cacheGet(key, { maxAgeMs = DAY_MS } = {}) {
  const store = await getBlobStore();
  let entry = memory.get(key);
  if (!entry && store) {
    try {
      entry = await store.get(key, { type: 'json' });
    } catch {
      entry = null;
    }
  }
  if (!entry) return null;
  if (Date.now() - entry.savedAt > maxAgeMs) return null;
  return entry.value;
}

export async function cacheSet(key, value) {
  const entry = { savedAt: Date.now(), value };
  memory.set(key, entry);
  const store = await getBlobStore();
  if (store) {
    try {
      await store.setJSON(key, entry);
    } catch (err) {
      console.warn('[cache] no se pudo guardar en Blobs:', err.message);
    }
  }
}

export const keyFor = (...parts) => parts.map((p) => encodeURIComponent(String(p ?? '').toLowerCase().trim())).join(':');
