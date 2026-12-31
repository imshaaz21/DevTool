'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { toast } from 'react-hot-toast';
import { Sidebar } from '@/components/Sidebar';
import { useSidebar } from '@/components/SidebarContext';
import { useFavourites } from '@/components/useFavourites';
import { useRecentTools } from '@/components/useRecentTools';
import { pruneFavourites } from '@/lib/favourites';
import { pruneRecentTools } from '@/lib/recentTools';
import {
  Database,
  Diff,
  Binary,
  FileJson,
  Image as ImageIcon,
  Fingerprint,
  Globe,
  ShieldCheck,
  Search,
  ArrowRight,
  GitCompare,
  Calculator,
  Code2,
  KeyRound,
  DatabaseZap,
  CaseSensitive,
  CalendarRange,
  Palette,
  Key,
  Crop,
  Scissors,
  FileText,
  Star,
  History,
  Timer,
  Regex,
  FileDiff,
  Clock,
  Braces,
  FileKey,
  BadgeCheck,
  CalendarDays,
} from 'lucide-react';

interface Tool {
  title: string;
  desc: string;
  href: string;
  category: 'Data & Security' | 'JSON & Diff' | 'Encoders' | 'Utilities';
  icon: any;
  tags: string[];
  badge?: string;
}

const TOOLS: Tool[] = [
  {
    title: 'Saudi Fake Data',
    desc: 'Generate mock individual profiles with valid Saudi National ID, Iqama checksums, and localized formats.',
    href: '/saudi-data-generator',
    category: 'Data & Security',
    icon: Database,
    tags: ['saudi', 'national id', 'iqama', 'fake data', 'generator', 'mock']
  },
  {
    title: 'Feature Toggle Diff',
    desc: 'Compare configValue.release toggle flags between Ops, Staging, and Release environments.',
    href: '/json-comparator',
    category: 'JSON & Diff',
    icon: Diff,
    tags: ['toggle', 'diff', 'feature flags', 'release', 'comparator']
  },
  {
    title: 'JSON Comparison',
    desc: 'Structural side-by-side visual diff viewer highlighting mismatched keys and values between two JSON payloads.',
    href: '/json-comparison',
    category: 'JSON & Diff',
    icon: Binary,
    tags: ['json', 'diff', 'compare', 'viewer', 'syntax'],
    badge: 'Deprecated'
  },
  {
    title: 'JSON Diff v2',
    desc: 'Semantic JSON comparison tool matching jsondiff.com - compares values, types, and properties independent of key ordering.',
    href: '/json-diff-v2',
    category: 'JSON & Diff',
    icon: Binary,
    tags: ['json', 'diff', 'semantic', 'compare', 'jsondiff', 'jdd', 'types', 'missing']
  },
  {
    title: 'List Compare & Formatter',
    desc: 'Compare two lists (common, unique to A, unique to B), deduplicate, and format with single or double quotes for SQL and code.',
    href: '/list-compare',
    category: 'JSON & Diff',
    icon: GitCompare,
    tags: ['list', 'compare', 'diff', 'set', 'intersection', 'comma separated', 'single quote', 'double quote', 'sql in']
  },
  {
    title: 'JSON Path & Sum',
    desc: 'Extract list items, filter properties, and calculate sum, average, min, max from nested arrays with wildcard patterns.',
    href: '/json-path-aggregator',
    category: 'JSON & Diff',
    icon: Calculator,
    tags: ['json', 'path', 'sum', 'aggregate', 'calculator', 'filter', 'extract', 'list', 'wildcard', 'array']
  },
  {
    title: 'JSON Formatter',
    desc: 'Beautify, parse recursively stringified JSON strings, or minify payloads for production APIs.',
    href: '/json-formatter',
    category: 'JSON & Diff',
    icon: FileJson,
    tags: ['json', 'beautify', 'format', 'minify', 'unescape', 'stringified']
  },
  {
    title: 'Screen Permission Decode',
    desc: 'Decompress and compress Gzip Base64 screen permission payloads with automatic JSON structure detection.',
    href: '/screen-permission-decode',
    category: 'Data & Security',
    icon: ShieldCheck,
    tags: ['screen', 'permission', 'gzip', 'base64', 'decompress', 'compress']
  },
  {
    title: 'Base64 Image & PDF Viewer',
    desc: 'Decode, preview, and download Base64 encoded images and PDF documents with embedded PDF rendering.',
    href: '/base64-viewer',
    category: 'Utilities',
    icon: ImageIcon,
    tags: ['base64', 'image', 'pdf', 'preview', 'decode', 'data uri', 'png', 'document']
  },
  {
    title: 'HTML Viewer & Sandbox',
    desc: 'Live interactive sandbox preview for HTML markup with responsive Desktop, Tablet, and Mobile viewports.',
    href: '/html-viewer',
    category: 'Utilities',
    icon: Code2,
    tags: ['html', 'viewer', 'sandbox', 'preview', 'responsive', 'mobile', 'tablet', 'format', 'beautify']
  },
  {
    title: 'Markdown Viewer & Preview',
    desc: 'Live GitHub Flavored Markdown (GFM) preview with tables, task lists, code blocks, and HTML export.',
    href: '/markdown-viewer',
    category: 'Utilities',
    icon: FileText,
    tags: ['markdown', 'md', 'gfm', 'viewer', 'preview', 'readme', 'table', 'code', 'html']
  },
  {
    title: 'Image Annotator & Redactor',
    desc: 'Annotate bug screenshots with arrows, shapes, text, crop, pixelate secrets, and extract text via client-side OCR.',
    href: '/image-annotator',
    category: 'Utilities',
    icon: Crop,
    tags: ['image', 'screenshot', 'annotate', 'redact', 'ocr', 'text extraction', 'tesseract', 'pixelate', 'blur', 'crop', 'arrow', 'markup', 'canvas']
  },
  {
    title: 'Video Trimmer & Cropper',
    desc: 'Trim screen recording segments, crop aspect ratios (16:9, 9:16, 1:1, 4:3), and export lightweight clips in browser.',
    href: '/video-trimmer',
    category: 'Utilities',
    icon: Scissors,
    tags: ['video', 'trim', 'crop', 'screen recording', 'clipper', 'aspect ratio', 'webm', 'cutter']
  },
  {
    title: 'UUID Generator',
    desc: 'Bulk generate RFC-4122 compliant Version 4 (random) UUIDs with instant copy and range selection.',
    href: '/uuid-generator',
    category: 'Utilities',
    icon: Fingerprint,
    tags: ['uuid', 'guid', 'v4', 'random', 'generator', 'tokens']
  },
  {
    title: 'Encoder / Decoder',
    desc: 'Convert text to/from Base64 or compute cryptographic checksums (MD5, SHA-1, SHA-256, SHA-512).',
    href: '/encoder-decoder',
    category: 'Encoders',
    icon: Binary,
    tags: ['base64', 'encode', 'decode', 'hash', 'sha256', 'md5', 'sha512']
  },
  {
    title: 'PKCE Generator & Validator',
    desc: 'Generate RFC 7636 code_verifier and code_challenge (S256 / plain), verify PKCE pairs, and inspect SHA-256 transformations.',
    href: '/pkce-generator',
    category: 'Data & Security',
    icon: Key,
    tags: ['pkce', 'oauth', 'oauth2', 'code_verifier', 'code_challenge', 's256', 'sha256', 'base64url', 'auth', 'security']
  },
  {
    title: 'JWT Decoder',
    desc: 'Decode JSON Web Tokens (with or without Bearer prefix), inspect algorithms, payload claims, and expiry dates.',
    href: '/jwt-decoder',
    category: 'Data & Security',
    icon: KeyRound,
    tags: ['jwt', 'token', 'decode', 'bearer', 'claims', 'auth', 'security', 'expiration', 'header']
  },
  {
    title: 'Liquibase Checksum',
    desc: 'Compute Liquibase v9 checksums for <sql> changesets and verify them against databasechangelog md5sum values.',
    href: '/liquibase-checksum',
    category: 'Data & Security',
    icon: DatabaseZap,
    tags: ['liquibase', 'checksum', 'md5sum', 'changeset', 'databasechangelog', 'migration', 'validation']
  },
  {
    title: 'Text & Case Studio',
    desc: 'Convert programming cases (camelCase, snake_case, CONSTANT_CASE, kebab-case), replace spaces with _ or -, and batch format lines.',
    href: '/case-converter',
    category: 'Utilities',
    icon: CaseSensitive,
    tags: ['case', 'camelcase', 'snake_case', 'constant_case', 'kebab-case', 'pascalcase', 'uppercase', 'lowercase', 'spaces', 'underscore', 'slug', 'text', 'transform']
  },
  {
    title: 'SQL Date & Timestamp Filter',
    desc: 'Generate exact WHERE clause timestamp ranges for Oracle (TO_DATE, TO_TIMESTAMP) and PostgreSQL with BETWEEN, >=, <=, and dynamic presets.',
    href: '/sql-date-filter',
    category: 'Data & Security',
    icon: CalendarRange,
    tags: ['sql', 'date', 'timestamp', 'oracle', 'postgres', 'postgresql', 'to_date', 'to_timestamp', 'between', 'range', 'where', 'created_date']
  },
  {
    title: 'Hex Color Decoder & Studio',
    desc: 'Decode hex codes, preview live color swatches, inspect formats (RGB, HSL, CMYK), check WCAG contrast, and extract colors from code.',
    href: '/color-inspector',
    category: 'Utilities',
    icon: Palette,
    tags: ['color', 'hex', 'rgb', 'hsl', 'cmyk', 'palette', 'swatch', 'wcag', 'contrast', 'css', 'tailwind', 'extractor']
  },
  {
    title: 'Time Zone Converter',
    desc: 'Convert timestamps between UTC, Saudi Arabia (AST), and Sri Lanka (IST) with live offset calculation.',
    href: '/timezone-converter',
    category: 'Utilities',
    icon: Globe,
    tags: ['time', 'timezone', 'utc', 'ast', 'ist', 'clock', 'date']
  },
  {
    title: 'Text Diff',
    desc: 'Compare two blocks of text line by line or character by character, with case and whitespace options, and export a unified diff.',
    href: '/text-diff',
    category: 'JSON & Diff',
    icon: FileDiff,
    tags: ['text', 'diff', 'compare', 'unified diff', 'patch', 'changes', 'merge', 'lines']
  },
  {
    title: 'YAML and JSON Converter',
    desc: 'Convert YAML to JSON and back with anchors expanded, custom tags refused, optional key sorting, and indent control.',
    href: '/yaml-json',
    category: 'Encoders',
    icon: Braces,
    tags: ['yaml', 'json', 'convert', 'yml', 'kubernetes', 'helm', 'config', 'anchors']
  },
  {
    title: 'Regex Tester',
    desc: 'Test a JavaScript regular expression live, inspect positional and named capture groups, and preview a replacement.',
    href: '/regex-tester',
    category: 'Utilities',
    icon: Regex,
    tags: ['regex', 'regular expression', 'pattern', 'match', 'capture group', 'replace', 'test']
  },
  {
    title: 'Cron Expression Explainer',
    desc: 'Read a cron expression in plain English, check each field, and list the next run times in UTC.',
    href: '/cron-explainer',
    category: 'Utilities',
    icon: Timer,
    tags: ['cron', 'crontab', 'schedule', 'expression', 'quartz', 'next run', 'explain']
  },
  {
    title: 'Epoch Converter',
    desc: 'Convert Unix timestamps in seconds, milliseconds, microseconds or nanoseconds to a readable date, and back again.',
    href: '/epoch-converter',
    category: 'Utilities',
    icon: Clock,
    tags: ['epoch', 'unix timestamp', 'time', 'date', 'milliseconds', 'convert', 'iso 8601']
  },
  {
    title: 'Date Difference',
    desc: 'Calculate how many years, months, weeks, and days ago or ahead a date is from today or any reference date.',
    href: '/date-difference',
    category: 'Utilities',
    icon: CalendarDays,
    tags: ['date', 'difference', 'days ago', 'months ago', 'years ago', 'duration', 'calendar', 'future']
  },
  {
    title: '.env Parser',
    desc: 'Parse a dotenv file into structured values, flag duplicates and bad lines, and export it as JSON, shell exports, Docker args or YAML.',
    href: '/env-parser',
    category: 'Utilities',
    icon: FileKey,
    tags: ['env', 'dotenv', 'environment variables', 'config', 'parse', 'json', 'docker', 'shell']
  },
  {
    title: 'X.509 Certificate Decoder',
    desc: 'Decode a PEM or DER certificate to read its subject, issuer, validity, key, alternative names, extensions and fingerprints.',
    href: '/cert-decoder',
    category: 'Data & Security',
    icon: BadgeCheck,
    tags: ['x509', 'certificate', 'ssl', 'tls', 'pem', 'der', 'crt', 'decoder', 'fingerprint', 'san']
  },
];

const CATEGORIES = ['All', 'Favourites', 'Data & Security', 'JSON & Diff', 'Encoders', 'Utilities'] as const;

export default function Home() {
  const { width } = useSidebar();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<typeof CATEGORIES[number]>('All');
  const { count: favouriteCount, isFavourite, toggle } = useFavourites();
  const recentPaths = useRecentTools();

  // TOOLS is the canonical list, so stale entries are dropped here.
  useEffect(() => {
    const known = TOOLS.map(tool => tool.href);
    pruneFavourites(known);
    pruneRecentTools(known);
  }, []);

  const recentTools = useMemo(
    () =>
      recentPaths
        .map(path => TOOLS.find(tool => tool.href === path))
        .filter((tool): tool is Tool => Boolean(tool)),
    [recentPaths]
  );

  const handleToggleFavourite = (tool: Tool) => {
    const { favourited, persisted } = toggle(tool.href);
    if (!persisted) {
      toast.error('Favourites cannot be saved in this browser');
      return;
    }
    toast.success(favourited ? `Pinned ${tool.title}` : `Unpinned ${tool.title}`);
  };

  const filteredTools = useMemo(() => {
    const matches = TOOLS.filter(tool => {
      let matchesCategory: boolean;
      if (selectedCategory === 'All') {
        matchesCategory = true;
      } else if (selectedCategory === 'Favourites') {
        matchesCategory = isFavourite(tool.href);
      } else {
        matchesCategory = tool.category === selectedCategory;
      }
      const q = search.toLowerCase().trim();
      const matchesSearch = !q ||
        tool.title.toLowerCase().includes(q) ||
        tool.desc.toLowerCase().includes(q) ||
        tool.tags.some(tag => tag.includes(q));
      return matchesCategory && matchesSearch;
    });

    // Favourites float to the top; sort is stable, so each group keeps its order.
    return matches.sort(
      (a, b) => Number(isFavourite(b.href)) - Number(isFavourite(a.href))
    );
  }, [search, selectedCategory, isFavourite]);

  return (
    <div className="flex min-h-screen text-text">
      <Sidebar />

      <main
        className="flex-1 px-4 pt-16 pb-10 sm:px-6 md:p-10 transition-[margin] duration-200"
        style={{ marginLeft: width }}
      >
        <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8">
          {/* Header */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b-2 border-border">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text">
                  Developer Utilities
                </h1>
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                  Client-side tools for data generation, JSON diffing, cryptography, and formatting.
                </p>
              </div>
              <span className="text-xs font-mono font-semibold text-neutral-500 dark:text-neutral-400 shrink-0">
                {TOOLS.length} tools
              </span>
            </div>

            {/* Filter Bar */}
            <div className="flex flex-col lg:flex-row gap-3">
              <div className="relative flex-1">
                <Search size={15} strokeWidth={2} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search utilities by name or keyword..."
                  className="w-full pl-9 pr-14 py-2 text-xs sm:text-sm font-medium rounded-base border-2 border-border bg-bw text-text placeholder:text-neutral-400 dark:placeholder:text-neutral-500 shadow-shadow-sm focus:outline-none focus:translate-x-[1px] focus:translate-y-[1px] focus:shadow-none transition-all"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-semibold px-1.5 py-0.5 rounded-base text-text/70 hover:text-text hover:bg-surfaceMuted transition-colors"
                  >
                    Clear
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
                {CATEGORIES.map(category => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`px-3 py-1.5 rounded-base text-xs font-bold whitespace-nowrap border-2 transition-all ${
                      selectedCategory === category
                        ? 'border-border bg-main text-mtext'
                        : 'border-border bg-bw text-text hover:bg-surfaceMuted'
                    }`}
                  >
                    {category}
                    {category === 'Favourites' && favouriteCount > 0 && (
                      <span className="ml-1 font-mono text-[10px] opacity-80">
                        {favouriteCount}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Recently used: automatic, unlike favourites, and only while nothing is filtered */}
          {recentTools.length > 0 && selectedCategory === 'All' && !search && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-neutral-500 dark:text-neutral-400 mr-1">
                <History size={12} strokeWidth={2} />
                Recent
              </span>
              {recentTools.map(tool => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-base text-[11px] font-semibold border border-border/40 bg-bw text-text hover:border-border hover:bg-surfaceMuted transition-colors"
                >
                  <tool.icon size={12} strokeWidth={2} />
                  {tool.title}
                </Link>
              ))}
            </div>
          )}

          {/* Tools Grid */}
          {filteredTools.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTools.map((tool) => {
                const Icon = tool.icon;
                const favourited = isFavourite(tool.href);
                return (
                  <div
                    key={tool.href}
                    className="group nb-card-hover relative flex flex-col justify-between p-4 rounded-base border-2 border-border bg-bw shadow-shadow focus-within:ring-2 focus-within:ring-main"
                  >
                    {/* Covering link: keeps the whole card clickable while leaving the star a real button */}
                    <Link
                      href={tool.href}
                      aria-label={`Open ${tool.title}`}
                      className="absolute inset-0 z-10 rounded-base"
                    />
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="w-8 h-8 rounded-base bg-surfaceMuted text-text flex items-center justify-center border border-border/40 group-hover:bg-main group-hover:text-mtext group-hover:border-border transition-colors shrink-0">
                          <Icon size={16} strokeWidth={2} />
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleToggleFavourite(tool)}
                            aria-pressed={favourited}
                            aria-label={
                              favourited
                                ? `Remove ${tool.title} from favourites`
                                : `Add ${tool.title} to favourites`
                            }
                            title={favourited ? 'Remove from favourites' : 'Add to favourites'}
                            className={`relative z-20 p-1 rounded-base transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black ${
                              favourited
                                ? 'text-text'
                                : 'text-neutral-300 dark:text-neutral-600 hover:text-text'
                            }`}
                          >
                            <Star
                              size={14}
                              strokeWidth={2}
                              className={favourited ? 'fill-main text-text' : ''}
                            />
                          </button>
                          <span className="text-[10px] font-mono font-medium text-neutral-500 dark:text-neutral-400">
                            {tool.category}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-sm font-bold text-text leading-snug">
                          {tool.title}
                        </h2>
                        {tool.badge && (
                          <span className="text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded-base bg-surfaceMuted text-text border border-border/50 shrink-0">
                            {tool.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1 line-clamp-2 leading-relaxed">
                        {tool.desc}
                      </p>
                    </div>

                    <div className="mt-4 pt-2.5 border-t border-border/15 flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400 font-semibold group-hover:text-text transition-colors">
                      <span>Open tool</span>
                      <ArrowRight size={13} strokeWidth={2} className="transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-10 sm:p-12 text-center border-2 border-dashed border-border rounded-base bg-bw">
              {selectedCategory === 'Favourites' && !search ? (
                <p className="text-sm font-semibold text-text">
                  No favourites yet. Use the star on any tool card to pin it here.
                </p>
              ) : (
                <p className="text-sm font-semibold text-text">No utilities match &ldquo;{search}&rdquo;</p>
              )}
              <button
                type="button"
                onClick={() => { setSearch(''); setSelectedCategory('All'); }}
                className="mt-4 btn btn-primary"
              >
                Reset filters
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
