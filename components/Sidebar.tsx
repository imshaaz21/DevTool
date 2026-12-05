'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { ThemeToggle } from './ThemeToggle';
import { useSidebar } from './SidebarContext';
import { useFavourites } from './useFavourites';
import { clearConsent } from '@/lib/consent';
import type { LucideIcon } from 'lucide-react';
import {
  PanelLeftClose,
  PanelLeft,
  LayoutDashboard,
  Database,
  Diff,
  FileJson,
  Image as ImageIcon,
  Fingerprint,
  Binary,
  Globe,
  ShieldCheck,
  Terminal,
  GitCompare,
  Calculator,
  Code2,
  KeyRound,
  DatabaseZap,
  CaseSensitive,
  CalendarRange,
  Palette,
  Key,
  Bug,
  Lightbulb,
  Crop,
  Scissors,
  FileText,
  Star,
  Timer,
  Regex,
  FileDiff,
  Clock,
  Braces,
  FileKey,
  BadgeCheck,
  CalendarDays,
  Loader2,
} from 'lucide-react';

interface NavItem {
  name: string;
  path: string;
  icon: LucideIcon;
  badge?: string;
}

export function Sidebar() {
  const pathname = usePathname();
  const [currentTime, setCurrentTime] = useState('');
  const [pendingPath, setPendingPath] = useState<string | null>(null);
  const { isCollapsed, toggleSidebar } = useSidebar();
  const { isFavourite } = useFavourites();

  const isActive = (path: string) => pathname === path;

  useEffect(() => {
    setPendingPath(null);
  }, [pathname]);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const saudiTime = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Riyadh' }));

      const hours = saudiTime.getHours().toString().padStart(2, '0');
      const minutes = saudiTime.getMinutes().toString().padStart(2, '0');
      const seconds = saudiTime.getSeconds().toString().padStart(2, '0');
      setCurrentTime(`${hours}:${minutes}:${seconds}`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const navItems: NavItem[] = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Saudi Fake Data', path: '/saudi-data-generator', icon: Database },
    { name: 'Feature Toggle Diff', path: '/json-comparator', icon: Diff },
    { name: 'JSON Comparison', path: '/json-comparison', icon: Binary, badge: 'Deprecated' },
    { name: 'JSON Diff v2', path: '/json-diff-v2', icon: Binary },
    { name: 'List Compare', path: '/list-compare', icon: GitCompare },
    { name: 'Text Diff', path: '/text-diff', icon: FileDiff },
    { name: 'JSON Path & Sum', path: '/json-path-aggregator', icon: Calculator },
    { name: 'JSON Formatter', path: '/json-formatter', icon: FileJson },
    { name: 'HTML Viewer', path: '/html-viewer', icon: Code2 },
    { name: 'Markdown Viewer', path: '/markdown-viewer', icon: FileText },
    { name: 'YAML / JSON', path: '/yaml-json', icon: Braces },
    { name: 'Screen Permission', path: '/screen-permission-decode', icon: ShieldCheck },
    { name: 'Certificate Decoder', path: '/cert-decoder', icon: BadgeCheck },
    { name: 'Base64 Media / PDF', path: '/base64-viewer', icon: ImageIcon },
    { name: 'Image Annotator', path: '/image-annotator', icon: Crop },
    { name: 'Video Trimmer', path: '/video-trimmer', icon: Scissors },
    { name: 'UUID Generator', path: '/uuid-generator', icon: Fingerprint },
    { name: 'Encoder / Decoder', path: '/encoder-decoder', icon: Binary },
    { name: 'PKCE Generator', path: '/pkce-generator', icon: Key },
    { name: 'JWT Decoder', path: '/jwt-decoder', icon: KeyRound },
    { name: 'Liquibase Checksum', path: '/liquibase-checksum', icon: DatabaseZap },
    { name: '.env Parser', path: '/env-parser', icon: FileKey },
    { name: 'Regex Tester', path: '/regex-tester', icon: Regex },
    { name: 'Cron Explainer', path: '/cron-explainer', icon: Timer },
    { name: 'Epoch Converter', path: '/epoch-converter', icon: Clock },
    { name: 'Date Difference', path: '/date-difference', icon: CalendarDays },
    { name: 'Case Converter', path: '/case-converter', icon: CaseSensitive },
    { name: 'SQL Date Filter', path: '/sql-date-filter', icon: CalendarRange },
    { name: 'Color Inspector', path: '/color-inspector', icon: Palette },
    { name: 'Time Zone', path: '/timezone-converter', icon: Globe },
  ];

  const renderNavItem = (item: NavItem) => {
    const Active = isActive(item.path);
    const isLoading = pendingPath === item.path && !Active;
    const Icon = item.icon;

    return (
      <li key={item.path}>
        <Link
          href={item.path}
          onClick={() => {
            if (item.path !== pathname) {
              setPendingPath(item.path);
            }
          }}
          className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs transition-colors group relative ${
            Active
              ? 'bg-neutral-100 dark:bg-neutral-800/90 text-neutral-950 dark:text-white font-medium'
              : isLoading
              ? 'bg-neutral-100/70 dark:bg-neutral-800/50 text-neutral-900 dark:text-neutral-100'
              : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-900 hover:text-neutral-900 dark:hover:text-neutral-200'
          } ${isCollapsed ? 'justify-center' : ''}`}
          title={isCollapsed ? `${item.name}${item.badge ? ` (${item.badge})` : ''}` : undefined}
        >
          {isLoading && isCollapsed ? (
            <Loader2 size={16} className="shrink-0 animate-spin text-neutral-700 dark:text-neutral-300" />
          ) : (
            <Icon
              size={16}
              strokeWidth={Active ? 2 : 1.75}
              className={`shrink-0 transition-colors ${
                Active
                  ? 'text-neutral-950 dark:text-white'
                  : 'text-neutral-500 dark:text-neutral-400 group-hover:text-neutral-800 dark:group-hover:text-neutral-200'
              }`}
            />
          )}
          {!isCollapsed && (
            <span className="truncate flex-1">
              {item.name}
            </span>
          )}
          {!isCollapsed && isLoading && (
            <Loader2 size={13} className="ml-auto shrink-0 animate-spin text-neutral-600 dark:text-neutral-300" />
          )}
          {!isCollapsed && !isLoading && item.badge && (
            <span className="ml-auto text-[9px] font-mono px-1.5 py-0.2 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/60 shrink-0">
              {item.badge}
            </span>
          )}
          {Active && (
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-3.5 bg-neutral-900 dark:bg-white rounded-r-full" />
          )}
        </Link>
      </li>
    );
  };

  const favouriteItems = navItems.filter((item) => isFavourite(item.path));

  return (
    <aside
      className={`fixed left-0 top-0 h-screen z-50 transition-[width] duration-200 ease-in-out border-r border-neutral-200 dark:border-neutral-800 flex flex-col bg-white dark:bg-[#0a0a0c] select-none ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Sidebar Header */}
      <div className="h-14 flex items-center justify-between px-3.5 border-b border-neutral-200 dark:border-neutral-800">
        {!isCollapsed ? (
          <Link href="/" className="flex items-center gap-2.5 px-1 group">
            <div className="w-7 h-7 rounded-lg bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 flex items-center justify-center shrink-0 shadow-sm">
              <Terminal size={15} strokeWidth={2.5} />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
                  DevTools
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 bg-neutral-100 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400 rounded">
                  Suite
                </span>
                <span className="text-[10px] font-mono font-medium px-1.5 py-0.2 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60 rounded">
                  v2
                </span>
              </div>
            </div>
          </Link>
        ) : (
          <Link href="/" className="mx-auto" title="DevTools Suite v2">
            <div className="w-7 h-7 rounded-lg bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 flex items-center justify-center shrink-0">
              <Terminal size={15} strokeWidth={2.5} />
            </div>
          </Link>
        )}

        <button
          onClick={toggleSidebar}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="p-1.5 rounded-md text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <PanelLeft size={16} /> : <PanelLeftClose size={16} />}
        </button>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 py-3 px-2.5 overflow-y-auto overflow-x-hidden">
        {favouriteItems.length > 0 && (
          <>
            <div
              className={`flex items-center gap-1.5 pb-2 text-[10px] font-medium tracking-wider uppercase text-neutral-400 dark:text-neutral-500 ${
                isCollapsed ? 'justify-center' : 'px-2'
              }`}
              title={isCollapsed ? 'Favourites' : undefined}
            >
              <Star size={10} className="fill-amber-400 text-amber-500 shrink-0" />
              {!isCollapsed && 'Favourites'}
            </div>
            <ul className="space-y-0.5">
              {favouriteItems.map(renderNavItem)}
            </ul>
            <div className="my-2.5 border-t border-neutral-200/70 dark:border-neutral-800/70" />
          </>
        )}
        {!isCollapsed && (
          <div className="px-2 pb-2 text-[10px] font-medium tracking-wider uppercase text-neutral-400 dark:text-neutral-500">
            Developer Utilities
          </div>
        )}
        <ul className="space-y-0.5">
          {navItems.map(renderNavItem)}
        </ul>
      </nav>

      {/* Footer / Time & Theme */}
      <div className="p-2.5 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/30">
        {!isCollapsed ? (
          <>
            <div className="flex items-center gap-1.5 px-1 pb-2">
              <a
                href="https://github.com/imshaaz21/DevTool/issues/new?template=bug_report.md"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-[11px] text-neutral-500 dark:text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
              >
                <Bug size={12} />
                <span>Report issue</span>
              </a>
              <span className="text-neutral-300 dark:text-neutral-700">·</span>
              <a
                href="https://github.com/imshaaz21/DevTool/issues/new?template=feature_request.md"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-[11px] text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
              >
                <Lightbulb size={12} />
                <span>Request feature</span>
              </a>
              <span className="text-neutral-300 dark:text-neutral-700">·</span>
              <button
                type="button"
                onClick={clearConsent}
                className="text-[11px] text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 transition-colors"
                title="Review the analytics choice you made"
              >
                Privacy
              </button>
            </div>
            <div className="flex items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2 text-[11px] text-neutral-500 dark:text-neutral-400 font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" title="Live AST Time" />
                <span>AST</span>
                <span className="text-neutral-800 dark:text-neutral-200 font-medium">{currentTime}</span>
              </div>
              <ThemeToggle />
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <a
              href="https://github.com/imshaaz21/DevTool/issues/new/choose"
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded-md text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              title="Report issue / Request feature"
            >
              <Bug size={15} />
            </a>
            <div
              className="w-2 h-2 rounded-full bg-emerald-500"
              title={`AST: ${currentTime}`}
            />
            <ThemeToggle />
          </div>
        )}
      </div>
    </aside>
  );
}
