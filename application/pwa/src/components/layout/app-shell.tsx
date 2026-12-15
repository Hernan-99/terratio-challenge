'use client';

import { ReactNode } from 'react';
import { AppHeader } from './app-header';
import { BoottomNav } from './bottom-nav';

interface Props {
  children: ReactNode;
}

export const AppShell = ({ children }: Props) => {
  return (
    <div className="min-h-dvh">
      <AppHeader />
      <main className="mx-auto min-w-0 max-w-3xl space-y-5 px-4 pt-5 pb-[calc(6rem+env(safe-area-inset-bottom))]">
        {children}
      </main>
      <BoottomNav />
    </div>
  );
};
