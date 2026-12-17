'use client';

import { useI18n } from '@/i18n';
import { Warehouse, CalendarDays, TrendingUp, ArrowRight, MapPin, Building2, Sparkles } from 'lucide-react';
import { useApp } from '@/app/store';
import { useSpaceText } from '@/i18n/space-text';
import { useLabels } from '@/i18n/labels';
import { durationLabel } from '@/i18n/duration';
import { getBookingPrice, getSpaceCategory, isHourlyAllowed } from '@/types';
import PriceTag from '@/components/ui/PriceTag';
import {
  DashboardPage,
  DashboardHeader,
  StatusPill,
  MetricCard,
  HeroPanel,
  ProgressBar,
  SectionCard,
  SectionList,
  listRowClass,
  LinkAction,
  EmptyState,
} from '@/components/ui/Dashboard';

const FALLBACK_SPACE_IMAGE = 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80';

export default function ProviderDashboard() {
  const { t } = useI18n();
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

      {/* Revenue & occupancy hero, with the portfolio counts beside it */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <HeroPanel className="lg:col-span-2">
          <div className="flex h-full flex-col justify-between gap-8">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/12 ring-1 ring-white/20">
                <TrendingUp size={20} aria-hidden="true" />
              </span>
              <div className="text-sm font-semibold">{t('prov.dash.totalRevenue')}</div>
            </div>
            <div className="grid gap-6 sm:grid-cols-[1fr_minmax(0,16rem)] sm:items-end">
              <div className="text-4xl sm:text-5xl font-semibold leading-none tabular-nums">
                <PriceTag amount={totalRevenue} />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-medium">
                  <span className="text-white/75">{t('prov.dash.occupancy')}</span>
                  <span className="tabular-nums" dir="ltr">{occupancy}%</span>
                </div>
                <ProgressBar value={occupancy} max={100} onDark label={t('prov.dash.occupancy')} />
              </div>
            </div>
          </div>
        </HeroPanel>
        <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
          <MetricCard icon={Building2} tone="navy" label={t('prov.dash.totalSpaces')} value={mySpaces.length} onClick={() => navigate('provider-spaces')} />
          <MetricCard icon={CalendarDays} tone="teal" label={t('prov.dash.activeBookings')} value={activeBookings.length} onClick={() => navigate('provider-bookings')} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* My spaces */}
        <SectionCard
          title={t('prov.dash.myWorkspaces')}
          icon={Building2}
          action={<LinkAction onClick={() => navigate('provider-spaces')}>{t('prov.dash.manageAll')}</LinkAction>}
        >
          {mySpaces.length === 0 ? (
            <EmptyState icon={Warehouse} title={t('prov.dash.noneListed')} />
          ) : (
            <SectionList>
              {mySpaces.map((space) => (
                <li key={space.id}>
                  <button type="button" onClick={() => navigate('provider-spaces', { spaceId: space.id, edit: true })} className={listRowClass}>
                    <img
                      src={space.images?.[0] || FALLBACK_SPACE_IMAGE}
                      alt={space.name}
                      className="h-12 w-12 shrink-0 rounded-xl border border-soot/[0.08] object-cover"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold text-soot group-hover:text-eucalyptus-dark transition-colors">{st.name(space)}</span>
                        {!space.isVisible && <StatusPill tone="danger">{t('prov.dash.hidden')}</StatusPill>}
                      </span>
                      <span className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-moss">
                        <StatusPill tone="neutral">{t(`bf.category.${getSpaceCategory(space)}` as never)}</StatusPill>
                        <MapPin size={12} className="shrink-0" aria-hidden="true" />
                        <span className="truncate">{st.city(space)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{t('prov.dash.availableOf', { available: space.availableCapacity ?? 0, total: space.totalCapacity || 0 })}</span>
                      </span>
                    </span>
                    <span className="shrink-0 text-end">
                      <span className="block text-sm font-semibold text-soot">
                        <PriceTag amount={isHourlyAllowed(space) ? (space.pricing?.hourly ?? 150) : (space.pricing?.daily ?? 0)} />
                      </span>
                      <span className="block text-[11px] text-moss">
                        {isHourlyAllowed(space) ? t('prov.dash.perHour') : t('prov.dash.perDay')}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </SectionList>
          )}
        </SectionCard>

        {/* Recent bookings */}
        <SectionCard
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
                    <img
                      src={b.spaceImage || FALLBACK_SPACE_IMAGE}
                      alt={st.bookingName(b)}
                      className="h-11 w-11 shrink-0 rounded-xl border border-soot/[0.08] object-cover"
                    />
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
      </div>

      {/* Loyalty proposals call to action */}
      <section className="relative overflow-hidden rounded-2xl border border-brand-gold/30 bg-gradient-to-br from-brand-gold-soft via-white to-white p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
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
            className="ui-btn-primary shrink-0 self-start sm:self-center"
          >
            <span>{t('prov.dash.manageProposals')}</span>
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>
      </section>
    </DashboardPage>
  );
}
