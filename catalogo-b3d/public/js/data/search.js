// Búsqueda de texto tolerante (acentos, mayúsculas, plurales simples).
// Módulo puro: lo usan el navegador y las funciones serverless.

export function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9ñ\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Raíz muy simple para español: "macetas" -> "maceta", "soportes" -> "soporte",
// "organizadores" -> "organizador", "celulares" -> "celular".
export function stem(word) {
  if (word.length > 4 && /(ores|ares|eres|ales|les|nes|res)$/.test(word)) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith('s')) return word.slice(0, -1);
  return word;
}

const STOPWORDS = new Set(['de', 'del', 'la', 'el', 'los', 'las', 'para', 'un', 'una', 'y', 'con', 'en', 'por', 'mi', 'a']);

// Sinónimos frecuentes de clientes -> términos del catálogo.
const SYNONYMS = {
  celu: 'celular', telefono: 'celular', movil: 'celular', iphone: 'celular',
  coche: 'auto', carro: 'auto', vehiculo: 'auto', moto: 'moto',
  planta: 'maceta', plantera: 'maceta', macetero: 'maceta',
  vaso: 'posavaso', portavaso: 'posavaso',
  auricular: 'auricular', headphone: 'auricular',
  repuesto: 'repuesto', pieza: 'repuesto',
  muñeco: 'figura', munieco: 'figura', juguete: 'juguete',
  dragon: 'dragon', florero: 'florero', jarron: 'florero',
};

export function queryTokens(query) {
  return normalize(query)
    .split(' ')
    .filter((t) => t && !STOPWORDS.has(t))
    .map((t) => stem(SYNONYMS[t] || t));
}

function haystack(model, categoryName) {
  return normalize([model.title, model.description, (model.tags || []).join(' '), categoryName, model.author].join(' '));
}

/**
 * Filtra y ordena modelos.
 * @param {Array} models
 * @param {{q?: string, category?: string, categories?: Array}} opts
 */
export function searchModels(models, { q = '', category = '', categories = [] } = {}) {
  const tokens = queryTokens(q);
  const catName = (id) => (categories.find((c) => c.id === id) || {}).name || '';
  const results = [];
  for (const m of models) {
    if (category && m.category !== category) continue;
    if (!tokens.length) {
      results.push({ m, score: m.featured ? 1 : 0 });
      continue;
    }
    const hay = haystack(m, catName(m.category));
    const title = normalize(m.title);
    let score = 0;
    let all = true;
    for (const t of tokens) {
      if (hay.includes(t)) {
        score += title.includes(t) ? 3 : 1;
      } else {
        all = false;
      }
    }
    if (all && score > 0) results.push({ m, score });
  }
  results.sort((a, b) => b.score - a.score);
  return results.map((r) => r.m);
}

// Enlace real a la búsqueda pública de MakerWorld para una palabra clave.
export function makerworldSearchUrl(q) {
  return `https://makerworld.com/es/search/models?keyword=${encodeURIComponent(q || '')}`;
}

// Valida un enlace de modelo de MakerWorld pegado por el cliente.
// Formato habitual: https://makerworld.com/es/models/123456-nombre-del-modelo
export function parseMakerworldUrl(input) {
  let url;
  try {
    url = new URL(String(input || '').trim());
  } catch {
    return null;
  }
  if (!/^(www\.)?makerworld\.com$/i.test(url.hostname)) return null;
  const match = url.pathname.match(/\/models\/(\d+)(?:-([^/?#]*))?/);
  if (!match) return null;
  const slug = decodeURIComponent(match[2] || '').replace(/[-_]+/g, ' ').trim();
  return {
    id: match[1],
    // Se conserva el enlace exacto que pegó el cliente (sin parámetros de rastreo).
    url: cleanUrl(url),
    suggestedTitle: slug ? slug.charAt(0).toUpperCase() + slug.slice(1) : '',
  };
}

function cleanUrl(url) {
  const u = new URL(url.href);
  u.protocol = 'https:';
  for (const key of [...u.searchParams.keys()]) {
    if (/^(utm_|fbclid|gclid|igshid)/i.test(key)) u.searchParams.delete(key);
  }
  return u.href;
}
