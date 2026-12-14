import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { PESTS, type Pest } from '../constants/monitoring-records.constants.js';
import { Field } from '../../fields/entities/field.entity.js';

@Entity('monitoring_records')
@Index(['fieldId', 'recordedAt'])
@Check('"count" BETWEEN 0 AND 50')
@Check(`"pest" IN (${PESTS.map((pest) => `'${pest}'`).join(', ')})`) 
export class MonitoringRecord {
  @PrimaryColumn({ type: 'uuid' })
  id!: string;

  @Column({
    name: 'field_id',
    type: 'integer',
  })
  fieldId!: number;

  @ManyToOne(() => Field, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'field_id' })
  field!: Field;

  @Column({ type: 'varchar', length: 50 })
  pest!: Pest;

  @Column({ type: 'integer' })
  count!: number;

  @Column({ type: 'text', nullable: true })
  observation!: string | null;

  @Column({
    name: 'photo_url',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  photoUrl!: string | null;

  @Column({
    name: 'recorded_at',
    type: 'timestamptz',
  })
  recordedAt!: Date;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamptz',
  })
  createdAt!: Date;
}
