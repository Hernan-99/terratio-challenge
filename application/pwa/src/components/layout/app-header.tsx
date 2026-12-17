'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Sprout, Settings, Wifi, WifiOff } from 'lucide-react';
import { ROUTES } from '@/config/routes';
import { useOnlineStatus } from '@/hooks/use-online-status';

export const AppHeader = () => {
  const online = useOnlineStatus();
  const pathname = usePathname();
  const settingsActive = pathname === ROUTES.settings;

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
        <Link href={ROUTES.home} className="flex items-center gap-3">
          <div className="rounded-xl bg-primary p-2.5 text-white">
            <Sprout size={26} />
          </div>

          <div>
            <p className="text-xl font-bold">Terratio</p>

            <p className="text-xs text-muted">Monitoreo agrícola</p>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <span
            role="status"
            className={`flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium ${
              online
                ? 'bg-green-50 text-green-700'
                : 'bg-amber-50 text-amber-800'
            }`}
          >
            {online ? <Wifi size={16} /> : <WifiOff size={16} />}

            {online ? 'Online' : 'Offline'}
          </span>

          <Link
            href={ROUTES.settings}
            prefetch
            aria-label="Configuración"
            aria-current={settingsActive ? 'page' : undefined}
            className={`flex size-11 items-center justify-center rounded-lg ${
              settingsActive
                ? 'bg-primary/10 text-primary'
                : 'text-muted hover:bg-primary/5'
            }`}
          >
            <Settings size={22} />
          </Link>
        </div>
      </div>
    </header>
  );
};
