import 'fake-indexeddb/auto';

import {
  afterAll,
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { db } from '@/lib/db';
import { apiFetch } from '@/lib/api';

import type {
  LocalMonitoringRecord,
  MonitoringRecord,
} from '@/types/monitoring-record';

import { saveMonitoringRecord } from './monitoring-storage.service';
import { syncMonitoringRecords } from './monitoring-sync.service';
import { fieldsFixture } from '@/tests/fixtures/fields.fixture';

vi.mock('@/lib/api', () => ({
  apiFetch: vi.fn(),

  ApiError: class ApiError extends Error {
    constructor(
      public readonly status: number,
      message: string,
    ) {
      super(message);
      this.name = 'ApiError';
    }
  },
}));

const apiMock = vi.mocked(apiFetch);
const monitoringInput = {
  fieldId: 1,
  pest: 'Chinche' as const,
  count: 12,
  observation: 'Monitoring test',
  photo: null,
};

const createResponse = (record: LocalMonitoringRecord): MonitoringRecord => {
  return {
    id: record.id,
    fieldId: record.fieldId,
    pest: record.pest,
    count: record.count,
    observation: record.observation ?? '',
    photoUrl: '',
    recordedAt: record.recordedAt,
    createdAt: record.recordedAt,
  };
};

describe('Monitoring synchronization', () => {
  beforeEach(async () => {
    vi.stubGlobal('navigator', {
      onLine: true,
    });
    apiMock.mockReset();

    await db.open();
    await db.transaction(
      'rw',
      db.fields,
      db.monitoringRecords,
      db.remoteMonitoringRecords,
      async () => {
        await db.fields.clear();
        await db.monitoringRecords.clear();
        await db.remoteMonitoringRecords.clear();
        await db.fields.bulkPut(fieldsFixture);
      },
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  afterAll(async () => {
    await db.delete();
  });

  it('should persist a monitoring record without connectivity', async () => {
    vi.stubGlobal('navigator', {
      onLine: false,
    });

    const record = await saveMonitoringRecord(monitoringInput);
    const storedRecord = await db.monitoringRecords.get(record.id);

    expect(storedRecord).toBeDefined();
    expect(storedRecord?.status).toBe('pending');
    expect(storedRecord?.count).toBe(12);
    expect(apiMock).not.toHaveBeenCalled();
  });

  it('should not send pending records while offline', async () => {
    const record = await saveMonitoringRecord(monitoringInput);
    vi.stubGlobal('navigator', {
      onLine: false,
    });

    const result = await syncMonitoringRecords();
    expect(result).toEqual({
      synced: 0,
      failed: 0,
    });
    expect(apiMock).not.toHaveBeenCalled();
    const storedRecord = await db.monitoringRecords.get(record.id);
    expect(storedRecord?.status).toBe('pending');
  });

  it('should synchronize a record after server confirmation', async () => {
    const record = await saveMonitoringRecord(monitoringInput);
    const response = createResponse(record);

    apiMock.mockResolvedValueOnce(response);

    const result = await syncMonitoringRecords();
    expect(result).toEqual({
      synced: 1,
      failed: 0,
    });

    expect(apiMock).toHaveBeenCalledTimes(1);

    const storedRecord = await db.monitoringRecords.get(record.id);
    expect(storedRecord?.status).toBe('synced');
    expect(storedRecord?.syncedAt).toBeTruthy();
    expect(await db.remoteMonitoringRecords.get(record.id)).toEqual(response);
  });

  it('should preserve a record when a network error occurs', async () => {
    const record = await saveMonitoringRecord(monitoringInput);
    apiMock.mockRejectedValueOnce(new Error('Network connection lost'));

    const result = await syncMonitoringRecords();
    expect(result).toEqual({
      synced: 0,
      failed: 1,
    });

    const storedRecord = await db.monitoringRecords.get(record.id);
    expect(storedRecord?.status).toBe('error');
    expect(storedRecord?.syncError).toBeTruthy();
    expect(await db.monitoringRecords.count()).toBe(1);
  });

  it('should retry using the same monitoring record ID', async () => {
    const record = await saveMonitoringRecord(monitoringInput);
    apiMock.mockRejectedValueOnce(
      new Error('Connection lost before receiving confirmation'),
    );
    await syncMonitoringRecords();

    apiMock.mockResolvedValueOnce(createResponse(record));

    const result = await syncMonitoringRecords();
    expect(result.synced).toBe(1);
    expect(apiMock).toHaveBeenCalledTimes(2);

    const firstRequest = apiMock.mock.calls[0]?.[1]?.body;
    const secondRequest = apiMock.mock.calls[1]?.[1]?.body;

    expect(firstRequest).toBeInstanceOf(FormData);
    expect(secondRequest).toBeInstanceOf(FormData);
    expect((firstRequest as FormData).get('id')).toBe(record.id);
    expect((secondRequest as FormData).get('id')).toBe(record.id);
    expect(await db.monitoringRecords.count()).toBe(1);

    const storedRecord = await db.monitoringRecords.get(record.id);
    expect(storedRecord?.status).toBe('synced');
  });

  it('should not send already synchronized records again', async () => {
    const record = await saveMonitoringRecord(monitoringInput);
    apiMock.mockResolvedValueOnce(createResponse(record));

    await syncMonitoringRecords();
    await syncMonitoringRecords();
    expect(apiMock).toHaveBeenCalledTimes(1);
  });

  it('should reuse the active synchronization when called concurrently', async () => {
    const record = await saveMonitoringRecord(monitoringInput);

    apiMock.mockResolvedValueOnce(createResponse(record));
    const firstSync = syncMonitoringRecords();

    const secondSync = syncMonitoringRecords();
    expect(firstSync).toBe(secondSync);

    await Promise.all([firstSync, secondSync]);
    expect(apiMock).toHaveBeenCalledTimes(1);
  });
});
