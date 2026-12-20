'use client';

/**
 * Shared building blocks for the role dashboards (individual, organization, provider, admin), so every portal
 * reads as one product: the same page header, metric cards, section cards, empty states and quick actions.
 * Colors come only from the Muttaka palette in app/globals.css: alabaster surfaces, navy structure, teal for
 * actions and live status, and gold kept for loyalty and highlights. Layout uses logical properties
 * (ms/me/ps/pe, start/end) so Arabic (RTL) and English (LTR) mirror cleanly.
 */

import React from 'react';
import { ArrowRight, ArrowUpRight, type LucideIcon } from 'lucide-react';

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

/* ------------------------------------------------------------------ */
/* Page frame                                                          */
/* ------------------------------------------------------------------ */

export function DashboardPage({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cx('portal-page max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-7', className)}>
      {children}
    </div>
  );
}

/** The page's title block: an eyebrow with an optional status pill, the title, a subtitle, and the top actions. */
export function DashboardHeader({
  eyebrow,
  badge,
  title,
  subtitle,
  actions,
}: {
  eyebrow?: React.ReactNode;
  badge?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0 space-y-2">
        {(eyebrow || badge) && (
          <div className="flex flex-wrap items-center gap-2.5">
            {eyebrow && <span className="text-xs font-semibold text-eucalyptus-dark">{eyebrow}</span>}
            {badge}
          </div>
        )}
        <h1 className="text-[1.75rem] sm:text-4xl leading-tight font-semibold text-soot break-words">{title}</h1>
        {subtitle && <p className="text-sm text-moss leading-relaxed max-w-2xl">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
    </header>
  );
}

/**
 * The title block for standalone pages (legal, loyalty, waitlist, notifications…) that can render for guests as
 * well as inside the portal shell. Same look as DashboardHeader, but a plain div so the page keeps a single
 * <header> landmark (the site's navbar or the portal top bar).
 */
export function PageIntro({
  eyebrow,
  badge,
  title,
  subtitle,
  actions,
  icon: Icon,
}: {
  eyebrow?: React.ReactNode;
  badge?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
  icon?: LucideIcon;
}) {
  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div className="flex min-w-0 items-start gap-4">
        {Icon && (
          <span className="hidden sm:inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-soot text-white shadow-ambient">
            <Icon size={22} aria-hidden="true" />
          </span>
        )}
        <div className="min-w-0 space-y-2">
          {(eyebrow || badge) && (
            <div className="flex flex-wrap items-center gap-2.5">
              {eyebrow && <span className="text-xs font-semibold text-eucalyptus-dark">{eyebrow}</span>}
              {badge}
            </div>
          )}
          <h1 className="text-[1.75rem] sm:text-4xl leading-tight font-semibold text-soot break-words">{title}</h1>
          {subtitle && <p className="text-sm text-moss leading-relaxed max-w-2xl">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Status pills                                                         */
/* ------------------------------------------------------------------ */

export type Tone = 'teal' | 'navy' | 'gold' | 'neutral' | 'danger' | 'warning';

const pillTones: Record<Tone, string> = {
  teal: 'bg-accent-soft text-eucalyptus-dark border-eucalyptus/25',
  navy: 'bg-soot text-white border-soot',
  gold: 'bg-brand-gold-soft text-amber-800 border-brand-gold/40',
  neutral: 'bg-mist-light text-soot-light border-mist/70',
  danger: 'bg-rose-50 text-rose-700 border-rose-200',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
};

const dotTones: Record<Tone, string> = {
  teal: 'bg-eucalyptus',
  navy: 'bg-white',
  gold: 'bg-brand-gold',
  neutral: 'bg-moss',
  danger: 'bg-rose-500',
  warning: 'bg-amber-500',
};

export function StatusPill({
  tone = 'neutral',
  dot = false,
  pulse = false,
  icon: Icon,
  children,
  className = '',
}: {
  tone?: Tone;
  dot?: boolean;
  pulse?: boolean;
  icon?: LucideIcon;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={cx('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold leading-5 whitespace-nowrap', pillTones[tone], className)}>
      {dot && <span className={cx('h-1.5 w-1.5 rounded-full shrink-0', dotTones[tone], pulse && 'animate-pulse')} aria-hidden="true" />}
      {Icon && <Icon size={12} className="shrink-0" aria-hidden="true" />}
      <span className="truncate">{children}</span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Metric cards                                                         */
/* ------------------------------------------------------------------ */

const iconTones: Record<Tone, string> = {
  teal: 'bg-accent-soft text-eucalyptus-dark',
  navy: 'bg-soot text-white',
  gold: 'bg-brand-gold-soft text-amber-700',
  neutral: 'bg-mist-light text-soot-light',
  danger: 'bg-rose-50 text-rose-600',
  warning: 'bg-amber-50 text-amber-700',
};

/** A KPI card: icon badge, large tabular figure, label, and an optional hint or trend. Clickable when given onClick. */
export function MetricCard({
  icon: Icon,
  label,
  value,
  hint,
  trend,
  tone = 'neutral',
  onClick,
  size = 'md',
  className = '',
}: {
  icon: LucideIcon;
  label: React.ReactNode;
  value: React.ReactNode;
  hint?: React.ReactNode;
  trend?: React.ReactNode;
  tone?: Tone;
  onClick?: () => void;
  size?: 'md' | 'sm';
  className?: string;
}) {
  const interactive = Boolean(onClick);
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <span className={cx('inline-flex items-center justify-center shrink-0 rounded-xl', size === 'sm' ? 'h-9 w-9' : 'h-10 w-10', iconTones[tone])}>
          <Icon size={size === 'sm' ? 16 : 18} aria-hidden="true" />
        </span>
        {trend}
        {interactive && !trend && (
          <ArrowUpRight size={15} className="text-moss/60 group-hover:text-eucalyptus-dark transition-colors" aria-hidden="true" />
        )}
      </div>
      <div className={cx('min-w-0', size === 'sm' ? 'mt-3' : 'mt-4')}>
        <div className={cx('font-semibold text-soot tabular-nums leading-none truncate', size === 'sm' ? 'text-xl' : 'text-[1.75rem]')}>{value}</div>
        <div className="mt-2 text-[13px] font-medium text-moss truncate">{label}</div>
        {hint && <div className="mt-1 text-xs font-medium text-eucalyptus-dark truncate">{hint}</div>}
      </div>
    </>
  );
  const base = cx(
    'group relative flex flex-col rounded-2xl border border-soot/[0.08] bg-white text-start shadow-[0_1px_2px_rgba(19,43,71,0.04)] transition-all duration-200',
    size === 'sm' ? 'p-4' : 'p-5',
    interactive && 'hover:border-eucalyptus/30 hover:shadow-ambient hover:-translate-y-0.5 focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--ring-focus)]',
    className,
  );
  if (interactive) {
    return (
      <button type="button" onClick={onClick} className={base}>
        {body}
      </button>
    );
  }
  return <div className={base}>{body}</div>;
}

/** A row of metric cards that reflows from two columns on phones to `cols` on wide screens. */
export function MetricGrid({ cols = 4, children }: { cols?: 3 | 4 | 5 | 6; children: React.ReactNode }) {
  const wide = { 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4', 5: 'lg:grid-cols-5', 6: 'lg:grid-cols-6' }[cols];
  return <div className={cx('grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4', wide)}>{children}</div>;
}

/* ------------------------------------------------------------------ */
/* Hero surfaces                                                        */
/* ------------------------------------------------------------------ */

/** The navy-to-teal balance surface (wallet, pass hours, revenue). Decorative arcs echo the logo's architecture. */
export function HeroPanel({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <section className={cx('ui-hero-gradient relative overflow-hidden rounded-[1.75rem] p-6 sm:p-7 shadow-float', className)}>
      <span aria-hidden="true" className="pointer-events-none absolute -top-24 -end-24 h-64 w-64 rounded-full border border-white/10" />
      <span aria-hidden="true" className="pointer-events-none absolute -top-12 -end-12 h-40 w-40 rounded-full border border-white/10" />
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-28 -start-20 h-56 w-56 rounded-full bg-white/[0.04]" />
      <div className="relative h-full">{children}</div>
    </section>
  );
}

/** A progress meter; `onDark` switches it for use on the hero gradient. */
export function ProgressBar({
  value,
  max,
  tone = 'teal',
  onDark = false,
  label,
}: {
  value: number;
  max: number;
  tone?: 'teal' | 'navy' | 'gold';
  onDark?: boolean;
  label?: string;
}) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  const fill = onDark ? 'bg-white' : tone === 'navy' ? 'bg-soot' : tone === 'gold' ? 'bg-brand-gold' : 'bg-eucalyptus-dark';
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(value)}
      aria-label={label}
      className={cx('h-2 w-full overflow-hidden rounded-full', onDark ? 'bg-white/15' : 'bg-soot/[0.07]')}
    >
      <div className={cx('h-full rounded-full transition-all duration-500', fill)} style={{ width: `${pct}%` }} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Sections, lists and empty states                                     */
/* ------------------------------------------------------------------ */

/** A small text link with a direction-aware arrow, for "View all" style actions. */
export function LinkAction({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 -me-2 text-xs font-semibold text-eucalyptus-dark hover:text-soot hover:bg-accent-soft transition-colors shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]"
    >
      <span>{children}</span>
      <ArrowRight size={13} aria-hidden="true" />
    </button>
  );
}

/** A white card with a titled header bar and an optional action, holding a list or any content. */
export function SectionCard({
  title,
  description,
  action,
  icon: Icon,
  children,
  className = '',
  bodyClassName = '',
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  icon?: LucideIcon;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cx('flex flex-col overflow-hidden rounded-2xl border border-soot/[0.08] bg-white shadow-[0_1px_2px_rgba(19,43,71,0.04)]', className)}>
      <div className="flex items-center justify-between gap-3 border-b border-soot/[0.06] px-5 py-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          {Icon && (
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-mist-light text-soot-light">
              <Icon size={16} aria-hidden="true" />
            </span>
          )}
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold text-soot">{title}</h2>
            {description && <p className="mt-0.5 truncate text-xs text-moss">{description}</p>}
          </div>
        </div>
        {action}
      </div>
      <div className={cx('flex-1', bodyClassName)}>{children}</div>
    </section>
  );
}

/** Divided list body for a SectionCard. */
export function SectionList({ children }: { children: React.ReactNode }) {
  return <ul className="divide-y divide-soot/[0.06]">{children}</ul>;
}

/** Shared classes for a clickable list row inside a SectionList. */
export const listRowClass =
  'group flex w-full items-center gap-3.5 px-5 py-3.5 sm:px-6 text-start transition-colors hover:bg-plaster focus:outline-none focus-visible:bg-plaster';

/**
 * A row whose actions (QR, status) sit beside the clickable part rather than inside it, so no button is nested in
 * another: put `splitRowClass` on the <li>, `splitRowMainClass` on the main button and the actions after it.
 */
export const splitRowClass = 'flex items-center gap-3 pe-5 sm:pe-6 transition-colors hover:bg-plaster';
export const splitRowMainClass =
  'group flex min-w-0 flex-1 items-center gap-3.5 py-3.5 ps-5 sm:ps-6 text-start focus:outline-none focus-visible:bg-plaster';

/** A friendly empty state with an icon, one line of copy and an optional call to action. */
export function EmptyState({
  icon: Icon,
  title,
  body,
  actionLabel,
  onAction,
}: {
  icon: LucideIcon;
  title: React.ReactNode;
  body?: React.ReactNode;
  actionLabel?: React.ReactNode;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <span className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-mist-light text-soot-light ring-8 ring-mist-light/40">
        <Icon size={22} aria-hidden="true" />
      </span>
      <p className="text-sm font-semibold text-soot">{title}</p>
      {body && <p className="mt-1 max-w-xs text-xs leading-relaxed text-moss">{body}</p>}
      {actionLabel && onAction && (
        <button type="button" onClick={onAction} className="ui-btn-secondary mt-5 !px-4 !py-2 !text-xs">
          {actionLabel}
        </button>
      )}
    </div>
  );
}

/** A titled block of page content (no card), with an optional eyebrow and action. */
export function SectionHeading({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        {eyebrow && <span className="mb-1 block text-xs font-semibold text-eucalyptus-dark">{eyebrow}</span>}
        <h2 className="text-xl sm:text-2xl font-semibold text-soot">{title}</h2>
      </div>
      {action}
    </div>
  );
}

/** A segmented filter (e.g. space categories) with counts. */
export function FilterChips<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: Array<{ id: T; label: React.ReactNode; count?: number }>;
  value: T;
  onChange: (id: T) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const selected = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(o.id)}
            className={cx(
              'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]',
              selected ? 'border-soot bg-soot text-white' : 'border-soot/10 bg-white text-moss hover:border-soot/25 hover:text-soot',
            )}
          >
            <span>{o.label}</span>
            {o.count !== undefined && (
              <span className={cx('rounded-full px-1.5 text-[10px] font-bold tabular-nums leading-4', selected ? 'bg-white/20 text-white' : 'bg-mist-light text-soot')}>
                {o.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** A space card for the dashboards' discovery grids: photo with badges, name, location, price and a book action. */
export function SpaceTile({
  image,
  name,
  location,
  categoryLabel,
  typeLabel,
  priceCaption,
  price,
  actionLabel,
  onOpen,
  onAction,
  locationIcon: LocationIcon,
}: {
  image: string;
  name: string;
  location: React.ReactNode;
  categoryLabel: React.ReactNode;
  typeLabel: React.ReactNode;
  priceCaption: React.ReactNode;
  price: React.ReactNode;
  actionLabel: React.ReactNode;
  onOpen: () => void;
  onAction: () => void;
  locationIcon: LucideIcon;
}) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-soot/[0.08] bg-white shadow-[0_1px_2px_rgba(19,43,71,0.04)] transition-all duration-200 hover:shadow-ambient hover:border-soot/15">
      <button type="button" onClick={onOpen} className="relative block h-44 w-full overflow-hidden text-start focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[var(--ring-focus)]">
        <img src={image} alt={name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-soot/80 via-soot/10 to-transparent" />
        <span className="absolute top-3 start-3 flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-soot shadow-xs">{categoryLabel}</span>
          <span className="rounded-full bg-soot/75 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-md">{typeLabel}</span>
        </span>
        <span className="absolute bottom-3 start-4 end-4 block text-white">
          <span className="block truncate text-base font-semibold">{name}</span>
          <span className="mt-0.5 flex items-center gap-1 text-xs text-white/85">
            <LocationIcon size={12} className="shrink-0" aria-hidden="true" />
            <span className="truncate">{location}</span>
          </span>
        </span>
      </button>
      <div className="flex items-center justify-between gap-3 px-4 py-3.5">
        <div className="min-w-0">
          <div className="text-[11px] font-medium text-moss">{priceCaption}</div>
          <div className="mt-0.5 truncate text-sm font-semibold text-soot tabular-nums">{price}</div>
        </div>
        <button
          type="button"
          onClick={onAction}
          className="shrink-0 rounded-full border border-eucalyptus/25 bg-accent-soft px-3.5 py-1.5 text-xs font-semibold text-eucalyptus-dark transition-colors hover:bg-eucalyptus-dark hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]"
        >
          {actionLabel}
        </button>
      </div>
    </article>
  );
}

/** A quick-action tile: icon, label, one-line description and a trailing arrow. */
export function QuickAction({
  icon: Icon,
  label,
  description,
  onClick,
}: {
  icon: LucideIcon;
  label: React.ReactNode;
  description?: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex items-start gap-3.5 rounded-2xl border border-soot/[0.08] bg-white p-4 sm:p-5 text-start shadow-[0_1px_2px_rgba(19,43,71,0.04)] transition-all duration-200 hover:border-eucalyptus/30 hover:shadow-ambient focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--ring-focus)]"
    >
      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mist-light text-soot transition-colors group-hover:bg-soot group-hover:text-white">
        <Icon size={18} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-soot">{label}</span>
        {description && <span className="mt-1 block text-xs leading-relaxed text-moss">{description}</span>}
      </span>
      <ArrowUpRight size={15} className="mt-0.5 shrink-0 text-moss/60 transition-colors group-hover:text-eucalyptus-dark" aria-hidden="true" />
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Bento surfaces                                                       */
/* ------------------------------------------------------------------ */

/** A white bento tile with an optional compact header (eyebrow, title, action). */
export function BentoCard({
  eyebrow,
  title,
  action,
  icon: Icon,
  children,
  className = '',
  bodyClassName = '',
}: {
  eyebrow?: React.ReactNode;
  title?: React.ReactNode;
  action?: React.ReactNode;
  icon?: LucideIcon;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cx('flex min-w-0 flex-col rounded-[1.25rem] border border-soot/[0.08] bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(19,43,71,0.04)]', className)}>
      {(title || eyebrow || action) && (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            {Icon && (
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-eucalyptus-dark">
                <Icon size={17} aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0">
              {eyebrow && <div className="truncate text-[11px] font-semibold text-eucalyptus-dark">{eyebrow}</div>}
              {title && <h2 className="truncate text-base font-semibold text-soot">{title}</h2>}
            </div>
          </div>
          {action}
        </div>
      )}
      <div className={cx('min-w-0 flex-1', bodyClassName)}>{children}</div>
    </section>
  );
}

export type StatItem = {
  key: string;
  label: React.ReactNode;
  value: React.ReactNode;
  icon?: LucideIcon;
  tone?: Tone;
  hint?: React.ReactNode;
  onClick?: () => void;
};

/**
 * A single quiet strip of stats, divided by hairlines instead of separate boxes. Hairlines come from a 1px grid gap
 * over a tinted background, so dividers stay correct however the columns wrap, in RTL and LTR alike.
 * On phones the strip is two columns; an odd last item spans the full row so nothing is left orphaned.
 */
export function StatStrip({ items, className = '' }: { items: StatItem[]; className?: string }) {
  if (items.length === 0) return null;
  const n = Math.min(6, items.length) as 1 | 2 | 3 | 4 | 5 | 6;
  const cols = {
    1: 'grid-cols-1',
    2: 'grid-cols-2',
    3: 'grid-cols-2 sm:grid-cols-3',
    4: 'grid-cols-2 lg:grid-cols-4',
    5: 'grid-cols-2 md:grid-cols-5',
    6: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6',
  }[n];
  // Where every item fits on one row, the odd last item goes back to a single cell
  const lastSpan = n === 3 ? 'col-span-2 sm:col-span-1' : n === 5 ? 'col-span-2 md:col-span-1' : '';
  return (
    <div className={cx('grid gap-px overflow-hidden rounded-[1.25rem] border border-soot/[0.08] bg-soot/[0.06] shadow-[0_1px_2px_rgba(19,43,71,0.04)]', cols, className)}>
      {items.map((it, i) => {
        const Icon = it.icon;
        const inner = (
          <>
            {Icon && (
              <span className={cx('inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl', iconTones[it.tone || 'neutral'])}>
                <Icon size={16} aria-hidden="true" />
              </span>
            )}
            <span className="min-w-0">
              <span className="block truncate text-lg font-semibold leading-tight text-soot tabular-nums">{it.value}</span>
              <span className="mt-0.5 block truncate text-xs font-medium text-moss">{it.label}</span>
              {it.hint && <span className="mt-0.5 block truncate text-[11px] font-medium text-eucalyptus-dark">{it.hint}</span>}
            </span>
          </>
        );
        const base = cx('flex min-w-0 items-center gap-3 bg-white px-4 py-4 text-start', i === items.length - 1 && lastSpan);
        return it.onClick ? (
          <button key={it.key} type="button" onClick={it.onClick} className={cx(base, 'transition-colors hover:bg-plaster focus:outline-none focus-visible:bg-plaster')}>
            {inner}
          </button>
        ) : (
          <div key={it.key} className={base}>{inner}</div>
        );
      })}
    </div>
  );
}

/** A growth badge (e.g. "+12% MoM"), green when up, rose when down, quiet when flat. */
export function TrendBadge({ direction, children, onDark = false }: { direction: 'up' | 'down' | 'neutral'; children: React.ReactNode; onDark?: boolean }) {
  const tone = onDark
    ? direction === 'down' ? 'bg-rose-100 text-rose-800' : 'bg-white text-soot'
    : direction === 'up' ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-100' : direction === 'down' ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-100' : 'bg-soot/5 text-moss ring-1 ring-soot/10';
  return (
    <span dir="ltr" className={cx('inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums', tone)}>
      {direction === 'up' ? '\u2197 ' : direction === 'down' ? '\u2198 ' : ''}
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Inner portal pages                                                   */
/* ------------------------------------------------------------------ */

/** A refined search / filter toolbar surface for list pages. */
export function PageToolbar({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cx('flex flex-col gap-3 rounded-[1.25rem] border border-soot/[0.08] bg-white p-3 sm:p-4 shadow-[0_1px_2px_rgba(19,43,71,0.04)] md:flex-row md:flex-wrap md:items-center', className)}>
      {children}
    </div>
  );
}

/** A card frame for a data table or list; tables inside get the shared `ui-table` look. */
export function DataCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cx('overflow-hidden rounded-[1.25rem] border border-soot/[0.08] bg-white shadow-[0_1px_2px_rgba(19,43,71,0.04)]', className)}>
      {children}
    </div>
  );
}
