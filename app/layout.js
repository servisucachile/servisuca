import './globals.css';
import { COMPANY_NAME, COMPANY_FULL_NAME, TAGLINE } from '@/lib/constants';

// Meta tags de SEO para todo el sitio
export const metadata = {
  metadataBase: new URL('https://servisuca.vercel.app'),
  title: {
    default: `${COMPANY_NAME} | ${TAGLINE}`,
    template: `%s | ${COMPANY_NAME}`,
  },
  description: `${COMPANY_FULL_NAME}. Implementos y equipamiento gastronómico profesional, nuevo y repotenciado: hornos, refrigeración, mobiliario de acero inoxidable y más. Stock limitado con rotación permanente.`,
  keywords: [
    'implementos gastronómicos',
    'equipamiento gastronómico',
    'equipos de cocina industrial',
    'hornos industriales',
    'refrigeración comercial',
    'mobiliario de acero inoxidable',
    'equipos repotenciados',
    'SERVISUCA',
  ],
  openGraph: {
    title: `${COMPANY_NAME} | ${TAGLINE}`,
    description: 'Implementos gastronómicos profesionales, nuevos y repotenciados. Stock limitado.',
    type: 'website',
    locale: 'es_CL',
    siteName: COMPANY_NAME,
  },
};

// Configuración de pantalla (importante para el teclado en iPhone)
export const viewport = {
  width: 'device-width',
  initialScale: 1,
  // Ocupa toda la pantalla del iPhone, incluidas las esquinas redondeadas
  viewportFit: 'cover',
  // Al abrirse el teclado, el contenido se reajusta en vez de quedar tapado
  interactiveWidget: 'resizes-content',
  themeColor: '#060d1a',
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
