import {
  ChevronRight,
  EllipsisVertical,
  LucideIcon,
  Share,
  Smartphone,
  SquarePlus,
  X,
} from 'lucide-react';
import { useRef } from 'react';

type Step = {
  text: string;
  icon?: LucideIcon;
};

type Platform = {
  title: string;
  steps: Step[];
};

const platforms: Platform[] = [
  {
    title: 'iPhone (Safari)',
    steps: [
      { text: 'Abri Terratio desde Safari' },
      { text: 'Presiona Compartir.', icon: Share },
      { text: 'Selecciona Agregar a pantalla de inicio', icon: SquarePlus },
      { text: 'Activa Abrir como app web, si aparece la opcion, y confirma' },
    ],
  },
  {
    title: 'Android (Chrome)',
    steps: [
      { text: 'Abri Terratio desde Chrome' },
      { text: 'Abri el menu del navegador', icon: EllipsisVertical },
      {
        text: 'Selecciona Instalar aplicacion o Agregar a pantalla de inicio',
      },
      { text: 'Confirma la instalacion' },
    ],
  },
];

export const AppInstallGuide = () => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openDialog = () => dialogRef.current?.showModal();
  const closeDialog = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        aria-haspopup="dialog"
        className="flex w-full items-center gap-3 rounded-xl border border-border bg-surface p-4 text-left transition-colors hover:bg-primary/5"
      >
        <div className="rounded-lg bg-primary/10 p-3 text-primary">
          <Smartphone size={22} />
        </div>

        <div className="flex-1">
          <span className="font-semibold">Instalar Terratio</span>
          <p className="mt-1 text-sm text-muted">
            Agrega la aplicacion a tu pantalla de inicio
          </p>
        </div>
        <ChevronRight size={20} className="shrink-0 text-muted" />
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="install-guide-title"
        className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl border border-border bg-surface p-5 text-foreground shadow-xl backdrop:bg-black/50"
      >
        <div className="space-y-4">
          <header className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Smartphone size={20} className="text-primary" />
              <h2 id="install-guide-title" className="text-lg font-semibold">
                Instalar Terratio
              </h2>
            </div>

            <button
              type="button"
              onClick={closeDialog}
              aria-label="Cerrar guía de instalacion"
              className="flex size-10 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-primary/10"
            >
              <X size={22} />
            </button>
          </header>

          <p className="text-sm text-muted">
            Agrega Terratio a tu pantalla de inicio para acceder directamente a
            la aplicacion
          </p>

          {platforms.map((platform) => (
            <section
              key={platform.title}
              className="space-y-3 rounded-lg border border-border p-3"
            >
              <h3 className="text-sm font-semibold">{platform.title}</h3>

              <ol className="list-decimal space-y-3 pl-5 text-sm text-muted">
                {platform.steps.map((step) => {
                  const Icon = step.icon;
                  return (
                    <li key={step.text}>
                      <div className="flex items-start gap-2">
                        {Icon && (
                          <Icon
                            size={18}
                            className="shrink-0 text-primary"
                            aria-hidden="true"
                          />
                        )}
                        <span>{step.text}</span>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}

          <p className="rounded-lg bg-primary/5 p-3 text-xs text-primary">
            Antes de trabajar sin conexion, abri la aplicacion con internet para
            actualizar los lotes y descargar los recursos necesarios
          </p>
          <button
            type="button"
            onClick={closeDialog}
            className="min-h-12 w-full rounded-xl bg-primary px-4 font-medium text-white transition-colors hover:bg-primary-dark"
          >
            Entendido
          </button>
        </div>
      </dialog>
    </>
  );
};
