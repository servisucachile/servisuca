import Link from 'next/link';

// Barra de filtros por categoría. Usa enlaces (?categoria=...) para que
// el filtrado ocurra en el servidor y las URLs se puedan compartir.
// Solo recibe categorías con equipos, para no llevar a páginas vacías.
export default function CategoryFilter({ categories, total, active }) {
  const baseClass =
    'shrink-0 rounded-full px-4 py-2.5 text-sm font-medium transition-colors border';
  const activeClass = 'bg-brand-600 text-white border-brand-600';
  const inactiveClass =
    'bg-ink-900 text-ink-300 border-ink-700 hover:border-brand-500 hover:text-white';

  return (
    <nav className="sticky top-16 z-30 border-b border-ink-800 bg-ink-950/95 backdrop-blur">
      <div className="max-w-6xl mx-auto px-4 py-3 flex gap-2 overflow-x-auto scrollbar-hide">
        <Link href="/" className={`${baseClass} ${!active ? activeClass : inactiveClass}`}>
          Todos ({total})
        </Link>
        {categories.map(({ name: cat, count }) => (
          <Link
            key={cat}
            href={`/?categoria=${encodeURIComponent(cat)}`}
            className={`${baseClass} ${active === cat ? activeClass : inactiveClass}`}
          >
            {cat} ({count})
          </Link>
        ))}
      </div>
    </nav>
  );
}
