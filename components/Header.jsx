import { COMPANY_NAME, TAGLINE } from '@/lib/constants';
import { whatsappUrl } from '@/lib/utils';
import WhatsAppIcon from './WhatsAppIcon';
import Link from 'next/link';

// Cabecera del catálogo: logo, tagline y botón de contacto siempre visible
export default function Header({ whatsapp }) {
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800 bg-zinc-950/95 backdrop-blur">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <Link href="/" className="min-w-0">
          <span className="block text-xl sm:text-2xl font-black tracking-tight text-white">
            SERVI<span className="text-amber-500">SUCA</span>
          </span>
          <span className="block text-[10px] sm:text-xs text-zinc-400 truncate">
            {TAGLINE}
          </span>
        </Link>

        <a
          href={whatsappUrl(whatsapp, `Hola, me gustaría más información sobre los equipos de ${COMPANY_NAME}.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 inline-flex items-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-500 transition-colors px-4 py-2 text-sm font-semibold text-white"
        >
          <WhatsAppIcon className="w-4 h-4" />
          <span className="hidden sm:inline">Contactar</span>
          <span className="sm:hidden">WhatsApp</span>
        </a>
      </div>
    </header>
  );
}
