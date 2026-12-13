import { Field } from '../entities/field.entity.js';

export class FieldREsponseDto {
  readonly id: number;
  readonly name: string;
  readonly crop: string;
  readonly geometry: Field['geometry'];
  readonly updatedAt: string;

  constructor(field: Field) {
    this.id = field.id;
    this.name = field.name;
    this.crop = field.crop;
    this.geometry = field.geometry;
    this.updatedAt = field.updatedAt.toISOString();
  }
}
