import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Field } from './entities/field.entity.js';
import { Repository } from 'typeorm';

@Injectable()
export class FieldsService {
  constructor(
    @InjectRepository(Field)
    private readonly fieldRepo: Repository<Field>,
  ) {}

  findAll(): Promise<Field[]> {
    return this.fieldRepo.find({
      order: {
        id: 'ASC',
      },
    });
  }

  async findById(id: number): Promise<Field> {
    const field = await this.fieldRepo.findOneBy({ id });

    if (!field) {
      throw new NotFoundException(`Field ${id} not found`);
    }

    return field;
  }
}
