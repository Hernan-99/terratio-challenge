import { AppShell } from '@/components/layout/app-shell';
import { FieldProvider } from '@/providers/field-provider';
import { ReactNode } from 'react';

interface Props {
  children: ReactNode;
}
export default function DashboardLayout({ children }: Props) {
  return (
    <FieldProvider>
      <AppShell>
        {children}
        </AppShell>
    </FieldProvider>
  );
}
