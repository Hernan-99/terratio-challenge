import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Header,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { MonitoringRecordsService } from './monitoring-records.service.js';
import { MAX_PHOTO_SIZE } from './constants/monitoring-records.constants.js';
import { createMonitoringRecordSchema } from './dto/create-monitoring-record.dto.js';

@Controller()
export class MonitoringRecordsController {
  constructor(private readonly monitoringRecordsSv: MonitoringRecordsService) {}

  @Post('monitoring-records')
  @UseInterceptors(
    FileInterceptor('photo', {
      limits: {
        fileSize: MAX_PHOTO_SIZE,
        files: 1,
        fields: 10,
        fieldSize: 16 * 1024,
      },
    }),
  )
  async create(
    @Body() body: unknown,
    @Res({ passthrough: true })
    response: Response,

    @UploadedFile()
    photo?: Express.Multer.File,
  ) {
    const result = createMonitoringRecordSchema.safeParse(body);
    if (!result.success) {
      throw new BadRequestException({
        message: 'Invalid monitorinf record',
        errors: result.error.issues.map((issue) => ({
          field: issue.path.join(),
          message: issue.message,
        })),
      });
    }

    const { record, created } = await this.monitoringRecordsSv.create(
      result.data,
      photo,
    );

    response.status(created ? HttpStatus.CREATED : HttpStatus.OK);

    return record;
  }

  @Get('fields/:id/monitoring-records')
  // no-store, porque lotes pueden cambiar durante la campaña. Entonces cuando pedimos una actualizacion, quiero traerme los datos actuales del servidor y no una respuesta HTTP almacenada anteriormente. Por eso la persistencia offline de esos datos siguen siendo responsabilidad de IndexedDB.
  @Header('Cache-Control', 'no-store')
  findByFieldId(@Param('id', ParseIntPipe) id: number) {
    if (id <= 0 || id > 2147483647) {
      throw new BadRequestException('Invalid field ID');
    }

    return this.monitoringRecordsSv.findByFieldId(id);
  }
}
