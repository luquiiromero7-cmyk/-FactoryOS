// Orquesta proveedores + caché. Lo usan las funciones search, model y sync-catalog.
import * as demo from './providers/demo.mjs';
import * as apify from './providers/apify.mjs';
import { cacheGet, cacheSet, keyFor, DAY_MS } from './cache.mjs';
import { categoryById } from '../../../public/js/data/categories.js';
import { makerworldSearchUrl } from '../../../public/js/data/search.js';

const PROVIDERS = { demo, apify };

export function activeProvider(env = process.env) {
  const wanted = (env.CATALOG_PROVIDER || 'demo').toLowerCase();
  const p = PROVIDERS[wanted];
  return p && p.isConfigured(env) ? p : demo;
}

async function cacheItems(items) {
  await Promise.all(items.filter((m) => !m.isDemo).map((m) => cacheSet(keyFor('item', m.id), m)));
}

export async function searchCatalog({ q = '', category = '', page = 1, pageSize = 24 } = {}, env = process.env) {
  const provider = activeProvider(env);
  let items;
  let source = provider.name;
  let notice = null;

  if (provider === demo) {
    items = await demo.search({ q, category });
  } else {
    // Con fuente real, una categoría sin texto se busca por su palabra clave principal.
    const cat = categoryById(category);
    const effectiveQ = q || (cat ? cat.keywords[0] : '');
    if (!effectiveQ) {
      items = (await cacheGet(keyFor('featured'), { maxAgeMs: 2 * DAY_MS })) || [];
      if (!items.length) { items = await demo.search({}); source = 'demo'; }
    } else {
      const key = keyFor('search', provider.name, effectiveQ);
      items = await cacheGet(key);
      if (!items) {
        try {
          items = await provider.search({ q: effectiveQ, limit: 48 }, env);
          await cacheSet(key, items);
          await cacheItems(items);
        } catch (err) {
          console.error('[catalog] error del proveedor, se usa demo:', err.message);
          items = await demo.search({ q, category });
          source = 'demo';
          notice = 'La conexión con MakerWorld no respondió. Se muestran modelos de demostración.';
        }
      }
    }
  }

  const total = items.length;
  const start = (Math.max(1, page) - 1) * pageSize;
  return {
    source,
    isDemo: source === 'demo',
    query: q,
    category,
    total,
    page,
    pageSize,
    items: items.slice(start, start + pageSize),
    makerworldSearchUrl: q ? makerworldSearchUrl(q) : null,
    notice,
  };
}

export async function getModel(id) {
  if (String(id).startsWith('demo-')) return demo.getById(id);
  return cacheGet(keyFor('item', id), { maxAgeMs: 7 * DAY_MS });
}

/** Sincronización diaria: refresca destacados y búsquedas frecuentes. */
export async function syncCatalog(env = process.env) {
  const provider = activeProvider(env);
  if (provider === demo) return { provider: 'demo', synced: 0, message: 'Sin fuente real configurada: nada para sincronizar.' };
  const queries = (env.SYNC_QUERIES || 'posavasos,maceta,soporte celular,organizador,dragon articulado,llavero,repuesto,herramienta,auto,maqueta')
    .split(',').map((s) => s.trim()).filter(Boolean);
  const featured = [];
  let synced = 0;
  for (const q of queries) {
    try {
      const items = await provider.search({ q, limit: 24 }, env);
      await cacheSet(keyFor('search', provider.name, q), items);
      await cacheItems(items);
      featured.push(...items.slice(0, 3));
      synced += items.length;
    } catch (err) {
      console.error(`[sync] "${q}" falló:`, err.message);
    }
  }
  if (featured.length) await cacheSet(keyFor('featured'), featured);
  return { provider: provider.name, synced, queries: queries.length };
}
