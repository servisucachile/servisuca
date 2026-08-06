import Link from 'next/link';
import { LogoFull } from '@/components/Logo';

// Página 404: producto o ruta no encontrada
export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
      <LogoFull className="w-44 mb-8" />
      <p className="text-6xl font-black text-brand-400">404</p>
      <h1 className="mt-4 text-xl font-bold text-white">
        No encontramos lo que buscas
      </h1>
      <p className="mt-2 text-ink-400">
        Puede que este equipo ya se haya vendido o la dirección sea incorrecta.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-full bg-brand-600 px-6 py-2.5 font-semibold text-white hover:bg-brand-500 transition-colors"
      >
        Ver catálogo completo
      </Link>
    </div>
  );
}
