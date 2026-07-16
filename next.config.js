/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Permite cargar imágenes desde cualquier proyecto de Supabase Storage
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.supabase.co',
      },
    ],
  },
};

module.exports = nextConfig;
