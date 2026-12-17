'use client';

import {
  AlertCircle,
  CheckCircle2,
  Clock,
  RefreshCw,
  WifiOff,
} from 'lucide-react';

import { useMonitoringSync } from '../hooks/use-monitoring-sync';

export function SyncStatus() {
  const {
    online,
    syncing,
    pendingCount,
    errorCount,
    syncedCount,
    lastResult,
    error,
    sync,
  } = useMonitoringSync();

  const totalPending = pendingCount + errorCount;
  const message = syncing
    ? 'Enviando monitoreos al servidor...'
    : !online
      ? 'Los monitoreos se conservan en el dispositivo'
      : errorCount > 0
        ? 'Hay monitoreos que requieren un reintento'
        : totalPending > 0
          ? `${totalPending} monitoreos por sincronizar`
          : 'Todos los monitoreos locales están sincronizados';

  return (
    <section className="space-y-4 rounded-xl border border-border bg-surface p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">Sincronizacion</h2>

          <p className="mt-1 text-sm text-muted">{message}</p>
        </div>

        <RefreshCw
          size={20}
          className={syncing ? 'animate-spin text-primary' : 'text-muted'}
        />
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-lg bg-amber-50 p-3">
          <Clock size={18} className="text-amber-700" />

          <p className="mt-2 text-xl font-bold text-amber-900">
            {pendingCount}
          </p>

          <p className="text-xs text-amber-800">Pendientes</p>
        </div>

        <div className="rounded-lg bg-green-50 p-3">
          <CheckCircle2 size={18} className="text-green-700" />

          <p className="mt-2 text-xl font-bold text-green-900">{syncedCount}</p>

          <p className="text-xs text-green-800">Enviados</p>
        </div>

        <div className="rounded-lg bg-red-50 p-3">
          <AlertCircle size={18} className="text-red-700" />

          <p className="mt-2 text-xl font-bold text-red-900">{errorCount}</p>

          <p className="text-xs text-red-800">Errores</p>
        </div>
      </div>

      {!online && (
        <div className="flex items-center gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          <WifiOff size={18} />
          Los monitoreos se enviaran cuando recuperes conexion
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}

      {lastResult && lastResult.synced > 0 && (
        <p className="text-sm text-green-700">
          Ultimo envio: {lastResult.synced} monitoreos sincronizados
        </p>
      )}

      <button
        type="button"
        disabled={!online || syncing || totalPending === 0}
        onClick={() => void sync()}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 font-medium text-white disabled:opacity-50"
      >
        <RefreshCw size={18} className={syncing ? 'animate-spin' : ''} />

        {syncing
          ? 'Sincronizando...'
          : errorCount > 0
            ? 'Reintentar sincronizacion'
            : 'Sincronizar ahora'}
      </button>
    </section>
  );
}
