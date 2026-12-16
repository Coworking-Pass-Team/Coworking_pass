'use client';
import { useI18n } from '@/i18n';
import React, { useState, useEffect } from 'react';
import {
  CalendarDays,
  MapPin,
  Star,
  Bookmark,
  Check,
  Users,
  Building2,
  Sparkles,
  QrCode,
  Wallet,
  ArrowUpRight,
  CalendarRange,
  ShieldCheck,
  Search,
  Plus,
} from 'lucide-react';
import { useApp } from '@/app/store';
import { useCompanyTeam } from '@/hooks/useCompanyTeam';
import { FAIR_USE_WEEKLY_LIMIT } from '@/types';
import CompanyJoinRequestsPanel from '@/components/company/CompanyJoinRequestsPanel';
import { useSpaceText } from '@/i18n/space-text';
import BookingQrModal from '@/components/bookings/BookingQrModal';
import SharedWalletModal from '@/components/wallet/SharedWalletModal';
import PriceTag from '@/components/ui/PriceTag';
import UserAvatar from '@/components/ui/UserAvatar';
import { RadialGauge, TrendAreaChart, bucketByMonth } from '@/components/ui/DashboardCharts';
import {
  DashboardPage,
  DashboardHeader,
  StatusPill,
  HeroPanel,
  BentoCard,
  StatStrip,
  ProgressBar,
  SectionCard,
  SectionList,
  listRowClass,
  splitRowClass,
  splitRowMainClass,
  LinkAction,
  EmptyState,
  SectionHeading,
  FilterChips,
  SpaceTile,
} from '@/components/ui/Dashboard';
import {
  Space,
  getEffectiveSpacePrice,
  Booking,
  Employee,
  getBookingPrice,
  getSpaceCategory,
  isHourlyAllowed,
  SpaceCategory,
  calculateDailyDurationDays
} from '@/types';

const FALLBACK_SPACE_IMAGE = 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80';

export default function OrgDashboard() {
  const { t, lang, localizeTime } = useI18n();
  const st = useSpaceText();
  const { currentUser, spaces, bookings, favorites, navigate, companyWalletBalance, companyData, subscriptionsApi, fetchSubscriptions } = useApp();
  const companyTeam = useCompanyTeam();
  const [selectedCategory, setSelectedCategory] = useState<'all' | SpaceCategory>('all');
  const [selectedBookingForQr, setSelectedBookingForQr] = useState<Booking | null>(null);
  const [isSharedWalletOpen, setIsSharedWalletOpen] = useState(false);

  // Load the latest subscriptions so the pass card reflects the database
  useEffect(() => {
    if (currentUser && fetchSubscriptions) fetchSubscriptions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.id]);

  if (!currentUser) return null;

  const orgBookings = bookings.filter((b: Booking) => b.userId === currentUser.id);
  const totalDaysBooked = orgBookings
    .filter((b: Booking) => b.status !== 'cancelled')
    .reduce((sum: number, b: Booking) => {
      if (b.durationDays) return sum + b.durationDays;
      if (b.startDate && b.endDate)
        return sum + calculateDailyDurationDays(b.startDate, b.endDate);
      return sum + 1;
    }, 0);
  const activeBookings = orgBookings.filter((b: Booking) => b.status === 'active');
  const favoriteSpaces = spaces.filter((s: Space) =>
    (favorites.includes(s.id) || (s.name && favorites.includes(s.name))) && s.isVisible !== false
  );
  const visibleSpaces = spaces.filter((s: Space) => s.isVisible !== false);
  // Team members as stored on the server (the team page shows the same list)
  const { employees, totalMembers } = companyTeam;

  const categoryFilteredSpaces = selectedCategory === 'all'
    ? visibleSpaces
    : visibleSpaces.filter(s => getSpaceCategory(s) === selectedCategory);

  const getEmpName = (id: string) => employees.find((e: Employee) => e.id === id)?.name || id;

  // --- Pass details & quota usage ---
  const activeSubscription = (subscriptionsApi || [])
    .filter((sub) => sub.userId === currentUser.id && sub.status === 'ACTIVE')
    .sort((a, b) => new Date(b.endDate).getTime() - new Date(a.endDate).getTime())[0];
  const hasPass = Boolean(activeSubscription || currentUser.hasActivePass);
  const passPlanName = activeSubscription?.plan?.planName || currentUser.membershipTier || (hasPass ? t('dash.org.corporateFallback') : t('dash.org.noPassPlan'));
  const tierKey = passPlanName.toLowerCase();
  const isBusinessPlan = tierKey.includes('business');
  const isUnlimitedHours = isBusinessPlan || tierKey.includes('enterprise');
  const totalHours = currentUser.totalPlanHours || (tierKey.includes('team') ? 10 : 0);
  const remainingHours = Math.max(0, typeof currentUser.remainingHours === 'number' ? currentUser.remainingHours : totalHours);
  const usedHours = Math.max(0, totalHours - remainingHours);
  const tierSeatAllocation = tierKey.includes('team') ? 20 : isBusinessPlan ? 50 : 0;
  const totalSeats = companyData?.totalPassesAllocated || tierSeatAllocation || currentUser.orgSize || 0;
  const usedSeats = Math.min(employees.length, totalSeats || employees.length);
  const passRenewalDate = activeSubscription?.endDate
    ? new Date(activeSubscription.endDate)
    : (currentUser.planCycleStart || currentUser.passPurchaseDate)
      ? new Date(new Date(currentUser.planCycleStart || currentUser.passPurchaseDate as string).getTime() + 30 * 24 * 60 * 60 * 1000)
      : null;
  const daysToRenewal = passRenewalDate ? Math.ceil((passRenewalDate.getTime() - Date.now()) / (24 * 60 * 60 * 1000)) : null;

  const upcomingBookings = activeBookings.slice().sort((a, b) => (a.startDate || '').localeCompare(b.startDate || ''));
  const spendSeries = bucketByMonth(
    orgBookings.filter((b: Booking) => b.status !== 'cancelled'),
    (b: Booking) => b.createdAt || b.startDate,
    (b: Booking) => getBookingPrice(b, spaces),
    6,
    lang,
  );
  const dateLocale = lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB';
  const monthShort = (d?: string) => (d ? new Date(d + (d.length === 10 ? 'T00:00:00' : '')).toLocaleDateString(dateLocale, { month: 'short' }) : '');
  const dayNum = (d?: string) => (d ? new Date(d + (d.length === 10 ? 'T00:00:00' : '')).getDate() : '');

  const orgTierName = currentUser.membershipTier || (currentUser.hasActivePass ? t('dash.org.corporateFallback') : t('dash.org.corporatePlan'));
  const walletBalance = companyWalletBalance ?? companyData?.balance ?? 0;

  return (
    <DashboardPage>
      <DashboardHeader
        eyebrow={t('dash.org.eyebrow')}
        badge={<StatusPill tone="teal" dot pulse>{orgTierName}</StatusPill>}
        title={currentUser.orgName || t('dash.org.orgDashboardTitle')}
        subtitle={
          <>
            {t('dash.org.welcome')} <span className="font-medium text-soot">{currentUser.name}</span> {t('dash.org.hrAdmin')} · {currentUser.industry || t('dash.org.enterprise')}{hasPass && <> · {employees.length} {t('dash.org.teamOnPass')}</>}
          </>
        }
        actions={
          <>
            <button type="button" onClick={() => navigate('company-team')} className="ui-btn-secondary">
              <Users size={15} aria-hidden="true" />
              <span>{t('dash.org.manageTeam')}</span>
            </button>
            <button type="button" onClick={() => navigate('browse')} className="ui-btn-accent">
              <Search size={15} aria-hidden="true" />
              <span>{t('nav.browseSpaces')}</span>
            </button>
          </>
        }
      />

      {/* Executive bento: corporate wallet hero + team utilization & spend */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <HeroPanel className="lg:col-span-7">
          <div className="flex h-full flex-col justify-between gap-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/12 ring-1 ring-white/20">
                  <Wallet size={20} aria-hidden="true" />
                </span>
                <div>
                  <div className="text-sm font-semibold text-white">{t('sharedWallet.title')}</div>
                  <div className="text-xs text-white/70">{t('dash.org.sharedPool')}</div>
                </div>
              </div>
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${hasPass ? 'bg-white/12 text-white ring-white/25' : 'bg-brand-gold text-soot ring-brand-gold'}`}>
                <ShieldCheck size={12} aria-hidden="true" />
                <span className="max-w-[14rem] truncate">{passPlanName}</span>
                <span aria-hidden="true">·</span>
                <span>{hasPass ? t('dash.org.active') : t('dash.org.inactive')}</span>
              </span>
            </div>

            <div>
              <div className="text-4xl sm:text-5xl font-semibold leading-none tabular-nums text-white">
                <PriceTag amount={walletBalance} />
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-white/75">
                <span className="inline-flex items-center gap-1.5"><Users size={13} aria-hidden="true" /> {t('bento.org.members', { count: totalMembers })}</span>
                {hasPass && passRenewalDate && (
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <CalendarRange size={13} aria-hidden="true" />
                    {daysToRenewal !== null && daysToRenewal > 0
                      ? t(daysToRenewal === 1 ? 'dash.org.daysRemaining' : 'dash.org.daysRemainingMany', { count: daysToRenewal })
                      : t('dash.org.renewalDue')}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsSharedWalletOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-soot shadow-sm transition-colors hover:bg-plaster focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <Plus size={13} aria-hidden="true" />
                <span>{t('dash.org.topUp')}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('company-team')}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/30 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <ArrowUpRight size={13} aria-hidden="true" />
                <span>{t('bento.org.allocate')}</span>
              </button>
              {!hasPass && (
                <button
                  type="button"
                  onClick={() => navigate('pricing')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/30 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  {t('dash.org.viewPlans')}
                </button>
              )}
            </div>
          </div>
        </HeroPanel>

        <BentoCard className="lg:col-span-5" eyebrow={t('dash.org.passDetails')} title={t('bento.org.utilization')} icon={ShieldCheck}>
          <div className="flex items-center gap-5">
            <RadialGauge value={usedSeats} max={totalSeats || Math.max(usedSeats, 1)} size={112} thickness={11} tone="teal" label={t('dash.org.seatAllocation')}>
              <span className="text-2xl font-semibold tabular-nums text-soot">{usedSeats}</span>
              <span className="mt-1 text-[10px] font-medium text-moss">{t('bento.org.seatsOf', { total: totalSeats || '—' })}</span>
            </RadialGauge>
            <dl className="min-w-0 flex-1 space-y-3 text-xs">
              <div>
                <dt className="font-medium text-moss">{t('dash.org.hours')}</dt>
                <dd className="mt-0.5 text-sm font-semibold tabular-nums text-soot">
                  {!hasPass ? '—' : isUnlimitedHours ? t('dash.org.unlimited') : t('bento.org.hoursLeft', { remaining: remainingHours, total: totalHours })}
                </dd>
                {hasPass && !isUnlimitedHours && totalHours > 0 && (
                  <div className="mt-1.5"><ProgressBar value={usedHours} max={totalHours} label={t('dash.org.hours')} /></div>
                )}
              </div>
              <div>
                <dt className="font-medium text-moss">{t('dash.org.renewal')}</dt>
                <dd className="mt-0.5 text-sm font-semibold tabular-nums text-soot">
                  {passRenewalDate ? passRenewalDate.toLocaleDateString(lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                </dd>
              </div>
            </dl>
          </div>
          <div className="mt-5 border-t border-soot/[0.06] pt-4">
            <div className="mb-1 flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-soot">{t('bento.org.monthlySpend')}</span>
              <span className="font-semibold tabular-nums text-eucalyptus-dark"><PriceTag amount={spendSeries[spendSeries.length - 1]?.value || 0} /></span>
            </div>
            <TrendAreaChart
              data={spendSeries}
              height={108}
              ariaLabel={t('bento.org.monthlySpend')}
              emptyLabel={t('bento.org.noSpend')}
              formatValue={(v) => <PriceTag amount={v} />}
            />
          </div>
        </BentoCard>
      </div>

      {/* Employees asking to join the team */}
      <CompanyJoinRequestsPanel />

      {/* Compact summary strip */}
      <StatStrip
        items={[
          { key: 'active', icon: CalendarDays, tone: 'teal', label: t('dash.activeBookings'), value: activeBookings.length, onClick: () => navigate('team-bookings') },
          { key: 'total', icon: Bookmark, tone: 'navy', label: t('dash.totalBookings'), value: orgBookings.length },
          { key: 'days', icon: CalendarRange, tone: 'neutral', label: t('dash.daysBooked'), value: totalDaysBooked },
          { key: 'points', icon: Sparkles, tone: 'gold', label: t('dash.loyaltyPoints'), value: (currentUser.loyaltyPoints || 0).toLocaleString('en-US'), onClick: () => navigate('loyalty') },
        ]}
      />

      {/* Operations grid: upcoming team bookings timeline + team roster */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
        <SectionCard
          className="lg:col-span-7"
          title={t('bento.org.upcoming')}
          icon={CalendarDays}
          action={<LinkAction onClick={() => navigate('team-bookings')}>{t('landing.viewAll')}</LinkAction>}
        >
          {upcomingBookings.length === 0 ? (
            <EmptyState icon={CalendarDays} title={t('dash.org.noTeamBookings')} actionLabel={t('nav.browseSpaces')} onAction={() => navigate('browse')} />
          ) : (
            <ol className="relative px-5 py-4 sm:px-6">
              <span aria-hidden="true" className="absolute inset-y-6 start-[2.15rem] w-px bg-soot/[0.08] sm:start-[2.4rem]" />
              {upcomingBookings.slice(0, 4).map(b => (
                <li key={b.id} className="relative flex items-start gap-4 py-2.5">
                  <span className="relative z-10 flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl bg-white text-center ring-1 ring-soot/10 shadow-2xs">
                    <span className="text-[9px] font-semibold leading-none text-eucalyptus-dark">{monthShort(b.startDate)}</span>
                    <span className="text-sm font-semibold leading-tight tabular-nums text-soot">{dayNum(b.startDate)}</span>
                  </span>
                  <div className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl border border-soot/[0.06] bg-plaster/50 p-2.5 pe-3">
                    <img src={b.spaceImage || FALLBACK_SPACE_IMAGE} alt={st.bookingName(b)} className="h-11 w-11 shrink-0 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-soot">{st.bookingName(b)}</div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-moss">
                        <span className="inline-flex items-center gap-1"><MapPin size={11} aria-hidden="true" />{st.bookingCity(b)}</span>
                        {b.plan === 'hourly' && b.startTime && <span className="tabular-nums">{localizeTime(b.startTime)} – {localizeTime(b.endTime || '')}</span>}
                        {b.employees && b.employees.length > 0 && (
                          <span className="inline-flex items-center gap-1"><Users size={11} aria-hidden="true" />{getEmpName(b.employees[0]).split(' ')[0]}{b.employees.length > 1 ? ` +${b.employees.length - 1}` : ''}</span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedBookingForQr(b)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full bg-eucalyptus-dark px-2.5 py-1 text-[11px] font-semibold text-white shadow-2xs transition-colors hover:bg-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]"
                    >
                      <QrCode size={12} aria-hidden="true" />
                      <span>{t('booking.qrPass')}</span>
                    </button>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </SectionCard>

        <SectionCard
          className="lg:col-span-5"
          title={t('bento.org.roster')}
          description={t('bento.org.members', { count: totalMembers })}
          icon={Users}
          action={<LinkAction onClick={() => navigate('company-team')}>{t('dash.org.manageTeam')}</LinkAction>}
        >
          <SectionList>
            <li className="flex items-center gap-3 px-5 py-3 sm:px-6">
              <UserAvatar src={currentUser.avatar} name={currentUser.name} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-soot">{currentUser.name}</div>
                <div className="truncate text-xs text-moss" dir="ltr">{currentUser.email}</div>
              </div>
              <StatusPill tone="navy">{t('bento.org.hrRole')}</StatusPill>
            </li>
            {employees.slice(0, 4).map((e: Employee) => (
              <li key={e.id} className="flex items-center gap-3 px-5 py-3 sm:px-6">
                <UserAvatar name={e.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-soot">{e.name}</div>
                  <div className="truncate text-xs text-moss" dir="ltr">{e.email}</div>
                </div>
                {e.department && <StatusPill tone="neutral">{e.department}</StatusPill>}
              </li>
            ))}
          </SectionList>
          {employees.length === 0 && (
            <p className="px-5 pb-5 pt-1 text-xs leading-relaxed text-moss sm:px-6">{t('bento.org.rosterEmpty')}</p>
          )}
        </SectionCard>
      </div>

      {/* Saved workspaces */}
      {favoriteSpaces.length > 0 && (
        <SectionCard
          title={t('dash.org.savedWorkspaces')}
          icon={Star}
          action={<LinkAction onClick={() => navigate('browse')}>{t('dash.browseMore')}</LinkAction>}
        >
          <SectionList>
            {favoriteSpaces.slice(0, 4).map(space => {
              const isHourly = isHourlyAllowed(space);
              const targetPlan = isHourly ? 'hourly' : 'daily';
              const planInfo = getEffectiveSpacePrice(currentUser, space, targetPlan);
              const unitLabel = t(isHourly ? 'dash.org.perHour' : 'dash.org.perDay');
              const displayPrice = isHourly
                ? (space.pricing?.hourly ?? (space.pricing?.daily ? Math.round(space.pricing.daily / 4) : 150))
                : (space.pricing?.daily ?? 0);
              return (
                <li key={space.id}>
                  <button type="button" onClick={() => navigate('space-details', { spaceId: space.id })} className={listRowClass}>
                    <img src={space.images?.[0] || FALLBACK_SPACE_IMAGE} alt={st.name(space)} className="h-12 w-12 shrink-0 rounded-xl border border-soot/[0.08] object-cover" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-soot group-hover:text-eucalyptus-dark transition-colors">{st.name(space)}</span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-xs text-moss">
                        <MapPin size={12} className="shrink-0" aria-hidden="true" />
                        <span className="truncate">{st.city(space)}</span>
                      </span>
                    </span>
                    <span className="shrink-0 text-end">
                      {planInfo.isCovered ? (
                        <StatusPill tone="teal" icon={Check}>{t('dash.org.corporatePass')}</StatusPill>
                      ) : (
                        <span className="block text-sm font-semibold text-soot"><PriceTag amount={planInfo.hasDiscount ? planInfo.effectivePrice : displayPrice} /> <span className="text-xs font-normal text-moss">{unitLabel}</span></span>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </SectionList>
        </SectionCard>
      )}

      {/* Book for the team, by category */}
      <section className="space-y-5 pt-2">
        <SectionHeading
          eyebrow={t('dash.org.corpDiscovery')}
          title={t('dash.org.bookForTeam')}
          action={<LinkAction onClick={() => navigate('browse')}>{t('dash.org.openDirectory')}</LinkAction>}
        />

        <FilterChips
          label={t('dash.categoryFilter')}
          value={selectedCategory}
          onChange={setSelectedCategory}
          options={(['all', 'office', 'hall', 'theater'] as const).map(id => ({
            id,
            label: t(('categories.' + id) as never),
            count: id === 'all' ? visibleSpaces.length : visibleSpaces.filter(s => getSpaceCategory(s) === id).length,
          }))}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categoryFilteredSpaces.slice(0, 6).map(space => {
            const cat = getSpaceCategory(space);
            const planInfo = getEffectiveSpacePrice(currentUser, space, cat === 'office' ? 'daily' : 'hourly');
            const isHourly = cat === 'hall' || cat === 'theater';
            return (
              <SpaceTile
                key={space.id}
                image={space.images?.[0] || FALLBACK_SPACE_IMAGE}
                name={st.name(space)}
                location={st.location(space)}
                locationIcon={MapPin}
                categoryLabel={t(('categories.' + cat) as never)}
                typeLabel={st.typeLabel(space.type)}
                priceCaption={t(isHourly ? 'dash.hourlyRate' : 'dash.dailyPass')}
                price={planInfo.isCovered ? (
                  <span className="text-eucalyptus-dark">{t('dash.org.includedInPlan')}</span>
                ) : (
                  <span><PriceTag amount={planInfo.originalPrice} /> <span className="text-xs font-normal text-moss">{t(isHourly ? 'dash.org.perHour' : 'dash.org.perSeat')}</span></span>
                )}
                actionLabel={t('dash.org.bookForTeamBtn')}
                onOpen={() => navigate('space-details', { spaceId: space.id })}
                onAction={() => navigate('team-booking', { spaceId: space.id })}
              />
            );
          })}
        </div>
      </section>

      {/* Corporate Shared Wallet Modal */}
      <SharedWalletModal
        isOpen={isSharedWalletOpen}
        onClose={() => setIsSharedWalletOpen(false)}
      />

      {/* Quick Access Entry QR Code Pass Modal */}
      {selectedBookingForQr && (
        <BookingQrModal
          booking={selectedBookingForQr}
          onClose={() => setSelectedBookingForQr(null)}
        />
      )}
    </DashboardPage>
  );
}
