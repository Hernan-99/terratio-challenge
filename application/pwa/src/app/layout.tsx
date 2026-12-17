import { Metadata, Viewport } from 'next';

import 'maplibre-gl/dist/maplibre-gl.css';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Monitoreo de lotes | Terratio',
    template: '%s | Terratio',
  },
  description: 'App para monitoreadores offline',

  manifest: '/manifest.webmanifest',

  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Terratio',
  },

  icons: {
    icon: '/icons/icon-192.png',
    apple: '/icons/icon-192.png',
  },
};

interface Props {
  children: Readonly<React.ReactNode>;
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#276749',
};

export default function RootLayout({ children }: Props) {
  return (
    <html lang="es-AR">
      <body className="antialiased">{children}</body>
    </html>
  );
}
