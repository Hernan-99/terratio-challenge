import {
  EllipsisVertical,
  LucideIcon,
  Share,
  Smartphone,
  SquarePlus,
} from 'lucide-react';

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
  return (
    <section className="space-y-4 rounded-xl border border-border bg-surface p-4">
      <div className="flex items-center gap-2">
        <Smartphone size={20} className="text-primary" />
        <h2 className="font-semibold">Instalar Terratio</h2>
      </div>

      <p className="text-sm text-muted">
        Agrega Terratio a tu pantalla de inicio para acceder directamente a la
        aplicacion
      </p>

      {platforms.map((platform) => (
        <div
          key={platform.title}
          className="space-y-3 rounded-lg border border-border p-3"
        >
          <h3 className="text-sm font-semibold">{platform.title}</h3>
          <ol className="space-y-3 text-sm text-muted">
            {platform.steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <li key={step.text} className="flex items-center gap-2">
                  {Icon && (
                    <Icon
                      size={18}
                      className="shrink-0 text-primary"
                      aria-hidden="true"
                    />
                  )}
                  {i + 1}. {step.text}
                </li>
              );
            })}
          </ol>
        </div>
      ))}

      <p className="rounded-lg bg-primary/5 p-3 text-xs text-primary">
        Antes de trabajar sin conexion, abri la aplicacion con internet para
        actualizar los lotes y descargar los recursos necesarios
      </p>
    </section>
  );
};
