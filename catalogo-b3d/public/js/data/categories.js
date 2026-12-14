// Categorías visuales del catálogo. Funcionan como filtros; la búsqueda libre
// no se limita a ellas.
export const CATEGORIES = [
  { id: 'hogar', name: 'Hogar y decoración', short: 'Hogar', kind: 'vase', color: '#1BA39C', keywords: ['hogar', 'casa', 'decoracion', 'deco', 'cocina', 'maceta', 'florero', 'posavasos'] },
  { id: 'juguetes', name: 'Juguetes y figuras', short: 'Juguetes', kind: 'dragon', color: '#7B4FD6', keywords: ['juguete', 'figura', 'articulado', 'dragon', 'muñeco', 'chicos'] },
  { id: 'organizacion', name: 'Organización y oficina', short: 'Oficina', kind: 'organizer', color: '#2F6FDE', keywords: ['organizador', 'oficina', 'escritorio', 'soporte', 'cables'] },
  { id: 'herramientas', name: 'Herramientas', short: 'Herramientas', kind: 'wrench', color: '#F28C28', keywords: ['herramienta', 'taller', 'llave', 'calibre', 'medicion'] },
  { id: 'repuestos', name: 'Repuestos y soluciones técnicas', short: 'Repuestos', kind: 'gear', color: '#5E6670', keywords: ['repuesto', 'pieza', 'engranaje', 'perilla', 'tecnico', 'reemplazo'] },
  { id: 'automotor', name: 'Automotor y motocicletas', short: 'Automotor', kind: 'phone', color: '#2B2E35', keywords: ['auto', 'moto', 'automotor', 'vehiculo', 'coche'] },
  { id: 'arquitectura', name: 'Arquitectura y maquetas', short: 'Maquetas', kind: 'house', color: '#C89B6D', keywords: ['arquitectura', 'maqueta', 'edificio', 'casa', 'escala'] },
  { id: 'personalizados', name: 'Accesorios personalizados', short: 'Personalizados', kind: 'keychain', color: '#E31E24', keywords: ['personalizado', 'nombre', 'llavero', 'custom'] },
  { id: 'regalos', name: 'Regalos y merchandising', short: 'Regalos', kind: 'trophy', color: '#F5C518', keywords: ['regalo', 'merchandising', 'merch', 'empresa', 'logo', 'trofeo', 'evento'] },
  { id: 'especiales', name: 'Modelos especiales', short: 'Especiales', kind: 'lamp', color: '#650D16', keywords: ['especial', 'lampara', 'exhibicion', 'mecanismo'] },
];

export const categoryById = (id) => CATEGORIES.find((c) => c.id === id) || null;

// Búsquedas sugeridas (chips rápidos en el inicio).
export const QUICK_SEARCHES = ['Posavasos', 'Macetas', 'Soportes', 'Repuestos', 'Llaveros', 'Organizadores', 'Figuras', 'Auto'];
