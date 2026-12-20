'use client';

/**
 * Building blocks for the inner portal pages (admin, partner, company and member screens), so every list,
 * finance and settings page opens the same way the redesigned dashboards do: a navy-to-teal summary banner
 * that carries the page title and its headline figures, a crisp toolbar, and calm white panels below.
 *
 * Colors come only from the Muttaka palette (app/globals.css): navy structure, teal for actions and live
 * status, gold for loyalty and highlights. Layout uses logical properties so Arabic and English mirror.
 * No letter-spacing anywhere, so Arabic headings and labels render naturally.
 */

import React from 'react';
import type { LucideIcon } from 'lucide-react';

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

/** Shared page frame for inner portal pages. */
export const portalPageClass = 'portal-page max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6';

/** Buttons that sit on the navy banner. */
export const heroPrimaryBtn =
  'inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-white text-soot text-sm font-semibold shadow-ambient hover:bg-plaster transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed';
export const heroGhostBtn =
  'inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-white/10 border border-white/20 text-white text-sm font-semibold hover:bg-white/15 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed';

export type HeroStat = {
  key: string;
  label: React.ReactNode;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon?: LucideIcon;
  /** gold highlights loyalty or money owed; alert draws the eye to something waiting. */
  accent?: 'gold' | 'alert';
  onClick?: () => void;
  active?: boolean;
};

const statCols: Record<number, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-2 sm:grid-cols-3',
  4: 'grid-cols-2 lg:grid-cols-4',
  5: 'grid-cols-2 md:grid-cols-3 xl:grid-cols-5',
  6: 'grid-cols-2 md:grid-cols-3 xl:grid-cols-6',
};

/**
 * The page's title banner. It replaces the old "white header card + row of identical stat boxes":
 * headline figures live inside the banner as glass tiles, so the page reads in one glance.
 */
export function PortalHero({
  eyebrow,
  title,
  subtitle,
  icon: Icon,
  badge,
  actions,
  stats,
  children,
  className = '',
  variant = 'hero',
}: {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: LucideIcon;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  stats?: HeroStat[];
  children?: React.ReactNode;
  className?: string;
  /** panel: a light section header for tools embedded inside another page (no second page title). */
  variant?: 'hero' | 'panel';
}) {
  const visible = (stats ?? []).filter(Boolean);
  if (variant === 'panel') {
    return (
      <section className={cx('rounded-[1.25rem] border border-soot/[0.08] bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(19,43,71,0.04)]', className)}>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            {Icon && (
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-soot text-white">
                <Icon size={18} aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0 space-y-1">
              {(eyebrow || badge) && (
                <div className="flex flex-wrap items-center gap-2">
                  {eyebrow && <span className="text-xs font-semibold text-eucalyptus-dark">{eyebrow}</span>}
                  {badge && <span className="panel-actions inline-flex">{badge}</span>}
                </div>
              )}
              <h2 className="text-lg sm:text-xl font-semibold text-soot">{title}</h2>
              {subtitle && <p className="max-w-2xl text-xs sm:text-sm leading-relaxed text-moss">{subtitle}</p>}
            </div>
          </div>
          {actions && <div className="panel-actions flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
        </div>
        {visible.length > 0 && (
          <div className={cx('mt-5 grid gap-px overflow-hidden rounded-2xl bg-soot/[0.06] border border-soot/[0.06]', statCols[Math.min(visible.length, 6)] ?? statCols[6])}>
            {visible.map((s) => {
              const SIcon = s.icon;
              const body = (
                <>
                  <div className="flex items-center gap-2 text-xs font-medium text-moss">
                    {SIcon && <SIcon size={14} aria-hidden="true" className={s.accent ? 'text-brand-gold-dark' : 'text-eucalyptus-dark'} />}
                    <span className="truncate">{s.label}</span>
                  </div>
                  <div className={cx('mt-1 text-xl font-semibold', s.accent === 'gold' ? 'text-brand-gold-dark' : 'text-soot')}>{s.value}</div>
                  {s.hint && <div className="mt-0.5 truncate text-[11px] text-moss">{s.hint}</div>}
                </>
              );
              const base = cx('min-w-0 p-3.5 sm:p-4 text-start', s.active ? 'bg-accent-soft' : 'bg-white');
              return s.onClick ? (
                <button key={s.key} type="button" onClick={s.onClick} aria-pressed={s.active} className={cx(base, 'cursor-pointer hover:bg-plaster')}>{body}</button>
              ) : (
                <div key={s.key} className={base}>{body}</div>
              );
            })}
          </div>
        )}
        {children}
      </section>
    );
  }
  return (
    <section className={cx('ui-hero-gradient relative overflow-hidden rounded-[1.75rem] p-5 sm:p-7 text-white shadow-float', className)}>
      <span aria-hidden="true" className="pointer-events-none absolute -top-24 -end-24 h-64 w-64 rounded-full border border-white/10" />
      <span aria-hidden="true" className="pointer-events-none absolute -top-12 -end-12 h-40 w-40 rounded-full border border-white/10" />
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-28 -start-20 h-56 w-56 rounded-full bg-white/[0.04]" />
      <div className="relative">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            {Icon && (
              <span className="hidden sm:inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 border border-white/15">
                <Icon size={22} aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0 space-y-1.5">
              {(eyebrow || badge) && (
                <div className="flex flex-wrap items-center gap-2">
                  {eyebrow && <span className="text-xs font-semibold text-white/70">{eyebrow}</span>}
                  {badge}
                </div>
              )}
              <h1 className="text-[1.6rem] sm:text-[2rem] leading-tight font-semibold text-white break-words">{title}</h1>
              {subtitle && <p className="max-w-2xl text-sm leading-relaxed text-white/75">{subtitle}</p>}
            </div>
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
        </div>

        {visible.length > 0 && (
          <div className={cx('mt-6 grid gap-2.5 sm:gap-3', statCols[Math.min(visible.length, 6)] ?? statCols[6])}>
            {visible.map((s) => {
              const SIcon = s.icon;
              const body = (
                <>
                  <div className="flex items-center gap-2 text-xs font-medium text-white/70">
                    {SIcon && <SIcon size={14} aria-hidden="true" className={s.accent === 'gold' ? 'text-brand-gold' : s.accent === 'alert' ? 'text-brand-gold' : 'text-white/60'} />}
                    <span className="truncate">{s.label}</span>
                  </div>
                  <div className={cx('mt-1.5 text-xl sm:text-2xl font-semibold leading-tight', s.accent === 'gold' ? 'text-brand-gold' : 'text-white')}>
                    {s.value}
                  </div>
                  {s.hint && <div className="mt-1 truncate text-[11px] text-white/55">{s.hint}</div>}
                </>
              );
              const base = cx(
                'min-w-0 rounded-2xl border p-3.5 sm:p-4 text-start transition-colors',
                s.active ? 'bg-white/[0.16] border-white/30' : 'bg-white/[0.07] border-white/10',
                s.accent === 'alert' && !s.active && 'border-brand-gold/40',
              );
              return s.onClick ? (
                <button key={s.key} type="button" onClick={s.onClick} aria-pressed={s.active} className={cx(base, 'cursor-pointer hover:bg-white/[0.12]')}>
                  {body}
                </button>
              ) : (
                <div key={s.key} className={base}>
                  {body}
                </div>
              );
            })}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

/** A pill segmented control for status tabs; counts render as soft chips. */
export function SegmentTabs<T extends string>({
  items,
  value,
  onChange,
  ariaLabel,
  className = '',
}: {
  items: Array<{ id: T; label: React.ReactNode; count?: number; icon?: LucideIcon }>;
  value: T;
  onChange: (id: T) => void;
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <div role="tablist" aria-label={ariaLabel} className={cx('flex max-w-full items-center gap-1 overflow-x-auto scrollbar-none rounded-2xl border border-soot/[0.08] bg-white p-1.5 shadow-[0_1px_2px_rgba(19,43,71,0.04)]', className)}>
      {items.map((it) => {
        const on = it.id === value;
        const TIcon = it.icon;
        return (
          <button
            key={it.id}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(it.id)}
            className={cx(
              'inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer',
              on ? 'bg-soot text-white' : 'text-moss hover:bg-plaster hover:text-soot',
            )}
          >
            {TIcon && <TIcon size={15} aria-hidden="true" />}
            <span>{it.label}</span>
            {it.count !== undefined && (
              <span className={cx('min-w-6 rounded-full px-1.5 py-0.5 text-center text-[11px] font-semibold', on ? 'bg-white/15 text-white' : 'bg-accent-soft text-eucalyptus-dark')}>
                {it.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** A white panel with an optional titled header row; the workhorse for tables, lists and forms. */
export function Panel({
  title,
  subtitle,
  icon: Icon,
  action,
  children,
  className = '',
  bodyClassName = '',
  flush = false,
}: {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: LucideIcon;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  /** flush removes body padding, for tables and edge-to-edge lists. */
  flush?: boolean;
}) {
  return (
    <section className={cx('min-w-0 overflow-hidden rounded-[1.25rem] border border-soot/[0.08] bg-white shadow-[0_1px_2px_rgba(19,43,71,0.04)]', className)}>
      {(title || action) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-soot/[0.06] px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            {Icon && (
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-eucalyptus-dark">
                <Icon size={17} aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0">
              {title && <h2 className="truncate text-base font-semibold text-soot">{title}</h2>}
              {subtitle && <p className="truncate text-xs text-moss">{subtitle}</p>}
            </div>
          </div>
          {action}
        </div>
      )}
      <div className={cx(flush ? '' : 'p-5 sm:p-6', bodyClassName)}>{children}</div>
    </section>
  );
}

/** The toolbar strip that holds search boxes, selects and filter chips above a list. */
export function Toolbar({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cx('flex flex-col gap-3 rounded-[1.25rem] border border-soot/[0.08] bg-white p-3 sm:p-4 shadow-[0_1px_2px_rgba(19,43,71,0.04)] md:flex-row md:flex-wrap md:items-center', className)}>
      {children}
    </div>
  );
}

/** Standard search input class for toolbars. */
export const toolbarInputClass =
  'w-full h-11 rounded-xl border border-soot/[0.1] bg-plaster ps-10 pe-4 text-sm text-soot placeholder:text-moss/60 focus:outline-none focus:bg-white focus:border-accent focus:ring-4 focus:ring-accent/15 transition-colors';

/**
 * Ranked horizontal bars for categorical breakdowns (revenue by city, occupancy by venue). Bars grow from the
 * reading start, values stay left-to-right, and an empty dataset shows a calm message instead of flat stubs.
 */
export function RankedBars({
  data,
  formatValue = (v) => v.toLocaleString('en-US'),
  max,
  tone = 'teal',
  emptyLabel,
  ariaLabel,
}: {
  data: Array<{ label: React.ReactNode; value: number; key?: string }>;
  formatValue?: (v: number) => React.ReactNode;
  max?: number;
  tone?: 'teal' | 'navy' | 'gold';
  emptyLabel?: React.ReactNode;
  ariaLabel: string;
}) {
  const top = max ?? Math.max(1, ...data.map((d) => d.value));
  const fill =
    tone === 'gold'
      ? 'bg-gradient-to-r rtl:bg-gradient-to-l from-brand-gold to-brand-gold-dark'
      : tone === 'navy'
      ? 'bg-gradient-to-r rtl:bg-gradient-to-l from-soot-light to-soot'
      : 'bg-gradient-to-r rtl:bg-gradient-to-l from-eucalyptus to-eucalyptus-dark';
  const hasData = data.some((d) => d.value > 0);
  if (!data.length || !hasData) {
    return (
      <div className="flex h-40 items-center justify-center rounded-2xl border border-dashed border-soot/15 bg-plaster text-sm text-moss">
        {emptyLabel}
      </div>
    );
  }
  return (
    <ul aria-label={ariaLabel} className="space-y-3.5">
      {data.map((d, i) => {
        const pct = Math.max(2, Math.min(100, (d.value / top) * 100));
        return (
          <li key={d.key ?? i} className="min-w-0">
            <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
              <span className="flex min-w-0 items-center gap-2 text-soot">
                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-plaster-dark text-[11px] font-semibold text-moss">{i + 1}</span>
                <span className="truncate font-medium">{d.label}</span>
              </span>
              <span className="shrink-0 font-semibold text-soot tabular-nums" dir="ltr">{formatValue(d.value)}</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-soot/[0.06]">
              <div className={cx('h-full rounded-full transition-[width] duration-700', fill, d.value === 0 && 'opacity-30')} style={{ width: `${pct}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
