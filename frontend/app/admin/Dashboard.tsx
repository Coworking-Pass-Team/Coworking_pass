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
  Sparkles
} from 'lucide-react';
import { useApp } from '@/app/store';
import { useSpaceText } from '@/i18n/space-text';
import { useLabels } from '@/i18n/labels';
import { getBookingPrice } from '@/types';
import PriceTag from '@/components/ui/PriceTag';
import {
  DashboardPage,
  DashboardHeader,
  StatusPill,
  MetricCard,
  HeroPanel,
  SectionCard,
  SectionList,
  LinkAction,
  EmptyState,
  QuickAction,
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
  const { t, translateMessage } = useI18n();
  const st = useSpaceText();
  const lb = useLabels();
  const { spaces, users, bookings, loyaltyRules, navigate, partners, fetchPartners, fetchUsers } = useApp();

  React.useEffect(() => {
    fetchPartners().catch(() => {});
    if (fetchUsers) fetchUsers().catch(() => {});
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

  // Growth badges keep the colors calculateGrowthRate picks; on the gradient card they become a solid white pill for contrast
  const growthBadge = (g: GrowthRateResult, onDark = false) => (
    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] tabular-nums ${onDark ? 'bg-white font-semibold text-soot' : g.badgeClass}`} dir="ltr">
      {translateMessage(g.formatted)}
    </span>
  );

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

      {/* Pending Space Provider Requests Banner */}
      {pendingPartnersCount > 0 && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border border-brand-gold/40 bg-brand-gold-soft p-5">
          <div className="flex items-start gap-3.5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-amber-700 ring-1 ring-brand-gold/40">
              <AlertCircle size={20} aria-hidden="true" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-soot">
                  {t('admin.dash.pendingApplications', { count: pendingPartnersCount })}
                </span>
                <StatusPill tone="warning">{t('admin.dash.actionRequired')}</StatusPill>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-moss max-w-2xl">
                {t('admin.dash.actionBody')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('admin-users', { filter: 'pending' })}
            className="ui-btn-primary shrink-0 !text-xs"
          >
            <span>{t('admin.dash.reviewRequests')}</span>
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Primary KPIs: revenue on the brand gradient, then bookings, users and spaces */}
      <div className="space-y-3 sm:space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
          <HeroPanel className="!rounded-2xl !p-5">
            <div className="flex h-full flex-col">
              <div className="flex items-start justify-between gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/12 ring-1 ring-white/20">
                  <TrendingUp size={18} aria-hidden="true" />
                </span>
                {growthBadge(revenueGrowth, true)}
              </div>
              <div className="mt-4 text-[1.75rem] font-semibold leading-none tabular-nums truncate">
                <PriceTag amount={totalRevenue} />
              </div>
              <div className="mt-2 text-[13px] font-medium text-white/75">{t('admin.dash.totalRevenue')}</div>
            </div>
          </HeroPanel>
          <MetricCard icon={CalendarDays} tone="teal" label={t('admin.dash.activeBookings')} value={activeBookings.length} trend={growthBadge(bookingsGrowth)} />
          <MetricCard icon={Users} tone="navy" label={t('admin.dash.totalUsers')} value={nonAdminUsers.length} trend={growthBadge(usersGrowth)} />
          <MetricCard icon={Building2} tone="neutral" label={t('admin.dash.activeSpaces')} value={visibleSpaces.length} trend={growthBadge(spacesGrowth)} />
        </div>

        {/* Secondary breakdown */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <MetricCard size="sm" icon={UserCheck} tone="neutral" label={t('admin.dash.individuals')} value={individuals.length} />
          <MetricCard size="sm" icon={Building} tone="teal" label={t('admin.dash.organizations')} value={orgs.length} />
          <MetricCard size="sm" icon={AlertCircle} tone={fullyBooked > 0 ? 'warning' : 'neutral'} label={t('admin.dash.fullyBooked')} value={fullyBooked} />
          <MetricCard size="sm" icon={CalendarX} tone={cancelledBookings.length > 0 ? 'danger' : 'neutral'} label={t('admin.dash.cancelled')} value={cancelledBookings.length} />
        </div>
      </div>

      {/* Recent bookings & members */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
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

      {/* Quick actions */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-soot">{t('dash.quickActions')}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {[
            { label: t('admin.dash.qa.spaces'), desc: t('admin.dash.qa.spacesDesc'), screen: 'admin-spaces' as const, icon: Building2 },
            { label: t('admin.dash.qa.users'), desc: t('admin.dash.qa.usersDesc'), screen: 'admin-users' as const, icon: Users },
            { label: t('admin.dash.qa.support'), desc: t('admin.dash.qa.supportDesc'), screen: 'admin-support' as const, icon: HelpCircle },
            { label: t('admin.dash.qa.loyalty'), desc: t('admin.dash.qa.loyaltyDesc'), screen: 'admin-loyalty-proposals' as const, icon: Sparkles },
            { label: t('admin.dash.qa.reports'), desc: t('admin.dash.qa.reportsDesc'), screen: 'admin-reports' as const, icon: BarChart3 },
          ].map(l => (
            <QuickAction key={l.screen} icon={l.icon} label={l.label} description={l.desc} onClick={() => navigate(l.screen)} />
          ))}
        </div>
      </section>
    </DashboardPage>
  );
}
