import { Controller, Get, Header, Param, StreamableFile } from '@nestjs/common';
import { MonitoringRecordsService } from './monitoring-records.service.js';

@Controller('uploads')
export class UploadsController {
  constructor(private readonly monitoringRecordsSv: MonitoringRecordsService) {}

  @Get(':filename')
  @Header('X-Content-Type-Options', 'nosniff')
  @Header('Cache-Control', 'public, max-age=86400')
  async getPhoto(@Param('filename') filename: string): Promise<StreamableFile> {
    const buffer = await this.monitoringRecordsSv.getPhoto(filename);

    const extension = filename.split('.').pop();

    const mimeType =
      extension === 'jpg'
        ? 'image/jpeg'
        : extension === 'png'
          ? 'image/png'
          : 'image/webp';

    return new StreamableFile(buffer, {
      type: mimeType,
      length: buffer.length,
    });
  }
}
