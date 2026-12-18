import type { Map } from 'maplibre-gl';

import { featureCollection } from '@turf/turf';

export const initializeFieldLayers = (map: Map): void => {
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
};
