import { esc, ICONS } from '../lib/dom.js';
import { CATEGORIES, QUICK_SEARCHES } from '../data/categories.js';
import { search } from '../lib/catalog-client.js';
import { gridHtml, demoNotice, categoryThumb, searchFormHtml } from './components.js';

export async function renderHome(main) {
  main.innerHTML = `
  <section class="hero">
    <div class="wrap">
      <span class="eyebrow">Catálogo digital · Fabricación 3D</span>
      <h1>Encontrá lo que estás <em>buscando</em></h1>
      <p class="lead">Explorá miles de posibilidades para fabricar en 3D</p>
      ${searchFormHtml({ id: 'hero-search' })}
      <div class="chips" aria-label="Búsquedas sugeridas">
        ${QUICK_SEARCHES.map((s) => `<a class="chip" href="#/buscar?q=${encodeURIComponent(s)}">${esc(s)}</a>`).join('')}
      </div>
    </div>
  </section>

  <section class="section wrap" aria-labelledby="cats-title">
    <div class="section__head"><h2 class="section__title" id="cats-title">Categorías</h2><a class="section__link" href="#/buscar">Ver todo</a></div>
    <div class="cats">
      ${CATEGORIES.map((c) => `<a class="cat" href="#/buscar?cat=${c.id}" style="--cat-color:${c.color}">
        <img src="${categoryThumb(c)}" alt="" loading="lazy" width="132" height="106"><span>${esc(c.name)}</span></a>`).join('')}
    </div>
  </section>

  <section class="section wrap" aria-labelledby="feat-title">
    <div class="section__head"><h2 class="section__title" id="feat-title">Destacados</h2><a class="section__link" href="#/buscar">Explorar</a></div>
    <div id="featured"><p class="loading">Cargando…</p></div>

    <div class="promo">
      <h2>¿Lo viste en MakerWorld?</h2>
      <p>Pegá el enlace del modelo y pedí tu cotización con el link exacto.</p>
      <a class="btn btn--light" href="#/enlace">${ICONS.link} Cotizar con un enlace</a>
    </div>
  </section>

  <section class="section wrap" aria-labelledby="how-title">
    <div class="section__head"><h2 class="section__title" id="how-title">Cómo funciona</h2></div>
    <div class="steps">
      <div class="step"><div><b>Buscá</b><span>Escribí lo que necesitás o elegí una categoría.</span></div></div>
      <div class="step"><div><b>Elegí</b><span>Abrí el modelo y mirá sus fotos y detalles.</span></div></div>
      <div class="step"><div><b>Cotizá</b><span>Completá cantidad, color y fecha, y envialo por WhatsApp.</span></div></div>
    </div>
  </section>`;

  const res = await search({});
  const feat = res.items.filter((m) => m.featured);
  main.querySelector('#featured').innerHTML = (res.isDemo ? demoNotice() : '') + gridHtml((feat.length ? feat : res.items).slice(0, 12));
}
