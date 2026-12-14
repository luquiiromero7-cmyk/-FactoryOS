import { DEMO_MODELS } from '../../../../public/js/data/demo-models.js';
import { CATEGORIES } from '../../../../public/js/data/categories.js';
import { searchModels } from '../../../../public/js/data/search.js';

export const name = 'demo';
export const isConfigured = () => true;

export async function search({ q = '', category = '' } = {}) {
  return searchModels(DEMO_MODELS, { q, category, categories: CATEGORIES });
}

export async function getById(id) {
  return DEMO_MODELS.find((m) => m.id === id) || null;
}
