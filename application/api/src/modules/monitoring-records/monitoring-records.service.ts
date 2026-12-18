import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { fileTypeFromBuffer } from 'file-type';
import { appConfig } from '../../config/app.config.js';
import { createMonitoringRecordDto } from './dto/create-monitoring-record.dto.js';
import { MonitoringRecord } from './entities/monitoring-record.entity.js';
import { FieldsService } from '../fields/fields.service.js';
import {
  ALLOWED_PHOTO_TYPES,
  MAX_PHOTO_SIZE,
} from './constants/monitoring-records.constants.js';
import { randomUUID } from 'crypto';

@Injectable()
export class MonitoringRecordsService {
  private readonly logger = new Logger(MonitoringRecordsService.name);
  private readonly uploadDir: string;

  constructor(
    @InjectRepository(MonitoringRecord)
    private readonly repository: Repository<MonitoringRecord>,
    private readonly fieldsSv: FieldsService,

    @Inject(appConfig.KEY)
    config: ConfigType<typeof appConfig>,
  ) {
    this.uploadDir = resolve(config.uploadDir);
  }

  async create(
    dto: createMonitoringRecordDto,
    photo?: Express.Multer.File,
  ): Promise<{ record: MonitoringRecord; created: boolean }> {
    await this.fieldsSv.findById(dto.fieldId);
    const existing = await this.repository.findOneBy({
      id: dto.id,
    });

    if (existing) {
      return {
        record: existing,
        created: false,
      };
    }

    const photoUrl = photo ? await this.savePhoto(photo) : null;

    const result = await this.repository
      .createQueryBuilder()
      .insert()
      .into(MonitoringRecord)
      .values({
        id: dto.id,
        fieldId: dto.fieldId,
        pest: dto.pest,
        count: dto.count,
        observation: dto.observation || null,
        photoUrl,
        recordedAt: new Date(dto.recordedAt),
      })
      .orIgnore()
      .returning(['id'])
      .updateEntity(false)
      .execute();

    const rows: unknown = result.raw;

    const created = Array.isArray(rows) && rows.length > 0;

    const record = await this.repository.findOneByOrFail({
      id: dto.id,
    });

    if (photoUrl && record.photoUrl !== photoUrl) {
      const filename = photoUrl.split('/').pop()!;

      await rm(resolve(this.uploadDir, filename), {
        force: true,
      }).catch((err: unknown) => {
        this.logger.warn(
          `Could not remove unused photo ${filename}: ${String(err)}`,
        );
      });
    }

    return { record, created };
  }

  async findByFieldId(fieldId: number): Promise<MonitoringRecord[]> {
    await this.fieldsSv.findById(fieldId);

    return this.repository.find({
      where: { fieldId },
      order: {
        recordedAt: 'DESC',
        createdAt: 'DESC',
        id: 'DESC',
      },
    });
  }

  private async savePhoto(photo: Express.Multer.File): Promise<string> {
    if (!photo.buffer?.length || photo.size > MAX_PHOTO_SIZE) {
      throw new BadRequestException('Invalid photo size');
    }

    const type = await fileTypeFromBuffer(photo.buffer).catch(() => undefined);

    if (!type || !ALLOWED_PHOTO_TYPES.includes(type.mime)) {
      throw new BadRequestException(
        'Only JPEG, PNG and WEBP photos are allowed',
      );
    }

    await mkdir(this.uploadDir, { recursive: true });

    const filename = `${randomUUID()}.${type.ext}`;
    await writeFile(resolve(this.uploadDir, filename), photo.buffer, {
      flag: 'wx',
    });

    return `/api/v1/uploads/${filename}`;
  }

  async getPhoto(filename: string): Promise<Buffer> {
    if (!/^[a-f0-9-]{36}\.(jpg|png|webp)$/.test(filename)) {
      throw new NotFoundException('Photo not found');
    }

    try {
      return await readFile(resolve(this.uploadDir, filename));
    } catch (err: unknown) {
      if (err instanceof Error && 'code' in err && err.code === 'ENOENT') {
        throw new NotFoundException('Photo not found');
      }
      throw err;
    }
  }
}
