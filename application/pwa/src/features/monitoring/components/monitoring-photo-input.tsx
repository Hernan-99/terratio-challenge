'use client';
import { useRef } from 'react';
import Image from 'next/image';
import { Camera, Trash2 } from 'lucide-react';
import {
  ALLOWED_PHOTO_TYPES,
  MAX_PHOTO_SIZE,
} from '../schemas/monitoring-schema';

interface Props {
  photo: File | null;
  preview: string | null;
  error?: string;
  selectionError: string | null;
  disabled: boolean;
  onSelect: (file: File) => void;
  onRemove: () => void;
  onClearError: () => void;
}

export const MonitoringPhotoInput = ({
  photo,
  preview,
  error,
  selectionError,
  disabled,
  onSelect,
  onRemove,
  onClearError,
}: Props) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const message = selectionError || error;

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium">Fotografía (opcional)</p>

      {photo && preview && (
        <div className="overflow-hidden rounded-xl border border-border bg-background">
          <div className="relative aspect-video w-full">
            <Image
              src={preview}
              alt="Vista previa de la fotografía del monitoreo"
              fill
              unoptimized
              className="object-contain"
            />
          </div>

          <div className="border-t border-border p-3">
            <p className="truncate text-sm font-medium">{photo.name}</p>

            <p className="mt-1 text-xs text-muted">
              {(photo.size / (1024 * 1024)).toFixed(2)} MB
            </p>
          </div>
        </div>
      )}

      <input
        ref={fileInputRef}
        id="monitoring-photo"
        type="file"
        accept={ALLOWED_PHOTO_TYPES.join(',')}
        capture="environment"
        disabled={disabled}
        onChange={(event) => {
          const file = event.target.files?.[0];

          event.target.value = '';

          if (file) {
            onSelect(file);
          }
        }}
        className="hidden"
      />

      <div className="flex gap-2">
        <button
          type="button"
          disabled={disabled}
          onClick={() => fileInputRef.current?.click()}
          className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg border border-border px-3 text-sm font-medium transition-colors hover:bg-primary/5 disabled:opacity-50"
        >
          <Camera size={20} />

          {photo ? 'Cambiar fotografía' : 'Adjuntar fotografía'}
        </button>

        {photo && (
          <button
            type="button"
            disabled={disabled}
            onClick={onRemove}
            aria-label="Eliminar fotografía"
            title="Eliminar fotografía"
            className="flex min-h-12 items-center justify-center gap-2 rounded-lg border border-red-200 px-4 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 disabled:opacity-50"
          >
            <Trash2 size={18} />
            Quitar
          </button>
        )}
      </div>

      {message && (
        <div className="space-y-2">
          <p role="alert" className="text-xs text-red-600">
            {message}
          </p>

          {selectionError && (
            <button
              type="button"
              disabled={disabled}
              onClick={onClearError}
              className="text-xs font-medium text-primary underline"
            >
              Descartar selección inválida
            </button>
          )}
        </div>
      )}

      {!photo && (
        <p className="text-xs text-muted">
          JPEG, PNG o WebP. Tamaño máximo: {MAX_PHOTO_SIZE / (1024 * 1024)} MB.
        </p>
      )}
    </div>
  );
};
