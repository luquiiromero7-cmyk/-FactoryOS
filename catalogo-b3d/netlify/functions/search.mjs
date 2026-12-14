import { searchCatalog } from './lib/catalog.mjs';

export default async (req) => {
  const url = new URL(req.url);
  const q = (url.searchParams.get('q') || '').slice(0, 120);
  const category = (url.searchParams.get('cat') || '').slice(0, 40);
  const page = Math.max(1, Math.min(50, Number(url.searchParams.get('page')) || 1));
  try {
    const result = await searchCatalog({ q, category, page });
    return Response.json(result, {
      headers: {
        'Cache-Control': 'public, max-age=300',
        // Caché en el CDN de Netlify por 24 h.
        'Netlify-CDN-Cache-Control': 'public, durable, s-maxage=86400, stale-while-revalidate=3600',
      },
    });
  } catch (err) {
    console.error(err);
    return Response.json({ error: 'No se pudo completar la búsqueda.' }, { status: 500 });
  }
};

export const config = { path: '/api/search' };
