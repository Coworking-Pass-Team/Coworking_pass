'use client';
import { useI18n } from '@/i18n';
import { useState, useEffect } from 'react';
import { TrendingUp, CalendarDays, Users, Building2, BarChart3, CircleSlash, Activity, Trophy, MapPin } from 'lucide-react';
import PriceTag from '@/components/ui/PriceTag';
import { PortalHero, Panel, SegmentTabs, RankedBars, portalPageClass } from '@/components/ui/PortalKit';
import { SegmentedBar, RadialGauge } from '@/components/ui/DashboardCharts';
import { StatStrip } from '@/components/ui/Dashboard';
import { useApp } from '@/app/store';
import { useSpaceText } from '@/i18n/space-text';
import { getAdminReportApi, ReportPeriod } from '@/services/api';

const PERIODS = ['Today', 'This week', 'This month', 'This year'];

const PERIOD_KEYS: Record<string, ReportPeriod> = {
  'Today': 'today',
  'This week': 'week',
  'This month': 'month',
  'This year': 'year',
};

interface ReportData {
  revenue: number;
  grossRevenue: number;
  refunds: number;
  totalBookings: number;
  activeBookings: number;
  cancelledBookings: number;
  totalUsers: number;
  organizations: number;
  partners: number;
  individuals: number;
  availableSpaces: number;
  fullyBookedSpaces: number;
  revenueByCity: { label: string; value: number }[];
  bookingsByPlan: { label: string; value: number }[];
  usersByType: { label: string; value: number }[];
  occupancy: { id: string; name: string; occupancyPercent: number }[];
  topSpaces: { id: string; name: string; city: string; revenue: number; bookingCount: number; occupancyPercent: number }[];
}

export default function Reports() {
  const { t, translateMessage } = useI18n();
  const st = useSpaceText();
  const { spaces } = useApp();
  const [period, setPeriod] = useState('This month');
  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // All figures come from live database aggregations on the server
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    getAdminReportApi(PERIOD_KEYS[period] || 'month').then((res) => {
      if (cancelled) return;
      if (res.success) setReport(res.data as ReportData);
      else setError(res.error);
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, [period]);

  const revenueData = (report?.revenueByCity ?? []).map(x => ({ ...x, label: x.label === 'Passes & other' ? t('reports.passesOther') : st.cityName(x.label) }));
  const bookingsByPlan = (report?.bookingsByPlan ?? []).map(x => ({ ...x, label: t(('reports.plan.' + x.label) as never) }));
  // Full localized names (first words alone are ambiguous: "Test", "The"); long names are shortened with an ellipsis
  const shortLabel = (text: string) => (text.length > 18 ? `${text.slice(0, 17)}…` : text);
  const occupancyData = (report?.occupancy ?? []).map(o => ({ label: shortLabel(st.bookingName({ spaceId: o.id, spaceName: o.name })), value: o.occupancyPercent }));
  const userGrowth = (report?.usersByType ?? []).map(x => ({ ...x, label: t(('reports.type.' + x.label) as never) }));
  const topSpaces = (report?.topSpaces ?? []).map(t => ({ ...t, images: spaces.find(sp => sp.id === t.id)?.images ?? [] }));

  const planTones = ['teal', 'navy', 'gold', 'royal'] as const;
  const typeTones = ['teal', 'navy', 'gold'] as const;
  const totalSpaces = (report?.availableSpaces ?? 0) + (report?.fullyBookedSpaces ?? 0);
  const periodLabel = t(('reports.period.' + period.replace(/ /g, '')) as never);
  const dash = '—';

  return (
    <div className={portalPageClass}>
      <PortalHero
        icon={BarChart3}
        eyebrow={t('portal.reports.eyebrow')}
        title={t('reports.title')}
        subtitle={t('portal.reports.subtitle')}
        actions={
          <SegmentTabs
            ariaLabel={t('portal.reports.period')}
            items={PERIODS.map(p => ({ id: p, label: t(('reports.period.' + p.replace(/ /g, '')) as never) }))}
            value={period}
            onChange={setPeriod}
          />
        }
        stats={[
          { key: 'rev', icon: TrendingUp, label: t('reports.netRevenue'), value: report ? <PriceTag amount={Math.round(report.revenue)} /> : dash, hint: periodLabel, accent: 'gold' },
          { key: 'bookings', icon: CalendarDays, label: t('reports.totalBookings'), value: report?.totalBookings ?? dash, hint: periodLabel },
          { key: 'active', icon: Activity, label: t('admin.dash.activeBookings'), value: report?.activeBookings ?? dash },
          { key: 'cancelled', icon: CircleSlash, label: t('reports.cancelledRefunded'), value: report?.cancelledBookings ?? dash },
        ]}
      />

      {loading && <div className="text-sm text-moss" role="status">{t('reports.loading')}</div>}
      {error && <div className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">{translateMessage(error)}</div>}

      <StatStrip
        items={[
          { key: 'users', label: t('admin.dash.totalUsers'), value: report?.totalUsers ?? dash, icon: Users, tone: 'navy' },
          { key: 'orgs', label: t('admin.dash.organizations'), value: report?.organizations ?? dash, icon: Building2, tone: 'teal' },
          { key: 'avail', label: t('reports.availableSpaces'), value: report?.availableSpaces ?? dash, icon: Building2, tone: 'teal' },
          { key: 'full', label: t('admin.dash.fullyBooked'), value: report?.fullyBookedSpaces ?? dash, icon: Building2, tone: 'gold' },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <Panel className="lg:col-span-7" icon={MapPin} title={t('reports.revenueByCity')} subtitle={periodLabel}>
          <RankedBars
            ariaLabel={t('reports.revenueByCity')}
            data={revenueData.map(d => ({ key: d.label, label: d.label, value: d.value }))}
            formatValue={v => <PriceTag amount={Math.round(v)} />}
            emptyLabel={t('portal.common.noData')}
          />
        </Panel>

        <div className="lg:col-span-5 grid gap-6">
          <Panel icon={CalendarDays} title={t('reports.bookingsByPlan')} subtitle={periodLabel}>
            <SegmentedBar
              label={t('reports.bookingsByPlan')}
              segments={bookingsByPlan.map((d, i) => ({ key: String(i), label: d.label, value: d.value, tone: planTones[i % planTones.length] }))}
            />
          </Panel>
          <Panel icon={Users} title={t('reports.usersByType')} subtitle={t('reports.currentTotals')}>
            <SegmentedBar
              label={t('reports.usersByType')}
              segments={userGrowth.map((d, i) => ({ key: String(i), label: d.label, value: d.value, tone: typeTones[i % typeTones.length] }))}
            />
          </Panel>
        </div>

        <Panel className="lg:col-span-5" icon={Building2} title={t('reports.spaceOccupancy')} subtitle={t('reports.currentStatus')}>
          <div className="flex flex-col items-center gap-5 sm:flex-row lg:flex-col xl:flex-row">
            <RadialGauge value={report?.fullyBookedSpaces ?? 0} max={Math.max(totalSpaces, 1)} label={t('admin.dash.fullyBooked')}>
              <span className="text-2xl font-semibold text-soot tabular-nums" dir="ltr">{report?.fullyBookedSpaces ?? 0}/{totalSpaces}</span>
              <span className="mt-1 text-[11px] text-moss">{t('admin.dash.fullyBooked')}</span>
            </RadialGauge>
            <div className="w-full min-w-0 flex-1">
              <RankedBars
                ariaLabel={t('reports.spaceOccupancy')}
                data={occupancyData.slice(0, 6).map((d, i) => ({ key: String(i), label: d.label, value: d.value }))}
                max={100}
                tone="navy"
                formatValue={v => `${v}%`}
                emptyLabel={t('portal.common.noData')}
              />
            </div>
          </div>
        </Panel>

        <Panel className="lg:col-span-7" icon={Trophy} title={t('reports.topSpaces')} flush>
          {topSpaces.length === 0 ? (
            <div className="p-8 text-center text-sm text-moss">{t('portal.common.noData')}</div>
          ) : (
            <ol className="divide-y divide-soot/[0.06]">
              {topSpaces.map((space, i) => (
                <li key={space.id} className="flex items-center gap-4 px-5 py-4 sm:px-6 transition-colors hover:bg-plaster">
                  <span className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${i === 0 ? 'bg-brand-gold text-soot' : 'bg-plaster-dark text-moss'}`}>
                    {i + 1}
                  </span>
                  <img src={space.images[0] || 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=200&q=60'} alt={space.name} className="h-12 w-12 shrink-0 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-soot">{st.bookingName({ spaceId: space.id, spaceName: space.name })}</div>
                    <div className="text-xs text-moss">{st.cityName(space.city)} · {t('reports.bookingsCount', { count: space.bookingCount })}</div>
                  </div>
                  <div className="hidden w-28 shrink-0 sm:block">
                    <div className="mb-1 flex justify-between text-[11px] text-moss">
                      <span>{t('reports.occupancy')}</span>
                      <span className="font-semibold text-soot" dir="ltr">{space.occupancyPercent}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-soot/[0.06]">
                      <div className="h-full rounded-full bg-accent" style={{ width: `${space.occupancyPercent}%` }} />
                    </div>
                  </div>
                  <div className="shrink-0 text-end text-sm font-semibold text-soot">
                    <PriceTag amount={space.revenue} />
                  </div>
                </li>
              ))}
            </ol>
          )}
        </Panel>
      </div>
    </div>
  );
}
