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
      className="fixed top-4 right-4 z-[60] w-[calc(100%-2rem)] max-w-sm rounded-base border-2 border-border bg-bw shadow-shadow p-4 space-y-3"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-base bg-main border-2 border-border text-mtext flex items-center justify-center shrink-0">
            <Sparkles size={14} strokeWidth={2.2} />
          </div>
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-base bg-surfaceMuted text-text border border-border">
            {announcement.badge}
          </span>
        </div>

        <button
          type="button"
          onClick={dismiss}
          aria-label="Close announcement"
          title="Close"
          className="p-1 rounded-base border border-border/30 bg-transparent text-text/70 hover:border-border hover:bg-surfaceMuted hover:text-text transition-colors"
        >
          <X size={14} strokeWidth={2} />
        </button>
      </div>

      <div className="space-y-1">
        <p className="text-xs font-bold text-text">
          {announcement.title}
        </p>
        <p className="text-[11px] leading-relaxed text-neutral-600 dark:text-neutral-300 font-medium">
          {announcement.description}
        </p>
      </div>

      <div className="flex items-center justify-between gap-2 pt-0.5">
        <Link
          href={announcement.href}
          onClick={dismiss}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-base border-2 border-border text-xs font-bold bg-main text-mtext shadow-shadow-sm hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all"
        >
          <span>{announcement.ctaLabel}</span>
          <ArrowRight size={13} strokeWidth={2.5} />
        </Link>

        <span className="text-[10px] font-mono font-semibold tabular-nums text-neutral-500 dark:text-neutral-400">
          {paused ? `Paused (${remainingSeconds}s)` : `Auto-closes in ${remainingSeconds}s`}
        </span>
      </div>
    </div>
  );
}
