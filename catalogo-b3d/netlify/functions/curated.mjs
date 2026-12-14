// /api/curated
//   GET                  → lista pública de modelos elegidos por B3D
//   POST   (con clave)   → agrega o actualiza un modelo
//   DELETE ?id= (clave)  → quita un modelo
// La clave se configura en Netlify como variable CURATOR_KEY (nunca en el código).
import { timingSafeEqual } from 'node:crypto';
import { listCurated, validateCurated, upsertCurated, removeCurated } from './lib/curated-store.mjs';

function authorized(req) {
  const expected = process.env.CURATOR_KEY || '';
  const given = req.headers.get('x-b3d-key') || '';
  if (expected.length < 8 || given.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(given), Buffer.from(expected));
}

export default async (req) => {
  if (req.method === 'GET') {
    return Response.json(await listCurated(), { headers: { 'Cache-Control': 'no-store' } });
  }
  if (!process.env.CURATOR_KEY) return Response.json({ error: 'Falta configurar CURATOR_KEY en Netlify.' }, { status: 503 });
  if (!authorized(req)) return Response.json({ error: 'Clave incorrecta.' }, { status: 401 });

  if (req.method === 'POST') {
    let body;
    try {
      body = await req.json();
    } catch {
      return Response.json({ error: 'Datos inválidos.' }, { status: 400 });
    }
    const result = validateCurated(body);
    if (!result.ok) return Response.json({ error: 'Revisá los datos.', errors: result.errors }, { status: 422 });
    const total = await upsertCurated(result.model);
    return Response.json({ ok: true, model: result.model, total });
  }
  if (req.method === 'DELETE') {
    const id = new URL(req.url).searchParams.get('id') || '';
    if (!/^mw-\d{1,12}$/.test(id)) return Response.json({ error: 'id inválido' }, { status: 400 });
    return Response.json({ ok: await removeCurated(id) });
  }
  return new Response('Método no permitido', { status: 405 });
};

export const config = { path: '/api/curated' };
