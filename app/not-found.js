import Link from 'next/link';

// Página 404: producto o ruta no encontrada
export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
      <p className="text-6xl font-black text-amber-500">404</p>
      <h1 className="mt-4 text-xl font-bold text-white">
        No encontramos lo que buscas
      </h1>
      <p className="mt-2 text-zinc-400">
        Puede que este equipo ya se haya vendido o la dirección sea incorrecta.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-full bg-amber-500 px-6 py-2.5 font-semibold text-zinc-950 hover:bg-amber-400 transition-colors"
      >
        Ver catálogo completo
      </Link>
    </div>
  );
}
