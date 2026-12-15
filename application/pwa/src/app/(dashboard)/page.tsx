'use client';
import { useEffect, useState } from 'react';
import { Bug, MapPin, RefreshCw, Sprout } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { Field } from '@/types/field';

export default function HomePage() {
  const [fields, setFields] = useState<Field[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadFields() {
      try {
        const data = await apiFetch<Field[]>('/fields', {
          signal: controller.signal,
        });
        if (!controller.abort) {
          setFields(data);
        }
      } catch {
        if (!controller.signal.aborted) {
          setError('No se pudo conectar con el servidor.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadFields();

    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setLoading(true);
    setError(null);
    setAttempt((value) => value + 1);
  }

  return (
    <main className="mx-auto min-h-dvh max-w-lg px-4 py-6">
      <header className="mb-8 flex items-center gap-3">
        <div className="rounded-xl bg-primary p-3 text-white">
          <Sprout size={28} />
        </div>

        <div>
          <h1 className="text-2xl font-bold">Terratio</h1>

          <p className="text-sm text-muted">Monitoreo de lotes</p>
        </div>
      </header>

      <section className="mb-6 rounded-2xl bg-primary p-5 text-white">
        <Bug className="mb-3" size={28} />

        <h2 className="text-xl font-semibold">Monitoreo de plagas</h2>

        <p className="mt-2 text-sm text-white/80">
          Consultá tus lotes y registrá monitoreos directamente desde el campo.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Lotes disponibles</h2>

        <div aria-live="polite">
          {loading && <p className="text-muted">Cargando lotes...</p>}

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4">
              <p className="text-sm text-red-800">{error}</p>

              <button
                type="button"
                onClick={retry}
                className="mt-4 flex min-h-12 items-center gap-2 rounded-lg bg-primary px-4 text-white"
              >
                <RefreshCw size={18} />
                Reintentar
              </button>
            </div>
          )}

          {!loading && !error && fields.length === 0 && (
            <p className="text-muted">No hay lotes disponibles.</p>
          )}
        </div>

        {!loading && !error && (
          <div className="space-y-3">
            {fields.map((field) => (
              <article
                key={field.id}
                className="flex items-center gap-4 rounded-xl border border-border bg-surface p-4"
              >
                <div className="rounded-lg bg-green-50 p-3 text-primary">
                  <MapPin size={22} />
                </div>

                <div>
                  <h3 className="font-semibold">{field.name}</h3>

                  <p className="text-sm text-muted">{field.crop}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
