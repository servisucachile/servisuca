// ============================================================
// CATÁLOGO PÚBLICO (página principal)
// Se renderiza en el servidor en cada visita para mostrar
// siempre el stock actualizado.
// ============================================================
import { fetchProducts, fetchWhatsappNumber } from '@/lib/supabase';
import { sortProducts } from '@/lib/utils';
import { CATEGORIES } from '@/lib/constants';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CategoryFilter from '@/components/CategoryFilter';
import ProductCard from '@/components/ProductCard';
import FloatingWhatsApp from '@/components/FloatingWhatsApp';
import RequestEquipment from '@/components/RequestEquipment';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export default async function HomePage({ searchParams }) {
  const [result, whatsapp] = await Promise.all([
    fetchProducts(),
    fetchWhatsappNumber(),
  ]);
  const loadFailed = result === null;
  const products = result || [];

  // Filtro por categoría desde la URL: /?categoria=Hornos+y+Cocción
  const activeCategory = searchParams?.categoria || null;
  const filtered = activeCategory
    ? products.filter((p) => p.category === activeCategory)
    : products;

  const sorted = sortProducts(filtered);
  const categories = CATEGORIES.map((name) => ({
    name,
    count: products.filter((p) => p.category === name).length,
  })).filter((c) => c.count > 0);
  const availableCount = products.filter((p) => p.status === 'available').length;

  return (
    <div className="min-h-screen flex flex-col">
      <Header whatsapp={whatsapp} />

      {/* Franja de propuesta de valor + urgencia */}
      <section className="border-b border-ink-800 bg-gradient-to-r from-brand-950 via-ink-950 to-brand-950">
        <div className="max-w-6xl mx-auto px-4 py-6 sm:py-8">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Equipos gastronómicos{' '}
            <span className="text-brand-300">nuevos y repotenciados</span>
          </h1>
          <p className="mt-2 text-ink-300 text-sm sm:text-base max-w-2xl">
            Stock limitado y en constante rotación. Cada equipo es único: si lo
            ves disponible, consúltalo hoy: mañana puede estar vendido.
          </p>
          {availableCount > 0 && (
            <p className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-emerald-400">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              {availableCount} {availableCount === 1 ? 'equipo disponible' : 'equipos disponibles'} ahora
            </p>
          )}
        </div>
      </section>

      {/* Barra de filtros por categoría */}
      {categories.length > 1 && (
        <CategoryFilter categories={categories} total={products.length} active={activeCategory} />
      )}

      {/* Grid de productos */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6">
        {loadFailed ? (
          <div className="text-center py-20 text-ink-400">
            <p className="text-lg font-medium">
              No pudimos cargar el catálogo en este momento.
            </p>
            <p className="mt-2 text-sm">
              Escríbenos por WhatsApp y te contamos qué equipos hay disponibles.
            </p>
          </div>
        ) : sorted.length === 0 ? (
          <div className="text-center py-20 text-ink-400">
            <p className="text-lg font-medium">
              {activeCategory
                ? 'No hay equipos en esta categoría por ahora.'
                : 'Pronto publicaremos nuevos equipos.'}
            </p>
            <p className="mt-2 text-sm">
              Dinos por WhatsApp qué equipo necesitas.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {sorted.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
        <RequestEquipment whatsapp={whatsapp} />
      </main>

      <Footer whatsapp={whatsapp} />
      <FloatingWhatsApp whatsapp={whatsapp} />
    </div>
  );
}
