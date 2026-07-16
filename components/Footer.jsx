import { COMPANY_FULL_NAME, FOOTER_TEXT } from '@/lib/constants';
import { whatsappUrl } from '@/lib/utils';
import WhatsAppIcon from './WhatsAppIcon';

// Pie de página con datos de la empresa y WhatsApp clickeable
export default function Footer({ whatsapp }) {
  return (
    <footer className="border-t border-zinc-800 bg-zinc-900/50 mt-8">
      <div className="max-w-6xl mx-auto px-4 py-8 text-center space-y-3">
        <p className="font-bold text-white">{COMPANY_FULL_NAME}</p>
        <a
          href={whatsappUrl(whatsapp)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-emerald-400 hover:text-emerald-300 font-medium"
        >
          <WhatsAppIcon className="w-4 h-4" />
          {whatsapp}
        </a>
        <p className="text-sm text-zinc-500">{FOOTER_TEXT}</p>
      </div>
    </footer>
  );
}
