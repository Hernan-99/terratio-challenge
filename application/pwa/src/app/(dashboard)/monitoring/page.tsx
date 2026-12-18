'use client';

import { useFieldContext } from '@/providers/field-provider';

import { MonitoringForm } from '@/features/monitoring/components/monitoring-form';

import { SyncStatus } from '@/features/monitoring/components/sync-status';

export default function MonitoringPage() {
  const {
    fields,
    detectedFieldId,
    detection,
    simulatedPosition,
    translationAnchor,
  } = useFieldContext();

  return (
    <>
      <section>
        <h1 className="text-2xl font-bold">Monitoreo</h1>

        <p className="mt-1 text-sm text-muted">
          Registrá las plagas encontradas en el campo.
        </p>
      </section>

      {detection.status === 'ambiguous' && (
        <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
          La precisión del GPS no permite identificar un único lote. Seleccioná
          el lote manualmente.
        </div>
      )}

      {(simulatedPosition || translationAnchor) && (
        <div className="rounded-xl bg-blue-50 p-3 text-sm text-blue-800">
          Estás utilizando herramientas de ubicación de prueba.
        </div>
      )}

      <MonitoringForm fields={fields} detectedFieldId={detectedFieldId} />

      <SyncStatus />
    </>
  );
}
