import Link from 'next/link';

// Barra de filtros por categoría. Usa enlaces (?categoria=...) para que
// el filtrado ocurra en el servidor y las URLs se puedan compartir.
export default function CategoryFilter({ categories, active }) {
  const baseClass =
    'shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors border';
  const activeClass = 'bg-amber-500 text-zinc-950 border-amber-500';
  const inactiveClass =
    'bg-zinc-900 text-zinc-300 border-zinc-700 hover:border-amber-500/60 hover:text-white';

  return (
    <nav className="sticky top-16 z-30 border-b border-zinc-800 bg-zinc-950/95 backdrop-blur">
      <div className="max-w-6xl mx-auto px-4 py-3 flex gap-2 overflow-x-auto scrollbar-hide">
        <Link href="/" className={`${baseClass} ${!active ? activeClass : inactiveClass}`}>
          Todos
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat}
            href={`/?categoria=${encodeURIComponent(cat)}`}
            className={`${baseClass} ${active === cat ? activeClass : inactiveClass}`}
          >
            {cat}
          </Link>
        ))}
      </div>
    </nav>
  );
}
