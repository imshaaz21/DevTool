'use client';

import { useEffect, useState, useRef } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Displays a sleek top progress bar during client-side route transitions.
 */
export function NavigationProgress() {
  const pathname = usePathname();
  const [isNavigating, setIsNavigating] = useState(false);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const safetyRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (safetyRef.current) {
      clearTimeout(safetyRef.current);
      safetyRef.current = null;
    }
  };

  // Complete and hide bar whenever pathname finishes changing
  useEffect(() => {
    if (!isNavigating) return;
    clearTimers();
    setProgress(100);
    const doneTimer = setTimeout(() => {
      setIsNavigating(false);
      setProgress(0);
    }, 180);
    return () => clearTimeout(doneTimer);
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  // Start progress bar on internal link clicks
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }

      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a');
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      if (!href || !href.startsWith('/') || href.startsWith('//')) return;
      if (anchor.target === '_blank' || anchor.hasAttribute('download')) return;

      const targetPath = href.split('?')[0].split('#')[0];
      if (targetPath === pathname) return;

      clearTimers();
      setIsNavigating(true);
      setProgress(18);

      timerRef.current = setInterval(() => {
        setProgress((prev) => (prev < 88 ? prev + Math.max(2, (88 - prev) * 0.15) : prev));
      }, 150);

      // Safety fallback in case navigation is aborted
      safetyRef.current = setTimeout(() => {
        clearTimers();
        setIsNavigating(false);
        setProgress(0);
      }, 12000);
    };

    document.addEventListener('click', handleClick, true);
    return () => {
      document.removeEventListener('click', handleClick, true);
      clearTimers();
    };
  }, [pathname]);

  if (!isNavigating) return null;

  return (
    <div
      className="fixed top-0 left-0 right-0 z-[100] h-[3px] bg-neutral-200/70 dark:bg-neutral-800/70 pointer-events-none"
      role="progressbar"
      aria-label="Page loading"
      aria-valuenow={Math.round(progress)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full bg-neutral-900 dark:bg-white transition-[width] duration-150 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}
