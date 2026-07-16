import './globals.css';
import { COMPANY_NAME, COMPANY_FULL_NAME, TAGLINE } from '@/lib/constants';

// Meta tags de SEO para todo el sitio
export const metadata = {
  title: {
    default: `${COMPANY_NAME} | ${TAGLINE}`,
    template: `%s | ${COMPANY_NAME}`,
  },
  description: `${COMPANY_FULL_NAME}. Equipamiento gastronómico profesional nuevo y reacondicionado: hornos, refrigeración, mobiliario de acero y más. Stock limitado, equipos de remate reacondicionados a nuevo en taller propio.`,
  keywords: [
    'equipamiento gastronómico',
    'equipos de cocina industrial',
    'hornos industriales',
    'refrigeración comercial',
    'mobiliario de acero inoxidable',
    'equipos reacondicionados',
    'SERVISUCA',
  ],
  openGraph: {
    title: `${COMPANY_NAME} | ${TAGLINE}`,
    description: 'Equipamiento gastronómico profesional nuevo y reacondicionado. Stock limitado.',
    type: 'website',
    locale: 'es_CL',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#09090b',
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
