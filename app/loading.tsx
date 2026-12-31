'use client';

import { Sidebar } from '@/components/Sidebar';
import { useSidebar } from '@/components/SidebarContext';

export default function Loading() {
  const { width } = useSidebar();

  return (
    <div className="flex min-h-screen bg-bg text-text">
      <Sidebar />

      <main
        className="flex-1 flex flex-col min-w-0 transition-[margin] duration-200"
        style={{ marginLeft: width }}
        aria-busy="true"
        aria-label="Loading content"
      >
        {/* Top bar skeleton */}
        <div className="h-[60px] border-b-2 border-border bg-bw pl-16 pr-4 md:px-6 flex items-center gap-3 shrink-0">
          <div className="w-8 h-8 rounded-base border-2 border-border bg-surfaceMuted animate-pulse shrink-0" />
          <div className="space-y-1.5 flex-1 max-w-xs">
            <div className="h-3.5 w-2/5 rounded-base bg-surfaceMuted animate-pulse" />
            <div className="h-2.5 w-4/5 rounded-base bg-surfaceMuted animate-pulse" />
          </div>
        </div>

        {/* Content area skeleton */}
        <div className="flex-1 p-4 sm:p-6 md:p-8 max-w-5xl w-full mx-auto space-y-5">
          <div className="h-1 w-full rounded-base bg-surfaceMuted overflow-hidden border border-border/30">
            <div className="h-full w-1/3 bg-main animate-pulse" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="h-56 rounded-base border-2 border-border bg-bw shadow-shadow-sm p-4 space-y-3">
              <div className="h-3 w-1/4 rounded-base bg-surfaceMuted animate-pulse" />
              <div className="h-3 w-full rounded-base bg-surfaceMuted animate-pulse" />
              <div className="h-3 w-5/6 rounded-base bg-surfaceMuted animate-pulse" />
              <div className="h-3 w-2/3 rounded-base bg-surfaceMuted animate-pulse" />
            </div>
            <div className="h-56 rounded-base border-2 border-border bg-bw shadow-shadow-sm p-4 space-y-3">
              <div className="h-3 w-1/3 rounded-base bg-surfaceMuted animate-pulse" />
              <div className="h-3 w-full rounded-base bg-surfaceMuted animate-pulse" />
              <div className="h-3 w-4/6 rounded-base bg-surfaceMuted animate-pulse" />
              <div className="h-3 w-3/4 rounded-base bg-surfaceMuted animate-pulse" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
