'use client';
import { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import type { GeoJSONSource, RasterTileSource } from 'maplibre-gl';
import { bbox, circle, featureCollection, point, polygon } from '@turf/turf';
import type { Field } from '@/types/field';
import type { GpsPosition } from '@/types/geolocation';
import workerSource from 'maplibre-gl/dist/maplibre-gl-worker.mjs?maplibre-worker-source';

const MAPTILER_KEY = process.env.NEXT_PUBLIC_MAPTILER_KEY;

const BASEMAP_SOURCE_ID = 'maptiler-basemap';
const BASEMAP_LAYER_ID = 'basemap-layer';

interface FieldMapProps {
  fields: Field[];
  position: GpsPosition | null;
  detectedFieldId: number | null;
  online: boolean;
}

export function FieldMap({
  fields,
  position,
  detectedFieldId,
  online,
}: FieldMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);

  const [ready, setReady] = useState(false);

  // se crea el mapa una sola vez
  useEffect(() => {
    if (!containerRef.current) {
      return;
    }

    const workerBlob = new Blob([workerSource], {
      type: 'text/javascript',
    });
    const workerUrl = URL.createObjectURL(workerBlob);
    maplibregl.setWorkerUrl(workerUrl);

    const map = new maplibregl.Map({
      container: containerRef.current,

      style: {
        version: 8,
        sources: {},
        layers: [
          {
            id: 'background',
            type: 'background',
            paint: {
              'background-color': '#e9eee6',
            },
          },
        ],
      },

      center: [-61.18, -27.21],
      zoom: 13,
      maxZoom: 20,
      pitchWithRotate: false,
      dragRotate: false,
      renderWorldCopies: false,
    });

    mapRef.current = map;

    map.addControl(
      new maplibregl.NavigationControl({
        showCompass: false,
      }),
      'top-right',
    );

    map.addControl(
      new maplibregl.ScaleControl({
        unit: 'metric',
      }),
      'bottom-left',
    );

    map.on('load', () => {
      map.addSource('fields', {
        type: 'geojson',
        data: featureCollection([]),
      });

      map.addSource('position', {
        type: 'geojson',
        data: featureCollection([]),
      });

      map.addSource('accuracy', {
        type: 'geojson',
        data: featureCollection([]),
      });

      map.addLayer({
        id: 'fields-fill',
        type: 'fill',
        source: 'fields',

        paint: {
          'fill-color': [
            'match',
            ['get', 'crop'],
            'Soja',
            '#70a567',
            'Maíz',
            '#dfbf68',
            '#9ca3af',
          ],

          'fill-opacity': 0.65,
        },
      });

      map.addLayer({
        id: 'fields-outline',
        type: 'line',
        source: 'fields',

        paint: {
          'line-color': '#426443',
          'line-width': 2,
        },
      });

      map.addLayer({
        id: 'field-detected',
        type: 'line',
        source: 'fields',

        filter: ['==', ['get', 'id'], -1],

        paint: {
          'line-color': '#15803d',
          'line-width': 5,
        },
      });

      map.addLayer({
        id: 'accuracy-fill',
        type: 'fill',
        source: 'accuracy',

        paint: {
          'fill-color': '#3b82f6',
          'fill-opacity': 0.2,
        },
      });

      map.addLayer({
        id: 'accuracy-outline',
        type: 'line',
        source: 'accuracy',

        paint: {
          'line-color': '#2563eb',
          'line-width': 1.5,
        },
      });

      map.addLayer({
        id: 'gps-position',
        type: 'circle',
        source: 'position',

        paint: {
          'circle-radius': 7,
          'circle-color': '#2563eb',
          'circle-stroke-color': '#ffffff',
          'circle-stroke-width': 2,
        },
      });

      setReady(true);
    });

    return () => {
      map.remove();
      mapRef.current = null;
      URL.revokeObjectURL(workerUrl);
    };
  }, []);

  // Inicia un mapa de base y vuelve a actualizarlo cuando vuelve la conexion
  useEffect(() => {
    const map = mapRef.current;

    if (!map || !ready || !MAPTILER_KEY) {
      return;
    }

    const basemapUrl = `https://api.maptiler.com/maps/hybrid-v4/256/tiles.json?key=${MAPTILER_KEY}`;

    const source = map.getSource<RasterTileSource>(BASEMAP_SOURCE_ID);

    if (!source) {
      map.addSource(BASEMAP_SOURCE_ID, {
        type: 'raster',
        url: basemapUrl,
        tileSize: 256,
      });
    } else if (online) {
      source.setUrl(basemapUrl);
    }

    if (!map.getLayer(BASEMAP_LAYER_ID)) {
      map.addLayer(
        {
          id: BASEMAP_LAYER_ID,
          type: 'raster',
          source: BASEMAP_SOURCE_ID,
        },
        'fields-fill',
      );
    }
  }, [ready, online]);

  // actualiza la posicion del gps y exactitud
  useEffect(() => {
    const map = mapRef.current;

    if (!map || !ready) {
      return;
    }

    const collection = featureCollection(
      fields.map((field) =>
        polygon(field.geometry.coordinates, {
          id: field.id,
          name: field.name,
          crop: field.crop,
        }),
      ),
    );

    map.getSource<GeoJSONSource>('fields')?.setData(collection);

    if (fields.length > 0) {
      const [west, south, east, north] = bbox(collection);

      map.fitBounds(
        [
          [west, south],
          [east, north],
        ],
        {
          padding: 35,
          maxZoom: 16,
          duration: 0,
        },
      );
    }
  }, [fields, ready]);

  useEffect(() => {
    const map = mapRef.current;

    if (!map || !ready) {
      return;
    }

    const location = position ? point([position.long, position.lat]) : null;
    const positions = featureCollection(location ? [location] : []);
    const accuracy = featureCollection(
      location && position
        ? [
            circle(location, position.accuracy, {
              units: 'meters',
              steps: 64,
            }),
          ]
        : [],
    );

    map.getSource<GeoJSONSource>('position')?.setData(positions);

    map.getSource<GeoJSONSource>('accuracy')?.setData(accuracy);
  }, [position, ready]);

  // resalta el campo detectado
  useEffect(() => {
    if (!ready || !mapRef.current) {
      return;
    }

    mapRef.current.setFilter('field-detected', [
      '==',
      ['get', 'id'],
      detectedFieldId ?? -1,
    ]);
  }, [detectedFieldId, ready]);

  const centerOnPosition = () => {
    if (!position || !mapRef.current) {
      return;
    }

    mapRef.current.easeTo({
      center: [position.long, position.lat],
      zoom: 16,
    });
  };

  const fitFields = () => {
    if (!mapRef.current || fields.length === 0) {
      return;
    }

    const collection = featureCollection(
      fields.map((field) => polygon(field.geometry.coordinates)),
    );

    const [west, south, east, north] = bbox(collection);

    mapRef.current.fitBounds(
      [
        [west, south],
        [east, north],
      ],
      {
        padding: 35,
        maxZoom: 16,
      },
    );
  };

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-surface">
      <div
        ref={containerRef}
        className="h-96 w-full"
        aria-label="Mapa de lotes y ubicación actual"
      />
      {!online && (
        <div
          role="status"
          className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-800"
        >
          Mapa sin conexion, se muestran los lotes almacenados localmente.
        </div>
      )}

      <div className="flex gap-2 p-3">
        <button
          type="button"
          disabled={!ready || fields.length === 0}
          onClick={fitFields}
          className="min-h-11 flex-1 rounded-lg border border-border text-sm disabled:opacity-50"
        >
          Ver lotes
        </button>

        <button
          type="button"
          disabled={!ready || !position}
          onClick={centerOnPosition}
          className="min-h-11 flex-1 rounded-lg bg-primary text-sm text-white disabled:opacity-50"
        >
          Mi ubicación
        </button>
      </div>

      <div className="flex flex-wrap gap-4 px-3 pb-3 text-xs">
        <span className="flex items-center gap-1">
          <span className="size-3 rounded-sm bg-[#70a567]" />
          Soja
        </span>

        <span className="flex items-center gap-1">
          <span className="size-3 rounded-sm bg-[#dfbf68]" />
          Maíz
        </span>

        <span className="flex items-center gap-1">
          <span className="size-3 rounded-full bg-blue-500" />
          Ubicacion GPS
        </span>
      </div>
    </section>
  );
}
