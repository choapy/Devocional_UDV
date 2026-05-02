import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Vida y Testimonio - Devocional UDV',
    short_name: 'Devocional',
    description: 'Devocional de 9 semanas para el curso Vida y Testimonio.',
    start_url: '/',
    display: 'standalone',
    background_color: '#f9fafb', // gray-50
    theme_color: '#10b981', // emerald-500
    icons: [
      {
        src: '/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
