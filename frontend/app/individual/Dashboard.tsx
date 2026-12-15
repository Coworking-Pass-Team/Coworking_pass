'use client';

import { useI18n } from '@/i18n';
import React, { useState } from 'react';
import {
  CalendarDays,
  MapPin,
  Star,
  Clock,
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  Sparkles,
  QrCode,
  Search,
  CalendarRange,
} from 'lucide-react';
import { useApp } from '@/app/store';
import CompanyMembershipCard from '@/components/company/CompanyMembershipCard';
import CompanyJoinRequestCard from '@/components/company/CompanyJoinRequestCard';
import { useSpaceText } from '@/i18n/space-text';
import BookingQrModal from '@/components/bookings/BookingQrModal';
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
} from '@/components/ui/Dashboard';
import {
  Space,
  Booking,
  SpaceCategory,
  BookingPlan,
  getEffectiveSpacePrice,
  getBookingPrice,
  getSpaceCategory,
  isHourlyAllowed,
  calculateDailyDurationDays
} from '@/types';

export default function IndividualDashboard() {
  const { t, localizeTime, translateMessage, formatDate } = useI18n();
  const st = useSpaceText();
  const { currentUser, bookings, spaces, navigate, favorites, companyData } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<'all' | SpaceCategory>('all');
  const [selectedBookingForQr, setSelectedBookingForQr] = useState<Booking | null>(null);

  if (!currentUser) return null;

  const myBookings = bookings.filter(b => b.userId === currentUser.id);
  const totalDaysBooked = myBookings
    .filter(b => b.status !== 'cancelled')
    .reduce((sum, b) => {
      if (b.durationDays) return sum + b.durationDays;
      if (b.startDate && b.endDate)
        return sum + calculateDailyDurationDays(b.startDate, b.endDate);
      return sum + 1;
    }, 0);
  const activeBookings = myBookings.filter(b => b.status === 'active');
  const favoriteSpaces = spaces.filter((s: Space) =>
    (favorites.includes(s.id) || (s.name && favorites.includes(s.name))) && s.isVisible !== false
  );
  const visibleSpaces = spaces.filter((s: Space) => s.isVisible !== false);

  const categoryFilteredSpaces = selectedCategory === 'all'
    ? visibleSpaces
    : visibleSpaces.filter(s => getSpaceCategory(s) === selectedCategory);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return t('dash.greetingMorning');
    if (h < 17) return t('dash.greetingAfternoon');
    return t('dash.greetingEvening');
  };

  const tierName = currentUser.membershipTier || (currentUser.hasActivePass ? t('dash.allAccessPass') : t('dash.standardMember'));
  const tierLower = tierName.toLowerCase();
  // Company members without a pass of their own are shown as part of their company team
  const companyName = currentUser.companyId
    ? (companyData?.id === currentUser.companyId ? companyData?.companyName : undefined) || currentUser.orgName
    : undefined;
  const companyBadge = companyName && !currentUser.membershipTier && !currentUser.hasActivePass
    ? t('nav.roleEmployee', { company: companyName })
    : '';

  const userPassPlan: BookingPlan = tierLower.includes('yearly') || tierLower.includes('annual') || tierLower.includes('enterprise') || tierLower.includes('all-access')
    ? 'yearly'
    : tierLower.includes('monthly') || tierLower.includes('pro')
    ? 'monthly'
    : 'daily';

  const hasPass = Boolean(currentUser.hasActivePass);
  const totalPlanHours = currentUser.totalPlanHours !== undefined
    ? currentUser.totalPlanHours
    : (userPassPlan === 'yearly' ? 12 : userPassPlan === 'monthly' ? 8 : 0);
  const remainingHours = currentUser.remainingHours !== undefined
    ? currentUser.remainingHours
    : totalPlanHours;
  // The pass hero shows the hours; the metric row repeats them only when there is no hero
  const showPassHero = hasPass && totalPlanHours > 0;

  const cycleStartDate = currentUser.planCycleStart ? new Date(currentUser.planCycleStart) : new Date();

  const metrics = [
    { key: 'active', label: t('dash.activeBookings'), value: activeBookings.length, icon: CalendarDays, tone: 'teal' as const },
    ...(hasPass && !showPassHero ? [{
      key: 'hours',
      label: t('dash.remainingHours'),
      value: t('dash.remainingHoursStat', { count: remainingHours }),
      hint: t('dash.remainingSublabel', { remaining: remainingHours, total: totalPlanHours }),
      icon: Clock,
      tone: 'teal' as const,
    }] : []),
    { key: 'total', label: t('dash.totalReservations'), value: myBookings.length, icon: Bookmark, tone: 'navy' as const },
    { key: 'saved', label: t('dash.savedSpaces'), value: favorites.length, icon: Star, tone: 'neutral' as const },
    { key: 'days', label: t('dash.daysBooked'), value: totalDaysBooked, icon: CalendarRange, tone: 'neutral' as const },
    { key: 'points', label: t('dash.loyaltyPoints'), value: (currentUser.loyaltyPoints || 0).toLocaleString('en-US'), icon: Sparkles, tone: 'gold' as const, onClick: () => navigate('loyalty') },
  ];

  return (
    <DashboardPage>
      <DashboardHeader
        eyebrow={t('dash.ind.eyebrow')}
        badge={<StatusPill tone="teal" dot pulse>{companyBadge || translateMessage(tierName)}</StatusPill>}
        title={t('dash.greetingName', { greeting: greeting(), name: currentUser.name.split(' ')[0] })}
        subtitle={t('dash.ind.welcome')}
        actions={
          <>
            <button type="button" onClick={() => navigate('my-bookings')} className="ui-btn-secondary">
              <CalendarDays size={15} aria-hidden="true" />
              <span>{t('dash.myBookings')}</span>
            </button>
            <button type="button" onClick={() => navigate('browse')} className="ui-btn-accent">
              <Search size={15} aria-hidden="true" />
              <span>{t('dash.bookSpace')}</span>
            </button>
          </>
        }
      />

      {/* Members of a company team see their company and can leave it */}
      <CompanyMembershipCard />
      <CompanyJoinRequestCard />

      {/* Pass hours hero */}
      {showPassHero && (
        <HeroPanel>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-2.5 py-0.5 text-[11px] font-semibold text-white ring-1 ring-white/20">
                  <CheckCircle2 size={12} aria-hidden="true" />
                  <span>{t('dash.passBenefitActive')}</span>
                </span>
                <span className="text-xs font-medium text-white/75">{translateMessage(tierName)}</span>
              </div>
              <div>
                <div className="text-sm font-medium text-white/75">{t('dash.remainingHours')}</div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-4xl sm:text-5xl font-semibold leading-none tabular-nums">{remainingHours}</span>
                  <span className="text-base font-medium text-white/70 tabular-nums">/ {t('dash.remainingHoursStat', { count: totalPlanHours })}</span>
                </div>
              </div>
              <p className="max-w-xl text-xs leading-relaxed text-white/70">
                {t('dash.quotaBody', { tier: translateMessage(tierName) })}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {!currentUser.companyId && (
                <button
                  type="button"
                  onClick={() => navigate('pricing')}
                  className="inline-flex items-center rounded-full border border-white/30 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  {t('dash.managePass')}
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('browse')}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-soot shadow-sm transition-colors hover:bg-plaster focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <span>{t('dash.bookSpace')}</span>
                <ArrowRight size={13} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="mt-6 grid gap-4 border-t border-white/15 pt-5 sm:grid-cols-[1fr_auto] sm:items-end">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium">
                <span className="text-white/75">{t('dash.allowanceUsage')}</span>
                <span className="text-white tabular-nums">{t('dash.allowanceSummary', { remaining: remainingHours, used: totalPlanHours - remainingHours })}</span>
              </div>
              <ProgressBar value={remainingHours} max={totalPlanHours} onDark label={t('dash.allowanceUsage')} />
            </div>
            <div className="sm:text-end sm:ps-6">
              <div className="text-[11px] font-medium text-white/70">{t('dash.nextRenewal')}</div>
              <div className="text-sm font-semibold tabular-nums">{formatDate(cycleStartDate.getTime() + 30 * 24 * 60 * 60 * 1000)}</div>
            </div>
          </div>
        </HeroPanel>
      )}

      {/* Key metrics */}
      <MetricGrid cols={metrics.length === 6 ? 6 : 5}>
        {metrics.map((m, i) => (
          <MetricCard
            key={m.key}
            icon={m.icon}
            label={m.label}
            value={m.value}
            hint={'hint' in m ? m.hint : undefined}
            tone={m.tone}
            onClick={'onClick' in m ? m.onClick : undefined}
            className={metrics.length % 2 === 1 && i === metrics.length - 1 ? 'col-span-2 md:col-span-1' : ''}
          />
        ))}
      </MetricGrid>

      {/* Active bookings & saved spaces */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <SectionCard
          title={t('admin.dash.activeBookings')}
          icon={CalendarDays}
          action={<LinkAction onClick={() => navigate('my-bookings')}>{t('landing.viewAll')}</LinkAction>}
        >
          {activeBookings.length === 0 ? (
            <EmptyState icon={CalendarDays} title={t('dash.noActive')} actionLabel={t('nav.browseSpaces')} onAction={() => navigate('browse')} />
          ) : (
            <SectionList>
              {activeBookings.slice(0, 3).map(b => {
                const price = getBookingPrice(b, spaces);
                const isHourly = b.plan === 'hourly' || Boolean(b.durationHours);
                const isPassCovered = b.paidWithPass || price === 0 || b.totalPrice === 0;
                return (
                  <li key={b.id} className={splitRowClass}>
                    <button type="button" onClick={() => setSelectedBookingForQr(b)} className={splitRowMainClass}>
                      <img src={b.spaceImage} alt={st.bookingName(b)} className="h-12 w-12 shrink-0 rounded-xl border border-soot/[0.08] object-cover" />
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
                        </span>
                      </span>
                    </button>
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <div className="text-sm font-semibold text-soot">
                        {isPassCovered ? (
                          <StatusPill tone="teal" icon={Clock}>
                            {isHourly ? t('booking.hrsPass', { count: b.durationHours || 1 }) : t('booking.included')}
                          </StatusPill>
                        ) : b.coveredHours && b.coveredHours > 0 ? (
                          <span className="block text-end">
                            <PriceTag amount={price} className="text-xs font-semibold" />
                            <span className="block text-[10px] font-medium text-eucalyptus-dark">{t('booking.hPass', { count: b.coveredHours })}</span>
                          </span>
                        ) : (
                          <PriceTag amount={price} />
                        )}
                      </div>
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
                );
              })}
            </SectionList>
          )}
        </SectionCard>

        <SectionCard
          title={t('dash.savedSpaces')}
          icon={Star}
          action={<LinkAction onClick={() => navigate('browse')}>{t('dash.browseMore')}</LinkAction>}
        >
          {favoriteSpaces.length === 0 ? (
            <EmptyState icon={Star} title={t('dash.noSaved')} actionLabel={t('nav.browseSpaces')} onAction={() => navigate('browse')} />
          ) : (
            <SectionList>
              {favoriteSpaces.map(space => {
                const isHourly = isHourlyAllowed(space);
                const targetPlan = isHourly ? 'hourly' : userPassPlan;
                const planInfo = getEffectiveSpacePrice(currentUser, space, targetPlan);
                const unitLabel = isHourly ? t('space.perHour') : t('space.perDay');
                const displayPrice = isHourly
                  ? (space.pricing?.hourly ?? (space.pricing?.daily ? Math.round(space.pricing.daily / 4) : 150))
                  : (space.pricing?.daily ?? 0);
                return (
                  <li key={space.id}>
                    <button type="button" onClick={() => navigate('space-details', { spaceId: space.id })} className={listRowClass}>
                      <img src={space.images[0]} alt={st.name(space)} className="h-12 w-12 shrink-0 rounded-xl border border-soot/[0.08] object-cover" />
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
                          <StatusPill tone="teal" icon={Check}>{t('spaceDetails.includedInPass')}</StatusPill>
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

      {/* Explore spaces by category */}
      <section className="space-y-5 pt-2">
        <SectionHeading
          eyebrow={t('dash.discovery')}
          title={t('dash.exploreByCategory')}
          action={<LinkAction onClick={() => navigate('browse')}>{t('dash.openCatalog')}</LinkAction>}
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
                image={space.images[0]}
                name={st.name(space)}
                location={st.location(space)}
                locationIcon={MapPin}
                categoryLabel={t(('categories.' + cat) as never)}
                typeLabel={st.typeLabel(space.type)}
                priceCaption={isHourly ? t('dash.hourlyRate') : t('dash.dailyPass')}
                price={planInfo.isCovered ? (
                  <span className="text-eucalyptus-dark">{t('spaceDetails.includedInPass')}</span>
                ) : (
                  <span><PriceTag amount={planInfo.originalPrice} /> <span className="text-xs font-normal text-moss">{isHourly ? t('dash.perHourShort') : t('dash.perDayShort')}</span></span>
                )}
                actionLabel={t('dash.bookNow')}
                onOpen={() => navigate('space-details', { spaceId: space.id })}
                onAction={() => navigate('booking-flow', { spaceId: space.id })}
              />
            );
          })}
        </div>
      </section>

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
