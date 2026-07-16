'use client';

// Barra de navegación del panel de administración
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function AdminNav() {
  const router = useRouter();

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  }

  return (
    <nav className="sticky top-0 z-40 border-b border-zinc-800 bg-zinc-950/95 backdrop-blur">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
        <Link href="/admin" className="font-black text-lg shrink-0">
          SERVI<span className="text-amber-500">SUCA</span>
          <span className="ml-2 text-xs font-normal text-zinc-500 hidden sm:inline">Admin</span>
        </Link>
        <div className="flex items-center gap-1 sm:gap-2 text-sm">
          <Link href="/admin/nuevo" className="rounded-lg bg-amber-500 px-3 py-1.5 font-semibold text-zinc-950 hover:bg-amber-400 transition-colors">
            + Producto
          </Link>
          <Link href="/admin/ajustes" className="rounded-lg px-3 py-1.5 text-zinc-300 hover:bg-zinc-800 transition-colors">
            Ajustes
          </Link>
          <Link href="/" target="_blank" className="rounded-lg px-3 py-1.5 text-zinc-300 hover:bg-zinc-800 transition-colors hidden sm:block">
            Ver catálogo
          </Link>
          <button onClick={handleLogout} className="rounded-lg px-3 py-1.5 text-zinc-500 hover:text-red-400 hover:bg-zinc-800 transition-colors">
            Salir
          </button>
        </div>
      </div>
    </nav>
  );
}
