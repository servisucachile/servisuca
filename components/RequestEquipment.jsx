import { whatsappUrl } from '@/lib/utils';
import WhatsAppIcon from './WhatsAppIcon';

// Para quien no encontró su equipo: que lo pida en vez de irse
export default function RequestEquipment({ whatsapp }) {
  return (
    <section className="mt-10 rounded-xl border border-brand-700 bg-brand-950/60 p-6 text-center">
      <h2 className="text-lg font-bold text-white">¿No encuentras el equipo que necesitas?</h2>
      <p className="mt-1 text-sm text-ink-300">
        Dinos qué buscas y te respondemos si lo tenemos o si nos llega.
      </p>
      <a
        href={whatsappUrl(
          whatsapp,
          'Hola, vengo de la página de SERVISUCA. Busco este equipo y no lo vi en el catálogo: '
        )}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-3 font-semibold text-white transition-colors hover:bg-emerald-600"
      >
        <WhatsAppIcon className="h-5 w-5" />
        Pedir un equipo
      </a>
    </section>
  );
}
