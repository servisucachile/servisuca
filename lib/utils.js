// ============================================================
// FUNCIONES DE UTILIDAD
// ============================================================
import { STATUS_ORDER } from './constants';

// Formatea un precio en pesos chilenos: 1250000 -> "$1.250.000"
export function formatCLP(price) {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  }).format(price || 0);
}

// Convierte un nombre de producto en una URL amigable:
// "Horno Convección Industrial" -> "horno-conveccion-industrial"
export function slugify(text) {
  return (text || '')
    .toString()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // quita acentos
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

// Ordena los productos para el catálogo:
// disponibles primero (más recientes arriba), luego reservados, luego vendidos
export function sortProducts(products) {
  return [...(products || [])].sort((a, b) => {
    const orderA = STATUS_ORDER[a.status] ?? 3;
    const orderB = STATUS_ORDER[b.status] ?? 3;
    if (orderA !== orderB) return orderA - orderB;
    return new Date(b.created_at) - new Date(a.created_at);
  });
}

// Genera la URL de WhatsApp con el mensaje predefinido codificado
export function whatsappUrl(number, message) {
  const digits = (number || '').replace(/\D/g, ''); // solo dígitos: +56 9... -> 569...
  const base = `https://wa.me/${digits}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
