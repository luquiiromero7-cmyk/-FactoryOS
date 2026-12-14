// Orquesta proveedores + caché. Lo usan las funciones search, model y sync-catalog.
import * as demo from './providers/demo.mjs';
import * as apify from './providers/apify.mjs';
import { cacheGet, cacheSet, keyFor, DAY_MS } from './cache.mjs';
import { categoryById } from '../../../public/js/data/categories.js';
import { makerworldSearchUrl, searchModels } from '../../../public/js/data/search.js';
import { CATEGORIES } from '../../../public/js/data/categories.js';
import { listCurated } from './curated-store.mjs';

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
  // 1) Modelos reales elegidos por B3D (con imágenes de MakerWorld).
  let curated = [];
  try {
    curated = await listCurated();
  } catch (err) {
    console.error('[catalog] no se pudo leer la curaduría:', err.message);
  }
  const curatedHits = searchModels(curated, { q, category, categories: CATEGORIES });

  // 2) Proveedor externo opcional (desactivado por defecto).
  const provider = activeProvider(env);
  let extra = [];
  let notice = null;
  if (provider !== demo) {
    const cat = categoryById(category);
    const effectiveQ = q || (cat ? cat.keywords[0] : '');
    if (effectiveQ) {
      const key = keyFor('search', provider.name, effectiveQ);
      extra = await cacheGet(key);
      if (!extra) {
        try {
          extra = await provider.search({ q: effectiveQ, limit: 48 }, env);
          await cacheSet(key, extra);
          await cacheItems(extra);
        } catch (err) {
          console.error('[catalog] error del proveedor:', err.message);
          extra = [];
          notice = 'La búsqueda ampliada no respondió.';
        }
      }
    }
  }

  // 3) Demostración: solo mientras no haya modelos reales cargados (o si SHOW_DEMO=true).
  const showDemo = env.SHOW_DEMO === 'true' || curated.length === 0;
  const demoHits = showDemo ? await demo.search({ q, category }) : [];

  const seen = new Set();
  const items = [...curatedHits, ...extra, ...demoHits].filter((m) => (seen.has(m.id) ? false : seen.add(m.id)));
  const realCount = curatedHits.length + extra.length;
  const source = realCount && demoHits.length ? 'mixed' : realCount ? 'makerworld' : 'demo';

  const total = items.length;
  const start = (Math.max(1, page) - 1) * pageSize;
  return {
    source,
    isDemo: source === 'demo',
    hasDemo: demoHits.length > 0,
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
  const curated = (await listCurated().catch(() => [])).find((m) => m.id === id);
  if (curated) return curated;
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
