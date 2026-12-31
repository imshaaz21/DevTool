'use client';

import { ThemeProvider } from 'next-themes';
import { ReactNode } from 'react';
import { Toaster } from 'react-hot-toast';
import { SidebarProvider } from '@/components/SidebarContext';
import { NavigationProgress } from '@/components/NavigationProgress';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <SidebarProvider>
        <NavigationProgress />
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            className: 'font-sans text-xs font-bold',
            style: {
              background: 'var(--bw)',
              color: 'var(--text)',
              border: '2px solid var(--border)',
              borderRadius: '5px',
              boxShadow: '4px 4px 0px 0px var(--border)',
            },
          }}
        />
      </SidebarProvider>
    </ThemeProvider>
  );
}
