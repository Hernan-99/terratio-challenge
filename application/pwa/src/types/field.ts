export interface PolygonGeometry {
  type: 'Polygon';
  coordinates: number[][][];
}

export interface Field {
  id: number;
  name: string;
  crop: string;
  geometry: PolygonGeometry;
  updatedAt: string;
}
