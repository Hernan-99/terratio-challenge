'use client';

import type { ReactNode } from 'react';
import { AppHeader } from './app-header';
import { usePersistentStorage } from '@/hooks/use-persistent-storage';
import { useMonitoringSync } from '@/features/monitoring/hooks/use-monitoring-sync';
import { BottomNavigation } from './bottom-nav';

interface Props {
  children: ReactNode;
}
export const AppShell = ({ children }: Props) => {
  usePersistentStorage();
  useMonitoringSync(true);

  return (
    <div className="min-h-dvh">
      <AppHeader />
      <main className="mx-auto min-w-0 max-w-3xl space-y-5 px-4 pt-5 pb-[calc(6rem+env(safe-area-inset-bottom))]">
        {children}
      </main>
      <BottomNavigation />
    </div>
  );
};
