import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Monitoreo de lotes | Terratio',
    short_name: 'Terratio',

    description: 'App de monitoreo de lotes sin conexion',

    start_url: '/',
    scope: '/',

    display: 'standalone',
    orientation: 'portrait',

    background_color: '#f5f7f3',
    theme_color: '#276749',

    lang: 'es-AR',

    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  };
}
