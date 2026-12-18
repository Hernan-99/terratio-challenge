# Terratio challenge

Este challenge resuelve el monitoreo agricola, permite identificar el lote en el que se encuentra un monitoreador, registrar plagas con o sin conexion a internet y sincronizar los registros con el servidor cuando vuelve la conexion.

Esta app es offline-first y mobile-first. Esto porque los monitoreadores muchas llevan adelante sus tareas con dispositivos moviles y se encuentran en zonas o areas sin acceso a internet.

**Autor:** Hernán Sánchez
**Tiempo dedicado:** 1 semana (4 hs/dia aprox).

## 1. Stack y scaffolding

| Componente              | Tecnologías                                                             |
| ----------------------- | ----------------------------------------------------------------------- |
| PWA                     | Next.js, React, TypeScript, Tailwind CSS                                |
| Mapas y geolocalización | MapLibre GL JS, Turf.js, MapTiler (mapa base opcional), Geolocation API |
| Offline                 | IndexedDB, Dexie, Serwist (Service Worker)                              |
| API                     | Nest.js, TypeScript, TypeORM, PostgreSQL 17                             |
| Validaciones            | Zod en frontend y backend                                               |
| Herramientas            | pnpm workspaces, Docker Compose, ESLint, Prettier, Vitest               |

El proyecto se organiza en un monorepo con las 2 aplicaciones (API | PWA) cada una con sus propias dependencias y configs.

```text
terratio-challenge/
├── application/
│   ├── api/
│   │   ├── src/
│   │   │   ├── config/
│   │   │   ├── database/             # Migraciones y datos iniciales
│   │   │   └── modules/              # Health, fields y monitoring-records
│   │   ├── test/
│   │   ├── Dockerfile
│   │   └── package.json
│   └── pwa/
│       ├── public/
│       ├── src/
│       │   ├── app/                  # Rutas y viws
│       │   ├── components/           # UI y layout
│       │   ├── features/             # Lotes, geolocalizacion y monitoreo
│       │   ├── hooks/
│       │   ├── lib/                  # Cliente HTTP e IndexedDB
│       │   ├── providers/
│       │   ├── types/
│       │   └── sw.ts                 # Service Worker
│       ├── Dockerfile
│       └── package.json
├── docker-compose.yml
├── pnpm-workspace.yaml
├── pnpm-lock.yaml
└── package.json
```
