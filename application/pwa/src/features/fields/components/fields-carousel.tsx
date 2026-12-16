'use client';

import { useRef } from 'react';

import { ChevronLeft, ChevronRight, Layers } from 'lucide-react';

import { FieldCard } from './field-card';

import type { Field } from '@/types/field';

interface FieldsCarouselProps {
  fields: Field[];
  detectedFieldId: number | null;
}

export function FieldsCarousel({
  fields,
  detectedFieldId,
}: FieldsCarouselProps) {
  const carouselRef = useRef<HTMLDivElement>(null);

  function scroll(direction: 'left' | 'right') {
    const carousel = carouselRef.current;

    if (!carousel) {
      return;
    }

    const card = carousel.firstElementChild;

    if (!card) {
      return;
    }

    const gap = Number.parseFloat(getComputedStyle(carousel).columnGap) || 0;

    const distance = card.getBoundingClientRect().width + gap;

    carousel.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  }

  return (
    <section className="min-w-0 space-y-3" aria-label="Lotes disponibles">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Layers size={20} className="text-primary" />
            Lotes disponibles
          </h2>

          <p className="mt-1 text-sm text-muted">
            {fields.length}{' '}
            {fields.length === 1 ? 'lote registrado' : 'lotes registrados'}
          </p>

          {fields.length > 0 && (
            <p className="mt-1 text-xs text-muted">
              Seleccioná un lote para consultar su historial.
            </p>
          )}
        </div>

        {fields.length > 1 && (
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => scroll('left')}
              aria-label="Lote anterior"
              className="flex size-11 items-center justify-center rounded-lg border border-border bg-surface transition-colors hover:bg-green-50"
            >
              <ChevronLeft size={20} />
            </button>

            <button
              type="button"
              onClick={() => scroll('right')}
              aria-label="Lote siguiente"
              className="flex size-11 items-center justify-center rounded-lg border border-border bg-surface transition-colors hover:bg-green-50"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        )}
      </div>

      {fields.length === 0 ? (
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-sm text-muted">No hay lotes disponibles.</p>
        </div>
      ) : (
        <div
          ref={carouselRef}
          tabIndex={0}
          aria-label="Carrusel de lotes"
          className="scrollbar-hide flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3"
        >
          {fields.map((field) => (
            <div
              key={field.id}
              className="w-[75%] shrink-0 snap-start sm:w-[calc((100%-1.5rem)/3)]"
            >
              <FieldCard
                field={field}
                detected={detectedFieldId === field.id}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
