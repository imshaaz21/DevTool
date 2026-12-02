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
    <div className="flex bg-[#fafafa] dark:bg-[#09090b] min-h-screen text-neutral-900 dark:text-neutral-100">
      <Sidebar />

      <main
        className="flex-1 p-6 md:p-10 transition-[margin] duration-200"
        style={{ marginLeft: width }}
      >
        <div className="max-w-5xl mx-auto space-y-8">
          {/* Header */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50">
                  Developer Utilities
                </h1>
                <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
                  Internal engineering suite for data generation, JSON diffing, cryptography, and formatting.
                </p>
              </div>
              <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-xs text-neutral-500 font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {TOOLS.length} utilities ready
              </div>
            </div>

            {/* Filter Bar */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <div className="relative flex-1">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search utilities by name or keyword..."
                  className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-400 dark:focus:ring-neutral-600 transition-colors"
                />
                {search && (
                  <button
                    onClick={() => setSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
                  >
                    Clear
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
                {CATEGORIES.map(category => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-colors ${
                      selectedCategory === category
                        ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 font-semibold'
                        : 'bg-white dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-900 dark:hover:text-white'
                    }`}
                  >
                    {category}
                    {category === 'Favourites' && favouriteCount > 0 && (
                      <span className="ml-1.5 font-mono text-[10px] opacity-70">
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
              <span className="flex items-center gap-1 text-[11px] font-medium text-neutral-500 dark:text-neutral-400 mr-0.5">
                <History size={12} />
                Recent
              </span>
              {recentTools.map(tool => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200 hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors"
                >
                  <tool.icon size={12} strokeWidth={1.8} />
                  {tool.title}
                </Link>
              ))}
            </div>
          )}

          {/* Tools Grid */}
          {filteredTools.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTools.map((tool) => {
                const Icon = tool.icon;
                const favourited = isFavourite(tool.href);
                return (
                  <div
                    key={tool.href}
                    className="group relative flex flex-col justify-between p-4 rounded-xl border border-neutral-200/80 dark:border-neutral-800/80 bg-white dark:bg-[#111113] hover:border-neutral-300 dark:hover:border-neutral-700 hover:bg-neutral-50/50 dark:hover:bg-neutral-900 transition-all shadow-[0_1px_2px_rgba(0,0,0,0.02)] focus-within:border-neutral-400 dark:focus-within:border-neutral-600"
                  >
                    {/* Covering link: keeps the whole card clickable while leaving the star a real button */}
                    <Link
                      href={tool.href}
                      aria-label={`Open ${tool.title}`}
                      className="absolute inset-0 z-10 rounded-xl"
                    />
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="w-8 h-8 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 flex items-center justify-center border border-neutral-200/60 dark:border-neutral-700/60 group-hover:bg-neutral-900 group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-neutral-950 transition-colors">
                          <Icon size={16} strokeWidth={1.8} />
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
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
                            className="relative z-20 p-1 -m-1 rounded-md text-neutral-300 dark:text-neutral-600 hover:text-amber-500 dark:hover:text-amber-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-400 transition-colors"
                          >
                            <Star
                              size={14}
                              strokeWidth={2}
                              className={favourited ? 'fill-amber-400 text-amber-500 dark:text-amber-400' : ''}
                            />
                          </button>
                          <span className="text-[10px] font-mono text-neutral-400 dark:text-neutral-500 bg-neutral-50 dark:bg-neutral-800/60 px-2 py-0.5 rounded border border-neutral-100 dark:border-neutral-800">
                            {tool.category}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 group-hover:text-neutral-950 dark:group-hover:text-white transition-colors">
                          {tool.title}
                        </h2>
                        {tool.badge && (
                          <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/60 shrink-0">
                            {tool.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 line-clamp-2 leading-relaxed">
                        {tool.desc}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800/80 flex items-center justify-between text-xs text-neutral-400 dark:text-neutral-500 font-medium group-hover:text-neutral-700 dark:group-hover:text-neutral-300 transition-colors">
                      <span>Open tool</span>
                      <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-12 text-center border border-dashed border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900/30">
              {selectedCategory === 'Favourites' && !search ? (
                <p className="text-xs text-neutral-500">
                  No favourites yet. Use the star on any tool card to pin it here.
                </p>
              ) : (
                <p className="text-xs text-neutral-500">No utilities match &ldquo;{search}&rdquo;</p>
              )}
              <button
                onClick={() => { setSearch(''); setSelectedCategory('All'); }}
                className="mt-2 text-xs font-medium text-neutral-900 dark:text-neutral-100 underline hover:no-underline"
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
