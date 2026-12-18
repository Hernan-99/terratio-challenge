'use client';
import { Suspense } from 'react';
import { useFieldContext } from '@/providers/field-provider';
import { MonitoringHistory } from '@/features/monitoring/components/monitoring-history';
import { MonitoringList } from '@/features/monitoring/components/monitoring-list';

export default function HistoryPage() {
  const { fields } = useFieldContext();

  return (
    <>
      <section>
        <h1 className="text-2xl font-bold">Historial</h1>

        <p className="mt-1 text-sm text-muted">
          Consultá los monitoreos registrados por lote.
        </p>
      </section>

      <Suspense
        fallback={
          <div
            role="status"
            className="rounded-xl border border-border bg-surface p-4"
          >
            <p className="text-sm text-muted">Cargando historial...</p>
          </div>
        }
      >
        <MonitoringHistory fields={fields} />
      </Suspense>

      <details className="rounded-xl border border-border bg-surface p-4">
        <summary className="cursor-pointer font-medium">
          Registros de este dispositivo
        </summary>

        <div className="mt-4">
          <MonitoringList />
        </div>
      </details>
    </>
  );
}
