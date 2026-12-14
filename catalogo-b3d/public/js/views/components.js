import { esc, ICONS } from '../lib/dom.js';
import { modelImages, illustrationUrl } from '../lib/illustrations.js';
import { CATEGORIES, categoryById } from '../data/categories.js';

const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 5l7 7-7 7-1.4-1.4 4.6-4.6H4v-2h12.2l-4.6-4.6z"/></svg>';

function avatarHtml(m) {
  if (m.isDemo) return '<span class="avatar avatar--b3d" aria-hidden="true">B3D</span>';
  const name = String(m.author || 'M').trim();
  return `<span class="avatar" aria-hidden="true">${esc(name.charAt(0).toUpperCase())}</span>`;
}

export function cardHtml(m) {
  const img = modelImages(m)[0];
  const cat = categoryById(m.category);
  const who = m.isDemo ? 'Casa B3D · Demo' : (m.author ? `${m.author} · MakerWorld` : 'MakerWorld');
  const href = `#/modelo/${encodeURIComponent(m.id)}`;
  return `<article class="card" data-id="${esc(m.id)}">
    <a class="card__img" href="${href}" tabindex="-1" aria-hidden="true">
      ${m.isDemo ? '<span class="badge" title="Modelo de demostración">DEMO</span>' : ''}
      ${cat ? `<span class="badge badge--src">${esc(cat.short)}</span>` : ''}
      <img src="${esc(img.src)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" width="400" height="400" ${img.illustrative ? '' : 'data-fallback'}>
    </a>
    <div class="card__body">
      <h3 class="card__title"><a href="${href}">${esc(m.title)}</a></h3>
      <p class="card__desc">${esc(m.description)}</p>
      <div class="card__foot">
        <span class="card__author">${avatarHtml(m)}<span>${esc(who)}</span></span>
        <a class="card__quote" href="${href}/cotizar" aria-label="Cotizar ${esc(m.title)}" title="Cotizar">${ARROW}</a>
      </div>
    </div>
  </article>`;
}

export function gridHtml(items, { lead = '' } = {}) {
  return `<div class="grid">${lead}${items.map(cardHtml).join('')}</div>`;
}

export function demoNotice() {
  return `<div class="notice" role="note"><span class="notice__tag">DEMO</span><span><strong>Modelos de demostración.</strong> Las imágenes son ilustrativas y no corresponden a publicaciones de MakerWorld. La conexión con MakerWorld está en preparación.</span></div>`;
}

export function categoryThumb(cat) {
  return illustrationUrl(cat.kind, cat.color, 0);
}

/** Barra horizontal de categorías (estilo pestañas). active: 'home' | '' (todo) | id de categoría */
export function pillsHtml(active, q = '') {
  const withQ = (cat) => {
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    if (cat) p.set('cat', cat);
    return `#/buscar${p.toString() ? `?${p}` : ''}`;
  };
  const pill = (label, href, on, extra = '') => `<a class="pill ${on ? 'is-active' : ''}" href="${href}" aria-current="${on ? 'page' : 'false'}" ${extra}>${label}</a>`;
  return `<nav class="pills" aria-label="Categorías">
    <div class="pills__track">
      ${pill('Para vos', '#/', active === 'home')}
      ${pill('Todo', withQ(''), active === '')}
      ${CATEGORIES.map((c) => pill(esc(c.short), withQ(c.id), active === c.id, `data-cat="${c.id}"`)).join('')}
    </div>
  </nav>`;
}

const SLIDES = [
  { href: '#/buscar', tone: 'bordo', kicker: 'Casa B3D', title: 'Lo encontrás, lo fabricamos', text: 'Elegí un modelo y pedí tu cotización por WhatsApp.', cta: 'Explorar modelos', art: [['dragon', '#E31E24'], ['vase', '#F1F1EF'], ['gear', '#F5C518']] },
  { href: '#/enlace', tone: 'graphite', kicker: 'Desde MakerWorld', title: '¿Lo viste en MakerWorld?', text: 'Pegá el enlace y lo cotizamos con el modelo exacto.', cta: 'Cotizar con un enlace', art: [['phone', '#E31E24'], ['organizer', '#F1F1EF'], ['keychain', '#E31E24']] },
  { href: '#/buscar?cat=regalos', tone: 'red', kicker: 'Empresas y eventos', title: 'Regalos con tu marca', text: 'Llaveros, trofeos y merchandising personalizado.', cta: 'Ver regalos', art: [['trophy', '#F5C518'], ['keychain', '#F1F1EF'], ['coaster', '#2B2E35']] },
];

export function bannerHtml() {
  return `<section class="banner" aria-roledescription="carrusel" aria-label="Novedades de Casa B3D">
    <div class="banner__track" id="banner-track">
      ${SLIDES.map((s, i) => `<a class="slide slide--${s.tone}" href="${s.href}" aria-label="${esc(s.title)}" data-i="${i}">
        <div class="slide__art" aria-hidden="true">
          ${s.art.map(([k, c], j) => `<img class="slide__obj slide__obj--${j}" src="${illustrationUrl(k, c, 0, { bare: true })}" alt="">`).join('')}
        </div>
        <div class="slide__text">
          <span class="slide__kicker">${esc(s.kicker)}</span>
          <strong class="slide__title">${esc(s.title)}</strong>
          <span class="slide__copy">${esc(s.text)}</span>
          <span class="slide__cta">${esc(s.cta)} ${ARROW}</span>
        </div>
      </a>`).join('')}
    </div>
    <div class="banner__dots">${SLIDES.map((_, i) => `<button type="button" aria-label="Mostrar novedad ${i + 1}" aria-current="${i === 0}" data-slide="${i}"></button>`).join('')}</div>
  </section>`;
}

export function setupBanner(root) {
  const track = root.querySelector('#banner-track');
  if (!track) return;
  const dots = [...root.querySelectorAll('[data-slide]')];
  const n = dots.length;
  let idx = 0;
  const go = (i) => { idx = (i + n) % n; track.scrollTo({ left: idx * track.clientWidth, behavior: 'smooth' }); };
  dots.forEach((d) => d.addEventListener('click', () => go(Number(d.dataset.slide))));
  track.addEventListener('scroll', () => {
    idx = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
    dots.forEach((d, i) => d.setAttribute('aria-current', String(i === idx)));
  }, { passive: true });
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let paused = false;
    track.addEventListener('pointerenter', () => { paused = true; });
    track.addEventListener('pointerleave', () => { paused = false; });
    track.addEventListener('touchstart', () => { paused = true; }, { passive: true });
    const timer = setInterval(() => {
      if (!document.body.contains(track)) return clearInterval(timer);
      if (!paused && !document.hidden) go(idx + 1);
    }, 6000);
  }
}

export function searchFormHtml({ value = '', id = 'bigsearch', autofocus = false } = {}) {
  return `<form class="bigsearch" id="${id}" role="search" action="#/buscar">
    ${ICONS.search}
    <label class="sr-only" for="${id}-q">Buscar modelos para fabricar</label>
    <input id="${id}-q" name="q" type="search" value="${esc(value)}" placeholder="Buscá posavasos, macetas, soportes, repuestos…" autocomplete="off" autocapitalize="off" enterkeyhint="search" ${autofocus ? 'autofocus' : ''}>
    <button type="submit" aria-label="Buscar"><span class="bigsearch__label">Buscar</span>${ARROW.replace('<svg ', '<svg class="bigsearch__arrow" ')}</button>
  </form>`;
}

export function sideHtml() {
  const link = (href, label, icon, key) => `<a class="side__link" href="${href}" data-nav="${key}">${icon}<span>${label}</span></a>`;
  const I = {
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 3 10v11h6v-6h6v6h6V10z"/></svg>',
    all: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z"/></svg>',
    link: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.6 13.4a1 1 0 0 1 0-1.4l3.5-3.5a1 1 0 1 1 1.4 1.4L12 13.4a1 1 0 0 1-1.4 0ZM8.5 18.4a3 3 0 0 1-4.2-4.2l3.2-3.2 1.4 1.4-3.2 3.2a1 1 0 0 0 1.4 1.4l3.2-3.2 1.4 1.4-3.2 3.2Zm7.9-5.4-1.4-1.4 3.2-3.2a1 1 0 0 0-1.4-1.4l-3.2 3.2-1.4-1.4 3.2-3.2a3 3 0 0 1 4.2 4.2L16.4 13Z"/></svg>',
  };
  return `<nav class="side__nav">
      ${link('#/', 'Inicio', I.home, 'home')}
      ${link('#/buscar', 'Todos los modelos', I.all, 'all')}
      ${link('#/enlace', 'Cotizar con un enlace', I.link, 'enlace')}
      <p class="side__head">Categorías</p>
      ${CATEGORIES.map((c) => `<a class="side__link side__link--cat" href="#/buscar?cat=${c.id}" data-nav="cat-${c.id}"><img src="${categoryThumb(c)}" alt="" width="28" height="28"><span>${esc(c.name)}</span></a>`).join('')}
    </nav>
    <div class="side__foot">
      <a class="btn btn--primary btn--block side__wa" id="wa-side" href="#" target="_blank" rel="noopener">${ICONS.wa} Escribinos</a>
      <p>Casa B3D · Rosario<br><a href="https://www.instagram.com/casab3d/" target="_blank" rel="noopener">@casab3d</a></p>
    </div>`;
}
