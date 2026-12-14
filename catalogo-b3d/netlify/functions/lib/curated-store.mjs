// Modelos reales elegidos por B3D ("curados"). Se guardan como lista JSON:
//   • En Netlify: Netlify Blobs (gratis, incluido en el plan gratuito).
//   • En local: archivo .data/curated.json.
// Las imágenes NO se copian: se guarda la dirección de la imagen original de
// MakerWorld y el navegador del visitante la muestra desde allí, con atribución
// y enlace al modelo original.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseMakerworldUrl } from '../../../public/js/data/search.js';
import { CATEGORIES } from '../../../public/js/data/categories.js';

const KEY = 'curated-models';
const localFile = () => path.join(process.env.B3D_DATA_DIR || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../.data'), 'curated.json');
let storePromise;

async function blobStore() {
  if (!storePromise) {
    storePromise = (async () => {
      try {
        const { getStore } = await import('@netlify/blobs');
        const store = getStore('catalogo-b3d');
        await store.get('__ping__');
        return store;
      } catch {
        return null;
      }
    })();
  }
  return storePromise;
}

export async function listCurated() {
  const store = await blobStore();
  if (store) return (await store.get(KEY, { type: 'json' })) || [];
  try {
    return JSON.parse(await readFile(localFile(), 'utf8'));
  } catch {
    return [];
  }
}

async function saveAll(list) {
  const store = await blobStore();
  if (store) return store.setJSON(KEY, list);
  await mkdir(path.dirname(localFile()), { recursive: true });
  await writeFile(localFile(), JSON.stringify(list, null, 2));
}

export const LICENSES = {
  comercial: 'Permite uso comercial',
  consultar: 'Uso comercial a confirmar con el autor',
  personal: 'Solo uso personal / no comercial',
};

// Las imágenes se aceptan solo desde los servidores de MakerWorld.
export function isMakerworldImage(src) {
  try {
    const u = new URL(String(src));
    return u.protocol === 'https:' && (/(^|\.)bblmw\.com$/i.test(u.hostname) || /(^|\.)makerworld\.com$/i.test(u.hostname));
  } catch {
    return false;
  }
}

const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

/** Valida y normaliza un modelo enviado desde la página de curaduría. */
export function validateCurated(input) {
  const errors = {};
  const parsed = parseMakerworldUrl(input.makerworldUrl);
  if (!parsed) errors.makerworldUrl = 'Enlace de modelo de MakerWorld inválido.';
  const images = (Array.isArray(input.images) ? input.images : [input.images]).map((s) => clean(s, 600)).filter(Boolean);
  const okImages = [...new Set(images.filter(isMakerworldImage))].slice(0, 8);
  if (!okImages.length) errors.images = 'Falta la imagen (debe ser una dirección de imagen de MakerWorld).';
  const title = clean(input.title, 120);
  if (!title) errors.title = 'Falta el nombre.';
  const category = CATEGORIES.some((c) => c.id === input.category) ? input.category : '';
  if (!category) errors.category = 'Elegí una categoría.';
  const license = Object.keys(LICENSES).includes(input.license) ? input.license : '';
  if (!license) errors.license = 'Indicá la licencia.';
  if (input.licenseChecked !== true) errors.licenseChecked = 'Confirmá que revisaste la licencia.';
  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    model: {
      id: `mw-${parsed.id}`,
      source: 'makerworld',
      isDemo: false,
      curated: true,
      title,
      description: clean(input.description, 600),
      category,
      tags: clean(input.tags, 200).split(/[,;]/).map((t) => t.trim()).filter(Boolean).slice(0, 12),
      featured: Boolean(input.featured),
      author: clean(input.author, 80) || null,
      license: LICENSES[license],
      licenseCode: license,
      makerworldUrl: parsed.url,
      images: okImages,
      addedAt: new Date().toISOString(),
    },
  };
}

export async function upsertCurated(model) {
  const list = await listCurated();
  const i = list.findIndex((m) => m.id === model.id);
  if (i >= 0) list[i] = { ...list[i], ...model, addedAt: list[i].addedAt };
  else list.unshift(model);
  await saveAll(list);
  return list.length;
}

/** Alta en lote (importación de una página de resultados de MakerWorld). */
export async function upsertManyCurated(models) {
  const list = await listCurated();
  const byId = new Map(list.map((m, i) => [m.id, i]));
  const fresh = [];
  for (const model of models) {
    if (byId.has(model.id)) {
      const i = byId.get(model.id);
      list[i] = { ...list[i], ...model, addedAt: list[i].addedAt };
    } else {
      fresh.push(model);
      byId.set(model.id, -1);
    }
  }
  const next = [...fresh, ...list];
  await saveAll(next);
  return { added: fresh.length, total: next.length };
}

export async function removeCurated(id) {
  const list = await listCurated();
  const next = list.filter((m) => m.id !== id);
  await saveAll(next);
  return next.length !== list.length;
}
