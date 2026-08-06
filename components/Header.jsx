import { COMPANY_NAME, TAGLINE } from '@/lib/constants';
import { whatsappUrl } from '@/lib/utils';
import WhatsAppIcon from './WhatsAppIcon';
import { LogoHorizontal } from './Logo';
import Link from 'next/link';

// Cabecera del catálogo: logo, tagline y botón de contacto siempre visible
export default function Header({ whatsapp }) {
  return (
    <header className="sticky top-0 z-40 border-b border-ink-800 bg-ink-950/95 backdrop-blur">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <Link href="/" className="min-w-0 shrink" aria-label={`${COMPANY_NAME} — inicio`}>
          <LogoHorizontal />
          <span className="mt-0.5 block text-[9px] sm:text-[10px] uppercase tracking-[0.18em] text-ink-400 truncate">
            {TAGLINE}
          </span>
        </Link>

        <a
          href={whatsappUrl(
            whatsapp,
            `Hola, me gustaría más información sobre los equipos de ${COMPANY_NAME}.`
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 inline-flex items-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-500 transition-colors px-3 sm:px-4 py-2 text-sm font-semibold text-white"
        >
          <WhatsAppIcon className="w-4 h-4" />
          {/* En pantallas muy angostas queda solo el ícono para no apretar el logo */}
          <span className="hidden min-[380px]:inline">Contactar</span>
        </a>
      </div>
    </header>
  );
}
