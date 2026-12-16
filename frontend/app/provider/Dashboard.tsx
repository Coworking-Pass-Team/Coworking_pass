'use client';

import { useI18n } from '@/i18n';
import { Warehouse, CalendarDays, TrendingUp, ArrowRight, MapPin, Building2, Sparkles, Gauge, Plus, Layers } from 'lucide-react';
import { useApp } from '@/app/store';
import { useSpaceText } from '@/i18n/space-text';
import { useLabels } from '@/i18n/labels';
import { durationLabel } from '@/i18n/duration';
import { getBookingPrice, getSpaceCategory, isHourlyAllowed } from '@/types';
import PriceTag from '@/components/ui/PriceTag';
import { RadialGauge, SegmentedBar, TrendAreaChart, bucketByMonth } from '@/components/ui/DashboardCharts';
import { calculateGrowthRate } from '@/app/admin/Dashboard';
import {
  DashboardPage,
  DashboardHeader,
  StatusPill,
  HeroPanel,
  BentoCard,
  StatStrip,
  TrendBadge,
  SectionHeading,
  ProgressBar,
  SectionCard,
  SectionList,
  listRowClass,
  LinkAction,
  EmptyState,
} from '@/components/ui/Dashboard';

const FALLBACK_SPACE_IMAGE = 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80';

export default function ProviderDashboard() {
  const { t, lang, translateMessage } = useI18n();
  const st = useSpaceText();
  const lb = useLabels();
  const { currentUser, spaces, partners, bookings, navigate } = useApp();
  if (!currentUser) return null;

  const userPartner = partners.find(p => p.contactEmail?.toLowerCase() === currentUser.email?.toLowerCase());
  const mySpaces = spaces.filter((s) =>
    s.ownerId === currentUser.id ||
    (userPartner && s.ownerId === userPartner.id) ||
    (s.email && s.email.toLowerCase() === currentUser.email?.toLowerCase())
  );
  const mySpaceIds = mySpaces.map((s) => s.id);
  const myBookings = bookings.filter((b) =>
    mySpaceIds.includes(b.spaceId) ||
    mySpaces.some((s) => s.name.toLowerCase() === b.spaceName?.toLowerCase())
  );
  const activeBookings = myBookings.filter((b) => b.status === 'active');
  const totalRevenue = myBookings
    .filter((b) => b.status !== 'cancelled')
    .reduce((sum, b) => sum + getBookingPrice(b, spaces), 0);

  const totalCapacity = mySpaces.reduce((sum, s) => sum + (s.totalCapacity || 0), 0);
  const totalAvailable = mySpaces.reduce((sum, s) => sum + (s.availableCapacity ?? 0), 0);
  const occupancy =
    totalCapacity > 0 ? Math.round(((totalCapacity - totalAvailable) / totalCapacity) * 100) : 0;

  const bookedSeats = Math.max(0, totalCapacity - totalAvailable);
  const paidBookings = myBookings.filter((b) => b.status !== 'cancelled');
  const avgBooking = paidBookings.length > 0 ? Math.round(totalRevenue / paidBookings.length) : 0;
  const revenueSeries = bucketByMonth(paidBookings, (b) => b.createdAt || b.startDate, (b) => getBookingPrice(b, spaces), 6, lang);
  const thisMonthRevenue = revenueSeries[revenueSeries.length - 1]?.value || 0;
  const revenueGrowth = calculateGrowthRate(thisMonthRevenue, revenueSeries[revenueSeries.length - 2]?.value || 0, { suffix: 'MoM' });

  const recentBookings = myBookings
    .slice()
    .sort((a, b) => {
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return timeB - timeA;
    })
    .slice(0, 5);

  return (
    <DashboardPage>
      <DashboardHeader
        eyebrow={t('prov.dash.title')}
        badge={<StatusPill tone="teal" dot pulse>{t('nav.roleProvider')}</StatusPill>}
        title={currentUser.businessName || currentUser.name}
        subtitle={t(mySpaces.length === 1 ? 'prov.dash.listedOne' : 'prov.dash.listedMany', { count: mySpaces.length })}
        actions={
          <>
            <button type="button" onClick={() => navigate('provider-bookings')} className="ui-btn-secondary">
              <CalendarDays size={15} aria-hidden="true" />
              <span>{t('footer.reservations')}</span>
            </button>
            <button type="button" onClick={() => navigate('provider-spaces')} className="ui-btn-accent">
              <Building2 size={15} aria-hidden="true" />
              <span>{t('prov.dash.myWorkspaces')}</span>
            </button>
          </>
        }
      />

      {/* Venue performance bento: revenue trend hero + live occupancy gauge */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <HeroPanel className="lg:col-span-8">
          <div className="flex h-full flex-col gap-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/12 ring-1 ring-white/20">
                  <TrendingUp size={20} aria-hidden="true" />
                </span>
                <div>
                  <div className="text-sm font-semibold text-white">{t('prov.dash.totalRevenue')}</div>
                  <div className="text-xs text-white/70">{t('bento.prov.revenueTrend')}</div>
                </div>
              </div>
              <div className="text-end">
                <div className="text-[11px] font-medium text-white/70">{t('bento.common.thisMonth')}</div>
                <div className="mt-0.5 flex items-center justify-end gap-2">
                  <span className="text-sm font-semibold tabular-nums text-white"><PriceTag amount={thisMonthRevenue} /></span>
                  <TrendBadge direction={revenueGrowth.direction} onDark>{translateMessage(revenueGrowth.formatted)}</TrendBadge>
                </div>
              </div>
            </div>
            <div className="text-4xl sm:text-5xl font-semibold leading-none tabular-nums text-white">
              <PriceTag amount={totalRevenue} />
            </div>
            <TrendAreaChart
              data={revenueSeries}
              onDark
              height={130}
              ariaLabel={t('bento.prov.revenueTrend')}
              emptyLabel={t('bento.prov.noRevenue')}
              formatValue={(v) => <PriceTag amount={v} />}
            />
          </div>
        </HeroPanel>

        <BentoCard className="lg:col-span-4" eyebrow={t('bento.prov.occupancyTitle')} title={t('prov.dash.occupancy')} icon={Gauge}>
          <div className="flex flex-col items-center gap-5">
            <RadialGauge value={bookedSeats} max={totalCapacity} size={150} thickness={14} label={t('prov.dash.occupancy')}>
              <span className="text-3xl font-semibold tabular-nums text-soot" dir="ltr">{occupancy}%</span>
              <span className="mt-1 text-[11px] font-medium text-moss">{t('bento.prov.booked')}</span>
            </RadialGauge>
            <SegmentedBar
              label={t('prov.dash.occupancy')}
              size="sm"
              segments={[
                { key: 'booked', label: t('bento.prov.booked'), value: bookedSeats, tone: 'teal' },
                { key: 'available', label: t('bento.prov.available'), value: totalAvailable, tone: 'mist' },
              ]}
            />
            <div className="grid w-full grid-cols-2 gap-2.5">
              <button type="button" onClick={() => navigate('provider-spaces', { add: true })} className="ui-btn-accent !justify-center !px-3 !text-xs">
                <Plus size={14} aria-hidden="true" />
                <span>{t('shell.addSpace')}</span>
              </button>
              <button type="button" onClick={() => navigate('provider-bookings')} className="ui-btn-secondary !justify-center !px-3 !text-xs">
                <CalendarDays size={14} aria-hidden="true" />
                <span>{t('bento.prov.viewBookings')}</span>
              </button>
            </div>
          </div>
        </BentoCard>
      </div>

      <StatStrip
        items={[
          { key: 'spaces', icon: Building2, tone: 'navy', label: t('prov.dash.totalSpaces'), value: mySpaces.length, onClick: () => navigate('provider-spaces') },
          { key: 'active', icon: CalendarDays, tone: 'teal', label: t('prov.dash.activeBookings'), value: activeBookings.length, onClick: () => navigate('provider-bookings') },
          { key: 'total', icon: Layers, tone: 'neutral', label: t('bento.prov.totalBookings'), value: myBookings.length },
          { key: 'avg', icon: TrendingUp, tone: 'gold', label: t('bento.prov.avgBooking'), value: <PriceTag amount={avgBooking} /> },
        ]}
      />

      {/* Visual venue cards */}
      <section className="space-y-4">
        <SectionHeading
          eyebrow={t(mySpaces.length === 1 ? 'prov.dash.listedOne' : 'prov.dash.listedMany', { count: mySpaces.length })}
          title={t('prov.dash.myWorkspaces')}
          action={<LinkAction onClick={() => navigate('provider-spaces')}>{t('prov.dash.manageAll')}</LinkAction>}
        />
        {mySpaces.length === 0 ? (
          <div className="rounded-[1.25rem] border border-dashed border-soot/15 bg-white/60">
            <EmptyState icon={Warehouse} title={t('prov.dash.noneListed')} actionLabel={t('shell.addSpace')} onAction={() => navigate('provider-spaces', { add: true })} />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {mySpaces.map((space) => {
              const total = space.totalCapacity || 0;
              const available = space.availableCapacity ?? 0;
              const booked = Math.max(0, total - available);
              const hourly = isHourlyAllowed(space);
              return (
                <button
                  key={space.id}
                  type="button"
                  onClick={() => navigate('provider-spaces', { spaceId: space.id, edit: true })}
                  className="group flex min-w-0 items-stretch gap-4 rounded-[1.25rem] border border-soot/[0.08] bg-white p-3 text-start shadow-[0_1px_2px_rgba(19,43,71,0.04)] transition-all hover:-translate-y-0.5 hover:border-soot/15 hover:shadow-ambient focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--ring-focus)]"
                >
                  <span className="relative block h-28 w-28 shrink-0 overflow-hidden rounded-2xl sm:w-36">
                    <img src={space.images?.[0] || FALLBACK_SPACE_IMAGE} alt={space.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]" />
                    {!space.isVisible && (
                      <span className="absolute top-2 start-2 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-rose-700 shadow-xs">{t('prov.dash.hidden')}</span>
                    )}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col py-1 pe-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-soot group-hover:text-eucalyptus-dark transition-colors">{st.name(space)}</span>
                      <span className="shrink-0 text-end">
                        <span className="block text-sm font-semibold tabular-nums text-soot">
                          <PriceTag amount={hourly ? (space.pricing?.hourly ?? 150) : (space.pricing?.daily ?? 0)} />
                        </span>
                        <span className="block text-[10px] text-moss">{hourly ? t('prov.dash.perHour') : t('prov.dash.perDay')}</span>
                      </span>
                    </span>
                    <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <StatusPill tone="neutral" icon={MapPin}>{st.city(space)}</StatusPill>
                      <StatusPill tone="teal">{t(`bf.category.${getSpaceCategory(space)}` as never)}</StatusPill>
                    </span>
                    <span className="mt-auto block pt-3">
                      <span className="mb-1.5 flex items-center justify-between gap-2 text-[11px] font-medium">
                        <span className="text-moss">{t('bento.prov.liveSeats')}</span>
                        <span className="tabular-nums text-soot">{t('prov.dash.availableOf', { available, total })}</span>
                      </span>
                      <ProgressBar value={booked} max={total} tone={total > 0 && available === 0 ? 'gold' : 'teal'} label={t('bento.prov.liveSeats')} />
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
        {/* Recent bookings feed */}
        <SectionCard
          className="lg:col-span-7"
          title={t('admin.dash.recentBookings')}
          icon={CalendarDays}
          action={<LinkAction onClick={() => navigate('provider-bookings')}>{t('landing.viewAll')}</LinkAction>}
        >
          {recentBookings.length === 0 ? (
            <EmptyState icon={CalendarDays} title={t('prov.dash.noBookings')} />
          ) : (
            <SectionList>
              {recentBookings.map((b) => (
                <li key={b.id}>
                  <button type="button" onClick={() => navigate('provider-bookings')} className={listRowClass}>
                    <img src={b.spaceImage || FALLBACK_SPACE_IMAGE} alt={st.bookingName(b)} className="h-10 w-10 shrink-0 rounded-xl border border-soot/[0.08] object-cover" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-soot group-hover:text-eucalyptus-dark transition-colors">{st.bookingName(b)}</span>
                      <span className="mt-0.5 block truncate text-xs text-moss">
                        {durationLabel(t, 'seat', b.seats)} · <span>{b.plan === 'hourly' ? `${lb.plan('hourly')} (${durationLabel(t, 'hour', b.durationHours || 1)})` : lb.plan(b.plan)}</span>
                      </span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-1">
                      <span className="text-sm font-semibold text-soot"><PriceTag amount={getBookingPrice(b, spaces)} /></span>
                      <StatusPill dot tone={b.status === 'active' ? 'teal' : b.status === 'previous' ? 'neutral' : 'danger'}>
                        {lb.status(b.status)}
                      </StatusPill>
                    </span>
                  </button>
                </li>
              ))}
            </SectionList>
          )}
        </SectionCard>

        <div className="lg:col-span-5">
      {/* Loyalty proposals call to action */}
      <section className="relative overflow-hidden rounded-[1.25rem] border border-brand-gold/30 bg-gradient-to-br from-brand-gold-soft via-white to-white p-6 sm:p-7">
        <span aria-hidden="true" className="pointer-events-none absolute -top-16 -end-16 h-44 w-44 rounded-full border border-brand-gold/25" />
        <div className="relative flex flex-col justify-between gap-5">
          <div className="flex items-start gap-4 max-w-2xl">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-gold-soft text-amber-700 ring-1 ring-brand-gold/40">
              <Sparkles size={20} aria-hidden="true" />
            </span>
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-amber-800">{t('prov.dash.loyaltyProgram')}</div>
              <h2 className="text-lg sm:text-xl font-semibold text-soot">{t('prov.dash.proposeRules')}</h2>
              <p className="text-sm text-moss leading-relaxed">{t('prov.dash.proposeBody')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('provider-loyalty-proposals')}
            className="ui-btn-primary shrink-0 self-start"
          >
            <span>{t('prov.dash.manageProposals')}</span>
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>
      </section>
        </div>
      </div>
    </DashboardPage>
  );
}
