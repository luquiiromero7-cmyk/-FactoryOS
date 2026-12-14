import { getModel } from './lib/catalog.mjs';

export default async (req) => {
  const id = new URL(req.url).searchParams.get('id') || '';
  if (!/^[a-z0-9-]{1,40}$/i.test(id)) return Response.json({ error: 'id inválido' }, { status: 400 });
  const model = await getModel(id);
  if (!model) return Response.json({ error: 'Modelo no encontrado' }, { status: 404 });
  return Response.json(model, { headers: { 'Cache-Control': 'public, max-age=3600' } });
};

export const config = { path: '/api/model' };
