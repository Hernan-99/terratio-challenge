'use client';
import { useFieldMap, type FieldMapOptions } from '../hooks/use-field-map';

export const FieldMap = ({
  fields,
  position,
  detectedFieldId,
  online,
}: FieldMapOptions) => {
  const { containerRef, ready, centerOnPosition, fitFields } = useFieldMap({
    fields,
    position,
    detectedFieldId,
    online,
  });

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-surface">
      <div
        ref={containerRef}
        className="h-96 w-full"
        aria-label="Mapa de lotes y ubicación actual"
      />

      {!online && (
        <div
          role="status"
          className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-800"
        >
          Mapa sin conexión, se muestran los lotes almacenados localmente.
        </div>
      )}

      <div className="flex gap-2 p-3">
        <button
          type="button"
          disabled={!ready || fields.length === 0}
          onClick={fitFields}
          className="min-h-11 flex-1 rounded-lg border border-border text-sm disabled:opacity-50"
        >
          Ver lotes
        </button>

        <button
          type="button"
          disabled={!ready || !position}
          onClick={centerOnPosition}
          className="min-h-11 flex-1 rounded-lg bg-primary text-sm text-white disabled:opacity-50"
        >
          Mi ubicación
        </button>
      </div>

      <div className="flex flex-wrap gap-4 px-3 pb-3 text-xs">
        <span className="flex items-center gap-1">
          <span className="size-3 rounded-sm bg-[#70a567]" />
          Soja
        </span>

        <span className="flex items-center gap-1">
          <span className="size-3 rounded-sm bg-[#dfbf68]" />
          Maíz
        </span>

        <span className="flex items-center gap-1">
          <span className="size-3 rounded-full bg-blue-500" />
          Ubicación GPS
        </span>
      </div>
    </section>
  );
};
