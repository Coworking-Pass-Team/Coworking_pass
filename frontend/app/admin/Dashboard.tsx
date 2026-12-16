'use client';

import { useI18n } from '@/i18n';
import UserAvatar from '@/components/ui/UserAvatar';
import React from 'react';
import {
  Building2,
  Users,
  CalendarDays,
  TrendingUp,
  ArrowRight,
  BarChart3,
  UserCheck,
  Building,
  AlertCircle,
  CalendarX,
  HelpCircle,
  Sparkles,
  PieChart,
  ListChecks,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '@/app/store';
import { useSpaceText } from '@/i18n/space-text';
import { useLabels } from '@/i18n/labels';
import { getBookingPrice } from '@/types';
import PriceTag from '@/components/ui/PriceTag';
import { TrendAreaChart, SegmentedBar, MiniSparkline, bucketByMonth } from '@/components/ui/DashboardCharts';
import {
  DashboardPage,
  DashboardHeader,
  StatusPill,
  HeroPanel,
  BentoCard,
  TrendBadge,
  SectionCard,
  SectionList,
  listRowClass,
  LinkAction,
  EmptyState,
} from '@/components/ui/Dashboard';

export interface GrowthRateResult {
  value: number | null;
  formatted: string;
  direction: 'up' | 'down' | 'neutral';
  badgeClass: string;
}

/**
 * Calculates percentage growth rate from previous to current period.
 * Formula: ((current - previous) / previous) * 100
 * Handles division by zero (previous === 0) and missing baseline data (--).
 */
export function calculateGrowthRate(
  current: number,
  previous: number,
  options?: { suffix?: string; zeroAsDash?: boolean }
): GrowthRateResult {
  const suffix = options?.suffix ? ` ${options.suffix.trim()}` : '';

  // Edge Case 1: Missing or invalid numerical input
  if (
    current === undefined ||
    previous === undefined ||
    isNaN(current) ||
    isNaN(previous) ||
    current < 0 ||
    previous < 0
  ) {
    return {
      value: null,
      formatted: '--',
      direction: 'neutral',
      badgeClass: 'text-moss bg-soot/5 border border-soot/10',
    };
  }

  // Edge Case 2: No data or activity in either period
  if (previous === 0 && current === 0) {
    return {
      value: 0,
      formatted: '--',
      direction: 'neutral',
      badgeClass: 'text-moss bg-soot/5 border border-soot/10',
    };
  }

  // Edge Case 3: Division by Zero protection (previous === 0, current > 0)
  if (previous === 0) {
    if (options?.zeroAsDash) {
      return {
        value: null,
        formatted: '--',
        direction: 'neutral',
        badgeClass: 'text-moss bg-soot/5 border border-soot/10',
      };
    }
    return {
      value: 100,
      formatted: `+100%${suffix}`,
      direction: 'up',
      badgeClass: 'font-semibold text-emerald-800 bg-emerald-50 border border-emerald-100',
    };
  }

  // Standard percentage growth formula
  const rate = ((current - previous) / previous) * 100;
  const rounded = Math.round(rate * 10) / 10;

  if (rounded > 0) {
    return {
      value: rounded,
      formatted: `+${rounded}%${suffix}`,
      direction: 'up',
      badgeClass: 'font-semibold text-emerald-800 bg-emerald-50 border border-emerald-100',
    };
  }

  if (rounded < 0) {
    return {
      value: rounded,
      formatted: `${rounded}%${suffix}`,
      direction: 'down',
      badgeClass: 'font-semibold text-rose-800 bg-rose-50 border border-rose-100',
    };
  }

  return {
    value: 0,
    formatted: `0%${suffix}`,
    direction: 'neutral',
    badgeClass: 'text-moss bg-soot/5 border border-soot/10',
  };
}

export default function AdminDashboard() {
  const { t, translateMessage, lang } = useI18n();
  const st = useSpaceText();
  const lb = useLabels();
  const { spaces, users, bookings, loyaltyRules, navigate, partners, fetchPartners, fetchUsers, supportTickets, fetchTickets } = useApp();

  React.useEffect(() => {
    fetchPartners().catch(() => {});
    if (fetchUsers) fetchUsers().catch(() => {});
    if (fetchTickets) fetchTickets().catch(() => {});
  }, []);

  const pendingPartnersCount = partners.filter((p) => p.status === 'PENDING_APPROVAL').length;
  const nonAdminUsers = users.filter(u => u.role !== 'admin');
  const totalRevenue = bookings.filter(b => b.status !== 'cancelled').reduce((sum, b) => sum + getBookingPrice(b, spaces), 0);
  const activeBookings = bookings.filter(b => b.status === 'active');
  const cancelledBookings = bookings.filter(b => b.status === 'cancelled');
  const individuals = users.filter(u => u.role === 'individual');
  const orgs = users.filter(u => u.role === 'organization');
  const visibleSpaces = spaces.filter(s => s.isVisible);
  const fullyBooked = spaces.filter(s => s.availableCapacity === 0 && s.isVisible).length;

  // Sort all bookings by createdAt (newest first) to get truly recent bookings
  const recentBookings = [...bookings]
    .sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    })
    .slice(0, 5);
  // Sort all non-admin users by joinDate/createdAt (newest first)
  const recentUsers = [...nonAdminUsers]
    .sort((a, b) => {
      const dateA = a.joinDate || (a as any).createdAt;
      const dateB = b.joinDate || (b as any).createdAt;
      return (dateB ? new Date(dateB).getTime() : 0) - (dateA ? new Date(dateA).getTime() : 0);
    })
    .slice(0, 5);

  // Dynamic Growth Calculations (MoM / Period-over-Period)
  const now = new Date();
  let anchorDate = now;
  for (const b of bookings) {
    const raw = b.createdAt || b.startDate;
    if (raw) {
      const d = new Date(raw);
      if (!isNaN(d.getTime()) && d > anchorDate) {
        anchorDate = d;
      }
    }
  }

  const currentYear = anchorDate.getFullYear();
  const currentMonth = anchorDate.getMonth();
  const currentMonthStart = new Date(currentYear, currentMonth, 1);
  const currentMonthEnd = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59, 999);

  const prevMonthStart = new Date(currentYear, currentMonth - 1, 1);
  const prevMonthEnd = new Date(currentYear, currentMonth, 0, 23, 59, 59, 999);

  const isInRange = (rawDate?: string, start?: Date, end?: Date) => {
    if (!rawDate || !start || !end) return false;
    const d = new Date(rawDate);
    if (isNaN(d.getTime())) return false;
    return d >= start && d <= end;
  };

  const isBefore = (rawDate?: string, threshold?: Date) => {
    if (!rawDate || !threshold) return false;
    const d = new Date(rawDate);
    if (isNaN(d.getTime())) return false;
    return d < threshold;
  };

  // 1. Total Revenue MoM
  const currentMonthRevenue = bookings
    .filter(b => b.status !== 'cancelled' && isInRange(b.createdAt || b.startDate, currentMonthStart, currentMonthEnd))
    .reduce((sum, b) => sum + getBookingPrice(b, spaces), 0);

  const prevMonthRevenue = bookings
    .filter(b => b.status !== 'cancelled' && isInRange(b.createdAt || b.startDate, prevMonthStart, prevMonthEnd))
    .reduce((sum, b) => sum + getBookingPrice(b, spaces), 0);

  const revenueGrowth = calculateGrowthRate(currentMonthRevenue, prevMonthRevenue, { suffix: 'MoM' });

  // 2. Active Bookings Growth
  const currentMonthBookings = bookings.filter(
    b => b.status !== 'cancelled' && isInRange(b.createdAt || b.startDate, currentMonthStart, currentMonthEnd)
  ).length;

  const prevMonthBookings = bookings.filter(
    b => b.status !== 'cancelled' && isInRange(b.createdAt || b.startDate, prevMonthStart, prevMonthEnd)
  ).length;

  const bookingsGrowth = calculateGrowthRate(currentMonthBookings, prevMonthBookings);

  // 3. Total Users Growth
  const prevUsersCount = nonAdminUsers.filter(u => isBefore(u.joinDate || (u as any).createdAt, currentMonthStart)).length;
  const currentUsersCount = nonAdminUsers.length;
  const usersGrowth = calculateGrowthRate(currentUsersCount, prevUsersCount);

  // 4. Active Spaces Growth
  const newSpacesInPeriod = visibleSpaces.filter(s => isInRange((s as any).createdAt, currentMonthStart, currentMonthEnd)).length;
  const prevSpacesCount = visibleSpaces.length - newSpacesInPeriod;
  const spacesGrowth = calculateGrowthRate(visibleSpaces.length, prevSpacesCount);

  const providers = users.filter(u => u.role === 'provider');
  const previousBookings = bookings.filter(b => b.status === 'previous');
  const openTickets = (supportTickets || []).filter(tk => tk.status === 'open' || tk.status === 'in-progress').length;
  const pendingProposals = (loyaltyRules || []).filter(r => r.status === 'PENDING_APPROVAL').length;
  const queueTotal = pendingPartnersCount + openTickets + pendingProposals;

  // Six-month series anchored on the latest activity month, for the hero chart and KPI sparklines
  const paidBookings = bookings.filter(b => b.status !== 'cancelled');
  const revenueSeries = bucketByMonth(paidBookings, b => b.createdAt || b.startDate, b => getBookingPrice(b, spaces), 6, lang, anchorDate);
  const bookingsSeries = bucketByMonth(paidBookings, b => b.createdAt || b.startDate, () => 1, 6, lang, anchorDate).map(p => p.value);
  const cumulative = (arr: number[], base: number) => arr.reduce<number[]>((acc, v, i) => [...acc, (i === 0 ? base : acc[i - 1]) + v], []);
  const newUsers = bucketByMonth(nonAdminUsers, u => u.joinDate || (u as any).createdAt, () => 1, 6, lang, anchorDate).map(p => p.value);
  const usersSeries = cumulative(newUsers, Math.max(0, nonAdminUsers.length - newUsers.reduce((a, b) => a + b, 0)));
  const newSpaces = bucketByMonth(visibleSpaces, sp => (sp as any).createdAt, () => 1, 6, lang, anchorDate).map(p => p.value);
  const spacesSeries = cumulative(newSpaces, Math.max(0, visibleSpaces.length - newSpaces.reduce((a, b) => a + b, 0)));

  return (
    <DashboardPage>
      <DashboardHeader
        eyebrow={t('admin.dash.eyebrow')}
        badge={<StatusPill tone="navy" dot>{t('nav.roleAdmin')}</StatusPill>}
        title={t('admin.dash.title')}
        actions={
          <>
            <button type="button" onClick={() => navigate('admin-reports')} className="ui-btn-secondary">
              <BarChart3 size={15} aria-hidden="true" />
              <span>{t('admin.dash.qa.reports')}</span>
            </button>
            <button type="button" onClick={() => navigate('admin-bookings')} className="ui-btn-accent">
              <CalendarDays size={15} aria-hidden="true" />
              <span>{t('footer.globalBookings')}</span>
            </button>
          </>
        }
      />

      {/* Top tier: revenue hero with trajectory + KPI cluster */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <HeroPanel className="xl:col-span-8">
          <div className="flex h-full flex-col gap-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/12 ring-1 ring-white/20">
                  <TrendingUp size={20} aria-hidden="true" />
                </span>
                <div>
                  <div className="text-sm font-semibold text-white">{t('admin.dash.totalRevenue')}</div>
                  <div className="text-xs text-white/70">{t('bento.admin.revenueTrend')}</div>
                </div>
              </div>
              <div className="text-end">
                <div className="text-[11px] font-medium text-white/70">{t('bento.common.thisMonth')}</div>
                <div className="mt-0.5 flex items-center justify-end gap-2">
                  <span className="text-sm font-semibold tabular-nums text-white"><PriceTag amount={currentMonthRevenue} /></span>
                  <TrendBadge direction={revenueGrowth.direction} onDark>{translateMessage(revenueGrowth.formatted)}</TrendBadge>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
              <div className="text-4xl sm:text-5xl font-semibold leading-none tabular-nums text-white">
                <PriceTag amount={totalRevenue} />
              </div>
              <div className="pb-1 text-xs text-white/70 tabular-nums">
                {t('bento.admin.bookingsThisMonth', { count: currentMonthBookings })}
              </div>
            </div>
            <TrendAreaChart
              data={revenueSeries}
              onDark
              height={140}
              ariaLabel={t('bento.admin.revenueTrend')}
              emptyLabel={t('bento.admin.noRevenue')}
              formatValue={(v) => <PriceTag amount={v} />}
            />
          </div>
        </HeroPanel>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 xl:col-span-4 xl:grid-cols-1">
          {[
            { key: 'bookings', icon: CalendarDays, label: t('admin.dash.activeBookings'), value: activeBookings.length, growth: bookingsGrowth, spark: bookingsSeries, tone: 'teal' as const, screen: 'admin-bookings' as const },
            { key: 'users', icon: Users, label: t('admin.dash.totalUsers'), value: nonAdminUsers.length, growth: usersGrowth, spark: usersSeries, tone: 'royal' as const, screen: 'admin-users' as const },
            { key: 'spaces', icon: Building2, label: t('admin.dash.activeSpaces'), value: visibleSpaces.length, growth: spacesGrowth, spark: spacesSeries, tone: 'gold' as const, screen: 'admin-spaces' as const },
          ].map((k) => (
            <button
              key={k.key}
              type="button"
              onClick={() => navigate(k.screen)}
              className="group flex min-w-0 items-center gap-4 rounded-[1.25rem] border border-soot/[0.08] bg-white px-5 py-4 text-start shadow-[0_1px_2px_rgba(19,43,71,0.04)] transition-all hover:-translate-y-0.5 hover:border-eucalyptus/30 hover:shadow-ambient focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--ring-focus)]"
            >
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 text-xs font-medium text-moss">
                  <k.icon size={14} className="shrink-0 text-soot-light" aria-hidden="true" />
                  <span className="truncate">{k.label}</span>
                </span>
                <span className="mt-1.5 flex items-center gap-2">
                  <span className="text-2xl font-semibold leading-none tabular-nums text-soot">{k.value}</span>
                  <TrendBadge direction={k.growth.direction}>{translateMessage(k.growth.formatted)}</TrendBadge>
                </span>
              </span>
              <MiniSparkline data={k.spark} tone={k.tone} width={84} height={36} />
            </button>
          ))}
        </div>
      </div>

      {/* Middle tier: platform mix + action queue */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
        <BentoCard className="lg:col-span-7" eyebrow={t('admin.dash.eyebrow')} title={t('bento.admin.mix')} icon={PieChart}>
          <div className="space-y-6">
            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-soot">{t('bento.admin.mixUsers')}</span>
                <span className="font-medium tabular-nums text-moss">{nonAdminUsers.length}</span>
              </div>
              <SegmentedBar
                label={t('bento.admin.mixUsers')}
                segments={[
                  { key: 'ind', label: t('admin.dash.individuals'), value: individuals.length, tone: 'teal' },
                  { key: 'org', label: t('admin.dash.organizations'), value: orgs.length, tone: 'royal' },
                  { key: 'prov', label: t('bento.admin.partners'), value: providers.length, tone: 'gold' },
                ]}
              />
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-soot">{t('bento.admin.mixBookings')}</span>
                <span className="font-medium tabular-nums text-moss">{bookings.length}</span>
              </div>
              <SegmentedBar
                label={t('bento.admin.mixBookings')}
                segments={[
                  { key: 'active', label: lb.status('active'), value: activeBookings.length, tone: 'teal' },
                  { key: 'previous', label: lb.status('previous'), value: previousBookings.length, tone: 'navy' },
                  { key: 'cancelled', label: t('admin.dash.cancelled'), value: cancelledBookings.length, tone: 'mist' },
                ]}
              />
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-soot">{t('bento.admin.mixSpaces')}</span>
                <span className="font-medium tabular-nums text-moss">{spaces.length}</span>
              </div>
              <SegmentedBar
                label={t('bento.admin.mixSpaces')}
                segments={[
                  { key: 'available', label: t('bento.admin.available'), value: Math.max(0, visibleSpaces.length - fullyBooked), tone: 'teal' },
                  { key: 'full', label: t('admin.dash.fullyBooked'), value: fullyBooked, tone: 'gold' },
                  { key: 'hidden', label: t('bento.admin.hidden'), value: spaces.length - visibleSpaces.length, tone: 'mist' },
                ]}
              />
            </div>
          </div>
        </BentoCard>

        <BentoCard className="lg:col-span-5" eyebrow={t('admin.dash.actionRequired')} title={t('bento.admin.queue')} icon={ListChecks} bodyClassName="-mx-5 sm:-mx-6 -mb-5 sm:-mb-6">
          <ul className="divide-y divide-soot/[0.06] border-t border-soot/[0.06]">
            {[
              { key: 'partners', icon: UserCheck, label: t('bento.admin.partnersPending'), desc: t('bento.admin.partnersPendingDesc'), count: pendingPartnersCount, onClick: () => navigate('admin-users', { filter: 'pending' }) },
              { key: 'tickets', icon: HelpCircle, label: t('bento.admin.ticketsOpen'), desc: t('bento.admin.ticketsDesc'), count: openTickets, onClick: () => navigate('admin-support') },
              { key: 'proposals', icon: Sparkles, label: t('bento.admin.proposals'), desc: t('bento.admin.proposalsDesc'), count: pendingProposals, onClick: () => navigate('admin-loyalty-proposals') },
            ].map((q) => (
              <li key={q.key}>
                <button type="button" onClick={q.onClick} className={listRowClass}>
                  <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${q.count > 0 ? 'bg-brand-gold-soft text-amber-700 ring-1 ring-brand-gold/40' : 'bg-mist-light text-soot-light'}`}>
                    <q.icon size={17} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-soot">{q.label}</span>
                    <span className="block truncate text-xs text-moss">{q.desc}</span>
                  </span>
                  {q.count > 0 ? (
                    <span className="inline-flex h-7 min-w-7 shrink-0 items-center justify-center rounded-full bg-brand-gold px-2 text-xs font-bold tabular-nums text-soot">{q.count}</span>
                  ) : (
                    <CheckCircle2 size={18} className="shrink-0 text-eucalyptus" aria-hidden="true" />
                  )}
                </button>
              </li>
            ))}
          </ul>
          {queueTotal === 0 && (
            <p className="border-t border-soot/[0.06] px-5 py-3 text-xs font-medium text-eucalyptus-dark sm:px-6">{t('bento.admin.allClear')}</p>
          )}
        </BentoCard>
      </div>

      {/* Recent bookings & members */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        <SectionCard
          title={t('admin.dash.recentBookings')}
          description={t('admin.dash.latestTransactions')}
          icon={CalendarDays}
          action={<LinkAction onClick={() => navigate('admin-bookings')}>{t('landing.viewAll')}</LinkAction>}
        >
          {recentBookings.length === 0 ? (
            <EmptyState icon={CalendarDays} title={t('admin.dash.noBookings')} />
          ) : (
            <SectionList>
              {recentBookings.map(b => (
                <li key={b.id} className="flex items-center gap-3.5 px-5 py-3.5 sm:px-6">
                  <img
                    src={b.spaceImage}
                    alt={st.bookingName(b)}
                    className="h-11 w-11 shrink-0 rounded-xl border border-soot/[0.08] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-soot">{st.bookingName(b)}</div>
                    <div className="mt-0.5 truncate text-xs text-moss">{st.bookingCity(b)} · <span>{b.plan === 'hourly' ? t(b.durationHours === 1 ? 'admin.dash.hourlyHrs' : 'admin.dash.hourlyHrsMany', { count: b.durationHours || 1 }) : lb.plan(b.plan)}</span></div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <div className="text-sm font-semibold text-soot"><PriceTag amount={getBookingPrice(b, spaces)} /></div>
                    <StatusPill dot tone={b.status === 'active' ? 'teal' : b.status === 'previous' ? 'neutral' : 'danger'}>
                      {lb.status(b.status)}
                    </StatusPill>
                  </div>
                </li>
              ))}
            </SectionList>
          )}
        </SectionCard>

        <SectionCard
          title={t('admin.dash.recentMembers')}
          description={t('admin.dash.newlyJoined')}
          icon={Users}
          action={<LinkAction onClick={() => navigate('admin-users')}>{t('landing.viewAll')}</LinkAction>}
        >
          {recentUsers.length === 0 ? (
            <EmptyState icon={Users} title={t('admin.dash.noMembers')} />
          ) : (
            <SectionList>
              {recentUsers.map(u => (
                <li key={u.id} className="flex items-center gap-3.5 px-5 py-3.5 sm:px-6">
                  <UserAvatar src={u.avatar} name={u.name} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-soot">
                      {u.role === 'organization' ? u.orgName || u.name : u.name}
                    </div>
                    <div className="mt-0.5 truncate text-xs text-moss" dir="ltr">{u.email}</div>
                  </div>
                  <StatusPill tone={u.isBlocked ? 'danger' : u.role === 'organization' ? 'teal' : u.role === 'provider' ? 'navy' : 'neutral'}>
                    {u.isBlocked ? t('admin.users.blocked') : lb.role(u.role)}
                  </StatusPill>
                </li>
              ))}
            </SectionList>
          )}
        </SectionCard>
      </div>

    </DashboardPage>
  );
}
