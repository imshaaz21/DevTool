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
        <Toaster position="bottom-right" />
      </SidebarProvider>
    </ThemeProvider>
  );
}
