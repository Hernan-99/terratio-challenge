/// <reference lib="webworker"/>

import {
  CacheFirst,
  NetworkOnly,
  PrecacheEntry,
  Serwist,
  SerwistGlobalConfig,
} from 'serwist';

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
        url.origin !== self.location.origin || url.pathname.startsWith('/api/'),
      handler: new NetworkOnly(),
    },
    {
      matcher: ({ url }) =>
        url.origin === self.location.origin &&
        url.pathname.startsWith('/_next/static/'),

      handler: new CacheFirst({
        cacheName: 'terrario-static-v1',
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
