import test from 'node:test';
import assert from 'node:assert/strict';
import searchFn from '../netlify/functions/search.mjs';
import modelFn from '../netlify/functions/model.mjs';
import { normalizeItem, buildInput, search as apifySearch } from '../netlify/functions/lib/providers/apify.mjs';
import { activeProvider } from '../netlify/functions/lib/catalog.mjs';

test('/api/search responde con datos demo marcados', async () => {
  const res = await searchFn(new Request('http://x/api/search?q=maceta'));
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.source, 'demo');
  assert.equal(body.isDemo, true);
  assert.ok(body.items.length >= 2);
  assert.match(body.makerworldSearchUrl, /makerworld\.com\/es\/search\/models\?keyword=maceta/);
  assert.match(res.headers.get('netlify-cdn-cache-control'), /s-maxage=86400/);
});

test('/api/search con categoría', async () => {
  const body = await (await searchFn(new Request('http://x/api/search?cat=repuestos'))).json();
  assert.ok(body.items.length && body.items.every((m) => m.category === 'repuestos'));
});

test('/api/model devuelve un modelo demo y 404 si no existe', async () => {
  assert.equal((await modelFn(new Request('http://x/api/model?id=demo-001'))).status, 200);
  assert.equal((await modelFn(new Request('http://x/api/model?id=demo-999'))).status, 404);
  assert.equal((await modelFn(new Request('http://x/api/model?id=<script>'))).status, 400);
});

test('sin credenciales se usa el proveedor demo aunque se pida apify', () => {
  assert.equal(activeProvider({ CATALOG_PROVIDER: 'apify' }).name, 'demo');
  assert.equal(activeProvider({ CATALOG_PROVIDER: 'apify', APIFY_TOKEN: 't', APIFY_ACTOR_ID: 'a/b' }).name, 'apify');
});

test('adaptador Apify: normaliza y descarta ítems sin enlace a MakerWorld', () => {
  const ok = normalizeItem({ id: 555, title: 'Gear', url: 'https://makerworld.com/en/models/555-gear', cover: 'https://cdn.example/c.jpg', designCreator: { name: 'Ana' }, license: 'BY-NC' });
  assert.equal(ok.id, 'mw-555');
  assert.equal(ok.makerworldUrl, 'https://makerworld.com/en/models/555-gear');
  assert.equal(ok.author, 'Ana');
  assert.deepEqual(ok.images, ['https://cdn.example/c.jpg']);
  assert.equal(ok.isDemo, false);
  assert.equal(normalizeItem({ title: 'sin url' }), null);
  assert.equal(normalizeItem({ title: 'otro sitio', url: 'https://example.com/models/1' }), null);
});

test('adaptador Apify: plantilla de entrada escapa la búsqueda', () => {
  assert.deepEqual(buildInput('soporte "pro"', 10, '{"keyword":"{{query}}","maxItems":{{limit}}}'), { keyword: 'soporte "pro"', maxItems: 10 });
});

test('adaptador Apify: llama al endpoint run-sync con el token en el encabezado (fetch simulado)', async () => {
  let called;
  const fakeFetch = async (url, opts) => {
    called = { url, opts };
    return new Response(JSON.stringify([{ id: 1, title: 'A', url: 'https://makerworld.com/en/models/1-a' }]), { status: 200 });
  };
  const items = await apifySearch({ q: 'maceta', limit: 5 }, { APIFY_TOKEN: 'secreto', APIFY_ACTOR_ID: 'user/actor' }, fakeFetch);
  assert.equal(items.length, 1);
  assert.equal(called.url, 'https://api.apify.com/v2/acts/user~actor/run-sync-get-dataset-items?timeout=25');
  assert.equal(called.opts.headers.Authorization, 'Bearer secreto');
  assert.ok(!called.url.includes('secreto'));
});
