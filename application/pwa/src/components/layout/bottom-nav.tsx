'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { House, Map, ClipboardPlus, History } from 'lucide-react';
import { ROUTES } from '@/config/routes';

const NAVIGATION_ITEMS = [
  {
    href: ROUTES.home,
    label: 'Inicio',
    icon: House,
  },
  {
    href: ROUTES.map,
    label: 'Mapa',
    icon: Map,
  },
  {
    href: ROUTES.monitoring,
    label: 'Monitoreo',
    icon: ClipboardPlus,
  },
  {
    href: ROUTES.history,
    label: 'Historial',
    icon: History,
  },
] as const;

export const BottomNavigation = () => {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto grid max-w-3xl grid-cols-4 gap-1 px-2 py-2">
        {NAVIGATION_ITEMS.map((item) => {
          const Icon = item.icon;

          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch
              aria-current={active ? 'page' : undefined}
              className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl px-1 transition-colors ${
                active
                  ? 'bg-primary/10 font-semibold text-primary'
                  : 'text-muted hover:bg-primary/5'
              }`}
            >
              <Icon size={22} strokeWidth={active ? 2.4 : 1.8} />

              <span className="text-xs">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
