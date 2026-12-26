// ============================================================
// CONSTANTES DE LA APLICACIÓN
// ============================================================

// Nombre y datos de la empresa
export const COMPANY_NAME = 'SERVISUCA';
export const COMPANY_FULL_NAME = 'SERVISUCA - Servicios y Suministro Carruyo';
export const TAGLINE = 'Equipamiento Gastronómico Profesional';
export const FOOTER_TEXT = 'Equipamiento gastronómico profesional';

// Número de WhatsApp por defecto (si la base de datos no responde).
// El número real se edita desde el panel de administración (/admin/ajustes).
export const DEFAULT_WHATSAPP = '+56972299218';

// Dirección pública del sitio
export const SITE_URL = 'https://servisuca.vercel.app';

// Categorías de productos
export const CATEGORIES = [
  'Hornos y Cocción',
  'Refrigeración y Frío',
  'Mobiliario de Acero',
  'Preparación y Procesado',
  'Lavado e Higiene',
  'Otros Equipos',
];

// Etiquetas en español para los valores guardados en la base de datos
export const CONDITION_LABELS = {
  new: 'Nuevo',
  refurbished: 'Reacondicionado',
};

export const STATUS_LABELS = {
  available: 'Disponible',
  reserved: 'Reservado',
  sold: 'Vendido',
};

// Orden de aparición en el catálogo: disponibles primero
export const STATUS_ORDER = {
  available: 0,
  reserved: 1,
  sold: 2,
};

// Máximo de fotos por producto
export const MAX_IMAGES = 6;
