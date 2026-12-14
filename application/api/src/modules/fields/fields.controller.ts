import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { FieldsService } from './fields.service.js';
import { FieldResponseDto } from './dto/field-response.dto.js';

@Controller('fields')
export class FieldsController {
  constructor(private readonly fieldSv: FieldsService) {}

  @Get()
  async findAll(): Promise<FieldResponseDto[]> {
    const fields = await this.fieldSv.findAll();

    return fields.map((field) => new FieldResponseDto(field));
  }

  @Get(':id')
  async findById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<FieldResponseDto> {
    const field = await this.fieldSv.findById(id);

    return new FieldResponseDto(field);
  }
}
