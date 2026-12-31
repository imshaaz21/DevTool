'use client';

import React, { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { LucideIcon, Star } from 'lucide-react';
import { useFavourites } from './useFavourites';
import { recordToolVisit } from '@/lib/recentTools';

interface PageHeaderProps {
  icon: LucideIcon;
  title: string;
  description: string;
  badge?: string;
  badgeVariant?: 'default' | 'deprecated' | 'warning' | 'success';
  children?: React.ReactNode;
}

export function PageHeader({
  icon: Icon,
  title,
  description,
  badge,
  badgeVariant,
  children
}: PageHeaderProps) {
  const pathname = usePathname();
  const { isFavourite, toggle } = useFavourites();
  const canFavourite = Boolean(pathname) && pathname !== '/';

  // Every tool page renders this header, so it is the one place a visit is known.
  useEffect(() => {
    if (pathname) recordToolVisit(pathname);
  }, [pathname]);
  const favourited = canFavourite && isFavourite(pathname);

  const handleToggleFavourite = () => {
    const { favourited: nowFavourited, persisted } = toggle(pathname);
    if (!persisted) {
      toast.error('Favourites cannot be saved in this browser');
      return;
    }
    toast.success(nowFavourited ? `Pinned ${title}` : `Unpinned ${title}`);
  };

  const isDeprecated = badgeVariant === 'deprecated' || badge?.toLowerCase() === 'deprecated';
  return (
    <header className="flex items-center justify-between gap-3 pl-16 pr-4 md:px-6 py-3 border-b-2 border-border bg-bw sticky top-0 z-20 shrink-0">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <div className="w-8 h-8 rounded-base bg-surfaceMuted text-text flex items-center justify-center shrink-0 border-2 border-border">
          <Icon size={16} strokeWidth={2} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-sm sm:text-base font-bold tracking-tight text-text truncate">
              {title}
            </h1>
            {badge && (
              <span
                className={`text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded-base border shrink-0 ${
                  isDeprecated
                    ? 'bg-main/20 text-text border-border'
                    : 'bg-surfaceMuted text-text border-border/40'
                }`}
              >
                {badge}
              </span>
            )}
          </div>
          <p className="text-[11px] sm:text-xs text-neutral-500 dark:text-neutral-400 truncate">
            {description}
          </p>
        </div>
      </div>

      {(canFavourite || children) && (
        <div className="flex items-center gap-2 shrink-0">
          {canFavourite && (
            <button
              type="button"
              onClick={handleToggleFavourite}
              aria-pressed={favourited}
              aria-label={favourited ? 'Remove from favourites' : 'Add to favourites'}
              title={favourited ? 'Remove from favourites' : 'Add to favourites'}
              className={`p-1.5 rounded-base border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white ${
                favourited
                  ? 'border-border bg-main text-mtext'
                  : 'border-border/30 bg-transparent text-neutral-400 hover:border-border hover:text-text'
              }`}
            >
              <Star
                size={15}
                strokeWidth={2}
                className={favourited ? 'fill-current' : ''}
              />
            </button>
          )}
          {children}
        </div>
      )}
    </header>
  );
}
