'use client';

// Barra de navegación del panel de administración
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogoHorizontal } from './Logo';

export default function AdminNav() {
  const router = useRouter();

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  }

  return (
    <nav className="sticky top-0 z-40 border-b border-ink-800 bg-ink-950/95 backdrop-blur">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
        <Link href="/admin" className="shrink-0 flex items-center gap-2">
          <LogoHorizontal
            markClassName="h-7 w-7"
            wordClassName="h-2.5 w-auto hidden min-[400px]:block"
          />
          <span className="text-xs text-ink-500 hidden sm:inline">Admin</span>
        </Link>

        <div className="flex items-center gap-1 sm:gap-2 text-sm">
          <Link
            href="/admin/nuevo"
            className="rounded-lg bg-brand-600 px-3 py-1.5 font-semibold text-white hover:bg-brand-500 transition-colors"
          >
            + Producto
          </Link>
          <Link
            href="/admin/ajustes"
            className="rounded-lg px-3 py-1.5 text-ink-300 hover:bg-ink-800 transition-colors"
          >
            Ajustes
          </Link>
          <Link
            href="/"
            target="_blank"
            className="rounded-lg px-3 py-1.5 text-ink-300 hover:bg-ink-800 transition-colors hidden sm:block"
          >
            Ver catálogo
          </Link>
          <button
            onClick={handleLogout}
            className="rounded-lg px-3 py-1.5 text-ink-500 hover:text-red-400 hover:bg-ink-800 transition-colors"
          >
            Salir
          </button>
        </div>
      </div>
    </nav>
  );
}
