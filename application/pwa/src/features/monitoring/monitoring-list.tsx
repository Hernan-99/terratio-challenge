'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { Camera, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { db } from '@/lib/db';
import type { SyncStatus } from '@/types/monitoring-record';

const STATUS_CONFIG = {
  pending: {
    label: 'Pendiente',
    icon: Clock,
    className: 'bg-amber-50 text-amber-800',
  },

  synced: {
    label: 'Sincronizado',
    icon: CheckCircle2,
    className: 'bg-green-50 text-green-800',
  },

  error: {
    label: 'Error',
    icon: AlertCircle,
    className: 'bg-red-50 text-red-800',
  },
} satisfies Record<
  SyncStatus,
  {
    label: string;
    icon: typeof Clock;
    className: string;
  }
>;

const dateFormatter = new Intl.DateTimeFormat('es-AR', {
  dateStyle: 'short',
  timeStyle: 'short',
});

export const MonitoringList = () => {
  const records = useLiveQuery(
    () => db.monitoringRecords.orderBy('recordedAt').reverse().toArray(),
    [],
  );

  if (records === undefined) {
    return <p className="text-sm text-muted">Cargando monitoreos...</p>;
  }

  const pending = records.filter(
    (record) => record.status === 'pending',
  ).length;

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Mis monitoreos</h2>

        <span className="text-sm text-muted">{pending} pendientes</span>
      </div>

      {records.length === 0 && (
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-sm text-muted">
            Todavia no registraste monitoreos
          </p>
        </div>
      )}

      {records.map((record) => {
        const status = STATUS_CONFIG[record.status];
        const StatusIcon = status.icon;

        return (
          <article
            key={record.id}
            className="rounded-xl border border-border bg-surface p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold">{record.fieldName}</h3>

                <p className="text-sm text-muted">
                  {record.pest} · {record.count} encontrados
                </p>
              </div>

              <span
                className={`flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium ${status.className}`}
              >
                <StatusIcon size={14} />
                {status.label}
              </span>
            </div>

            <p className="mt-2 text-xs text-muted">
              {dateFormatter.format(new Date(record.recordedAt))}
            </p>

            {record.observation && (
              <p className="mt-2 text-sm wrap-break">{record.observation}</p>
            )}

            {(record.photo || record.photoUrl) && (
              <p className="mt-2 flex items-center gap-1 text-xs text-muted">
                <Camera size={14} />
                Foto adjunta
              </p>
            )}

            {record.syncError && (
              <p className="mt-2 text-xs text-red-700">{record.syncError}</p>
            )}
          </article>
        );
      })}
    </section>
  );
};
