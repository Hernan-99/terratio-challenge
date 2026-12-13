import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

export interface PolygonGeometry {
  type: 'Polygon';
  coordinates: number[][][];
}

@Entity('fields')
export class Field {
  @PrimaryColumn({ type: 'integer' })
  id!: number;

  @Column({ type: 'varchar', length: 150 })
  name!: string; // lote

  @Column({ type: 'varchar', length: 100 })
  crop!: string; // cultivo

  @Column({ type: 'jsonb' })
  geometry!: PolygonGeometry; // GeoJSON

  @UpdateDateColumn({
    name: 'updated_at',
    type: 'timestamptz',
  })
  updatedAt!: Date; // ultima actualizacion
}
