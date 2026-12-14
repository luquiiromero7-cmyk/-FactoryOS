// Página interna de B3D para sumar modelos reales de MakerWorld al catálogo.
// No es pública en el menú: se entra por #/curar. Publicar requiere la clave
// CURATOR_KEY configurada en Netlify.
//
// Flujo legal y gratuito: una persona de B3D navega MakerWorld normalmente,
// elige un modelo cuya licencia lo permita y toca el botón "＋ Agregar a B3D"
// (favorito del navegador). Se guarda el enlace, el nombre y la DIRECCIÓN de la
// imagen original: el catálogo la muestra desde MakerWorld, con atribución y
// enlace, sin copiarla ni volver a publicarla.
import { esc } from '../lib/dom.js';
import { CATEGORIES } from '../data/categories.js';
import { parseMakerworldUrl } from '../data/search.js';
import { cardHtml } from './components.js';

const KEY_STORAGE = 'b3d:curator-key';
const LICENSES = [
  ['comercial', 'Permite uso comercial', 'La licencia del modelo permite fabricarlo para vender (o el autor dio permiso).'],
  ['consultar', 'A confirmar con el autor', 'Se muestra, pero B3D confirma el permiso antes de fabricar para vender.'],
  ['personal', 'Solo uso personal / no comercial', 'Solo se puede fabricar para el uso personal del cliente. Revisar caso por caso.'],
];

const getKey = () => { try { return localStorage.getItem(KEY_STORAGE) || ''; } catch { return ''; } };
const setKey = (v) => { try { localStorage.setItem(KEY_STORAGE, v); } catch { /* sin almacenamiento */ } };

export function bookmarkletCode(origin) {
  const fn = `(()=>{const q=s=>document.querySelector(s);const m=n=>(q('meta[property="'+n+'"]')||q('meta[name="'+n+'"]')||{}).content||'';const u=location.href.split('?')[0];if(!/makerworld\\.com/.test(location.host)||!/\\/models\\/\\d+/.test(u)){alert('Abrí primero la página de un modelo de MakerWorld.');return}const im=[m('og:image')].concat([].slice.call(document.images).filter(i=>/bblmw\\.com/.test(i.currentSrc||i.src)&&i.naturalWidth>=300).map(i=>i.currentSrc||i.src)).filter(Boolean);const d={u:u,t:(m('og:title')||document.title).replace(/\\s*[|\\-–]\\s*MakerWorld.*$/i,''),i:Array.from(new Set(im)).slice(0,8),x:m('og:description').slice(0,400),a:m('author')};window.open('${origin}/#/curar?d='+encodeURIComponent(JSON.stringify(d)),'_blank')})()`;
  return `javascript:${encodeURIComponent(fn)}`;
}

function readIncoming(params) {
  try {
    const d = JSON.parse(params.get('d') || 'null');
    if (!d) return null;
    return { makerworldUrl: d.u || '', title: d.t || '', images: Array.isArray(d.i) ? d.i : [], description: d.x || '', author: d.a || '' };
  } catch {
    return null;
  }
}

export async function renderCurate(main, params) {
  const incoming = readIncoming(params) || {};
  const origin = location.origin;
  const hasApi = await fetch('/api/curated', { headers: { Accept: 'application/json' } })
    .then((r) => r.ok && (r.headers.get('content-type') || '').includes('json'))
    .catch(() => false);

  main.innerHTML = `
  <div class="wrap curate">
    <div class="results-head"><h1>Agregar modelos reales</h1><p>Uso interno de Casa B3D. Los modelos que publiques acá reemplazan a los de demostración.</p></div>
    ${hasApi ? '' : '<div class="notice"><span class="notice__tag">AVISO</span><span>Esta función necesita el sitio publicado en Netlify (o <code>npm start</code> en local). En esta vista previa no se puede guardar.</span></div>'}

    <section class="cbox">
      <h2>1 · Botón para tu navegador <span class="hint">(una sola vez, en la computadora)</span></h2>
      <p>Arrastrá este botón a la barra de favoritos. Después, cuando estés viendo un modelo en MakerWorld, tocalo: se abre esta página con el enlace, el nombre y la imagen ya cargados.</p>
      <p><a class="btn btn--primary bookmarklet" href="${esc(bookmarkletCode(origin))}" onclick="event.preventDefault();alert('Arrastrá este botón a la barra de favoritos.')">＋ Agregar a B3D</a></p>
      <p class="hint">Sin el botón también funciona: pegá el enlace del modelo y, en MakerWorld, hacé clic derecho sobre la foto → “Copiar dirección de imagen”.</p>
    </section>

    <section class="cbox">
      <h2>2 · Datos del modelo</h2>
      <form id="cur-form" novalidate>
        <div class="field" data-field="key" ${getKey() ? 'hidden' : ''}>
          <label for="cf-key">Clave de B3D <span class="req">*</span></label>
          <input class="input" id="cf-key" type="password" autocomplete="current-password" placeholder="La que configuraron en Netlify (CURATOR_KEY)">
        </div>
        <div class="field" data-field="makerworldUrl">
          <label for="cf-url">Enlace del modelo en MakerWorld <span class="req">*</span></label>
          <input class="input" id="cf-url" name="makerworldUrl" type="url" value="${esc(incoming.makerworldUrl || '')}" placeholder="https://makerworld.com/es/models/…">
          <p class="error" id="cerr-makerworldUrl"></p>
        </div>
        <div class="field" data-field="images">
          <label for="cf-img">Dirección de la imagen <span class="req">*</span> <span class="hint">(una por línea; la primera es la principal)</span></label>
          <textarea class="input" id="cf-img" name="images" rows="3" placeholder="https://makerworld.bblmw.com/…">${esc((incoming.images || []).join('\n'))}</textarea>
          <p class="error" id="cerr-images"></p>
        </div>
        <div class="field" data-field="title">
          <label for="cf-title">Nombre para mostrar <span class="req">*</span></label>
          <input class="input" id="cf-title" name="title" maxlength="120" value="${esc(incoming.title || '')}" placeholder="Ej.: Posavasos hexagonal">
          <p class="error" id="cerr-title"></p>
        </div>
        <div class="field">
          <label for="cf-author">Autor original</label>
          <input class="input" id="cf-author" name="author" maxlength="80" value="${esc(incoming.author || '')}" placeholder="Nombre del diseñador en MakerWorld">
        </div>
        <div class="field" data-field="category">
          <label for="cf-cat">Categoría <span class="req">*</span></label>
          <select class="input" id="cf-cat" name="category">
            <option value="">Elegí…</option>
            ${CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}
          </select>
          <p class="error" id="cerr-category"></p>
        </div>
        <fieldset class="field" data-field="license">
          <legend>Licencia del modelo <span class="req">*</span></legend>
          <div class="lic">
            ${LICENSES.map(([v, l, d]) => `<label><input type="radio" name="license" value="${v}"><span><b>${esc(l)}</b><small>${esc(d)}</small></span></label>`).join('')}
          </div>
          <p class="error" id="cerr-license"></p>
        </fieldset>
        <div class="field" data-field="licenseChecked">
          <label class="check"><input type="checkbox" name="licenseChecked"> Revisé la licencia en la página del modelo</label>
          <p class="error" id="cerr-licenseChecked"></p>
        </div>
        <div class="field">
          <label for="cf-desc">Descripción <span class="hint">(opcional, con tus palabras)</span></label>
          <textarea class="input" id="cf-desc" name="description" maxlength="600" rows="2">${esc(incoming.description || '')}</textarea>
        </div>
        <div class="field">
          <label for="cf-tags">Palabras para el buscador <span class="hint">(separadas por coma)</span></label>
          <input class="input" id="cf-tags" name="tags" maxlength="200" placeholder="posavasos, cocina, regalo">
        </div>
        <div class="field">
          <label class="check"><input type="checkbox" name="featured"> Mostrar en Destacados</label>
        </div>
        <div class="cur-preview"><p class="hint">Vista previa</p><div id="cur-card"></div></div>
        <div class="form-foot">
          <button class="btn btn--primary btn--block" type="submit" ${hasApi ? '' : 'disabled'}>Publicar en el catálogo</button>
          <p class="form-note" id="cur-status" aria-live="polite"></p>
        </div>
      </form>
    </section>

    <section class="cbox">
      <h2>Modelos publicados</h2>
      <div id="cur-list"><p class="hint">${hasApi ? 'Cargando…' : 'Disponible en el sitio publicado.'}</p></div>
      ${getKey() ? '<p><button class="btn btn--ghost" type="button" id="cur-logout">Olvidar la clave en este dispositivo</button></p>' : ''}
    </section>
  </div>`;

  const form = main.querySelector('#cur-form');
  const val = () => {
    const fd = new FormData(form);
    return {
      makerworldUrl: String(fd.get('makerworldUrl') || '').trim(),
      images: String(fd.get('images') || '').split(/\s+/).map((s) => s.trim()).filter(Boolean),
      title: String(fd.get('title') || '').trim(),
      author: String(fd.get('author') || '').trim(),
      category: fd.get('category') || '',
      license: fd.get('license') || '',
      licenseChecked: fd.get('licenseChecked') === 'on',
      featured: fd.get('featured') === 'on',
      description: String(fd.get('description') || '').trim(),
      tags: String(fd.get('tags') || '').trim(),
    };
  };
  const preview = () => {
    const v = val();
    const parsed = parseMakerworldUrl(v.makerworldUrl);
    main.querySelector('#cur-card').innerHTML = `<div class="grid grid--one">${cardHtml({
      id: parsed ? `mw-${parsed.id}` : 'preview', isDemo: false, title: v.title || 'Nombre del modelo', description: v.description,
      category: v.category, author: v.author || null, images: v.images.slice(0, 1), makerworldUrl: v.makerworldUrl,
    })}</div>`;
  };
  form.addEventListener('input', preview);
  form.querySelector('#cf-url').addEventListener('change', (e) => {
    const p = parseMakerworldUrl(e.target.value);
    const t = form.querySelector('#cf-title');
    if (p && !t.value) t.value = p.suggestedTitle;
    preview();
  });
  preview();

  const status = main.querySelector('#cur-status');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const keyInput = form.querySelector('#cf-key');
    if (keyInput && keyInput.value.trim()) setKey(keyInput.value.trim());
    const key = getKey();
    form.querySelectorAll('.field').forEach((f) => f.classList.remove('is-invalid'));
    form.querySelectorAll('.error').forEach((p) => { p.textContent = ''; });
    if (!key) {
      form.querySelector('[data-field="key"]').hidden = false;
      status.textContent = 'Ingresá la clave de B3D.';
      return;
    }
    status.textContent = 'Publicando…';
    try {
      const res = await fetch('/api/curated', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-b3d-key': key }, body: JSON.stringify(val()) });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) { setKey(''); form.querySelector('[data-field="key"]').hidden = false; status.textContent = 'La clave no es correcta.'; return; }
      if (!res.ok) {
        for (const [name, msg] of Object.entries(data.errors || {})) {
          form.querySelector(`[data-field="${name}"]`)?.classList.add('is-invalid');
          const p = form.querySelector(`#cerr-${name}`);
          if (p) p.textContent = msg;
        }
        status.textContent = data.error || 'No se pudo publicar.';
        return;
      }
      status.innerHTML = `Publicado ✔ <a href="#/modelo/${esc(data.model.id)}">Ver la ficha</a> · Ya hay ${data.total} modelos reales.`;
      form.reset();
      history.replaceState(history.state, '', '#/curar');
      preview();
      loadList();
    } catch {
      status.textContent = 'Sin conexión con el servidor.';
    }
  });

  main.querySelector('#cur-logout')?.addEventListener('click', () => { setKey(''); location.reload(); });

  async function loadList() {
    if (!hasApi) return;
    const box = main.querySelector('#cur-list');
    const list = await fetch('/api/curated').then((r) => r.json()).catch(() => []);
    if (!list.length) { box.innerHTML = '<p class="hint">Todavía no hay modelos reales. Mientras tanto el catálogo muestra los de demostración.</p>'; return; }
    box.innerHTML = `<ul class="cur-list">${list.map((m) => `<li><img src="${esc(m.images[0])}" alt="" referrerpolicy="no-referrer" data-fallback><a href="#/modelo/${esc(m.id)}">${esc(m.title)}</a><button type="button" class="btn btn--ghost" data-del="${esc(m.id)}">Quitar</button></li>`).join('')}</ul>`;
  }
  main.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-del]');
    if (!b) return;
    const key = getKey();
    if (!key) { status.textContent = 'Ingresá la clave para quitar modelos.'; return; }
    b.disabled = true;
    await fetch(`/api/curated?id=${encodeURIComponent(b.dataset.del)}`, { method: 'DELETE', headers: { 'x-b3d-key': key } });
    loadList();
  });
  loadList();
}
