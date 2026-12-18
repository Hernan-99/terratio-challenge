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
} from '../config/field-map.config';

import { initializeFieldLayers } from '../config/field-map.layers';

import workerSource from 'maplibre-gl/dist/maplibre-gl-worker.mjs?maplibre-worker-source';

export interface FieldMapOptions {
  fields: Field[];
  position: GpsPosition | null;
  detectedFieldId: number | null;
  online: boolean;
}

export function useFieldMap({
  fields,
  position,
  detectedFieldId,
  online,
}: FieldMapOptions) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);

  const [ready, setReady] = useState(false);

  // inicializa el mapa y las capas locales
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

  // carga el mapa de base y se actualiza cuando se reestablece la conexion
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

  // actualiza la geometria de los campos y ajusta los limites del mapa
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

  // Actualiza la posicion actual y la exactitud segun gps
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

  const centerOnPosition = (): void => {
    if (!position || !mapRef.current) {
      return;
    }

    mapRef.current.easeTo({
      center: [position.long, position.lat],
      zoom: 16,
    });
  };

  const fitFields = (): void => {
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

  return {
    containerRef,
    ready,
    centerOnPosition,
    fitFields,
  };
}
