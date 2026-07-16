import Image from 'next/image';
import Link from 'next/link';
import { formatCLP, slugify } from '@/lib/utils';
import { CONDITION_LABELS, STATUS_LABELS } from '@/lib/constants';

// Colores de los badges de estado
const STATUS_STYLES = {
  available: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40',
  reserved: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/40',
  sold: 'bg-zinc-500/15 text-zinc-400 border-zinc-500/40',
};

// Tarjeta de producto en el grid del catálogo
export default function ProductCard({ product }) {
  const isAvailable = product.status === 'available';
  const isSold = product.status === 'sold';
  const mainImage = product.images?.[0];

  return (
    <Link
      href={`/producto/${slugify(product.name)}`}
      className={`group rounded-xl overflow-hidden border border-zinc-800 bg-zinc-900 hover:border-amber-500/50 transition-all ${
        !isAvailable ? 'opacity-50 grayscale-[60%]' : ''
      }`}
    >
      {/* Foto principal */}
      <div className="relative aspect-[4/3] bg-zinc-800">
        {mainImage ? (
          <Image
            src={mainImage}
            alt={product.name}
            fill
            loading="lazy"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-zinc-600 text-sm">
            Sin foto
          </div>
        )}

        {/* Badge de estado (esquina superior izquierda) */}
        <span
          className={`absolute top-2 left-2 rounded-full border px-2.5 py-0.5 text-xs font-semibold backdrop-blur ${STATUS_STYLES[product.status]}`}
        >
          {STATUS_LABELS[product.status]}
        </span>

        {/* Badge de condición (esquina superior derecha) */}
        <span
          className={`absolute top-2 right-2 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            product.condition === 'new'
              ? 'bg-sky-500/90 text-white'
              : 'bg-amber-500/90 text-zinc-950'
          }`}
        >
          {CONDITION_LABELS[product.condition]}
        </span>

        {/* Indicador de urgencia: solo en productos disponibles */}
        {isAvailable && (
          <span className="absolute bottom-2 left-2 rounded bg-red-600 px-2 py-0.5 text-xs font-bold text-white uppercase tracking-wide">
            ⚡ Última unidad
          </span>
        )}
        {isSold && (
          <div className="absolute inset-0 flex items-center justify-center bg-zinc-950/40">
            <span className="rounded bg-zinc-800 px-3 py-1 text-sm font-bold text-zinc-300 uppercase tracking-widest -rotate-6">
              Vendido
            </span>
          </div>
        )}
      </div>

      {/* Datos del producto */}
      <div className="p-4">
        <p className="text-xs text-amber-500/80 font-medium">{product.category}</p>
        <h2 className="mt-0.5 font-semibold text-white leading-snug line-clamp-2">
          {product.name}
        </h2>
        <p className="mt-2 text-lg font-bold text-amber-400">
          {formatCLP(product.price)}
        </p>
      </div>
    </Link>
  );
}
