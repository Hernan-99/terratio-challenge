import type { MapOptions } from 'maplibre-gl';

const MAPTILER_KEY = process.env.NEXT_PUBLIC_MAPTILER_KEY;

export const BASEMAP_SOURCE_ID = 'maptiler-basemap';
export const BASEMAP_LAYER_ID = 'basemap-layer';

export const BASEMAP_URL = MAPTILER_KEY
  ? `https://api.maptiler.com/maps/hybrid-v4/256/tiles.json?key=${MAPTILER_KEY}`
  : null;

export const createFieldMapOptions = (
  container: HTMLDivElement,
): MapOptions =>{
  return {
    container,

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
  };
}