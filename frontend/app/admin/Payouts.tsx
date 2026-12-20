'use client';

import { useI18n } from '@/i18n';
import React, { useState, useEffect } from 'react';
import {
  Wallet as DollarSign,
  CheckCircle2,
  Clock,
  RefreshCw,
  Search,
  Building2,
  Sparkles,
  Calendar
} from 'lucide-react';
import { useApp } from '@/app/store';
import PriceTag from '@/components/ui/PriceTag';
import { PortalHero, Panel, SegmentTabs, Toolbar, RankedBars, heroGhostBtn, portalPageClass, toolbarInputClass } from '@/components/ui/PortalKit';
import { TrendAreaChart, RadialGauge, bucketByMonth } from '@/components/ui/DashboardCharts';
import { getPayoutsApi, PayoutItemApi } from '@/services/api';

export default function PayoutsAdmin({ embedded = false }: { embedded?: boolean } = {}) {
  const { t, translateMessage, lang } = useI18n();
  const { partners, payoutsApi, fetchPayouts } = useApp();
  const [payouts, setPayouts] = useState<PayoutItemApi[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'PENDING' | 'PAID'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const loadPayoutsData = async () => {
    setLoading(true);
    await fetchPayouts();
    const res = await getPayoutsApi();

    const apiList: PayoutItemApi[] = res.success && Array.isArray(res.data) ? res.data : [];
    const storeList: PayoutItemApi[] = Array.isArray(payoutsApi) ? (payoutsApi as any) : [];

    const mergedMap = new Map<string, PayoutItemApi>();
    apiList.forEach(p => mergedMap.set(p.id, p));
    storeList.forEach(p => mergedMap.set(p.id, p as any));

    setPayouts(Array.from(mergedMap.values()));
    setLoading(false);
  };

  useEffect(() => {
    loadPayoutsData();
  }, []);

  const filteredPayouts = payouts.filter(p => {
    const matchesStatus = filterStatus === 'ALL' || p.status === filterStatus;
    const partnerName = p.partner?.brandName || '';
    const search = searchQuery.toLowerCase();

    const matchesSearch =
      p.id.toLowerCase().includes(search) ||
      p.partnerId.toLowerCase().includes(search) ||
      partnerName.toLowerCase().includes(search) ||
      p.billingMonth.toLowerCase().includes(search);

    return matchesStatus && matchesSearch;
  });

  const totalCount = payouts.length;
  const paidCount = payouts.filter(p => p.status === 'PAID').length;
  const pendingCount = payouts.filter(p => p.status === 'PENDING').length;
  const totalAmountDue = payouts
    .filter(p => p.status === 'PENDING')
    .reduce((acc, curr) => acc + (Number(curr.amountDue) || 0), 0);

  const totalPaidAmount = payouts.filter(p => p.status === 'PAID').reduce((a, c) => a + (Number(c.amountDue) || 0), 0);
  const monthly = bucketByMonth(payouts, p => (p.billingMonth && /^\d{4}-\d{2}/.test(p.billingMonth) ? `${p.billingMonth.slice(0, 7)}-01` : undefined), p => Number(p.amountDue) || 0, 6, lang);
  const byPartner = Object.values(
    payouts.reduce<Record<string, { key: string; label: string; value: number }>>((acc, p) => {
      const k = p.partnerId;
      acc[k] = acc[k] || { key: k, label: p.partner?.brandName || translateMessage('Partner'), value: 0 };
      acc[k].value += Number(p.amountDue) || 0;
      return acc;
    }, {}),
  ).sort((a, b) => b.value - a.value).slice(0, 5);

  return (
    <div className={embedded ? 'space-y-6' : portalPageClass}>
      <PortalHero
        variant={embedded ? 'panel' : 'hero'}
        icon={Building2}
        eyebrow={t('shell.groups.revenue')}
        title={embedded ? t('admin.payo.partnerPayoutsRevenueShareAudit') : t('shell.items.payouts')}
        subtitle={t('admin.payo.partnerSettlementsAreCalculatedAutomatically')}
        actions={
          <button type="button" onClick={loadPayoutsData} disabled={loading} className={heroGhostBtn}>
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>{t('admin.payo.syncSettlements')}</span>
          </button>
        }
        stats={[
          { key: 'count', icon: Sparkles, label: t('admin.payo.automatedPayouts'), value: totalCount, hint: t('admin.payo.calculatedByPlatformEngine'), onClick: () => setFilterStatus('ALL'), active: filterStatus === 'ALL' },
          { key: 'due', icon: Clock, label: t('admin.payo.pendingSettlement'), value: <PriceTag amount={totalAmountDue} />, hint: translateMessage(`${pendingCount} Pending Transfers`), accent: 'gold', onClick: () => setFilterStatus('PENDING'), active: filterStatus === 'PENDING' },
          { key: 'paid', icon: CheckCircle2, label: t('admin.payo.settledStatements'), value: paidCount, hint: t('admin.payo.transferredToPartners'), onClick: () => setFilterStatus('PAID'), active: filterStatus === 'PAID' },
          { key: 'partners', icon: Building2, label: t('admin.payo.registeredPartners'), value: partners.length, hint: t('admin.payo.activeNetworkProviders') },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <Panel className="lg:col-span-5" icon={CheckCircle2} title={t('portal.payo.settlementProgress')} subtitle={t('admin.payo.transferredToPartners')}>
          <div className="flex items-center gap-5">
            <RadialGauge value={paidCount} max={Math.max(totalCount, 1)} label={t('portal.payo.settlementProgress')} />
            <dl className="min-w-0 flex-1 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-moss">{t('admin.payo.settledStatements')}</dt>
                <dd className="font-semibold text-soot"><PriceTag amount={totalPaidAmount} /></dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-moss">{t('admin.payo.pendingSettlement')}</dt>
                <dd className="font-semibold text-brand-gold-dark"><PriceTag amount={totalAmountDue} /></dd>
              </div>
            </dl>
          </div>
          <div className="mt-6 border-t border-soot/[0.06] pt-5">
            <div className="mb-3 text-xs font-semibold text-moss">{t('portal.payo.topPartners')}</div>
            <RankedBars ariaLabel={t('portal.payo.topPartners')} data={byPartner} formatValue={v => <PriceTag amount={Math.round(v)} />} emptyLabel={t('portal.common.noData')} />
          </div>
        </Panel>
        <Panel className="lg:col-span-7" icon={Calendar} title={t('portal.payo.monthlyPayouts')} subtitle={t('portal.common.last6Months')}>
          <TrendAreaChart data={monthly} height={230} tone="navy" ariaLabel={t('portal.payo.monthlyPayouts')} formatValue={v => <PriceTag amount={Math.round(v)} />} emptyLabel={t('portal.common.noData')} />
        </Panel>
      </div>

      <Toolbar>
        <div className="relative flex-1 min-w-[220px]">
          <Search size={16} className="absolute start-3.5 top-1/2 -translate-y-1/2 text-moss pointer-events-none" />
          <input
            type="text"
            placeholder={t('admin.payo.searchByPayoutIdPartner')}
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className={toolbarInputClass}
          />
        </div>
        <SegmentTabs
          className="border-0 shadow-none p-0 bg-transparent"
          ariaLabel={t('admin.payo.status')}
          items={(['ALL', 'PENDING', 'PAID'] as const).map(st => ({ id: st, label: st === 'ALL' ? t('admin.bk.allStatus') : translateMessage(st) }))}
          value={filterStatus}
          onChange={setFilterStatus}
        />
      </Toolbar>

      <Panel flush icon={DollarSign} title={t('admin.payo.partnerPayoutsRevenueShareAudit')} subtitle={t('portal.common.showingCount', { count: filteredPayouts.length })}>
        {/* Payouts Table */}
        {loading ? (
          <div className="py-16 text-center text-moss">
            <RefreshCw size={24} className="animate-spin mx-auto mb-3 text-soot" />
            <p className="text-xs sm:text-sm font-medium">{t('admin.payo.fetchingPartnerPayoutAuditLogs')}</p>
          </div>
        ) : filteredPayouts.length === 0 ? (
          <div className="py-16 text-center">
            <DollarSign size={32} className="mx-auto mb-3 text-moss/50" />
            <p className="text-soot font-semibold text-sm">{t('admin.payo.noPayoutRecordsFound')}</p>
            <p className="text-moss text-xs mt-1 max-w-sm mx-auto">
              {t('admin.payo.partnerPayoutsAreGeneratedAutomatically')}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs sm:text-sm">
              <thead className="bg-plaster-dark/60 border-b border-soot/10 text-moss font-semibold">
                <tr>
                  <th className="py-3.5 px-4">{t('admin.payo.payoutId')}</th>
                  <th className="py-3.5 px-4">{t('admin.payo.partnerBrand')}</th>
                  <th className="py-3.5 px-4">{t('admin.payo.billingMonth')}</th>
                  <th className="py-3.5 px-4">{t('admin.payo.totalVisits')}</th>
                  <th className="py-3.5 px-4">{t('admin.payo.amountDue')}</th>
                  <th className="py-3.5 px-4">{t('admin.payo.status')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-soot/8 text-soot font-medium">
                {filteredPayouts.map(p => {
                  const isPaid = p.status === 'PAID';
                  return (
                    <tr key={p.id} className="hover:bg-plaster-dark/20 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-soot">
                        {p.id}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-soot">{p.partner?.brandName || translateMessage('Partner')}</div>
                        <div className="text-[11px] text-moss font-mono truncate max-w-[170px]">
                          {p.partnerId}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-soot/5 text-soot text-xs font-semibold">
                          <Calendar size={12} className="text-moss" />
                          {p.billingMonth}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-soot">
                        {translateMessage(`${p.totalVisitsReceived} visits`)}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-soot">
                        <PriceTag amount={Number(p.amountDue) || 0} />
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${
                            isPaid
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          {isPaid ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                          <span>{translateMessage(p.status)}</span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
