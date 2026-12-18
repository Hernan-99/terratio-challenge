'use client';
import Link from 'next/link';
import {
  ArrowRight,
  ClipboardPlus,
  Layers,
  Map,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { ROUTES } from '@/config/routes';
import { useFieldContext } from '@/providers/field-provider';

import { FieldsCarousel } from '@/features/fields/components/fields-carousel';
import { useMonitoringSync } from '@/features/monitoring/hooks/use-monitoring-sync';
import { AppInstallGuide } from '@/components/common/app-install-guide';

export default function HomePage() {
  const { fields, detectedFieldId, loading, refreshing, error } =
    useFieldContext();

  const { pendingCount, errorCount, syncedCount } = useMonitoringSync();

  return (
    <>
      <AppInstallGuide />

      <section>
        <h1 className="text-2xl font-bold">Panel de campo</h1>

        <p className="mt-1 text-sm text-muted">Gestiona tus monitoreos</p>
      </section>

      <section className="space-y-4 rounded-2xl bg-primary p-5 text-white">
        <ClipboardPlus size={30} />

        <div>
          <h2 className="text-xl font-bold">Nuevo monitoreo</h2>

          <p className="mt-2 text-sm text-white/80">
            Crea registros sobre plagas en tus lotes.
          </p>
        </div>

        <Link
          href={ROUTES.monitoring}
          className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-4 font-semibold text-primary"
        >
          Registrar monitoreo
          <ArrowRight size={18} />
        </Link>
      </section>

      <section className="grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-border bg-surface p-3">
          <Layers size={20} className="text-primary" />

          <p className="mt-2 text-2xl font-bold">
            {loading ? '—' : fields.length}
          </p>

          <p className="text-xs text-muted">Lotes</p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-3">
          <Clock size={20} className="text-amber-600" />

          <p className="mt-2 text-2xl font-bold">{pendingCount + errorCount}</p>

          <p className="text-xs text-muted">Por enviar</p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-3">
          <CheckCircle2 size={20} className="text-green-700" />

          <p className="mt-2 text-2xl font-bold">{syncedCount}</p>

          <p className="text-xs text-muted">Enviados</p>
        </div>
      </section>

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800"
        >
          {error}
          {fields.length > 0 && ' Se muestran los lotes almacenados.'}
        </p>
      )}

      {loading || (refreshing && fields.length === 0) ? (
        <p className="text-sm text-muted">Cargando lotes...</p>
      ) : (
        <FieldsCarousel fields={fields} detectedFieldId={detectedFieldId} />
      )}

      <Link
        href={ROUTES.map}
        className="flex items-center gap-3 rounded-xl border border-border bg-surface p-4"
      >
        <div className="rounded-xl bg-primary/10 p-3 text-primary">
          <Map size={24} />
        </div>

        <div className="flex-1">
          <p className="font-semibold">Mapa de lotes</p>

          <p className="mt-1 text-sm text-muted">
            Consulta tu ubicacion en el campo
          </p>
        </div>

        <ArrowRight size={20} className="text-muted" />
      </Link>
    </>
  );
}
