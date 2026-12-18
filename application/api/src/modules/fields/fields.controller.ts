import { Controller, Get, Header, Param, ParseIntPipe } from '@nestjs/common';
import { FieldsService } from './fields.service.js';
import { FieldResponseDto } from './dto/field-response.dto.js';

@Controller('fields')
export class FieldsController {
  constructor(private readonly fieldSv: FieldsService) {}

  @Get()
  // no-store, porque lotes pueden cambiar durante la campaña. Entonces cuando pedimos una actualizacion, quiero traerme los datos actuales del servidor y no una respuesta HTTP almacenada anteriormente. Por eso la persistencia offline de esos datos siguen siendo responsabilidad de IndexedDB.
  @Header('Cache-Control', 'no-store')
  async findAll(): Promise<FieldResponseDto[]> {
    const fields = await this.fieldSv.findAll();

    return fields.map((field) => new FieldResponseDto(field));
  }

  @Get(':id')
  // no-store, porque lotes pueden cambiar durante la campaña. Entonces cuando pedimos una actualizacion, quiero traerme los datos actuales del servidor y no una respuesta HTTP almacenada anteriormente. Por eso la persistencia offline de esos datos siguen siendo responsabilidad de IndexedDB.
  @Header('Cache-Control', 'no-store')
  async findById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<FieldResponseDto> {
    const field = await this.fieldSv.findById(id);

    return new FieldResponseDto(field);
  }
}
