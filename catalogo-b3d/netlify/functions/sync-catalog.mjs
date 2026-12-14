// Función programada: se ejecuta una vez por día (Netlify Scheduled Functions).
import { syncCatalog } from './lib/catalog.mjs';

export default async () => {
  const result = await syncCatalog();
  console.log('[sync-catalog]', JSON.stringify(result));
  return Response.json(result);
};

export const config = { schedule: '@daily' };
