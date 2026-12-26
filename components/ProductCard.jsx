import Image from 'next/image';
import Link from 'next/link';
import { brandModel, formatCLP, formatVoltage, slugify } from '@/lib/utils';
import { CONDITION_LABELS, STATUS_LABELS } from '@/lib/constants';

// Colores de los badges de estado (semáforo: verde / amarillo / gris)
const STATUS_STYLES = {
  available: 'bg-emerald-700 text-white border-emerald-700',
  reserved: 'bg-amber-400 text-ink-950 border-amber-400',
  sold: 'bg-ink-700 text-ink-200 border-ink-700',
};

// Tarjeta de producto en el grid del catálogo
export default function ProductCard({ product }) {
  const isAvailable = product.status === 'available';
  const isSold = product.status === 'sold';
  const mainImage = product.images?.[0];
  const specs = [brandModel(product), product.capacity?.trim().replace(/\.$/, ''), formatVoltage(product.voltage)].filter(Boolean);

  return (
    <Link
      href={`/producto/${slugify(product.name)}`}
      className={`group rounded-xl overflow-hidden border border-ink-800 bg-ink-900 hover:border-brand-500 transition-all ${
        !isAvailable ? 'opacity-50 grayscale-[60%]' : ''
      }`}
    >
      {/* Foto principal */}
      <div className="relative aspect-[4/3] bg-ink-800">
        {mainImage ? (
          <Image
            src={mainImage}
            alt={`${product.name.trim()} ${brandModel(product)}`.trim()}
            fill
            loading="lazy"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-ink-500 text-sm">
            Sin foto
          </div>
        )}

        {/* Badge de estado (esquina superior izquierda) */}
        <span
          className={`absolute top-2 left-2 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[product.status]}`}
        >
          {STATUS_LABELS[product.status]}
        </span>

        {/* Badge de condición (esquina superior derecha) */}
        <span
          className={`absolute top-2 right-2 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            product.condition === 'new'
              ? 'bg-brand-400 text-ink-950'
              : 'bg-ink-200 text-ink-900'
          }`}
        >
          {CONDITION_LABELS[product.condition]}
        </span>

        {/* Los reacondicionados son piezas únicas; los nuevos podrían no serlo */}
        {isAvailable && product.condition === 'refurbished' && (
          <span className="absolute bottom-2 left-2 rounded bg-red-600 px-2 py-0.5 text-xs font-bold text-white uppercase tracking-wide">
            ⚡ Última unidad
          </span>
        )}
        {isSold && (
          <div className="absolute inset-0 flex items-center justify-center bg-ink-950/40">
            <span className="rounded bg-ink-800 px-3 py-1 text-sm font-bold text-ink-300 uppercase tracking-widest -rotate-6">
              Vendido
            </span>
          </div>
        )}
      </div>

      {/* Datos del producto */}
      <div className="p-4">
        <p className="text-xs text-brand-400 font-medium">{product.category}</p>
        <h2 className="mt-0.5 font-semibold text-white leading-snug line-clamp-2">
          {product.name}
        </h2>
        {specs.length > 0 && (
          <p className="mt-1 text-sm text-ink-300">{specs.join(' · ')}</p>
        )}
        <div className="mt-2 flex items-center justify-between gap-2">
          <p className="text-lg font-bold text-brand-300">{formatCLP(product.price)}</p>
          <span className="text-sm font-medium text-ink-300 group-hover:text-white">
            Ver fotos y detalles
          </span>
        </div>
      </div>
    </Link>
  );
}
