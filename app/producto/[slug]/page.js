// ============================================================
// PÁGINA INDIVIDUAL DE PRODUCTO
// URL amigable: /producto/nombre-del-producto
// ============================================================
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { fetchProducts, fetchWhatsappNumber } from '@/lib/supabase';
import {
  brandModel,
  formatCLP,
  formatVoltage,
  productMessage,
  productTitle,
  productUrl,
  shareText,
  slugify,
  sortProducts,
  whatsappUrl,
} from '@/lib/utils';
import { COMPANY_NAME, CONDITION_LABELS, STATUS_LABELS } from '@/lib/constants';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Gallery from '@/components/Gallery';
import ProductCard from '@/components/ProductCard';
import RequestEquipment from '@/components/RequestEquipment';
import ShareButton from '@/components/ShareButton';
import WhatsAppIcon from '@/components/WhatsAppIcon';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

// Dudas típicas antes de comprar un equipo. Cada una abre WhatsApp
// con la pregunta escrita, sin prometer condiciones en la página.
const QUESTIONS = [
  ['¿Puedo verlo funcionando?', '¿Puedo ir a verlo funcionando?'],
  ['¿Hacen despacho?', '¿Hacen despacho y cuánto cuesta a mi comuna?'],
  ['¿Tiene garantía?', '¿Tiene garantía?'],
  ['¿Cómo se paga?', '¿Qué formas de pago tienen?'],
];

// Datos que Google usa para mostrar precio y disponibilidad
function structuredData(product) {
  const available = product.status === 'available';
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name.trim(),
    description: (product.description || '').slice(0, 500),
    image: product.images || [],
    ...(product.brand && {
      brand: { '@type': 'Brand', name: product.brand.replace(/\(.*?\)/g, '').trim() },
    }),
    ...(product.model && { model: product.model.trim() }),
    offers: {
      '@type': 'Offer',
      url: productUrl(product),
      price: product.price,
      priceCurrency: 'CLP',
      availability: `https://schema.org/${available ? 'InStock' : product.status === 'sold' ? 'SoldOut' : 'LimitedAvailability'}`,
      itemCondition: `https://schema.org/${product.condition === 'new' ? 'NewCondition' : 'RefurbishedCondition'}`,
      seller: { '@type': 'Organization', name: COMPANY_NAME },
    },
  };
}

// Busca el producto cuyo nombre coincide con el slug de la URL.
// Si hay nombres repetidos, gana el más reciente.
function findProductBySlug(products, slug) {
  if (products === null) return undefined; // no se pudo consultar
  const matches = products
    .filter((p) => slugify(p.name) === slug)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  return matches[0] || null;
}

// Meta tags de SEO específicos del producto
export async function generateMetadata({ params }) {
  const product = findProductBySlug(await fetchProducts(), params.slug);
  if (product === undefined) return { title: 'Catálogo no disponible' };
  if (!product) return { title: 'Producto no encontrado' };
  return {
    title: productTitle(product),
    alternates: { canonical: `/producto/${params.slug}` },
    description: `${product.name}. ${CONDITION_LABELS[product.condition]}, ${formatCLP(product.price)}. ${(product.description || '').slice(0, 150)}`,
    openGraph: {
      title: product.name,
      description: `${CONDITION_LABELS[product.condition]} · ${formatCLP(product.price)}`,
      images: product.images?.[0] ? [product.images[0]] : [],
    },
  };
}

export default async function ProductPage({ params }) {
  const [products, whatsapp] = await Promise.all([fetchProducts(), fetchWhatsappNumber()]);
  const product = findProductBySlug(products, params.slug);

  // Si el catálogo no responde, la portada muestra el aviso con WhatsApp
  if (product === undefined) redirect('/');
  if (!product) notFound();

  const isAvailable = product.status === 'available';
  const isSold = product.status === 'sold';

  // Mensaje predefinido de WhatsApp para este producto
  const waLink = whatsappUrl(
    whatsapp,
    productMessage(
      product,
      isAvailable ? '¿Sigue disponible?' : '¿Tienen algún equipo similar disponible?'
    )
  );
  const waLabel = isAvailable ? 'Consultar por WhatsApp' : 'Consultar equipos similares';

  // Primer párrafo a la vista; el resto se abre con un toque
  const [intro, ...rest] = (product.description || '').trim().split(/\n\s*\n/);
  const moreDescription = rest.join('\n\n');

  // Otros equipos disponibles: primero los de la misma categoría
  const others = sortProducts(
    products.filter((p) => p.id !== product.id && p.status === 'available')
  )
    .sort((a, b) => (b.category === product.category) - (a.category === product.category))
    .slice(0, 3);

  // Ficha técnica: solo se muestran los campos que tienen valor
  const specs = [
    ['Marca', product.brand],
    ['Modelo', product.model],
    ['Capacidad', product.capacity],
    ['Voltaje', formatVoltage(product.voltage)],
  ].filter(([, value]) => value);

  return (
    <div className="min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData(product)).replace(/</g, '\\u003c'),
        }}
      />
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
            {isAvailable && product.condition === 'refurbished' && (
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
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 hidden w-full items-center justify-center gap-3 lg:flex rounded-xl bg-emerald-700 hover:bg-emerald-600 transition-colors px-6 py-4 text-lg font-bold text-white shadow-lg shadow-emerald-600/25"
            >
              <WhatsAppIcon className="w-6 h-6" />
              {waLabel}
            </a>
            {isAvailable && (
              <div className="mt-4">
                <p className="text-sm text-ink-300">Pregunta directo:</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {QUESTIONS.map(([label, question]) => (
                    <a
                      key={label}
                      href={whatsappUrl(whatsapp, productMessage(product, question))}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-ink-600 px-4 py-2.5 text-sm text-ink-100 transition-colors hover:border-emerald-500"
                    >
                      {label}
                    </a>
                  ))}
                </div>
              </div>
            )}
            <ShareButton
              text={shareText(product)}
              label="Compartir este equipo"
              className="mt-4 w-full rounded-xl border border-ink-700 px-4 py-3 text-sm font-medium text-ink-200 transition-colors hover:bg-ink-800"
            />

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

            {/* Descripción */}
            {product.description && (
              <div className="mt-8">
                <h2 className="text-sm font-bold uppercase tracking-wide text-ink-400">
                  Descripción
                </h2>
                <p className="mt-2 text-ink-200 whitespace-pre-line leading-relaxed">
                  {intro}
                </p>
                {moreDescription && (
                  <details className="group mt-3">
                    <summary className="cursor-pointer py-2 text-sm font-semibold text-brand-300 group-open:hidden">
                      Ver descripción completa
                    </summary>
                    <p className="text-ink-200 whitespace-pre-line leading-relaxed">
                      {moreDescription}
                    </p>
                  </details>
                )}
              </div>
            )}
          </div>
        </div>

        {others.length > 0 && (
          <section className="mt-12">
            <h2 className="text-lg font-bold text-white">Otros equipos disponibles</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
        <RequestEquipment whatsapp={whatsapp} />
      </main>

      <Footer whatsapp={whatsapp} />

      {/* Celular: precio y WhatsApp siempre a mano */}
      <div className="safe-bar sticky bottom-0 z-40 flex items-center gap-3 border-t border-ink-700 bg-ink-950 px-4 pt-3 lg:hidden">
        <p className="shrink-0 text-lg font-bold text-white">{formatCLP(product.price)}</p>
        <a
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-700 px-3 py-3 font-bold text-white"
        >
          <WhatsAppIcon className="h-5 w-5" />
          {isAvailable ? 'Consultar' : 'Ver similares'}
        </a>
      </div>
    </div>
  );
}
