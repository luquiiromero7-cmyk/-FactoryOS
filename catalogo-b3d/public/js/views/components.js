import { esc, ICONS } from '../lib/dom.js';
import { modelImages, illustrationUrl } from '../lib/illustrations.js';
import { categoryById } from '../data/categories.js';

export function cardHtml(m) {
  const img = modelImages(m)[0];
  const cat = categoryById(m.category);
  const meta = m.isDemo ? `Demo · ${cat ? cat.short : 'Catálogo'}` : (m.author ? `por ${m.author}` : 'MakerWorld');
  return `<a class="card" href="#/modelo/${encodeURIComponent(m.id)}" data-id="${esc(m.id)}">
    <div class="card__img">
      ${m.isDemo ? '<span class="badge" title="Modelo de demostración">DEMO</span>' : ''}
      <img src="${esc(img.src)}" alt="${esc(m.title)}" loading="lazy" decoding="async" referrerpolicy="no-referrer" width="400" height="400">
    </div>
    <div class="card__body">
      <h3 class="card__title">${esc(m.title)}</h3>
      <p class="card__desc">${esc(m.description)}</p>
      <p class="card__meta">${esc(meta)}</p>
    </div>
  </a>`;
}

export function gridHtml(items) {
  return `<div class="grid">${items.map(cardHtml).join('')}</div>`;
}

export function demoNotice() {
  return `<div class="notice" role="note"><span class="notice__tag">DEMO</span><span><strong>Modelos de demostración.</strong> Las imágenes son ilustrativas y no corresponden a publicaciones de MakerWorld. La conexión con MakerWorld está en preparación.</span></div>`;
}

export function categoryThumb(cat) {
  return illustrationUrl(cat.kind, cat.color, 0);
}

export function searchFormHtml({ value = '', id = 'bigsearch', autofocus = false } = {}) {
  return `<form class="bigsearch" id="${id}" role="search" action="#/buscar">
    ${ICONS.search}
    <label class="sr-only" for="${id}-q">Buscar modelos para fabricar</label>
    <input id="${id}-q" name="q" type="search" value="${esc(value)}" placeholder="Buscá posavasos, macetas, soportes, repuestos…" autocomplete="off" autocapitalize="off" enterkeyhint="search" ${autofocus ? 'autofocus' : ''}>
    <button type="submit" aria-label="Buscar"><span class="bigsearch__label">Buscar</span><svg class="bigsearch__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 5l7 7-7 7-1.4-1.4 4.6-4.6H4v-2h12.2l-4.6-4.6z"/></svg></button>
  </form>`;
}
