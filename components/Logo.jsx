import Image from 'next/image';
import { COMPANY_NAME } from '@/lib/constants';

// ============================================================
// LOGO SERVISUCA
// Los archivos viven en /public y se generaron a partir del logo
// original. La versión "blanco" es la que se usa sobre el fondo
// oscuro del sitio; la versión "azul" (#003176) queda disponible
// en /public para fondos claros, documentos e impresión.
//
// La propiedad "sizes" indica a Next.js el tamaño real en pantalla
// para que no descargue versiones gigantes del logo.
// ============================================================

// Solo el disco perforado (isotipo). El tamaño se controla con className.
export function LogoMark({ className = 'h-9 w-9' }) {
  return (
    <Image
      src="/marca-servisuca-blanco.png"
      alt={COMPANY_NAME}
      width={320}
      height={321}
      sizes="48px"
      priority
      className={className}
    />
  );
}

// Lockup horizontal: disco + palabra SERVISUCA con la tipografía original
export function LogoHorizontal({
  className = '',
  markClassName = 'h-8 w-8 sm:h-10 sm:w-10',
  wordClassName = 'h-3 w-auto sm:h-4',
}) {
  return (
    <span className={`inline-flex items-center gap-2 sm:gap-2.5 ${className}`}>
      <LogoMark className={markClassName} />
      <Image
        src="/palabra-servisuca-blanco.png"
        alt={COMPANY_NAME}
        width={640}
        height={54}
        sizes="200px"
        priority
        className={wordClassName}
      />
    </span>
  );
}

// Logo completo vertical (disco + palabra + "Implementos Gastronómicos")
export function LogoFull({ className = 'w-52' }) {
  return (
    <Image
      src="/logo-servisuca-blanco.png"
      alt={`${COMPANY_NAME} — Implementos Gastronómicos`}
      width={720}
      height={375}
      sizes="256px"
      className={`h-auto ${className}`}
    />
  );
}
