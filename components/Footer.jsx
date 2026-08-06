import { COMPANY_FULL_NAME, FOOTER_TEXT } from '@/lib/constants';
import { whatsappUrl } from '@/lib/utils';
import WhatsAppIcon from './WhatsAppIcon';
import { LogoFull } from './Logo';

// Pie de página con logo, datos de la empresa y WhatsApp clickeable
export default function Footer({ whatsapp }) {
  return (
    <footer className="border-t border-ink-800 bg-ink-900/60 mt-8">
      <div className="max-w-6xl mx-auto px-4 py-10 flex flex-col items-center text-center gap-4">
        <LogoFull className="w-48 sm:w-56" />

        <p className="text-sm text-ink-300">{COMPANY_FULL_NAME}</p>

        <a
          href={whatsappUrl(whatsapp)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-emerald-600/40 bg-emerald-600/10 px-4 py-2 text-emerald-400 hover:bg-emerald-600/20 font-medium transition-colors"
        >
          <WhatsAppIcon className="w-4 h-4" />
          {whatsapp}
        </a>

        <p className="text-sm text-ink-500">{FOOTER_TEXT}</p>
      </div>
    </footer>
  );
}
