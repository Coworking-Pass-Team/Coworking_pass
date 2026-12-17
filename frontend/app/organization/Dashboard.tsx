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
} from 'lucide-react';
import { useApp } from '@/app/store';
import { useCompanyTeam } from '@/hooks/useCompanyTeam';
import { FAIR_USE_WEEKLY_LIMIT } from '@/types';
import CompanyJoinRequestsPanel from '@/components/company/CompanyJoinRequestsPanel';
import { useSpaceText } from '@/i18n/space-text';
import BookingQrModal from '@/components/bookings/BookingQrModal';
import SharedWalletModal from '@/components/wallet/SharedWalletModal';
import PriceTag from '@/components/ui/PriceTag';
import {
  DashboardPage,
  DashboardHeader,
  StatusPill,
  MetricCard,
  MetricGrid,
  HeroPanel,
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
  QuickAction,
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

      {/* Wallet hero + pass details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <HeroPanel className="lg:col-span-5 flex flex-col">
          <div className="flex h-full flex-col justify-between gap-8">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/12 ring-1 ring-white/20">
                  <Wallet size={20} aria-hidden="true" />
                </span>
                <div>
                  <div className="text-sm font-semibold">{t('sharedWallet.title')}</div>
                  <div className="text-xs text-white/70">{t('dash.org.sharedPool')}</div>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="text-4xl sm:text-[2.75rem] font-semibold leading-none tabular-nums">
                <PriceTag amount={walletBalance} />
              </div>
              <button
                type="button"
                onClick={() => setIsSharedWalletOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-soot shadow-sm transition-colors hover:bg-plaster focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <span>{t('dash.org.topUp')}</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </button>
            </div>
          </div>
        </HeroPanel>

        <SectionCard
          className="lg:col-span-7"
          title={passPlanName}
          description={t('dash.org.passDetails')}
          icon={ShieldCheck}
          action={
            <StatusPill tone={hasPass ? 'teal' : 'warning'} dot>
              {hasPass ? t('dash.org.active') : t('dash.org.inactive')}
            </StatusPill>
          }
        >
          {hasPass ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse divide-soot/[0.06]">
              {/* Meeting room / theater hours */}
              <div className="p-5 sm:p-6">
                <div className="text-xs font-medium text-moss mb-2">{t('dash.org.hours')}</div>
                {isUnlimitedHours ? (
                  <>
                    <div className="text-xl font-semibold text-soot">{t('dash.org.unlimited')}</div>
                    <div className="text-[11px] text-moss mt-1.5 leading-relaxed">{t('dash.org.fairUse', { count: FAIR_USE_WEEKLY_LIMIT })}</div>
                  </>
                ) : (
                  <>
                    <div className="text-xl font-semibold text-soot tabular-nums">
                      {remainingHours} <span className="text-moss text-xs font-medium">{t('dash.org.of', { total: totalHours })}</span>
                    </div>
                    <div className="mt-3"><ProgressBar value={usedHours} max={totalHours} label={t('dash.org.hours')} /></div>
                    <div className="text-[11px] text-moss mt-1.5">{t('dash.org.usedCycle', { count: usedHours })}</div>
                  </>
                )}
              </div>

              {/* Renewal */}
              <div className="p-5 sm:p-6">
                <div className="text-xs font-medium text-moss mb-2">{t('dash.org.renewal')}</div>
                <div className="text-xl font-semibold text-soot tabular-nums">
                  {passRenewalDate ? passRenewalDate.toLocaleDateString(lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                </div>
                {daysToRenewal !== null && (
                  <div className="mt-2">
                    <StatusPill tone={daysToRenewal <= 7 ? 'warning' : 'neutral'}>
                      {daysToRenewal > 0 ? t(daysToRenewal === 1 ? 'dash.org.daysRemaining' : 'dash.org.daysRemainingMany', { count: daysToRenewal }) : t('dash.org.renewalDue')}
                    </StatusPill>
                  </div>
                )}
              </div>

              {/* Seats */}
              <div className="p-5 sm:p-6">
                <div className="text-xs font-medium text-moss mb-2">{t('dash.org.seatAllocation')}</div>
                <div className="text-xl font-semibold text-soot tabular-nums">
                  {usedSeats} <span className="text-moss text-xs font-medium">{t('dash.org.seatsUsed', { total: totalSeats || '—' })}</span>
                </div>
                <div className="mt-3"><ProgressBar value={usedSeats} max={totalSeats} tone="navy" label={t('dash.org.seatAllocation')} /></div>
                <div className="text-[11px] text-moss mt-1.5">{totalSeats > 0 ? t('dash.org.seatsAvailable', { count: Math.max(0, totalSeats - usedSeats) }) : t('dash.org.noSeatAllocation')}</div>
              </div>
            </div>
          ) : (
            <div className="flex h-full flex-col items-start justify-center gap-4 p-5 sm:p-6">
              <p className="text-sm text-moss leading-relaxed max-w-md">{t('dash.org.noPass')}</p>
              <button type="button" onClick={() => navigate('pricing')} className="ui-btn-accent !text-xs">
                {t('dash.org.viewPlans')}
              </button>
            </div>
          )}
        </SectionCard>
      </div>

      {/* Employees asking to join the team */}
      <CompanyJoinRequestsPanel />

      {/* Key metrics */}
      <MetricGrid cols={5}>
        <MetricCard icon={CalendarDays} tone="teal" label={t('dash.activeBookings')} value={activeBookings.length} />
        <MetricCard icon={Bookmark} tone="navy" label={t('dash.totalBookings')} value={orgBookings.length} />
        <MetricCard icon={Users} tone="neutral" label={t('footer.teamMembers')} value={totalMembers} onClick={() => navigate('company-team')} />
        <MetricCard icon={CalendarRange} tone="neutral" label={t('dash.daysBooked')} value={totalDaysBooked} />
        <MetricCard
          icon={Sparkles}
          tone="gold"
          label={t('dash.loyaltyPoints')}
          value={(currentUser.loyaltyPoints || 0).toLocaleString('en-US')}
          onClick={() => navigate('loyalty')}
          className="col-span-2 md:col-span-1"
        />
      </MetricGrid>

      {/* Active bookings & saved spaces */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <SectionCard
          title={t('dash.org.activeTeamBookings')}
          icon={CalendarDays}
          action={<LinkAction onClick={() => navigate('team-bookings')}>{t('landing.viewAll')}</LinkAction>}
        >
          {activeBookings.length === 0 ? (
            <EmptyState icon={CalendarDays} title={t('dash.org.noTeamBookings')} actionLabel={t('nav.browseSpaces')} onAction={() => navigate('browse')} />
          ) : (
            <SectionList>
              {activeBookings.slice(0, 3).map(b => (
                <li key={b.id} className={splitRowClass}>
                  <button type="button" onClick={() => setSelectedBookingForQr(b)} className={splitRowMainClass}>
                    <img
                      src={b.spaceImage || FALLBACK_SPACE_IMAGE}
                      alt={st.bookingName(b)}
                      className="h-12 w-12 shrink-0 rounded-xl border border-soot/[0.08] object-cover"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-soot group-hover:text-eucalyptus-dark transition-colors">{st.bookingName(b)}</span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-xs text-moss">
                        <MapPin size={12} className="shrink-0" aria-hidden="true" />
                        <span className="truncate">{st.bookingCity(b)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate tabular-nums">{b.startDate} {b.plan === 'hourly' && b.startTime ? `(${localizeTime(b.startTime)} – ${localizeTime(b.endTime || '')})` : (b.endDate && b.endDate !== b.startDate ? `→ ${b.endDate}` : '')}</span>
                      </span>
                      <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <StatusPill tone="teal">
                          {b.plan === 'hourly' ? t(b.durationHours === 1 ? 'booking.hourlyHrs' : 'booking.hourlyHrsMany', { count: b.durationHours || 1 }) : t(('booking.planPass.' + b.plan) as never)} · {t(b.seats > 1 ? 'booking.seatMany' : 'booking.seatOne', { count: b.seats })}
                        </StatusPill>
                        {b.employees && b.employees.length > 0 && (
                          <StatusPill tone="neutral" icon={Users}>
                            {getEmpName(b.employees[0]).split(' ')[0]} {b.employees.length > 1 ? `+${b.employees.length - 1}` : ''}
                          </StatusPill>
                        )}
                      </span>
                    </span>
                  </button>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <div className="text-sm font-semibold text-soot"><PriceTag amount={getBookingPrice(b, spaces)} /></div>
                    <button
                      type="button"
                      onClick={() => setSelectedBookingForQr(b)}
                      className="inline-flex items-center gap-1 rounded-full bg-eucalyptus-dark px-2.5 py-1 text-[11px] font-semibold text-white shadow-2xs transition-colors hover:bg-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]"
                    >
                      <QrCode size={12} aria-hidden="true" />
                      <span>{t('booking.qrPass')}</span>
                    </button>
                  </div>
                </li>
              ))}
            </SectionList>
          )}
        </SectionCard>

        <SectionCard
          title={t('dash.org.savedWorkspaces')}
          icon={Star}
          action={<LinkAction onClick={() => navigate('browse')}>{t('dash.browseMore')}</LinkAction>}
        >
          {favoriteSpaces.length === 0 ? (
            <EmptyState icon={Star} title={t('dash.noSaved')} actionLabel={t('nav.browseSpaces')} onAction={() => navigate('browse')} />
          ) : (
            <SectionList>
              {favoriteSpaces.map(space => {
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
                      <img
                        src={space.images?.[0] || FALLBACK_SPACE_IMAGE}
                        alt={st.name(space)}
                        className="h-12 w-12 shrink-0 rounded-xl border border-soot/[0.08] object-cover"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-soot group-hover:text-eucalyptus-dark transition-colors">{st.name(space)}</span>
                        <span className="mt-0.5 flex items-center gap-1.5 text-xs text-moss">
                          <MapPin size={12} className="shrink-0" aria-hidden="true" />
                          <span className="truncate">{st.city(space)}</span>
                          {(space.reviewCount ?? 0) > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <Star size={12} className="shrink-0 fill-brand-gold text-brand-gold" aria-hidden="true" />
                              <span className="tabular-nums">{space.rating}</span>
                            </>
                          )}
                        </span>
                      </span>
                      <span className="shrink-0 text-end">
                        {planInfo.isCovered ? (
                          <StatusPill tone="teal" icon={Check}>{t('dash.org.corporatePass')}</StatusPill>
                        ) : planInfo.hasDiscount ? (
                          <span className="block">
                            <span className="block text-sm font-semibold text-soot"><PriceTag amount={planInfo.effectivePrice} /> <span className="text-xs font-normal text-moss">{unitLabel}</span></span>
                            <span className="block text-[10px] font-semibold text-amber-800">{t('dash.passDiscount', { percent: planInfo.discountPercentage ?? 0 })}</span>
                          </span>
                        ) : (
                          <span className="block text-sm font-semibold text-soot"><PriceTag amount={displayPrice} /> <span className="text-xs font-normal text-moss">{unitLabel}</span></span>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </SectionList>
          )}
        </SectionCard>
      </div>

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

      {/* Quick actions */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-soot">{t('dash.quickActions')}</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <QuickAction icon={Building2} label={t('nav.browseSpaces')} description={t('dash.org.qa2')} onClick={() => navigate('browse')} />
          <QuickAction icon={CalendarDays} label={t('footer.teamBookings')} description={t('dash.org.qa3')} onClick={() => navigate('team-bookings')} />
          <QuickAction icon={Users} label={t('dash.org.manageTeam')} description={t('dash.org.qa4')} onClick={() => navigate('company-team')} />
          <QuickAction
            icon={Wallet}
            label={t('dash.org.sharedWallet')}
            description={t('dash.org.walletDesc', { currency: t('common.sar'), amount: walletBalance.toLocaleString() })}
            onClick={() => setIsSharedWalletOpen(true)}
          />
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
