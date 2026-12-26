// ============================================================
// PÁGINA INDIVIDUAL DE PRODUCTO
// URL amigable: /producto/nombre-del-producto
// ============================================================
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { fetchProducts, fetchWhatsappNumber } from '@/lib/supabase';
import { formatCLP, slugify, whatsappUrl } from '@/lib/utils';
import { CONDITION_LABELS, STATUS_LABELS } from '@/lib/constants';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Gallery from '@/components/Gallery';
import WhatsAppIcon from '@/components/WhatsAppIcon';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

// Busca el producto cuyo nombre coincide con el slug de la URL.
// Si hay nombres repetidos, gana el más reciente.
async function findProductBySlug(slug) {
  const products = await fetchProducts();
  if (products === null) return undefined; // no se pudo consultar
  const matches = products
    .filter((p) => slugify(p.name) === slug)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  return matches[0] || null;
}

// Meta tags de SEO específicos del producto
export async function generateMetadata({ params }) {
  const product = await findProductBySlug(params.slug);
  if (product === undefined) return { title: 'Catálogo no disponible' };
  if (!product) return { title: 'Producto no encontrado' };
  return {
    title: product.name,
    description: `${product.name}. ${CONDITION_LABELS[product.condition]}, ${formatCLP(product.price)}. ${(product.description || '').slice(0, 150)}`,
    openGraph: {
      title: product.name,
      description: `${CONDITION_LABELS[product.condition]} · ${formatCLP(product.price)}`,
      images: product.images?.[0] ? [product.images[0]] : [],
    },
  };
}

export default async function ProductPage({ params }) {
  const [product, whatsapp] = await Promise.all([
    findProductBySlug(params.slug),
    fetchWhatsappNumber(),
  ]);

  // Si el catálogo no responde, la portada muestra el aviso con WhatsApp
  if (product === undefined) redirect('/');
  if (!product) notFound();

  const isAvailable = product.status === 'available';
  const isSold = product.status === 'sold';

  // Mensaje predefinido de WhatsApp para este producto
  const waMessage = `Hola, estoy interesado en ${product.name}. ¿Está disponible?`;

  // Ficha técnica: solo se muestran los campos que tienen valor
  const specs = [
    ['Marca', product.brand],
    ['Modelo', product.model],
    ['Capacidad', product.capacity],
    ['Voltaje', product.voltage],
  ].filter(([, value]) => value);

  return (
    <div className="min-h-screen flex flex-col">
      <Header whatsapp={whatsapp} />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6">
        {/* Volver al catálogo */}
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-sm text-ink-400 hover:text-brand-300 transition-colors mb-4"
        >
          ← Volver al catálogo
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Galería de fotos */}
          <Gallery images={product.images || []} alt={product.name} />

          {/* Información del producto */}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-brand-400 font-medium">
                {product.category}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                  isAvailable
                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40'
                    : product.status === 'reserved'
                      ? 'bg-amber-500/15 text-amber-400 border-amber-500/40'
                      : 'bg-ink-500/15 text-ink-400 border-ink-500/40'
                }`}
              >
                {STATUS_LABELS[product.status]}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  product.condition === 'new'
                    ? 'bg-brand-400 text-ink-950'
                    : 'bg-ink-200 text-ink-900'
                }`}
              >
                {CONDITION_LABELS[product.condition]}
              </span>
            </div>

            <h1 className="mt-3 text-2xl sm:text-3xl font-bold text-white">
              {product.name}
            </h1>

            <p className="mt-3 text-3xl font-black text-brand-300">
              {formatCLP(product.price)}
            </p>

            {/* Urgencia */}
            {isAvailable && (
              <p className="mt-3 inline-flex items-center gap-2 rounded-lg bg-red-600/10 border border-red-600/30 px-3 py-2 text-sm font-semibold text-red-400">
                ⚡ Última unidad: stock limitado, no se repite
              </p>
            )}
            {product.status === 'reserved' && (
              <p className="mt-3 inline-flex items-center gap-2 rounded-lg bg-amber-600/10 border border-amber-600/30 px-3 py-2 text-sm font-semibold text-amber-400">
                Este equipo está reservado. Consúltanos por equipos similares.
              </p>
            )}
            {isSold && (
              <p className="mt-3 inline-flex items-center gap-2 rounded-lg bg-ink-700/30 border border-ink-700 px-3 py-2 text-sm font-semibold text-ink-400">
                Este equipo ya fue vendido. Consúltanos por equipos similares.
              </p>
            )}

            {/* Botón grande de WhatsApp */}
            <a
              href={whatsappUrl(whatsapp, waMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 transition-colors px-6 py-4 text-lg font-bold text-white shadow-lg shadow-emerald-600/25"
            >
              <WhatsAppIcon className="w-6 h-6" />
              {isAvailable ? 'Consultar por WhatsApp' : 'Consultar equipos similares'}
            </a>
            <p className="mt-2 text-center text-xs text-ink-500">
              Respuesta rápida en horario comercial
            </p>

            {/* Descripción */}
            {product.description && (
              <div className="mt-8">
                <h2 className="text-sm font-bold uppercase tracking-wide text-ink-400">
                  Descripción
                </h2>
                <p className="mt-2 text-ink-200 whitespace-pre-line leading-relaxed">
                  {product.description}
                </p>
              </div>
            )}

            {/* Ficha técnica (solo si hay datos) */}
            {specs.length > 0 && (
              <div className="mt-8">
                <h2 className="text-sm font-bold uppercase tracking-wide text-ink-400">
                  Ficha técnica
                </h2>
                <dl className="mt-2 divide-y divide-ink-800 rounded-xl border border-ink-800 bg-ink-900">
                  {specs.map(([label, value]) => (
                    <div key={label} className="flex justify-between px-4 py-3 text-sm">
                      <dt className="text-ink-400">{label}</dt>
                      <dd className="font-medium text-white text-right">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer whatsapp={whatsapp} />
    </div>
  );
}
