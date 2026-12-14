import { randomUUID } from 'node:crypto';
import { createMonitoringRecordSchema } from './dto/create-monitoring-record.dto.js';

describe('CreateMonitoringRcord', () => {
  const payload = {
    id: randomUUID(),
    fieldId: 1,
    pest: 'Chinche',
    count: 12,
    recordedAt: '2026-01-01T12:00:00.000Z',
  };

  it('should accept a valid monitoring record', () => {
    expect(createMonitoringRecordSchema.safeParse(payload).success).toBe(true);
  });

  it.each([-1, 51, 10.5, ''])('should reject invalid count %s', (count) => {
    expect(
      createMonitoringRecordSchema.safeParse({
        ...payload,
        count,
      }).success,
    ).toBe(false);
  });

  it('should reject an unknown pest', () => {
    expect(
      createMonitoringRecordSchema.safeParse({
        ...payload,
        pest: 'Unknown',
      }).success,
    ).toBe(false);
  });

  it('should accept multipart numeric fields', () => {
    const result = createMonitoringRecordSchema.parse({
      ...payload,
      fieldId: '1',
      count: '12',
    });

    expect(result.fieldId).toBe(1);
    expect(result.count).toBe(12);
  });
});
