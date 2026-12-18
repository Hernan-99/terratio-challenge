# Terratio challenge

Este challenge resuelve el monitoreo agricola, permite identificar el lote en el que se encuentra un monitoreador, registrar plagas con o sin conexion a internet y sincronizar los registros con el servidor cuando vuelve la conexion.

Esta app es offline-first y mobile-first. Esto porque los monitoreadores muchas llevan adelante sus tareas con dispositivos moviles y se encuentran en zonas o areas sin acceso a internet.

## Índice

1. [Stack y scaffolding](#1-stack-y-scaffolding)
2. [Infraestructura y deploy](#2-infraestructura-y-despliegue)
3. [Cómo levantar el proyecto localmente](#3-cómo-levantar-el-proyecto-localmente)
4. [Funcionamiento offline-first](#4-funcionamiento-offline-first)
5. [Sincronización e idempotencia](#5-sincronización-e-idempotencia)
6. [Detección del lote y precisión del GPS](#6-detección-del-lote-y-precisión-del-gps)
7. [API y validaciones](#7-api-y-validaciones)
8. [Particularidades de iOS](#8-particularidades-de-ios)
9. [Pruebas y verificación](#9-pruebas-y-verificación)
10. [Qué dejé afuera y qué haría con más tiempo](#10-qué-dejé-afuera-y-qué-haría-con-más-tiempo)

## 1. Stack y scaffolding

| Componente              | Tecnologías                                                             |
| ----------------------- | ----------------------------------------------------------------------- |
| PWA                     | Next.js, React, TypeScript, Tailwind CSS                                |
| Mapas y geolocalización | MapLibre GL JS, Turf.js, MapTiler (mapa base opcional), Geolocation API |
| Offline                 | IndexedDB, Dexie, Serwist (Service Worker)                              |
| Cliente HTTP            | Axios                                                                   |
| API                     | NestJS, TypeScript, TypeORM, PostgreSQL 17                              |
| Validación              | Zod en frontend y backend                                               |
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

Elegi mantener la API y PWA separadas para poder desarrollar y probar de forma independiente, manteniendo una instalacion y un conjunto de comandos desde la raiz.
El front lo organice por funcionalidades. El back usa los modulos de Nest.js y los repositorios de TypeORM directamente.

## 2. Infraestructura y despliegue

Además del entorno local con Docker Compose, opté por desplegar la aplicación utilizando servicios con planes gratuitos, facilitando su evaluación desde dispositivos móviles sin necesidad de configurar un entorno local.

| Componente    | Plataforma | Responsabilidad                                                                 |
| ------------- | ---------- | ------------------------------------------------------------------------------- |
| Frontend      | Netlify    | Compilacion y alojamiento de la PWA desarrollada con Next.js                    |
| Backend       | Railway    | Ejecucion de la API NestJS mediante Docker                                      |
| Base de datos | Neon       | Instancia administrada de PostgreSQL para la persistencia de lotes y monitoreos |
| Fotos         | Railway    | Almacenamiento de imagenes mediante un volumen persistente                      |
| Cartografia   | MapTiler   | Proveedor del mapa base visualizado mediante MapLibre                           |

```mermaid
flowchart TD
    U["Dispositivo del usuario"]
    N["Netlify (PWA Next.js)"]
    R["Railway (API NestJS)"]
    D["Neon (PostgreSQL)"]
    V["Railway (Volumen para las fotos)"]
    M["MapTiler (Mapa base)"]

    U -->|HTTPS| N
    U -->|REST API| R
    U -->|Cartografía| M
    R -->|TypeORM| D
    R -->|Almacenamiento| V
```

La API se despliega mediante el Dockerfile del proyecto, ejecutando las migraciones y el seed de los lotes iniciales antes de iniciar el servidor. Las fotos se almacenan en un volumen persistente de Railway, independiente del ciclo de vida del contenedor.

La PWA esta desplegada en Netlify desde el monorepo, en netlify configure las variables de entorno para lograr la comunicacion con la API y el acceso a MapTiler. Las credenciales de la base de datos se administran solamente desde el backend.

El acceso mediante HTTPS permite evaluar la instalación de la PWA, la geolocalizacion y el funcionamiento de los Service Workers desde dispositivos moviles reales.

Se mantiene Docker Compose como alternativa para ejecutar y evaluar el proyecto de forma local, sin depender de la infraestructura desplegada.

## 2. Cómo levantar el proyecto localmente

### Requisitos

- Docker y Docker compose v2
- Node.js 24 y pnpm 11.19.0
- Apikey de Maptiler (oipcional): habilita el mapa base, pero no es necesaria para ver los poligonos locales ni detectar lotes

Los comando se encuentran en esta seccion y se ejecutan desde la raiz del repo (terratio-challenge/)

### Opcion A - Docker componse (recomendada para evaluiar la PWA)

Crear y configurar el archivo `.env` de la raiz con los valores de desarrollo:

```dotenv
POSTGRES_USER=terratio
POSTGRES_PASSWORD=terratio123
POSTGRES_DB=terratiodb
POSTGRES_PORT=5432
API_PORT=3001
CORS_ORIGIN=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
NEXT_PUBLIC_MAPTILER_KEY=
```

Si se usa MapTiler, completar `NEXT_PUBLIC_MAPTILER_KEY` con una clave propia y autorizar el origen de la PWA en la interfaz de [MapTiler](https://cloud.maptiler.com/auth/widget?next=https://cloud.maptiler.com/account/keys/). La variable es publica y se incorpora al build de Next.js, por lo que es necesario reconstruir la imagen si se modifica.

Levantar los servicios:

```bash
docker compose up -d --build
```

Tambien se puede usar el script `pnpm docker:up` si pnpm esta instalado.

El contenedor de la API ejecuta las migraciones y carga los lotes iniciales antes de levantar el servidor. El seed ignora los lotes que ya existen, por lo que no sobreescribe los cambios realizados posteriormente en el servidor.

| Servicio     | Direccion                           |
| ------------ | ----------------------------------- |
| PWA          | http://localhost:3000               |
| API          | http://localhost:3001/api/v1        |
| Health check | http://localhost:3001/api/v1/health |
| Lotes        | http://localhost:3001/api/v1/fields |
| PostgreSQL   | localhost:5432 (desde el host)      |

Comprobar el estado de los servicios y consultar los logs:

```bash
docker compose ps
docker compose logs -f api pwa
```

Detener el entorno:

```bash
docker compose down
```

No usar `docker compose down -v` salvo que quieras eliminar la base de datos local. PostgreSQL usa un volumen para conservar los datos y las fotos se guardan en la carpeta uploads de la API.

### Opción B — Desarrollo local

Instalar las dependencias del workspace:

```bash
pnpm install --frozen-lockfile
```

Levantar solamente PostgreSQL (detener antes los contenedores de API y PWA si estan en ejecucion):

```bash
pnpm db:up
```

Crear `application/api/.env` a partir de su `.env.example`:

```dotenv
NODE_ENV=development
PORT=3001
HOST=0.0.0.0
CORS_ORIGIN=http://localhost:3000
DATABASE_URL=postgresql://terratio:terratio123@localhost:5432/terratiodb
UPLOAD_DIR=./uploads
```

Crear `application/pwa/.env.local` a partir de su `.env.example`:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
NEXT_PUBLIC_MAPTILER_KEY=
```

Aplicar las migraciones y cargar los datos iniciales:

```bash
pnpm migration:run
pnpm seed:fields
```

En dos terminales separadas:

```bash
pnpm dev:api
```

```bash
pnpm dev:pwa
```

No versionar los archivos `.env` o `.env.local` con credenciales reales. Dentro de Docker, la API usa el hostname `postgres` para conectarse a la base, desde el host utiliza `localhost`.

**Importante:** Serwist esta deshabilitado en desarrollo. Para evaluar instalacion, cache y reapertura offline, usar Docker Compose o detener el servidor de desarrollo de Next.js y ejecutar:

```bash
pnpm build:pwa
pnpm start:pwa
```

La API y PostgreSQL deben estar disponibles durante la carga inicial.

### Instalar en un celular

- **Android:** abrir la PWA en Chrome y usar la opción de instalar o agregar a la pantalla de inicio.
- **iOS:** abrirla en Safari, seleccionar Compartir → Agregar a pantalla de inicio y confirmar. Si aparece la opción Abrir como app web, habilitarla.
- Las instrucciones tambien estan disponibles desde Configuración, mediante la guia de instalacion.

Para acceder desde un celular real, se necesita un origen HTTPS confiable para la PWA y una API alcanzable desde el celular (tambien HTTPS, o mediante un proxy del mismo origen). `localhost` en el navegador del celular apunta al propio celular, no a la computadora. Ajustar la URL publica de la API, CORS y, si corresponde, los orígenes permitidos de MapTiler antes de compilar. El entorno Docker local no proporciona HTTPS por si solo.

## 3. Funcionamiento offline-first

La aplicacion distingue entre dos tipos de almacenamiento:

- **Cache Storage / Service Worker:** recursos de la aplicacion que permiten abrirla sin depender de la red.
- **IndexedDB / Dexie:** informacion funcional que debe mantenerse entre sesiones, incluidas geometrias, monitoreos y fotos locales.

Las principales tablas locales son:

| Tabla                     | Responsabilidad                                                        |
| ------------------------- | ---------------------------------------------------------------------- |
| `fields`                  | Ultima version de los lotes recibidos desde la API.                    |
| `monitoringRecords`       | Registros creados en el dispositivo, fotos y estado de sincronizacion. |
| `remoteMonitoringRecords` | Historial recibido del servidor.                                       |
| `metadata`                | Fechas de actualizacion de lotes e historial.                          |

### Cliente HTTP y estrategia de caché

Las peticiones las centralice en `application/pwa/src/lib/api.ts` con una instancia de Axios. La funcion generica `apiReq<T>()` encapsula la URL base configurada por entorno, el timeout por defecto es de 15 segundos (30 segundos para el envio de monitoreos), la cancelacion mediante AbortSignal y la extraccion de los datos de la respuesta. Los errores HTTP se convierten a `ApiError` conservando el codigo de estado. Los errores de red y cancelacion se propagan sin convertirlos en una respuesta HTTP.

Los GET de lotes e historial utilizan `Cache-Control: no-store` desde los controladores de NestJS. Asi evitamos depender de una respuesta anterior de la cache HTTP al actualizar los datos. La persistencia offline de esas consultas se gestiona explicitamente en IndexedDB. Los recursos de la aplicacion y del mapa siguen sujetos a las estrategias del Service Worker. Las fotos se mandan mediante FormData, sin establecer manualmente el encabezado multipart.

No hay reintentos globales ni interceptores de Axios: la politica de reintento de monitoreos pertenece al servicio de sincronizacion, que conserva el UUID y el registro local.

### Actualizacion de lotes

Los cinco lotes se cargan en PostgreSQL desde el archivo GeoJSON del seed. La PWA no utiliza el anexo como fuente fija: descarga los lotes mediante `GET /fields`.

Al iniciar la aplicacion con conexion, recuperar conectividad o solicitar una actualizacion manual, se consulta el servidor y se reemplaza la coleccion local en una transaccion de IndexedDB. Esto permite incorporar lotes nuevos y geometrias modificadas sin distribuir una nueva version de la PWA. Si la consulta falla, se conserva la ultima coleccion disponible. Tambien se registra cuando fue actualizada.

### Mapa offline

MapLibre representa los poligonos de los lotes y la ubicaciOn del usuario sobre capas GeoJSON locales. Turf realiza los cAlculos espaciales sin llamadas a un servidor.

MapTiler aporta capas satelitales cuando sus recursos estan disponibles. Sin conexion, se pueden aprovechar recursos previamente almacenados en cache.

La primera visita debe realizarse con conexion para instalar el Service Worker y obtener los lotes. Para preparar una sesion de campo, conviene recorrer las pantallas que se van a usar y comprobar la reapertura sin conexion antes de salir.

## 4. Sincronización e idempotencia

### Guardado local primero

Al confirmar el formulario:

1. Se validan los datos del monitoreo.
2. Se genera un UUID v4 en el cliente.
3. Se guarda un registro en IndexedDB con el estado `pending`, la fecha de captura y la foto como Blob, si existe.
4. Se confirma el guardado local al usuario únicamente después de completar la operación de persistencia.
5. Si hay conexión, se intenta sincronizar. El registro continúa disponible aunque el envío falle.

El registro no depende del éxito de la solicitud HTTP para quedar guardado. No se utiliza una cola exclusivamente en memoria.

### Envío y reintentos

La sincronización se ejecuta al abrir la aplicación con conexión, al recuperar conectividad, al guardar con conexión y desde el botón de sincronización manual. El botón permite volver a intentar un envío cuando la API estuvo caída aunque el dispositivo nunca haya perdido su conexión a internet. La disponibilidad de la red no garantiza la disponibilidad del servidor.

Se consultan los registros pendientes y con error, y se procesan de manera secuencial. Cada envío utiliza el mismo ID original y el contenido del registro local.

Los estados visibles son:

- **Pendiente (`pending`):** guardado localmente, todavía no confirmado por el servidor.
- **Sincronizado (`synced`):** el servidor confirmó el registro.
- **Error (`error`):** no se pudo completar el envío. El registro se conserva para reintentar.

Al recibir una respuesta válida con el mismo ID, se actualiza el estado local y el historial remoto en una transacción. Los registros sincronizados no se vuelven a enviar.

La aplicación reutiliza una promesa de sincronización activa para evitar ejecuciones simultáneas dentro de la misma instancia. Cuando Web Locks está disponible, también coordina el proceso entre pestañas; si no lo está, la deduplicación del servidor sigue siendo la garantía principal.

Ante un error de red, un error de servidor o una respuesta 429, se interrumpe la tanda para evitar seguir enviando solicitudes en condiciones desfavorables. Los errores de validación se conservan con un mensaje asociado. No se realiza un bucle de reintentos infinito.

### Por qué no se duplica

El ID generado por el cliente es la clave primaria UUID en PostgreSQL. El servidor comprueba si el registro ya existe y utiliza una inserción que ignora conflictos de unicidad para protegerse incluso ante solicitudes concurrentes.

- Una creación nueva devuelve HTTP 201.
- Un reenvío de un ID existente devuelve HTTP 200 con el registro ya persistido.

Por ejemplo, si el servidor guarda el monitoreo pero se pierde la respuesta por un corte de red:

```text
PWA                         API / PostgreSQL
 |                               |
 | POST (UUID A) --------------> |
 |                               | Guarda UUID A
 |       X respuesta perdida     |
 | Conserva UUID A localmente    |
 |                               |
 | POST (UUID A) --------------> |
 |                               | UUID A ya existe
 | <------------- 200 + UUID A   |
 | Marca UUID A como synced      |
```

Esto permite reintentar la misma operación sin insertar una segunda fila. No se pretende impedir dos monitoreos distintos que tengan los mismos valores: si el usuario registra dos observaciones intencionalmente, cada una tendrá su propio UUID.

El servidor conserva la primera versión aceptada de un ID. Como mejora futura, podría detectar y reportar el uso de un mismo UUID con un contenido diferente.

### Historial

Al consultar un lote se recuperan sus monitoreos desde la API, del más reciente al más antiguo. El frontend combina los registros remotos con los registros propios del dispositivo mediante su ID, evitando mostrar dos veces un mismo monitoreo. Sin conexión utiliza los registros locales y el último historial obtenido, si existe.

Las fotos de monitoreos creados en el dispositivo permanecen disponibles como Blob. Las fotos de otros dispositivos dependen de que estén disponibles sus recursos remotos.

## 5. Detección del lote y precisión del GPS

La ubicación se obtiene con la Geolocation API. Cada posición incluye latitud, longitud y un radio de precisión en metros.

Para evitar asignaciones incorrectas cerca de un borde, se utiliza Turf:

1. Se convierte la posición a un punto GeoJSON, con el orden `[longitud, latitud]`.
2. Se comprueba si el punto está dentro de cada polígono.
3. Se calcula la distancia mínima desde la posición hasta el contorno de cada lote.
4. Se considera candidato a todo lote que contiene el punto o cuyo borde está a una distancia menor o igual al radio de precisión.
5. Se asigna automáticamente un lote **solo** si existe un único candidato, el punto está dentro de él y el radio de precisión es menor que la distancia a su borde.

Los posibles resultados son:

| Estado                  | Comportamiento                                                                                                                          |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Detectado               | Se muestra el lote y se precarga en el formulario, permitiendo editarlo.                                                                |
| Ambiguo                 | Se advierte que la ubicación o precisión no permite determinar un lote con seguridad. El usuario puede seleccionar el lote manualmente. |
| Fuera de todo lote      | No se preasigna ninguno.                                                                                                                |
| Ubicación no disponible | Se permite continuar mediante selección manual.                                                                                         |

El círculo de precisión se representa visualmente en el mapa. El cálculo es conservador: aunque haya un único lote candidato, si el radio alcanza su borde no se asigna automáticamente. La precisión entregada por el navegador es una estimación, no una garantía de la ubicación real.

### Puntos de prueba del enunciado

Los cinco puntos están disponibles como escenarios de simulación en la interfaz.

| Escenario                   |  Latitud | Longitud | Precisión | Resultado esperado             |
| --------------------------- | -------: | -------: | --------: | ------------------------------ |
| Centro de La Loma 1         | -27.2064 | -61.1850 |      10 m | La Loma 1                      |
| Borde La Loma 1 / La Loma 2 | -27.2064 | -61.1799 |      30 m | Ambiguo: La Loma 1 y La Loma 2 |
| Centro de Callejón          | -27.2060 | -61.1700 |      10 m | Callejón                       |
| Callejón con GPS impreciso  | -27.2060 | -61.1700 |     100 m | Ambiguo: Callejón y La Loma 2  |
| Camino entre lotes          | -27.2104 | -61.1750 |      10 m | Fuera de todo lote             |

### Herramientas de prueba

**Ubicación simulada:** permite modificar latitud, longitud y precisión manualmente, o elegir uno de los cinco escenarios anteriores. La posición simulada reemplaza temporalmente al GPS en el mapa y en la detección, y se identifica en la interfaz.

**Trasladar lotes:** permite mover la colección alrededor de la posición actual para probar la detección sin viajar a Charata. Se utiliza un centro de referencia para la colección y se reposiciona cada vértice según su distancia y rumbo respecto de ese centro. Esto conserva aproximadamente la distribución y dimensiones para las distancias del escenario de prueba.

La transformación solo afecta las geometrías de visualización y detección; no cambia los IDs, los lotes persistidos ni las geometrías del servidor. Se pueden desactivar las herramientas para regresar a los datos originales y al GPS real.

## 6. API y validaciones

La API utiliza el prefijo `/api/v1`. Los endpoints disponibles son:

| Método | Ruta                             | Descripción                                                                |
| ------ | -------------------------------- | -------------------------------------------------------------------------- |
| GET    | `/health`                        | Estado de la API.                                                          |
| GET    | `/fields`                        | Obtener todos los lotes.                                                   |
| GET    | `/fields/:id`                    | Obtener el detalle de un lote.                                             |
| POST   | `/monitoring-records`            | Registrar un monitoreo.                                                    |
| GET    | `/fields/:id/monitoring-records` | Obtener el historial de un lote, ordenado del más reciente al más antiguo. |

Las rutas de la tabla son relativas a `/api/v1`. La API también permite consultar las fotografías almacenadas mediante el controlador de uploads.

### **Probar la API con Postman o Insomnia**

**URL base:**

```
http://localhost:3001/api/v1
```

#### **Registrar un monitoreo**

**Método:** `POST`

**Endpoint:**

```
http://localhost:3001/api/v1/monitoring-records
```

En Postman, seleccionar **Body → form-data**. En Insomnia, seleccionar **Body → Multipart Form**.

Completar los siguientes campos:

| Campo         | Tipo | Valor de ejemplo                       | Requerido |
| ------------- | ---- | -------------------------------------- | --------- |
| `id`          | Text | `d8cb1f79-6a7d-4f03-8e51-28fcff7a72e6` | Sí        |
| `fieldId`     | Text | `1`                                    | Sí        |
| `pest`        | Text | `Chinche`                              | Sí        |
| `count`       | Text | `4`                                    | Sí        |
| `observation` | Text | `Prueba de monitoreo`                  | No        |
| `recordedAt`  | Text | `2026-12-18T12:00:00.000Z`             | Sí        |
| `photo`       | File | `foto.jpg`                             | No        |

El campo `photo` puede omitirse si se desea registrar un monitoreo sin fotografía.

#### **Respuestas esperadas**

| Código HTTP             | Descripción                                                  |
| ----------------------- | ------------------------------------------------------------ |
| `201 Created`           | Monitoreo registrado correctamente.                          |
| `200 OK`                | El monitoreo ya existe y se devuelve el registro almacenado. |
| `400 Bad Request`       | Los datos enviados no son válidos.                           |
| `404 Not Found`         | El lote seleccionado no existe.                              |
| `413 Payload Too Large` | La fotografía supera el tamaño permitido.                    |

Para comprobar la idempotencia, enviar dos veces la misma petición utilizando el mismo UUID. La primera petición deberá devolver `201 Created` y la segunda `200 OK`, sin generar un registro duplicado.

#### **Consultar el historial de un lote**

**Método:** `GET`

```
http://localhost:3001/api/v1/fields/1/monitoring-records
```

La respuesta contiene los monitoreos registrados para el lote seleccionado, ordenados del más reciente al más antiguo.

### **Validaciones**

Las validaciones se realizan tanto en el frontend como en el backend mediante Zod.

- Identificador UUID v4 válido.
- Lote existente.
- Fecha de registro en formato ISO 8601.
- Plaga perteneciente a la lista permitida: Chinche, Isoca, Trips, Arañuela y Pulgón.
- Conteo entero entre 0 y 50 inclusive.
- Observación opcional de hasta 2000 caracteres.
- Fotografía opcional en formato JPEG, PNG o WebP, con un tamaño máximo de 5 MB.

El backend también verifica el contenido binario de las fotografías para evitar aceptar archivos que no correspondan a los formatos permitidos.

PostgreSQL refuerza la integridad de los datos mediante claves primarias, claves foráneas y restricciones sobre los valores permitidos. Las tablas se crean mediante migraciones de TypeORM, sin utilizar la sincronización automática del esquema.

## 7. Particularidades de iOS

| Limitación                                                          | Decisión tomada                                                                                                                                      |
| ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Instalación desde Safari                                            | Manifest, iconos, configuración Apple Web App y guía de instalación desde Configuración.                                                             |
| Background Sync no disponible                                       | No depende de esta API. La sincronización ocurre con la aplicación activa, al reabrirla con conexión o mediante el botón manual.                     |
| Suspensión de procesos con la aplicación cerrada                    | Los registros y las fotos se guardan antes del envío; no se confía en una cola en memoria ni en que un proceso siga ejecutándose en segundo plano.   |
| Posible eliminación de almacenamiento por el navegador o el sistema | IndexedDB y solicitud de almacenamiento persistente mediante `navigator.storage.persist()` cuando está disponible. La concesión no está garantizada. |
| Geolocalización y Service Workers                                   | Se requiere un contexto seguro; se manejan permisos y errores de ubicación.                                                                          |
| Diferencias en cámara y formatos                                    | Selección/captura mediante input nativo y validación de imágenes. HEIC/HEIF no está admitido directamente.                                           |
| Áreas seguras de pantalla                                           | `viewportFit: 'cover'` y espaciados mediante `safe-area-inset-*` en el layout.                                                                       |

**Estado de validación:** no dispongo de un iPhone físico, por lo que no pude completar las pruebas de instalación, captura de fotos, reapertura offline y sincronización en Safari de iOS. Las decisiones de arquitectura contemplan sus limitaciones, pero no equivalen a una certificación de compatibilidad. Esta validación queda pendiente en un dispositivo real.

Referencias técnicas: [política de almacenamiento de WebKit](https://webkit.org/blog/14403/updates-to-storage-policy/), [Background Synchronization API](https://developer.mozilla.org/en-US/docs/Web/API/Background_Synchronization_API), [instalación desde Safari](https://support.apple.com/es-ar/guide/iphone/iphea86e5236/ios).

## 8. Pruebas y verificación

Se priorizan las reglas de negocio del challenge y los escenarios que pueden provocar pérdida de datos o una asignación incorrecta del lote, en lugar de buscar cobertura exhaustiva.

Los tests de Vitest se enfocan en:

- Detección de lotes: centro, borde, GPS impreciso y posición fuera de los polígonos.
- Traslado de lotes: comportamiento de las geometrías de prueba.
- Persistencia local y sincronización: registro offline, envío al recuperar conectividad, errores de red, reintentos con el mismo ID y ejecución concurrente. Los tests del servicio reemplazan `apiReq` mediante un mock de Vitest para comprobar la lógica sin depender de Axios ni de un servidor real.
- Validaciones de los datos de monitoreo y health check de la API.

Comandos de verificación:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
```

Para ejecutar los tests de una aplicación de forma independiente:

```bash
pnpm --filter @terratio-challenge/pwa test
pnpm --filter @terratio-challenge/api test
```

Para ejecutar únicamente los tests de sincronización:

```bash
pnpm --filter @terratio-challenge/pwa test monitoring-sync
```

### Recorrido manual sugerido para la revisión

1. Levantar Docker Compose y abrir la PWA en modo producción con conexión.
2. Comprobar que aparecen los cinco lotes y visitar las pantallas principales. Verificar que el Service Worker esté instalado y activo.
3. Probar los cinco escenarios de ubicación simulada y el traslado de lotes.
4. Desconectar la red, cerrar la aplicación y volver a abrirla. Verificar que los lotes siguen disponibles y se puede cargar un monitoreo.
5. Crear dos monitoreos, uno con foto y otro sin foto. Confirmar el estado pendiente y comprobar que persisten al volver a abrir.
6. Recuperar la conexión y comprobar que se sincronizan de forma automática. Para probar el botón manual con Docker, detener solo la API (`docker compose stop api`), registrar un monitoreo manteniendo la PWA conectada y esperar el error de envío. Reiniciar la API (`docker compose start api`) y presionar Sincronizar ahora una vez que esté disponible. El mismo monitoreo debe sincronizarse sin duplicarse.
7. Reenviar un UUID ya sincronizado mediante la API y comprobar que el historial contiene una sola fila para ese ID.
8. Consultar el historial desde una tarjeta de lote, cambiar el filtro y verificar las fotografías.
9. Probar una actualización de los lotes en el servidor y comprobar que la última versión recibida se conserva al regresar al modo offline.

La emulación de pantalla y red de un navegador de escritorio resulta útil para este recorrido, pero no sustituye las pruebas en un dispositivo móvil real.

## 9. Qué dejé afuera y qué haría con más tiempo

Para mantener el alcance de la prueba, no implementé autenticación, usuarios, permisos, administración de lotes, almacenamiento de imágenes en la nube ni una suite exhaustiva de E2E. El despliegue público es opcional; las instrucciones se centran en el entorno local.

Con más tiempo, priorizaría:

1. **Gestión de monitoreos:** completar el CRUD, permitiendo editar y eliminar registros existentes, contemplando también su funcionamiento sin conexión.
2. **Historial avanzado:** agregar filtros por fecha, cultivo, lote y tipo de plaga, además de búsquedas y paginación.
3. **Estadísticas y reportes:** incorporar gráficos sobre la evolución de plagas, cantidad de monitoreos realizados y exportación de datos en CSV o PDF.
4. **Gestión de fotos:** permitir adjuntar múltiples imágenes por monitoreo, comprimirlas y almacenarlas en la nube.
5. **Documentación de la API con Swagger:** incorporar documentación interactiva de los endpoints, incluyendo parámetros, esquemas de datos, validaciones, ejemplos de peticiones y respuestas, facilitando las pruebas y la integración con otros sistemas.
6. **Pruebas y compatibilidad:** ampliar los escenarios de testing y realizar mas pruebas en dispositivos Android e iOS reales.
7. **Pruebas E2E dirigidas:** automatizar el escenario de cortar la conexión después de que el servidor persiste el monitoreo y antes de recibir la respuesta.

El objetivo fue resolver el flujo principal con una arquitectura chica.

---

**Autor:** Hernán Sánchez

**Tiempo dedicado:** 1 semana (4 hs/dia aprox).
