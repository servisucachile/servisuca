import { whatsappUrl } from '@/lib/utils';
import WhatsAppIcon from './WhatsAppIcon';

// Botón flotante de WhatsApp, visible en todo momento en el catálogo.
// La clase "safe-bottom" lo separa de la barra inferior del iPhone.
export default function FloatingWhatsApp({ whatsapp, message }) {
  const msg =
    message || 'Hola, estoy viendo el catálogo de SERVISUCA y me gustaría hacer una consulta.';
  return (
    <a
      href={whatsappUrl(whatsapp, msg)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contactar por WhatsApp"
      className="safe-bottom fixed right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/30 hover:bg-emerald-400 hover:scale-105 transition-all"
    >
      <WhatsAppIcon className="w-7 h-7" />
    </a>
  );
}
