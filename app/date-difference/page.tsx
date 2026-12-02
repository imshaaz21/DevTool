'use client';

import { useState, useMemo } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { useSidebar } from '@/components/SidebarContext';
import { PageHeader } from '@/components/PageHeader';
import { useCopyFeedback } from '@/lib/clipboard';
import {
  CalendarDays,
  Calendar,
  Copy,
  Check,
  AlertCircle,
  ArrowRightLeft,
  RotateCcw,
} from 'lucide-react';
import {
  DATE_FORMATS,
  calculateDateDifference,
  formatDateInput,
  formatIsoDate,
  parseDateWithFormat,
  shiftDateByDays,
  type DateFormatOption,
} from '@/lib/dateDifference';

const PRESET_OFFSETS = [
  { label: '1 year ago', days: -365 },
  { label: '90 days ago', days: -90 },
  { label: '30 days ago', days: -30 },
  { label: '7 days ago', days: -7 },
  { label: 'In 7 days', days: 7 },
  { label: 'In 30 days', days: 30 },
  { label: 'In 1 year', days: 365 },
] as const;

function addDaysToToday(days: number, format: DateFormatOption): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return formatDateInput(d, format);
}

export default function DateDifferencePage() {
  const { width } = useSidebar();
  const { copiedKey, handleCopy } = useCopyFeedback();

  const [dateFormat, setDateFormat] = useState<DateFormatOption>('DD/MM/YYYY');
  const todayDefault = useMemo(() => formatDateInput(new Date(), 'DD/MM/YYYY'), []);
  const [targetDate, setTargetDate] = useState(todayDefault);
  const [referenceDate, setReferenceDate] = useState(todayDefault);
  const [customDays, setCustomDays] = useState('');

  const result = useMemo(
    () => calculateDateDifference(targetDate, referenceDate, dateFormat),
    [targetDate, referenceDate, dateFormat]
  );

  const handleFormatChange = (nextFormat: DateFormatOption) => {
    if (nextFormat === dateFormat) return;
    const targetIso = parseDateWithFormat(targetDate, dateFormat);
    const referenceIso = parseDateWithFormat(referenceDate, dateFormat);
    if (targetIso) setTargetDate(formatIsoDate(targetIso, nextFormat));
    if (referenceIso) setReferenceDate(formatIsoDate(referenceIso, nextFormat));
    setDateFormat(nextFormat);
  };

  const handleSwap = () => {
    setTargetDate(referenceDate);
    setReferenceDate(targetDate);
  };

  const handleResetToday = () => {
    const current = formatDateInput(new Date(), dateFormat);
    setTargetDate(current);
    setReferenceDate(current);
    setCustomDays('');
  };

  const parsedCustomDays =
    customDays.trim() === '' ? null : Number(customDays.trim());
  const isCustomDaysValid =
    parsedCustomDays !== null &&
    Number.isInteger(parsedCustomDays) &&
    parsedCustomDays >= 0 &&
    parsedCustomDays <= 365_000;

  const handleApplyCustomOffset = (direction: 'past' | 'future') => {
    if (!isCustomDaysValid || parsedCustomDays === null) return;
    const baseRef = parseDateWithFormat(referenceDate, dateFormat)
      ? referenceDate
      : formatDateInput(new Date(), dateFormat);
    if (baseRef !== referenceDate) {
      setReferenceDate(baseRef);
    }
    const delta = direction === 'past' ? -parsedCustomDays : parsedCustomDays;
    const shifted = shiftDateByDays(baseRef, delta, dateFormat);
    if (shifted) {
      setTargetDate(shifted);
    }
  };

  const targetPickerValue = parseDateWithFormat(targetDate, dateFormat) ?? '';
  const referencePickerValue = parseDateWithFormat(referenceDate, dateFormat) ?? '';

  const detailRows = result.valid
    ? [
        { label: 'Summary', value: result.summary },
        { label: 'Years / Months / Days', value: result.breakdownText },
        { label: 'Total days', value: result.totalDays.toLocaleString('en-US') },
        { label: 'Weeks and days', value: result.weeksText },
        { label: 'Completed months', value: result.totalMonths.toLocaleString('en-US') },
        { label: 'Total hours', value: result.totalHours.toLocaleString('en-US') },
        { label: 'Total minutes', value: result.totalMinutes.toLocaleString('en-US') },
        { label: 'Total seconds', value: result.totalSeconds.toLocaleString('en-US') },
      ]
    : [];

  return (
    <div className="flex h-screen overflow-hidden bg-[#fafafa] dark:bg-[#09090b]">
      <Sidebar />

      <main
        className="flex-1 flex flex-col h-full overflow-hidden transition-[margin] duration-200"
        style={{ marginLeft: width }}
      >
        <PageHeader
          icon={CalendarDays}
          title="Date Difference"
          description="Calculate how many years, months, weeks, and days ago or ahead a date is from today or any reference date."
          badge="Calendar"
        >
          <button onClick={handleResetToday} className="btn btn-secondary">
            <RotateCcw size={13} />
            <span>Reset to today</span>
          </button>
        </PageHeader>

        <div className="flex-1 overflow-auto p-6">
          <div className="max-w-4xl mx-auto space-y-4">
            {/* Date inputs */}
            <div className="card p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                  Date format
                </span>
                <div className="flex p-0.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900">
                  {DATE_FORMATS.map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => handleFormatChange(fmt)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-medium transition-colors ${
                        dateFormat === fmt
                          ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-sm'
                          : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 items-end">
                <div className="space-y-1.5">
                  <label
                    htmlFor="target-date"
                    className="block text-xs font-semibold text-neutral-900 dark:text-neutral-100"
                  >
                    Target date (past or future)
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="target-date"
                      type="text"
                      value={targetDate}
                      placeholder={dateFormat}
                      spellCheck={false}
                      onChange={(event) => setTargetDate(event.target.value)}
                      className="w-full pl-3 pr-9 py-2 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900/10 dark:focus:ring-neutral-100/10 placeholder:text-neutral-400 dark:placeholder:text-neutral-600"
                    />
                    <div className="absolute right-2 flex items-center">
                      <Calendar size={14} className="text-neutral-400 pointer-events-none" />
                      <input
                        type="date"
                        aria-label="Pick target date from calendar"
                        value={targetPickerValue}
                        onChange={(event) => {
                          if (event.target.value) {
                            setTargetDate(formatIsoDate(event.target.value, dateFormat));
                          }
                        }}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSwap}
                  title="Swap dates"
                  aria-label="Swap dates"
                  className="p-2.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-colors self-end justify-self-center"
                >
                  <ArrowRightLeft size={14} />
                </button>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="reference-date"
                      className="block text-xs font-semibold text-neutral-900 dark:text-neutral-100"
                    >
                      Reference date (defaults to today)
                    </label>
                    <button
                      type="button"
                      onClick={() => setReferenceDate(formatDateInput(new Date(), dateFormat))}
                      className="text-[11px] text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 transition-colors"
                    >
                      Today
                    </button>
                  </div>
                  <div className="relative flex items-center">
                    <input
                      id="reference-date"
                      type="text"
                      value={referenceDate}
                      placeholder={dateFormat}
                      spellCheck={false}
                      onChange={(event) => setReferenceDate(event.target.value)}
                      className="w-full pl-3 pr-9 py-2 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900/10 dark:focus:ring-neutral-100/10 placeholder:text-neutral-400 dark:placeholder:text-neutral-600"
                    />
                    <div className="absolute right-2 flex items-center">
                      <Calendar size={14} className="text-neutral-400 pointer-events-none" />
                      <input
                        type="date"
                        aria-label="Pick reference date from calendar"
                        value={referencePickerValue}
                        onChange={(event) => {
                          if (event.target.value) {
                            setReferenceDate(formatIsoDate(event.target.value, dateFormat));
                          }
                        }}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick presets relative to today */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] text-neutral-500 dark:text-neutral-400 mr-1">
                  Quick target:
                </span>
                {PRESET_OFFSETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setReferenceDate(formatDateInput(new Date(), dateFormat));
                      setTargetDate(addDaysToToday(preset.days, dateFormat));
                    }}
                    className="px-2 py-1 rounded-md border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 text-[11px] text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {/* Custom days offset from reference date */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <label
                  htmlFor="custom-days-offset"
                  className="text-[11px] text-neutral-500 dark:text-neutral-400"
                >
                  Custom days from reference:
                </label>
                <input
                  id="custom-days-offset"
                  type="number"
                  min={0}
                  max={365000}
                  step={1}
                  value={customDays}
                  placeholder="e.g. 45"
                  onChange={(event) => setCustomDays(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && isCustomDaysValid) {
                      handleApplyCustomOffset('past');
                    }
                  }}
                  className="w-24 px-2.5 py-1 rounded-md border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-neutral-900/10 dark:focus:ring-neutral-100/10 placeholder:text-neutral-400 dark:placeholder:text-neutral-600"
                />
                <button
                  type="button"
                  disabled={!isCustomDaysValid}
                  onClick={() => handleApplyCustomOffset('past')}
                  className="px-2.5 py-1 rounded-md border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 text-[11px] font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Days ago
                </button>
                <button
                  type="button"
                  disabled={!isCustomDaysValid}
                  onClick={() => handleApplyCustomOffset('future')}
                  className="px-2.5 py-1 rounded-md border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 text-[11px] font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Days ahead
                </button>
              </div>

              {!result.valid && (
                <div className="p-2.5 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 rounded-lg text-xs text-red-700 dark:text-red-400 flex items-center gap-2">
                  <AlertCircle size={14} className="shrink-0" />
                  <span>{result.error}</span>
                </div>
              )}
            </div>

            {result.valid && (
              <>
                {/* Hero summary */}
                <div className="card p-4 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                          result.direction === 'past'
                            ? 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900/50'
                            : result.direction === 'future'
                              ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/50'
                              : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700'
                        }`}
                      >
                        {result.direction === 'past'
                          ? 'Past'
                          : result.direction === 'future'
                            ? 'Future'
                            : 'Same day'}
                      </span>
                      <span className="text-xs text-neutral-500 dark:text-neutral-400 font-mono">
                        {result.targetDate} vs {result.referenceDate}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopy(result.summary, 'hero-summary')}
                      className="btn btn-secondary text-xs"
                    >
                      {copiedKey === 'hero-summary' ? (
                        <Check size={13} className="text-emerald-500" />
                      ) : (
                        <Copy size={13} />
                      )}
                      <span>Copy summary</span>
                    </button>
                  </div>

                  <div className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">
                    {result.summary}
                  </div>

                  <div className="grid grid-cols-3 gap-3 pt-1">
                    {[
                      { label: 'Years', value: result.years },
                      { label: 'Months', value: result.months },
                      { label: 'Days', value: result.days },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/50"
                      >
                        <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
                          {item.label}
                        </div>
                        <div className="text-lg font-mono font-semibold text-neutral-900 dark:text-neutral-100 tabular-nums">
                          {item.value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Detailed rows */}
                <div className="card p-4 space-y-2">
                  <h2 className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                    Detailed breakdown
                  </h2>
                  <div className="divide-y divide-neutral-100 dark:divide-neutral-800 rounded-lg border border-neutral-200 dark:border-neutral-800 overflow-hidden">
                    {detailRows.map((row) => (
                      <div
                        key={row.label}
                        className="flex items-center justify-between gap-3 px-3 py-2 bg-white dark:bg-neutral-950/40"
                      >
                        <span className="text-[11px] text-neutral-500 dark:text-neutral-400 shrink-0 w-44">
                          {row.label}
                        </span>
                        <span className="font-mono text-xs text-neutral-900 dark:text-neutral-100 truncate flex-1 select-all">
                          {row.value}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(row.value, row.label)}
                          className="p-1 rounded text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors shrink-0"
                          title={`Copy ${row.label}`}
                        >
                          {copiedKey === row.label ? (
                            <Check size={13} className="text-emerald-500" />
                          ) : (
                            <Copy size={13} />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            <p className="text-[11px] text-neutral-500 dark:text-neutral-400 px-1">
              Calculated locally in your browser using exact calendar months and leap-year rules.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
