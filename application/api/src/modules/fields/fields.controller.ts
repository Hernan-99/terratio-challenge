import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { FieldsService } from './fields.service.js';
import { FieldREsponseDto } from './dto/field-response.dto.js';

@Controller('fields')
export class FieldsController {
  constructor(private readonly fieldSv: FieldsService) {}

  @Get()
  async findAll(): Promise<FieldREsponseDto[]> {
    const fields = await this.fieldSv.findAll();

    return fields.map((field) => new FieldREsponseDto(field));
  }

  @Get(':id')
  async findById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<FieldREsponseDto> {
    const field = await this.fieldSv.findById(id);

    return new FieldREsponseDto(field);
  }
}
