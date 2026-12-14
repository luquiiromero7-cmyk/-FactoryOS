// ─────────────────────────────────────────────────────────────────────────────
// Proveedor MakerWorld vía Apify (servicio de terceros, de pago).
//
// MakerWorld no publica una API oficial. Apify ofrece "actors" de terceros que
// leen datos públicos de MakerWorld. Este adaptador llama al endpoint
// documentado de Apify "run-sync-get-dataset-items":
//   POST https://api.apify.com/v2/acts/{actorId}/run-sync-get-dataset-items
//
// ⚠️ PENDIENTE DE VERIFICAR antes de activarlo: el formato de entrada y salida
// depende del actor elegido y no pudo comprobarse desde el entorno de desarrollo.
// Por eso la entrada es configurable (APIFY_INPUT_TEMPLATE) y la salida se
// normaliza de forma defensiva. Los ítems sin enlace a MakerWorld se descartan:
// nunca se muestran resultados "reales" sin su URL original.
//
// Variables de entorno (solo en Netlify, nunca en el frontend):
//   APIFY_TOKEN           token privado de Apify
//   APIFY_ACTOR_ID        p. ej. "usuario/nombre-del-actor"
//   APIFY_INPUT_TEMPLATE  JSON con {{query}} y {{limit}}. Ej: {"keyword":"{{query}}","maxItems":{{limit}}}
// ─────────────────────────────────────────────────────────────────────────────

export const name = 'apify';

export const isConfigured = (env = process.env) => Boolean(env.APIFY_TOKEN && env.APIFY_ACTOR_ID);

const DEFAULT_TEMPLATE = '{"keyword":"{{query}}","maxItems":{{limit}}}';

export function buildInput(query, limit, template = process.env.APIFY_INPUT_TEMPLATE || DEFAULT_TEMPLATE) {
  const filled = template
    .replace(/\{\{query\}\}/g, JSON.stringify(String(query)).slice(1, -1))
    .replace(/\{\{limit\}\}/g, String(Number(limit) || 24));
  return JSON.parse(filled);
}

const first = (obj, keys) => {
  for (const k of keys) {
    const v = k.split('.').reduce((o, part) => (o == null ? undefined : o[part]), obj);
    if (v != null && v !== '') return v;
  }
  return undefined;
};

/** Convierte un ítem de Apify (formato variable) al formato del catálogo. */
export function normalizeItem(item) {
  let url = first(item, ['url', 'modelUrl', 'link', 'pageUrl', 'designUrl']);
  if (typeof url !== 'string' || !/^https:\/\/(www\.)?makerworld\.com\//.test(url)) return null;
  const idMatch = url.match(/\/models\/(\d+)/);
  const id = String(first(item, ['id', 'designId', 'modelId']) || (idMatch && idMatch[1]) || '');
  if (!id) return null;
  const cover = first(item, ['cover', 'coverUrl', 'coverImage', 'image', 'imageUrl', 'thumbnail', 'thumbnailUrl']);
  const extra = first(item, ['images', 'pictures', 'designPictures', 'gallery']);
  const images = [cover, ...(Array.isArray(extra) ? extra.map((x) => (typeof x === 'string' ? x : x && (x.url || x.src))) : [])]
    .filter((src) => typeof src === 'string' && /^https:\/\//.test(src));
  const description = String(first(item, ['summary', 'description', 'desc']) || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return {
    id: `mw-${id}`,
    source: 'makerworld',
    isDemo: false,
    title: String(first(item, ['title', 'name', 'designTitle']) || 'Modelo de MakerWorld'),
    description: description.slice(0, 600),
    category: null,
    tags: Array.isArray(item.tags) ? item.tags.slice(0, 12).map(String) : [],
    featured: false,
    author: first(item, ['author', 'authorName', 'creator', 'designer', 'designCreator.name', 'creator.name', 'user.name', 'username']) || null,
    license: first(item, ['license', 'licence', 'licenseName']) || null,
    makerworldUrl: url,
    images: [...new Set(images)].slice(0, 6),
  };
}

export async function search({ q = '', limit = 24 } = {}, env = process.env, fetchImpl = fetch) {
  if (!isConfigured(env)) throw new Error('Apify no está configurado');
  if (!q) return [];
  const actor = env.APIFY_ACTOR_ID.replace('/', '~');
  const endpoint = `https://api.apify.com/v2/acts/${encodeURIComponent(actor)}/run-sync-get-dataset-items?timeout=25`;
  const res = await fetchImpl(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.APIFY_TOKEN}` },
    body: JSON.stringify(buildInput(q, limit, env.APIFY_INPUT_TEMPLATE || DEFAULT_TEMPLATE)),
  });
  if (!res.ok) throw new Error(`Apify respondió ${res.status}`);
  const data = await res.json();
  return (Array.isArray(data) ? data : []).map(normalizeItem).filter(Boolean);
}
