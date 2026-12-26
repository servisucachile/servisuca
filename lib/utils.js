// ============================================================
// FUNCIONES DE UTILIDAD
// ============================================================
import { SITE_URL, STATUS_ORDER } from './constants';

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

// "220Voltios " -> "220 V"
export function formatVoltage(voltage) {
  return (voltage || '').trim().replace(/(\d+)\s*(voltios|volts?|v)\b/i, '$1 V');
}

// Marca y modelo en una línea, sin aclaraciones: "Torrey M-RW22-2"
export function brandModel(product) {
  const brand = (product.brand || '').replace(/\(.*?\)/g, '');
  return [brand, product.model]
    .map((t) => (t || '').trim())
    .filter(Boolean)
    .join(' ');
}

// Nombre + marca y modelo, sin repetir palabras que el nombre ya trae
export function productTitle(product) {
  const name = product.name.trim();
  const words = name.toLowerCase().split(/\s+/);
  const extra = brandModel(product)
    .split(' ')
    .filter((w) => w && !words.includes(w.toLowerCase()));
  return [name, ...extra].join(' ');
}

export function productUrl(product) {
  return `${SITE_URL}/producto/${slugify(product.name)}`;
}

// Mensaje de WhatsApp de un equipo. Lleva el enlace para que quien
// responde sepa exactamente de qué equipo se trata.
export function productMessage(product, question = '¿Sigue disponible?') {
  const detail = brandModel(product);
  const name = product.name.trim();
  return `Hola, vi este equipo en la página de SERVISUCA: ${name}${
    detail ? ` (${detail})` : ''
  }, ${formatCLP(product.price)}. ${question}\n${productUrl(product)}`;
}

// Texto listo para publicar en grupos, estados o Marketplace
export function shareText(product) {
  const lines = [
    product.name.trim(),
    brandModel(product),
    (product.capacity || '').trim(),
    formatVoltage(product.voltage),
    formatCLP(product.price),
  ].filter(Boolean);
  return `${lines.join('\n')}\n\nFotos y detalles: ${productUrl(product)}`;
}
