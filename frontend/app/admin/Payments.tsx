'use client';

import { useI18n } from '@/i18n';
import { useSpaceText } from '@/i18n/space-text';
import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Search,
  Sparkles,
  ShieldCheck,
  Tag,
  Clock,
  Building2,
  Calendar
} from 'lucide-react';
import { useApp } from '@/app/store';
import PriceTag from '@/components/ui/PriceTag';
import { PortalHero, Panel, SegmentTabs, Toolbar, heroGhostBtn, portalPageClass, toolbarInputClass } from '@/components/ui/PortalKit';
import { TrendAreaChart, SegmentedBar, bucketByMonth } from '@/components/ui/DashboardCharts';
import { getPaymentsApi, PaymentItemApi } from '@/services/api';

export default function PaymentsAdmin({ embedded = false }: { embedded?: boolean } = {}) {
  const { t, translateMessage, lang, formatDate } = useI18n();
  const st = useSpaceText();
  const { fetchPayments, paymentsApi } = useApp();
  const [payments, setPayments] = useState<PaymentItemApi[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'SUCCESS' | 'FAILED'>('ALL');
  const [filterPaymentFor, setFilterPaymentFor] = useState<'ALL' | 'SUBSCRIPTION' | 'DIRECT_BOOKING' | 'HOURLY_BOOKING' | 'POINTS_REDEMPTION'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const loadPaymentsData = async () => {
    setLoading(true);
    await fetchPayments();
    const res = await getPaymentsApi();

    const apiList: PaymentItemApi[] = res.success && Array.isArray(res.data) ? res.data : [];
    const storeList: PaymentItemApi[] = Array.isArray(paymentsApi) ? (paymentsApi as any) : [];

    const mergedMap = new Map<string, PaymentItemApi>();
    apiList.forEach(p => mergedMap.set(p.id, p));
    storeList.forEach(p => mergedMap.set(p.id, p as any));

    setPayments(Array.from(mergedMap.values()));
    setLoading(false);
  };

  useEffect(() => {
    loadPaymentsData();
  }, []);

  const filteredPayments = payments.filter(p => {
    const matchesStatus = filterStatus === 'ALL' || p.status === filterStatus;
    const matchesFor = filterPaymentFor === 'ALL' || p.paymentFor === filterPaymentFor;

    const userName = p.user?.name || '';
    const userEmail = p.user?.email || '';
    const wsName = p.workspace?.name || '';
    const wsCity = p.workspace?.city || '';
    const refId = p.referenceId || '';
    const search = searchQuery.toLowerCase();

    const matchesSearch =
      p.id.toLowerCase().includes(search) ||
      p.userId.toLowerCase().includes(search) ||
      userName.toLowerCase().includes(search) ||
      userEmail.toLowerCase().includes(search) ||
      wsName.toLowerCase().includes(search) ||
      wsCity.toLowerCase().includes(search) ||
      refId.toLowerCase().includes(search) ||
      p.method.toLowerCase().includes(search);

    return matchesStatus && matchesFor && matchesSearch;
  });

  const totalCount = payments.length;
  const successCount = payments.filter(p => p.status === 'SUCCESS').length;
  const failedCount = payments.filter(p => p.status === 'FAILED').length;
  const totalVolume = payments
    .filter(p => p.status === 'SUCCESS')
    .reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);

  const successRate = totalCount ? Math.round((successCount / totalCount) * 100) : 0;
  const successful = payments.filter(p => p.status === 'SUCCESS');
  const monthly = bucketByMonth(successful, p => p.createdAt, p => Number(p.amount) || 0, 6, lang);
  const purposeTones = ['teal', 'navy', 'gold', 'royal'] as const;
  const purposes = (['SUBSCRIPTION', 'DIRECT_BOOKING', 'HOURLY_BOOKING', 'POINTS_REDEMPTION'] as const).map((pf, i) => ({
    key: pf,
    label: translateMessage(pf),
    value: successful.filter(p => p.paymentFor === pf).reduce((a, c) => a + (Number(c.amount) || 0), 0),
    tone: purposeTones[i],
  }));

  return (
    <div className={embedded ? 'space-y-6' : portalPageClass}>
      <PortalHero
        variant={embedded ? 'panel' : 'hero'}
        icon={CreditCard}
        eyebrow={t('shell.groups.revenue')}
        title={embedded ? t('admin.pay.paymentsFinancialAuditLog') : t('shell.items.payments')}
        subtitle={t('admin.pay.paymentsAreRecordedAutomaticallyIn')}
        badge={
          <span className="inline-flex items-center gap-1 rounded-full bg-white/10 border border-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-white/85">
            <ShieldCheck size={12} aria-hidden="true" /> {t('admin.pay.samaStandardCompliant')}
          </span>
        }
        actions={
          <button type="button" onClick={loadPaymentsData} disabled={loading} className={heroGhostBtn}>
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>{t('admin.pay.syncRecords')}</span>
          </button>
        }
        stats={[
          { key: 'count', icon: CreditCard, label: t('admin.pay.automatedPayments'), value: totalCount, onClick: () => setFilterStatus('ALL'), active: filterStatus === 'ALL' },
          { key: 'volume', icon: Sparkles, label: t('admin.pay.totalSalesVolume'), value: <PriceTag amount={totalVolume} />, hint: translateMessage(`${successCount} Successful Checkout Records`), accent: 'gold', onClick: () => setFilterStatus('SUCCESS'), active: filterStatus === 'SUCCESS' },
          { key: 'rate', icon: CheckCircle2, label: t('portal.pay.successRate'), value: <span dir="ltr">{successRate}%</span>, hint: t('admin.pay.madaVisaApplePay') },
          { key: 'failed', icon: XCircle, label: t('admin.pay.failedTransactions'), value: failedCount, hint: t('admin.pay.autoFlaggedGatewayFailures'), accent: failedCount > 0 ? 'alert' : undefined, onClick: () => setFilterStatus('FAILED'), active: filterStatus === 'FAILED' },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <Panel className="lg:col-span-8" icon={Calendar} title={t('portal.pay.monthlyVolume')} subtitle={t('portal.common.last6Months')}>
          <TrendAreaChart
            data={monthly}
            height={190}
            ariaLabel={t('portal.pay.monthlyVolume')}
            formatValue={v => <PriceTag amount={Math.round(v)} />}
            emptyLabel={t('portal.common.noData')}
          />
        </Panel>
        <Panel className="lg:col-span-4" icon={Tag} title={t('portal.pay.byPurpose')} subtitle={t('admin.pay.totalSalesVolume')}>
          <SegmentedBar label={t('portal.pay.byPurpose')} segments={purposes} formatValue={v => <PriceTag amount={Math.round(v)} />} />
        </Panel>
      </div>

      <Toolbar>
        <div className="relative flex-1 min-w-[220px]">
          <Search size={16} className="absolute start-3.5 top-1/2 -translate-y-1/2 text-moss pointer-events-none" />
          <input
            type="text"
            placeholder={t('admin.pay.searchByPaymentIdUser')}
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className={toolbarInputClass}
          />
        </div>
        <SegmentTabs
          className="border-0 shadow-none p-0 bg-transparent"
          ariaLabel={t('admin.pay.status')}
          items={(['ALL', 'SUCCESS', 'FAILED'] as const).map(st => ({ id: st, label: st === 'ALL' ? t('admin.bk.allStatus') : translateMessage(st) }))}
          value={filterStatus}
          onChange={setFilterStatus}
        />
        <SegmentTabs
          className="border-0 shadow-none p-0 bg-transparent"
          ariaLabel={t('admin.pay.paymentFor')}
          items={(['ALL', 'SUBSCRIPTION', 'DIRECT_BOOKING', 'HOURLY_BOOKING', 'POINTS_REDEMPTION'] as const).map(pf => ({ id: pf, label: pf === 'ALL' ? translateMessage('All Purpose') : translateMessage(pf) }))}
          value={filterPaymentFor}
          onChange={setFilterPaymentFor}
        />
      </Toolbar>

      <Panel flush icon={CreditCard} title={t('admin.pay.paymentsFinancialAuditLog')} subtitle={t('portal.common.showingCount', { count: filteredPayments.length })}>
        {/* Payments Table */}
        {loading ? (
          <div className="py-16 text-center text-moss">
            <RefreshCw size={24} className="animate-spin mx-auto mb-3 text-soot" />
            <p className="text-xs sm:text-sm font-medium">{t('admin.pay.fetchingPaymentAuditLogsFrom')}</p>
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="py-16 text-center">
            <CreditCard size={32} className="mx-auto mb-3 text-moss/50" />
            <p className="text-soot font-semibold text-sm">{t('admin.pay.noPaymentRecordsFound')}</p>
            <p className="text-moss text-xs mt-1 max-w-sm mx-auto">
              {t('admin.pay.paymentsAreRecordedAutomaticallyWhen')}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs sm:text-sm">
              <thead className="bg-plaster-dark/60 border-b border-soot/10 text-moss font-semibold">
                <tr>
                  <th className="py-3.5 px-4">{t('admin.pay.paymentId')}</th>
                  <th className="py-3.5 px-4">{t('admin.pay.user')}</th>
                  <th className="py-3.5 px-4">{t('admin.pay.workspace')}</th>
                  <th className="py-3.5 px-4">{t('admin.pay.amount')}</th>
                  <th className="py-3.5 px-4">{t('admin.pay.method')}</th>
                  <th className="py-3.5 px-4">{t('admin.pay.paymentFor')}</th>
                  <th className="py-3.5 px-4">{t('admin.pay.referenceId')}</th>
                  <th className="py-3.5 px-4">{t('admin.pay.dateTime')}</th>
                  <th className="py-3.5 px-4">{t('admin.pay.status')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-soot/8 text-soot font-medium">
                {filteredPayments.map(p => {
                  const isSuccess = p.status === 'SUCCESS';
                  const dateStr = p.createdAt ? formatDate(p.createdAt) : translateMessage('N/A');
                  const timeStr = p.createdAt ? new Date(p.createdAt).toLocaleTimeString(lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-US', { hour: '2-digit', minute: '2-digit', hour12: true }) : '';

                  return (
                    <tr key={p.id} className="hover:bg-plaster-dark/20 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-soot">
                        {p.id}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-soot">{p.user?.name || t('admin.pay.user')}</div>
                        <div className="text-[11px] text-moss font-mono truncate max-w-[170px]">
                          {p.user?.email || p.userId}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5 font-semibold text-soot">
                          <Building2 size={13} className="text-emerald-700 shrink-0" />
                          <span className="truncate max-w-[170px]">
                            {p.workspace?.name || translateMessage(p.paymentFor === 'SUBSCRIPTION' ? 'Subscription (Pass)' : 'Coworking Space')}
                          </span>
                        </div>
                        {p.workspace?.city && (
                          <div className="ps-5 mt-0.5">
                            <span className="bg-soot/6 text-soot text-[10px] font-medium px-2 py-0.5 rounded-md">
                              {st.cityName(p.workspace.city)}
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-soot">
                        <PriceTag amount={Number(p.amount) || 0} />
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-soot/5 border border-soot/10 text-soot font-semibold text-xs">
                          <CreditCard size={12} className="text-moss" />
                          {translateMessage(p.method)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-plaster-dark/60 text-soot text-xs font-semibold">
                          <Tag size={11} className="text-moss" />
                          {translateMessage(p.paymentFor)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-moss">
                        {p.referenceId || translateMessage('N/A')}
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        <div className="font-semibold text-soot flex items-center gap-1">
                          <Calendar size={12} className="text-moss shrink-0" />
                          <span>{dateStr}</span>
                        </div>
                        {timeStr && (
                          <div className="text-[11px] text-moss/80 font-mono ps-4 mt-0.5">
                            {timeStr}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${
                            isSuccess
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-rose-50 text-rose-800 border-rose-200'
                          }`}
                        >
                          {isSuccess ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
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
