import { AppShell } from '@/components/layout/app-shell';
import { ReactNode } from 'react';

interface Props {
  children: ReactNode;
}
export default function DashboardLayout({ children }: Props) {
  return (
    <div>
      <AppShell>{children}</AppShell>
    </div>
  );
}
