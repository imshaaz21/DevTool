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
  Menu,
  X,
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
  const { isCollapsed, toggleSidebar, isMobileOpen, setMobileOpen, toggleMobileSidebar } = useSidebar();
  const { isFavourite } = useFavourites();

  const isActive = (path: string) => pathname === path;

  // Close the mobile drawer and clear loading indicator when navigating to a new route
  useEffect(() => {
    setMobileOpen(false);
    setPendingPath(null);
  }, [pathname, setMobileOpen]);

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
            setMobileOpen(false);
            if (item.path !== pathname) {
              setPendingPath(item.path);
            }
          }}
          className={`flex items-center gap-2.5 px-2.5 py-2 rounded-base text-xs transition-all group relative ${
            Active
              ? 'bg-main text-mtext font-bold border-2 border-border shadow-shadow-sm'
              : isLoading
              ? 'bg-surfaceMuted text-text font-semibold border-2 border-border/50'
              : 'text-text font-medium border-2 border-transparent hover:border-border hover:bg-surfaceMuted'
          } ${isCollapsed ? 'md:justify-center' : ''}`}
          title={isCollapsed ? `${item.name}${item.badge ? ` (${item.badge})` : ''}` : undefined}
        >
          {isLoading && isCollapsed ? (
            <Loader2 size={16} className="shrink-0 animate-spin text-text" />
          ) : (
            <Icon
              size={16}
              strokeWidth={Active ? 2.5 : 2}
              className={`shrink-0 ${Active ? 'text-mtext' : 'text-text'}`}
            />
          )}
          <span className={`truncate flex-1 ${isCollapsed ? 'md:hidden' : ''}`}>
            {item.name}
          </span>
          {!isCollapsed && isLoading && (
            <Loader2 size={13} className="ml-auto shrink-0 animate-spin text-text" />
          )}
          {!isCollapsed && !isLoading && item.badge && (
            <span className="ml-auto text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded-base bg-surfaceMuted text-text border border-border/50 shrink-0">
              {item.badge}
            </span>
          )}
        </Link>
      </li>
    );
  };

  const favouriteItems = navItems.filter((item) => isFavourite(item.path));

  return (
    <>
      {/* Mobile floating menu trigger */}
      {!isMobileOpen && (
        <button
          type="button"
          onClick={toggleMobileSidebar}
          aria-label="Open navigation menu"
          className="fixed top-3 left-3 z-40 md:hidden inline-flex items-center justify-center w-10 h-10 rounded-base border-2 border-border bg-bw text-text shadow-shadow-sm active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
        >
          <Menu size={18} strokeWidth={2.2} />
        </button>
      )}

      {/* Mobile backdrop */}
      {isMobileOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
        />
      )}

      <aside
        className={`fixed left-0 top-0 h-screen z-50 transition-all duration-200 ease-in-out border-r-2 border-border flex flex-col bg-bw select-none w-64 ${
          isCollapsed ? 'md:w-20' : 'md:w-64'
        } ${isMobileOpen ? 'translate-x-0 shadow-shadow-lg' : '-translate-x-full md:translate-x-0'}`}
      >
        {/* Sidebar Header */}
        <div className="h-14 flex items-center justify-between px-3.5 border-b-2 border-border bg-bw">
          <Link href="/" className={`flex items-center gap-2.5 px-1 group ${isCollapsed ? 'md:hidden' : ''}`}>
            <div className="w-7 h-7 rounded-base bg-main text-mtext border-2 border-border flex items-center justify-center shrink-0">
              <Terminal size={14} strokeWidth={2.5} />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold tracking-tight text-text">
                DevTools
              </span>
              <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 bg-surfaceMuted text-text/80 border border-border/30 rounded-base">
                v2
              </span>
            </div>
          </Link>

          <Link href="/" className={`mx-auto hidden ${isCollapsed ? 'md:block' : ''}`} title="DevTools Suite v2">
            <div className="w-7 h-7 rounded-base bg-main text-mtext border-2 border-border flex items-center justify-center shrink-0">
              <Terminal size={14} strokeWidth={2.5} />
            </div>
          </Link>

          {/* Desktop collapse toggle */}
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden md:inline-flex p-1.5 rounded-base border border-border/30 bg-transparent text-text/70 hover:border-border hover:bg-surfaceMuted hover:text-text transition-colors"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <PanelLeft size={15} strokeWidth={2} /> : <PanelLeftClose size={15} strokeWidth={2} />}
          </button>

          {/* Mobile close button */}
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="md:hidden inline-flex p-1.5 rounded-base border border-border/40 bg-transparent text-text hover:bg-surfaceMuted transition-colors"
          >
            <X size={16} strokeWidth={2} />
          </button>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 py-3 px-2.5 overflow-y-auto overflow-x-hidden">
          {favouriteItems.length > 0 && (
            <>
              <div
                className={`flex items-center gap-1.5 pb-2 text-[10px] font-mono font-bold tracking-wider uppercase text-text/60 ${
                  isCollapsed ? 'md:justify-center' : 'px-2'
                }`}
                title={isCollapsed ? 'Favourites' : undefined}
              >
                <Star size={11} className="fill-main text-text shrink-0" strokeWidth={2} />
                <span className={isCollapsed ? 'md:hidden' : ''}>Favourites</span>
              </div>
              <ul className="space-y-0.5">
                {favouriteItems.map(renderNavItem)}
              </ul>
              <div className="my-3 border-t border-border/20" />
            </>
          )}
          <div className={`px-2 pb-2 text-[10px] font-mono font-bold tracking-wider uppercase text-text/60 ${isCollapsed ? 'md:hidden' : ''}`}>
            Developer Utilities
          </div>
          <ul className="space-y-0.5">
            {navItems.map(renderNavItem)}
          </ul>
        </nav>

        {/* Footer / Time & Theme */}
        <div className="p-2.5 border-t-2 border-border bg-bg">
          <div className={isCollapsed ? 'md:hidden' : ''}>
            <div className="flex items-center gap-1.5 px-1 pb-2 text-[11px] font-medium">
              <a
                href="https://github.com/imshaaz21/DevTool/issues/new?template=bug_report.md"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-text/70 hover:text-text hover:underline transition-colors"
              >
                <Bug size={12} strokeWidth={2} />
                <span>Report</span>
              </a>
              <span className="text-text/30">/</span>
              <a
                href="https://github.com/imshaaz21/DevTool/issues/new?template=feature_request.md"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-text/70 hover:text-text hover:underline transition-colors"
              >
                <Lightbulb size={12} strokeWidth={2} />
                <span>Idea</span>
              </a>
              <span className="text-text/30">/</span>
              <button
                type="button"
                onClick={clearConsent}
                className="text-text/70 hover:text-text hover:underline transition-colors"
                title="Review the analytics choice you made"
              >
                Privacy
              </button>
            </div>
            <div className="flex items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2 text-[11px] text-text font-mono font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" title="Live AST Time" />
                <span>AST</span>
                <span>{currentTime}</span>
              </div>
              <ThemeToggle />
            </div>
          </div>

          <div className={`hidden flex-col items-center gap-2 ${isCollapsed ? 'md:flex' : ''}`}>
            <a
              href="https://github.com/imshaaz21/DevTool/issues/new/choose"
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded-base border border-border/30 bg-transparent text-text/70 hover:border-border hover:bg-surfaceMuted hover:text-text transition-colors"
              title="Report issue / Request feature"
            >
              <Bug size={15} strokeWidth={2} />
            </a>
            <div
              className="w-2 h-2 rounded-full bg-emerald-500"
              title={`AST: ${currentTime}`}
            />
            <ThemeToggle />
          </div>
        </div>
      </aside>
    </>
  );
}
