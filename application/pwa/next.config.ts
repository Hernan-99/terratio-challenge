import withSerwistInit from '@serwist/next';
import { randomUUID } from 'crypto';
import type { NextConfig } from 'next';

const withSerwist = withSerwistInit({
  swSrc: 'src/sw.ts',
  swDest: 'public/sw.js',
  disable: process.env.NODE_ENV === 'development', // evita SW en desarrollo
  register: true, // registrar automáticamente el SW
  reloadOnOnline: false, // evita recargas que puedan interrumpir un form

  additionalPrecacheEntries: [ // incluye la page principal en caché offline.
    {
      url: '/',
      revision: randomUUID(), // actualiza el HTML almacenado con cada nueva compilacion
    },
  ],
});

const nextConfig: NextConfig = {
  /* config options here */
  reactStrictMode: true,
  poweredByHeader: false,
  agentRules: false,
  experimental: {
    agentUpgrade: false,
    agentFeedback: false,
  },
};

export default withSerwist(nextConfig);
