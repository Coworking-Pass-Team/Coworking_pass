'use client';

/**
 * Zero-dependency SVG chart kit for the portal dashboards, drawn only in the Muttaka palette:
 * navy for structure, teal for live data, gold kept for highlights. Every chart has a graceful empty state,
 * so a brand-new account still sees a calm, intentional surface rather than a broken graph.
 *
 * Time series are drawn left to right in both languages (numbers and calendars read that way in Arabic
 * finance UIs too), so the plotting area is pinned to dir="ltr" while labels stay localized.
 */

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

/* ------------------------------------------------------------------ */
/* Palette                                                              */
/* ------------------------------------------------------------------ */

export const CHART_COLORS = {
  navy: '#132B47',
  royal: '#18456E',
  teal: '#18867D',
  tealDeep: '#0D6D69',
  tealSoft: '#309C8F',
  gold: '#F2B03F',
  goldDeep: '#C0720E',
  mist: '#C8D8E4',
  mistLight: '#EEF4F8',
  slate: '#4E677E',
} as const;

export type ChartTone = 'teal' | 'navy' | 'royal' | 'gold' | 'mist' | 'tealSoft' | 'goldDeep';

const toneHex: Record<ChartTone, string> = {
  teal: CHART_COLORS.teal,
  navy: CHART_COLORS.navy,
  royal: CHART_COLORS.royal,
  gold: CHART_COLORS.gold,
  mist: CHART_COLORS.mist,
  tealSoft: CHART_COLORS.tealSoft,
  goldDeep: CHART_COLORS.goldDeep,
};

/* ------------------------------------------------------------------ */
/* Data helpers                                                         */
/* ------------------------------------------------------------------ */

export type SeriesPoint = { label: string; value: number };

const toDate = (raw?: string | number | Date | null) => {
  if (raw === undefined || raw === null || raw === '') return null;
  const d = raw instanceof Date ? raw : new Date(raw);
  return isNaN(d.getTime()) ? null : d;
};

/**
 * Buckets items into the last `months` calendar months (oldest first), summing `getValue`.
 * Labels are short month names in the reader's language, with Latin digits.
 */
export function bucketByMonth<T>(
  items: T[],
  getDate: (item: T) => string | number | Date | undefined | null,
  getValue: (item: T) => number,
  months: number,
  lang: 'ar' | 'en' | string,
  anchor: Date = new Date(),
): SeriesPoint[] {
  const fmt = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { month: 'short' });
  const buckets: Array<SeriesPoint & { y: number; m: number }> = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(anchor.getFullYear(), anchor.getMonth() - i, 1);
    buckets.push({ label: fmt.format(d), value: 0, y: d.getFullYear(), m: d.getMonth() });
  }
  for (const item of items) {
    const d = toDate(getDate(item));
    if (!d) continue;
    const b = buckets.find((x) => x.y === d.getFullYear() && x.m === d.getMonth());
    if (b) b.value += Number(getValue(item)) || 0;
  }
  return buckets.map(({ label, value }) => ({ label, value: Math.round(value * 100) / 100 }));
}

/** Buckets items into the last `days` days (oldest first). Labels are day-of-month numbers. */
export function bucketByDay<T>(
  items: T[],
  getDate: (item: T) => string | number | Date | undefined | null,
  getValue: (item: T) => number,
  days: number,
  lang: 'ar' | 'en' | string,
  anchor: Date = new Date(),
): SeriesPoint[] {
  const fmt = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { day: 'numeric', month: 'short' });
  const start = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate());
  const buckets: Array<SeriesPoint & { key: string }> = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(start.getTime() - i * 86400000);
    buckets.push({ label: fmt.format(d), value: 0, key: d.toDateString() });
  }
  for (const item of items) {
    const d = toDate(getDate(item));
    if (!d) continue;
    const b = buckets.find((x) => x.key === d.toDateString());
    if (b) b.value += Number(getValue(item)) || 0;
  }
  return buckets.map(({ label, value }) => ({ label, value }));
}

/* ------------------------------------------------------------------ */
/* Geometry                                                             */
/* ------------------------------------------------------------------ */

/** A smooth path through the points (monotone-ish cubic, so the curve never overshoots below zero). */
function smoothPath(pts: Array<[number, number]>) {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M${pts[0][0]},${pts[0][1]}`;
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const mx = (x1 - x0) / 2;
    d += ` C${x0 + mx},${y0} ${x1 - mx},${y1} ${x1},${y1}`;
  }
  return d;
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(el.clientWidth);
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w) setWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

/* ------------------------------------------------------------------ */
/* TrendAreaChart                                                       */
/* ------------------------------------------------------------------ */

/**
 * A smooth area chart for revenue / booking trends, with a hover crosshair and a value tooltip.
 * `onDark` draws it for the navy-to-teal hero gradient.
 */
export function TrendAreaChart({
  data,
  height = 160,
  tone = 'teal',
  onDark = false,
  formatValue = (v) => v.toLocaleString('en-US'),
  ariaLabel,
  emptyLabel,
  showAxis = true,
  className = '',
}: {
  data: SeriesPoint[];
  height?: number;
  tone?: ChartTone;
  onDark?: boolean;
  formatValue?: (v: number) => React.ReactNode;
  ariaLabel: string;
  emptyLabel?: React.ReactNode;
  showAxis?: boolean;
  className?: string;
}) {
  const gid = useId().replace(/:/g, '');
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);

  const axisH = showAxis ? 22 : 0;
  const padTop = 14;
  const padX = 6;
  const plotH = Math.max(40, height - axisH);
  const max = Math.max(0, ...data.map((d) => d.value));
  const isEmpty = data.length === 0 || max === 0;
  const stroke = onDark ? '#FFFFFF' : toneHex[tone];

  const pts = useMemo<Array<[number, number]>>(() => {
    if (!width || data.length === 0) return [];
    const innerW = Math.max(1, width - padX * 2);
    const step = data.length > 1 ? innerW / (data.length - 1) : 0;
    return data.map((d, i) => {
      const x = padX + (data.length > 1 ? i * step : innerW / 2);
      const y = isEmpty ? plotH - 8 : padTop + (1 - d.value / max) * (plotH - padTop - 4);
      return [x, y];
    });
  }, [width, data, plotH, max, isEmpty]);

  const line = smoothPath(pts);
  const area = pts.length > 1 ? `${line} L${pts[pts.length - 1][0]},${plotH} L${pts[0][0]},${plotH} Z` : '';

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isEmpty || pts.length === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    let best = 0;
    let bestD = Infinity;
    pts.forEach(([px], i) => {
      const dd = Math.abs(px - x);
      if (dd < bestD) { bestD = dd; best = i; }
    });
    setHover(best);
  };

  const labelEvery = data.length > 8 ? Math.ceil(data.length / 6) : 1;

  return (
    <div
      ref={ref}
      dir="ltr"
      className={cx('relative w-full select-none', className)}
      style={{ height }}
      onPointerMove={onMove}
      onPointerLeave={() => setHover(null)}
      role="img"
      aria-label={ariaLabel}
    >
      {width > 0 && (
        <svg width={width} height={height} className="block overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id={`area-${gid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={stroke} stopOpacity={onDark ? 0.32 : 0.22} />
              <stop offset="100%" stopColor={stroke} stopOpacity={0} />
            </linearGradient>
          </defs>
          {/* Gridlines */}
          {[0.25, 0.5, 0.75].map((f) => (
            <line
              key={f}
              x1={0}
              x2={width}
              y1={padTop + f * (plotH - padTop)}
              y2={padTop + f * (plotH - padTop)}
              stroke={onDark ? 'rgba(255,255,255,0.10)' : 'rgba(19,43,71,0.06)'}
              strokeDasharray="3 5"
            />
          ))}
          <line x1={0} x2={width} y1={plotH} y2={plotH} stroke={onDark ? 'rgba(255,255,255,0.18)' : 'rgba(19,43,71,0.10)'} />

          {!isEmpty && area && <path d={area} fill={`url(#area-${gid})`} />}
          {line && (
            <path
              d={line}
              fill="none"
              stroke={stroke}
              strokeOpacity={isEmpty ? 0.35 : 1}
              strokeWidth={isEmpty ? 1.5 : 2.25}
              strokeDasharray={isEmpty ? '4 6' : undefined}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Last point marker */}
          {!isEmpty && pts.length > 0 && hover === null && (
            <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r={4} fill={onDark ? '#FFFFFF' : stroke} stroke={onDark ? CHART_COLORS.tealDeep : '#FFFFFF'} strokeWidth={2} />
          )}

          {/* Hover crosshair */}
          {hover !== null && pts[hover] && (
            <g>
              <line x1={pts[hover][0]} x2={pts[hover][0]} y1={padTop - 6} y2={plotH} stroke={onDark ? 'rgba(255,255,255,0.45)' : 'rgba(19,43,71,0.25)'} strokeDasharray="3 3" />
              <circle cx={pts[hover][0]} cy={pts[hover][1]} r={5} fill={onDark ? '#FFFFFF' : stroke} stroke={onDark ? CHART_COLORS.tealDeep : '#FFFFFF'} strokeWidth={2} />
            </g>
          )}

          {/* X axis labels */}
          {showAxis &&
            pts.map(([x], i) =>
              i % labelEvery === 0 || i === pts.length - 1 ? (
                <text
                  key={i}
                  x={x}
                  y={height - 4}
                  textAnchor={i === 0 ? 'start' : i === pts.length - 1 ? 'end' : 'middle'}
                  fontSize={10.5}
                  fontWeight={500}
                  fill={onDark ? 'rgba(255,255,255,0.65)' : CHART_COLORS.slate}
                >
                  {data[i].label}
                </text>
              ) : null,
            )}
        </svg>
      )}

      {/* Tooltip */}
      {hover !== null && pts[hover] && (
        <div
          className={cx(
            'pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[11px] font-semibold shadow-lg',
            onDark ? 'bg-white text-soot' : 'bg-soot text-white',
          )}
          style={{ left: Math.min(Math.max(pts[hover][0], 40), Math.max(40, width - 40)), top: pts[hover][1] - 10 }}
        >
          <span className="block text-[10px] font-medium opacity-70">{data[hover].label}</span>
          <span className="block tabular-nums">{formatValue(data[hover].value)}</span>
        </div>
      )}

      {/* Empty state */}
      {isEmpty && emptyLabel && (
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-center" style={{ height: plotH }}>
          <span
            className={cx(
              'rounded-full px-3 py-1 text-[11px] font-semibold',
              onDark ? 'bg-white/12 text-white/85 ring-1 ring-white/20' : 'bg-mist-light text-moss ring-1 ring-mist/70',
            )}
          >
            {emptyLabel}
          </span>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* RadialGauge                                                          */
/* ------------------------------------------------------------------ */

/** A ring gauge (occupancy, pass quota). The center shows `children`, or the percentage by default. */
export function RadialGauge({
  value,
  max,
  size = 132,
  thickness = 12,
  tone = 'teal',
  onDark = false,
  label,
  children,
  className = '',
}: {
  value: number;
  max: number;
  size?: number;
  thickness?: number;
  tone?: ChartTone;
  onDark?: boolean;
  label: string;
  children?: React.ReactNode;
  className?: string;
}) {
  const pct = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const gid = useId().replace(/:/g, '');
  const color = onDark ? '#FFFFFF' : toneHex[tone];
  return (
    <div
      className={cx('relative inline-flex shrink-0 items-center justify-center', className)}
      style={{ width: size, height: size }}
      role="meter"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(value)}
      aria-label={label}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id={`g-${gid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={onDark ? '#FFFFFF' : tone === 'gold' ? CHART_COLORS.gold : CHART_COLORS.tealSoft} />
            <stop offset="100%" stopColor={onDark ? '#E4F4F2' : tone === 'gold' ? CHART_COLORS.goldDeep : color} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={onDark ? 'rgba(255,255,255,0.14)' : 'rgba(19,43,71,0.07)'} strokeWidth={thickness} />
        {pct > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={`url(#g-${gid})`}
            strokeWidth={thickness}
            strokeLinecap="round"
            strokeDasharray={`${c * pct} ${c}`}
            style={{ transition: 'stroke-dasharray 700ms cubic-bezier(0.2,0.7,0.2,1)' }}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-none">
        {children ?? (
          <span className={cx('text-2xl font-semibold tabular-nums', onDark ? 'text-white' : 'text-soot')} dir="ltr">
            {Math.round(pct * 100)}%
          </span>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* SegmentedBar                                                         */
/* ------------------------------------------------------------------ */

export type Segment = { key: string; label: React.ReactNode; value: number; tone: ChartTone };

/** A proportional breakdown bar with a legend (counts and shares). Empty data shows a calm neutral track. */
export function SegmentedBar({
  segments,
  label,
  showLegend = true,
  formatValue = (v) => v.toLocaleString('en-US'),
  size = 'md',
  className = '',
}: {
  segments: Segment[];
  label: string;
  showLegend?: boolean;
  formatValue?: (v: number) => React.ReactNode;
  size?: 'sm' | 'md';
  className?: string;
}) {
  const total = segments.reduce((s, x) => s + Math.max(0, x.value), 0);
  return (
    <div className={cx('w-full', className)}>
      <div
        role="img"
        aria-label={`${label}: ${segments.map((s) => `${typeof s.label === 'string' ? s.label : s.key} ${s.value}`).join(', ')}`}
        className={cx('flex w-full gap-1 overflow-hidden rounded-full', size === 'sm' ? 'h-2' : 'h-3')}
      >
        {total === 0 ? (
          <span className="h-full w-full rounded-full bg-soot/[0.07]" />
        ) : (
          segments
            .filter((s) => s.value > 0)
            .map((s) => (
              <span
                key={s.key}
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${(s.value / total) * 100}%`, backgroundColor: toneHex[s.tone], minWidth: 6 }}
                title={`${s.value}`}
              />
            ))
        )}
      </div>
      {showLegend && (
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
          {segments.map((s) => (
            <li key={s.key} className="flex items-center gap-2 text-xs">
              <span className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ backgroundColor: toneHex[s.tone] }} aria-hidden="true" />
              <span className="font-medium text-moss">{s.label}</span>
              <span className="font-semibold text-soot tabular-nums">{formatValue(s.value)}</span>
              {total > 0 && (
                <span className="text-[11px] font-medium text-moss/80 tabular-nums" dir="ltr">
                  {Math.round((s.value / total) * 100)}%
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* MiniSparkline                                                        */
/* ------------------------------------------------------------------ */

/** A compact trendline for KPI cards. A flat dashed line when there is no movement yet. */
export function MiniSparkline({
  data,
  tone = 'teal',
  onDark = false,
  width = 96,
  height = 32,
  className = '',
}: {
  data: number[];
  tone?: ChartTone;
  onDark?: boolean;
  width?: number;
  height?: number;
  className?: string;
}) {
  const gid = useId().replace(/:/g, '');
  const max = data.length ? Math.max(...data) : 0;
  const min = data.length ? Math.min(...data) : 0;
  const flat = data.length < 2 || max === min;
  const color = onDark ? '#FFFFFF' : toneHex[tone];
  const pts: Array<[number, number]> = data.map((v, i) => [
    2 + (i * (width - 4)) / Math.max(1, data.length - 1),
    flat ? (max > 0 ? height / 2 : height - 4) : 3 + (1 - (v - min) / (max - min)) * (height - 7),
  ]);
  const line = smoothPath(pts);
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className={cx('block shrink-0 overflow-visible', className)} aria-hidden="true">
      <defs>
        <linearGradient id={`s-${gid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.25} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      {!flat && pts.length > 1 && (
        <path d={`${line} L${pts[pts.length - 1][0]},${height} L${pts[0][0]},${height} Z`} fill={`url(#s-${gid})`} />
      )}
      {pts.length > 1 && (
        <path d={line} fill="none" stroke={color} strokeOpacity={flat ? 0.4 : 1} strokeWidth={1.75} strokeDasharray={flat ? '3 4' : undefined} strokeLinecap="round" />
      )}
      {!flat && pts.length > 0 && <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r={2.5} fill={color} />}
    </svg>
  );
}
