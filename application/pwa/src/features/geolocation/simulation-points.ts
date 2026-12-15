import { GpsPosition } from '@/types/geolocation';

interface SimulationPoint {
  id: number;
  label: string;
  position: GpsPosition;
}

export const SIMULATION_POINTS: SimulationPoint[] = [
  {
    id: 1,
    label: 'Centro de La Loma 1',
    position: {
      lat: -27.2064,
      long: -61.185,
      accuracy: 10,
    },
  },
  {
    id: 2,
    label: 'Borde La Loma 1 / La Loma 2',
    position: {
      lat: -27.2064,
      long: -61.1799,
      accuracy: 30,
    },
  },
  {
    id: 3,
    label: 'Centro de Callejón',
    position: {
      lat: -27.206,
      long: -61.17,
      accuracy: 10,
    },
  },
  {
    id: 4,
    label: 'Callejón con GPS impreciso',
    position: {
      lat: -27.206,
      long: -61.17,
      accuracy: 100,
    },
  },
  {
    id: 5,
    label: 'Camino entre lotes',
    position: {
      lat: -27.2104,
      long: -61.175,
      accuracy: 10,
    },
  },
];
