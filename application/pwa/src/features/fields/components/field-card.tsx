import Link from 'next/link';

import { ArrowRight, MapPin, Sprout } from 'lucide-react';

import { getFieldHistoryRoute } from '@/config/routes';

import type { Field } from '@/types/field';

interface FieldCardProps {
  field: Field;
  detected: boolean;
}

function getPolygonPath(field: Field): string {
  const coordinates = field.geometry.coordinates.flat();

  const longitudes = coordinates.map(([longitude]) => longitude);
  const latitudes = coordinates.map(([, latitude]) => latitude);

  const minX = Math.min(...longitudes);
  const maxX = Math.max(...longitudes);
  const minY = Math.min(...latitudes);
  const maxY = Math.max(...latitudes);

  const latitudeFactor = Math.cos((((minY + maxY) / 2) * Math.PI) / 180);

  const width = (maxX - minX) * latitudeFactor;
  const height = maxY - minY;

  const scale = 80 / Math.max(width, height, Number.EPSILON);

  const offsetX = (120 - width * scale) / 2;
  const offsetY = (100 - height * scale) / 2;

  return field.geometry.coordinates
    .map((ring) => {
      const points = ring.map(([longitude, latitude]) => {
        const x = offsetX + (longitude - minX) * latitudeFactor * scale;

        const y = offsetY + (maxY - latitude) * scale;

        return `${x},${y}`;
      });

      return `M ${points.join(' L ')} Z`;
    })
    .join(' ');
}

export function FieldCard({ field, detected }: FieldCardProps) {
  const isSoybean = field.crop === 'Soja';

  return (
    <Link
      href={getFieldHistoryRoute(field.id)}
      prefetch
      aria-label={`Ver historial de ${field.name}`}
      className={`group block overflow-hidden rounded-xl border bg-surface outline-none transition-all hover:border-primary focus-visible:ring-2 focus-visible:ring-primary active:scale-[0.98] ${
        detected
          ? 'border-green-600 ring-1 ring-inset ring-green-600'
          : 'border-border'
      }`}
    >
      <div className="relative flex h-32 items-center justify-center overflow-hidden bg-[#edf1e8]">
        <svg viewBox="0 0 120 100" className="h-28 w-full" aria-hidden="true">
          <path
            d={getPolygonPath(field)}
            fill={isSoybean ? '#a1c899' : '#e4ce8d'}
            stroke={detected ? '#15803d' : '#647d59'}
            strokeWidth={detected ? 2 : 1}
            strokeLinejoin="round"
            fillRule="evenodd"
          />
        </svg>

        {detected && (
          <span className="absolute top-2 right-2 flex items-center gap-1 rounded-full bg-green-700 px-2 py-1 text-xs font-medium text-white">
            <MapPin size={12} />
            Detectado
          </span>
        )}
      </div>

      <div className="space-y-2 p-4">
        <h3 className="truncate font-semibold">{field.name}</h3>

        <div className="flex items-center gap-2 text-sm text-muted">
          <Sprout
            size={16}
            className={isSoybean ? 'text-green-700' : 'text-amber-600'}
          />

          {field.crop}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-border pt-3 text-xs font-medium text-primary">
          <span>Ver historial</span>

          <ArrowRight
            size={16}
            className="shrink-0 transition-transform group-hover:translate-x-1"
          />
        </div>
      </div>
    </Link>
  );
}
