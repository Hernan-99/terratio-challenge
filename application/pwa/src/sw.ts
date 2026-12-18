/// <reference lib="webworker"/>

import {
  CacheFirst,
  CacheableResponsePlugin,
  ExpirationPlugin,
  NetworkOnly,
  Serwist,
} from 'serwist';

import type { PrecacheEntry, SerwistGlobalConfig } from 'serwist';

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,

  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: false,

  runtimeCaching: [
    {
      matcher: ({ url }) =>
        url.origin === 'https://api.maptiler.com' &&
        url.pathname.startsWith('/maps/hybrid-v4/'),

      handler: new CacheFirst({
        cacheName: 'terratio-maptiler-v1',

        plugins: [
          new CacheableResponsePlugin({
            statuses: [200],
          }),

          new ExpirationPlugin({
            maxEntries: 300,
            maxAgeSeconds: 4 * 60 * 60,
            purgeOnQuotaError: true,
          }),
        ],
      }),
    },

    {
      matcher: ({ url }) =>
        url.origin !== self.location.origin || url.pathname.startsWith('/api/'),

      handler: new NetworkOnly(),
    },

    // Next.js static resources.
    {
      matcher: ({ url }) =>
        url.origin === self.location.origin &&
        url.pathname.startsWith('/_next/static/'),

      handler: new CacheFirst({
        cacheName: 'terratio-static-v1',
      }),
    },

    {
      matcher: ({ url }) =>
        url.origin === self.location.origin &&
        url.pathname.startsWith('/icons/'),

      handler: new CacheFirst({
        cacheName: 'terratio-icons-v1',
      }),
    },
  ],
});

serwist.addEventListeners();
