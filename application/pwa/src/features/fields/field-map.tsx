'use client';
import { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import type { GeoJSONSource, RasterTileSource } from 'maplibre-gl';
import { bbox, circle, featureCollection, point, polygon } from '@turf/turf';
import type { Field } from '@/types/field';
import type { GpsPosition } from '@/types/geolocation';

import {
  BASEMAP_URL,
  BASEMAP_SOURCE_ID,
  BASEMAP_LAYER_ID,
  createFieldMapOptions,
} from './field-map.config';

import { initializeFieldLayers } from './field-map.layers';

import workerSource from 'maplibre-gl/dist/maplibre-gl-worker.mjs?maplibre-worker-source';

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

    const map = new maplibregl.Map(createFieldMapOptions(containerRef.current));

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
      initializeFieldLayers(map);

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

    if (!map || !ready || !BASEMAP_URL) {
      return;
    }

    const source = map.getSource<RasterTileSource>(BASEMAP_SOURCE_ID);

    if (!source) {
      map.addSource(BASEMAP_SOURCE_ID, {
        type: 'raster',
        url: BASEMAP_URL,
        tileSize: 256,
      });
    } else if (online) {
      source.setUrl(BASEMAP_URL);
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

  // actualiza la geometria de los campos del gps y ajusta limites del mapa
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

  // actualiza la posicion actual y exactitud segun gps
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
