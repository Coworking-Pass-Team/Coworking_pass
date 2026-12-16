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
  Wallet,
  Plus,
  Layers,
  Building2,
  Users,
  Presentation,
} from 'lucide-react';
import { useApp } from '@/app/store';
import CompanyMembershipCard from '@/components/company/CompanyMembershipCard';
import CompanyJoinRequestCard from '@/components/company/CompanyJoinRequestCard';
import { useSpaceText } from '@/i18n/space-text';
import BookingQrModal from '@/components/bookings/BookingQrModal';
import PriceTag from '@/components/ui/PriceTag';
import WalletModal from '@/components/wallet/WalletModal';
import { RadialGauge } from '@/components/ui/DashboardCharts';
import {
  DashboardPage,
  DashboardHeader,
  StatusPill,
  HeroPanel,
  BentoCard,
  StatStrip,
  type StatItem,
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

const FALLBACK_SPACE_IMAGE = 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80';

export default function IndividualDashboard() {
  const { t, localizeTime, translateMessage, formatDate } = useI18n();
  const st = useSpaceText();
  const { currentUser, bookings, spaces, navigate, favorites, companyData } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<'all' | SpaceCategory>('all');
  const [selectedBookingForQr, setSelectedBookingForQr] = useState<Booking | null>(null);
  const [walletOpen, setWalletOpen] = useState(false);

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

  const walletBalance = currentUser.walletBalance ?? 0;
  const loyaltyPoints = currentUser.loyaltyPoints || 0;
  const isEmployee = Boolean(currentUser.companyId);

  // The soonest upcoming active booking, for the spotlight card
  const todayKey = new Date().toISOString().slice(0, 10);
  const nextBooking = activeBookings
    .slice()
    .sort((a, b) => {
      const ka = a.startDate || '';
      const kb = b.startDate || '';
      const fa = ka >= todayKey ? 0 : 1;
      const fb = kb >= todayKey ? 0 : 1;
      return fa - fb || ka.localeCompare(kb) || (a.startTime || '').localeCompare(b.startTime || '');
    })[0];
  const daysUntil = nextBooking?.startDate
    ? Math.round((new Date(nextBooking.startDate + 'T00:00:00').getTime() - new Date(todayKey + 'T00:00:00').getTime()) / 86400000)
    : null;
  const whenLabel = daysUntil === null ? '' : daysUntil <= 0 ? t('bento.next.today') : daysUntil === 1 ? t('bento.next.tomorrow') : t('bento.next.inDays', { count: daysUntil });

  // The five core member stats, always shown (zeros included) so the strip reads the same for every member
  const stripItems: StatItem[] = [
    { key: 'active', label: t('dash.activeBookings'), value: activeBookings.length, icon: CalendarDays, tone: 'teal', onClick: () => navigate('my-bookings') },
    { key: 'total', label: t('dash.totalReservations'), value: myBookings.length, icon: Bookmark, tone: 'navy', onClick: () => navigate('my-bookings') },
    { key: 'saved', label: t('dash.savedSpaces'), value: favorites.length, icon: Star, tone: 'neutral' },
    { key: 'days', label: t('dash.daysBooked'), value: totalDaysBooked, icon: CalendarRange, tone: 'neutral' },
    { key: 'points', label: t('dash.loyaltyPoints'), value: loyaltyPoints.toLocaleString('en-US'), icon: Sparkles, tone: 'gold', onClick: () => navigate('loyalty') },
  ];

  const quickCategories = [
    { id: 'office' as const, label: t('bento.quick.offices'), desc: t('bento.quick.officesDesc'), icon: Building2 },
    { id: 'hall' as const, label: t('bento.quick.meeting'), desc: t('bento.quick.meetingDesc'), icon: Users },
    { id: 'theater' as const, label: t('bento.quick.theaters'), desc: t('bento.quick.theatersDesc'), icon: Presentation },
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

      {/* Bento: brand card (pass hours or wallet) + next booking spotlight */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <HeroPanel className="lg:col-span-7">
          {showPassHero ? (
            <div className="flex h-full flex-col gap-6 sm:flex-row sm:items-center">
              <RadialGauge value={remainingHours} max={totalPlanHours} onDark size={148} thickness={13} label={t('dash.allowanceUsage')}>
                <span className="text-4xl font-semibold tabular-nums text-white">{remainingHours}</span>
                <span className="mt-1.5 text-[11px] font-medium text-white/70">{t('bento.ind.ofHours', { total: totalPlanHours })}</span>
              </RadialGauge>
              <div className="min-w-0 flex-1 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-2.5 py-0.5 text-[11px] font-semibold text-white ring-1 ring-white/20">
                    <CheckCircle2 size={12} aria-hidden="true" />
                    <span>{t('dash.passBenefitActive')}</span>
                  </span>
                  <span className="text-xs font-medium text-white/75">{translateMessage(tierName)}</span>
                </div>
                <div>
                  <div className="text-sm font-medium text-white/75">{t('dash.remainingHours')}</div>
                  <div className="mt-1 text-sm font-semibold tabular-nums text-white">{t('dash.allowanceSummary', { remaining: remainingHours, used: totalPlanHours - remainingHours })}</div>
                </div>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                  <span className="text-white/70">{t('dash.nextRenewal')}</span>
                  <span className="font-semibold tabular-nums text-white">{formatDate(cycleStartDate.getTime() + 30 * 24 * 60 * 60 * 1000)}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button type="button" onClick={() => navigate('browse')} className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-soot shadow-sm transition-colors hover:bg-plaster focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60">
                    <span>{t('dash.bookSpace')}</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </button>
                  {!isEmployee && (
                    <button type="button" onClick={() => navigate('pricing')} className="inline-flex items-center rounded-full border border-white/30 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60">
                      {t('dash.managePass')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex h-full flex-col justify-between gap-7">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/12 ring-1 ring-white/20">
                    <Wallet size={20} aria-hidden="true" />
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-white">{t('bento.ind.personalWallet')}</div>
                    <div className="text-xs text-white/70">{t('bento.ind.walletCaption')}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('loyalty')}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-gold px-3 py-1 text-[11px] font-bold text-soot shadow-sm transition-transform hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                >
                  <Sparkles size={12} aria-hidden="true" />
                  <span className="tabular-nums">{t('bento.ind.pointsBadge', { points: loyaltyPoints.toLocaleString('en-US') })}</span>
                </button>
              </div>
              <div>
                <div className="text-4xl sm:text-5xl font-semibold leading-none tabular-nums text-white">
                  <PriceTag amount={walletBalance} />
                </div>
                <p className="mt-3 max-w-md text-xs leading-relaxed text-white/70">{isEmployee ? t('bento.ind.employeeHint') : t('bento.ind.noPassHint')}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button type="button" onClick={() => setWalletOpen(true)} className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-soot shadow-sm transition-colors hover:bg-plaster focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60">
                  <Plus size={13} aria-hidden="true" />
                  <span>{t('bento.ind.topUpWallet')}</span>
                </button>
                {!isEmployee && (
                  <button type="button" onClick={() => navigate('pricing')} className="inline-flex items-center gap-1.5 rounded-full border border-white/30 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60">
                    <Layers size={13} aria-hidden="true" />
                    <span>{t('bento.ind.explorePasses')}</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </HeroPanel>

        {nextBooking ? (
          <BentoCard
            className="lg:col-span-5"
            eyebrow={t('bento.next.eyebrow')}
            title={st.bookingName(nextBooking)}
            action={whenLabel ? <StatusPill tone="teal" dot pulse>{whenLabel}</StatusPill> : undefined}
            bodyClassName="flex flex-col"
          >
            <div className="flex gap-4">
              <img src={nextBooking.spaceImage || FALLBACK_SPACE_IMAGE} alt={st.bookingName(nextBooking)} className="h-20 w-20 shrink-0 rounded-2xl border border-soot/[0.08] object-cover" />
              <dl className="min-w-0 flex-1 space-y-2 text-xs">
                <div className="flex items-center gap-2 text-moss">
                  <MapPin size={13} className="shrink-0" aria-hidden="true" />
                  <dd className="truncate font-medium text-soot">{st.bookingCity(nextBooking)}</dd>
                </div>
                <div className="flex items-center gap-2 text-moss">
                  <CalendarDays size={13} className="shrink-0" aria-hidden="true" />
                  <dd className="truncate font-medium tabular-nums text-soot">{formatDate(nextBooking.startDate)}{nextBooking.endDate && nextBooking.endDate !== nextBooking.startDate ? ` → ${formatDate(nextBooking.endDate)}` : ''}</dd>
                </div>
                {nextBooking.plan === 'hourly' && nextBooking.startTime && (
                  <div className="flex items-center gap-2 text-moss">
                    <Clock size={13} className="shrink-0" aria-hidden="true" />
                    <dd className="truncate font-medium tabular-nums text-soot">{localizeTime(nextBooking.startTime)} – {localizeTime(nextBooking.endTime || '')}</dd>
                  </div>
                )}
                <div>
                  <StatusPill tone="neutral">
                    {nextBooking.plan === 'hourly' ? t(nextBooking.durationHours === 1 ? 'booking.hourlyHrs' : 'booking.hourlyHrsMany', { count: nextBooking.durationHours || 1 }) : t(('booking.planPass.' + nextBooking.plan) as never)} · {t(nextBooking.seats > 1 ? 'booking.seatMany' : 'booking.seatOne', { count: nextBooking.seats })}
                  </StatusPill>
                </div>
              </dl>
            </div>
            <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-5">
              <button type="button" onClick={() => setSelectedBookingForQr(nextBooking)} className="ui-btn-accent !text-xs">
                <QrCode size={15} aria-hidden="true" />
                <span>{t('bento.next.showQr')}</span>
              </button>
              <button type="button" onClick={() => navigate('my-bookings')} className="ui-btn-secondary !text-xs">
                <span>{t('bento.next.allBookings')}</span>
                {activeBookings.length > 1 && <span className="rounded-full bg-mist-light px-1.5 text-[10px] font-bold tabular-nums text-soot">{activeBookings.length}</span>}
              </button>
            </div>
          </BentoCard>
        ) : (
          <BentoCard className="lg:col-span-5" eyebrow={t('bento.quick.eyebrow')} title={t('bento.quick.title')}>
            <p className="-mt-2 mb-4 text-xs leading-relaxed text-moss">{t('bento.quick.body')}</p>
            <div className="grid gap-2.5">
              {quickCategories.map((c) => {
                const Icon = c.icon;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => navigate('browse', { category: c.id })}
                    className="group flex items-center gap-3.5 rounded-2xl border border-soot/[0.08] bg-plaster/60 px-4 py-3 text-start transition-all hover:border-eucalyptus/30 hover:bg-accent-soft/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]"
                  >
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-eucalyptus-dark shadow-2xs ring-1 ring-soot/[0.06] transition-colors group-hover:bg-eucalyptus-dark group-hover:text-white">
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-soot">{c.label}</span>
                      <span className="block truncate text-xs text-moss">{c.desc}</span>
                    </span>
                    <ArrowRight size={15} className="shrink-0 text-moss/60 transition-colors group-hover:text-eucalyptus-dark" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </BentoCard>
        )}
      </div>

      {/* Compact summary strip */}
      <StatStrip items={stripItems} />

      {/* Saved spaces */}
      <section className="space-y-4">
        <SectionHeading
          title={t('dash.savedSpaces')}
          action={<LinkAction onClick={() => navigate('browse')}>{t('dash.browseMore')}</LinkAction>}
        />
        {favoriteSpaces.length === 0 ? (
          <div className="rounded-[1.25rem] border border-dashed border-soot/15 bg-white/60">
            <EmptyState icon={Star} title={t('dash.noSaved')} body={t('bento.ind.savedHint')} actionLabel={t('nav.browseSpaces')} onAction={() => navigate('browse')} />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {favoriteSpaces.slice(0, 8).map(space => {
              const isHourly = isHourlyAllowed(space);
              const targetPlan = isHourly ? 'hourly' : userPassPlan;
              const planInfo = getEffectiveSpacePrice(currentUser, space, targetPlan);
              const unitLabel = isHourly ? t('space.perHour') : t('space.perDay');
              const displayPrice = isHourly
                ? (space.pricing?.hourly ?? (space.pricing?.daily ? Math.round(space.pricing.daily / 4) : 150))
                : (space.pricing?.daily ?? 0);
              return (
                <button
                  key={space.id}
                  type="button"
                  onClick={() => navigate('space-details', { spaceId: space.id })}
                  className="group flex items-center gap-3.5 rounded-2xl border border-soot/[0.08] bg-white p-3 text-start shadow-[0_1px_2px_rgba(19,43,71,0.04)] transition-all hover:-translate-y-0.5 hover:border-soot/15 hover:shadow-ambient focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--ring-focus)]"
                >
                  <img src={space.images[0]} alt={st.name(space)} className="h-16 w-16 shrink-0 rounded-xl object-cover" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-soot group-hover:text-eucalyptus-dark transition-colors">{st.name(space)}</span>
                    <span className="mt-0.5 flex items-center gap-1 text-xs text-moss">
                      <MapPin size={12} className="shrink-0" aria-hidden="true" />
                      <span className="truncate">{st.city(space)}</span>
                      {(space.reviewCount ?? 0) > 0 && (
                        <>
                          <Star size={11} className="ms-1 shrink-0 fill-brand-gold text-brand-gold" aria-hidden="true" />
                          <span className="tabular-nums">{space.rating}</span>
                        </>
                      )}
                    </span>
                    <span className="mt-1.5 block text-xs">
                      {planInfo.isCovered ? (
                        <StatusPill tone="teal" icon={Check}>{t('spaceDetails.includedInPass')}</StatusPill>
                      ) : planInfo.hasDiscount ? (
                        <span className="font-semibold text-soot"><PriceTag amount={planInfo.effectivePrice} /> <span className="font-normal text-moss">{unitLabel}</span> <span className="text-[10px] font-semibold text-amber-800">{t('dash.passDiscount', { percent: planInfo.discountPercentage ?? 0 })}</span></span>
                      ) : (
                        <span className="font-semibold text-soot"><PriceTag amount={displayPrice} /> <span className="font-normal text-moss">{unitLabel}</span></span>
                      )}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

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

      <WalletModal isOpen={walletOpen} onClose={() => setWalletOpen(false)} />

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
