'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Sparkles, ArrowRight, X } from 'lucide-react';
import {
  LATEST_ANNOUNCEMENT,
  hasSeenAnnouncement,
  markAnnouncementSeen,
  type ToolAnnouncement,
} from '@/lib/whatsNew';

interface WhatsNewBannerProps {
  announcement?: ToolAnnouncement;
  autoCloseMs?: number;
}

export function WhatsNewBanner({
  announcement = LATEST_ANNOUNCEMENT,
  autoCloseMs = 10_000,
}: WhatsNewBannerProps) {
  const pathname = usePathname();
  const totalSeconds = Math.max(0, Math.ceil(autoCloseMs / 1000));
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(totalSeconds);

  useEffect(() => {
    if (pathname === announcement.href) {
      markAnnouncementSeen(announcement.id);
      setVisible(false);
      return;
    }

    if (!hasSeenAnnouncement(announcement.id)) {
      setRemainingSeconds(totalSeconds);
      setVisible(true);
    }
  }, [announcement.id, announcement.href, pathname, totalSeconds]);

  const dismiss = useCallback(() => {
    markAnnouncementSeen(announcement.id);
    setVisible(false);
  }, [announcement.id]);

  useEffect(() => {
    if (!visible || paused || totalSeconds <= 0) return;

    const interval = setInterval(() => {
      setRemainingSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, [visible, paused, totalSeconds]);

  useEffect(() => {
    if (visible && totalSeconds > 0 && remainingSeconds <= 0) {
      dismiss();
    }
  }, [visible, totalSeconds, remainingSeconds, dismiss]);

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Latest added tool"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="fixed top-4 right-4 z-[60] w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white/95 dark:bg-[#111113]/95 backdrop-blur-md shadow-xl p-4 space-y-3"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Sparkles size={14} />
          </div>
          <span className="text-[10px] font-mono font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
            {announcement.badge}
          </span>
        </div>

        <button
          type="button"
          onClick={dismiss}
          aria-label="Close announcement"
          title="Close"
          className="p-1 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
        >
          <X size={14} />
        </button>
      </div>

      <div className="space-y-1">
        <p className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
          {announcement.title}
        </p>
        <p className="text-[11px] leading-relaxed text-neutral-500 dark:text-neutral-400">
          {announcement.description}
        </p>
      </div>

      <div className="flex items-center justify-between gap-2 pt-0.5">
        <Link
          href={announcement.href}
          onClick={dismiss}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors"
        >
          <span>{announcement.ctaLabel}</span>
          <ArrowRight size={13} />
        </Link>

        <span className="text-[10px] font-mono tabular-nums text-neutral-400 dark:text-neutral-500">
          {paused ? `Paused (${remainingSeconds}s)` : `Auto-closes in ${remainingSeconds}s`}
        </span>
      </div>
    </div>
  );
}
