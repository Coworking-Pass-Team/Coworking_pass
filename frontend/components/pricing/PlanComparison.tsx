'use client';

import { Check, Sparkles, X } from 'lucide-react';
import { useI18n } from '@/i18n';
import { durationLabel } from '@/i18n/duration';
import PriceTag from '@/components/ui/PriceTag';
import type { PlanItem } from '@/components/pricing/PlanCard';
import type { ComparisonCell, ComparisonRow } from '@/lib/plan-comparison';

/**
 * Side-by-side comparison of the packages: ✓ / ✗ for what is included, short values for quotas and priority,
 * with the recommended package highlighted. Wide tables scroll sideways on small screens while the feature
 * names stay pinned to the start edge (left in English, right in Arabic).
 */
export default function PlanComparison({ plans, rows }: { plans: PlanItem[]; rows: ComparisonRow[] }) {
  const { t, translateMessage } = useI18n();
  const hasUnlimited = rows.some((r) => Object.values(r.cells).some((c) => typeof c === 'object' && c.value === 'unlimited'));

  const renderCell = (cell: ComparisonCell | undefined, plan: PlanItem) => {
    if (cell === true) {
      return (
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-accent text-white shadow-2xs">
          <Check size={15} className="stroke-[3]" aria-hidden="true" />
          <span className="sr-only">{t('pricing.compare.included')}</span>
        </span>
      );
    }
    if (cell === false || cell === undefined) {
      return (
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-mist-light text-moss ring-1 ring-mist">
          <X size={15} className="stroke-[2.5]" aria-hidden="true" />
          <span className="sr-only">{t('pricing.compare.notIncluded')}</span>
        </span>
      );
    }
    switch (cell.value) {
      case 'standard':
        return <span className="text-xs font-medium text-moss sm:text-sm">{t('pricing.compare.values.standard')}</span>;
      case 'priority':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-brand-gold-soft px-2.5 py-1 text-xs font-bold text-brand-gold-dark sm:text-sm">
            <Sparkles size={12} aria-hidden="true" />
            {t('pricing.compare.values.priority')}
          </span>
        );
      case 'unlimited':
        return <span className="text-xs font-bold text-eucalyptus-dark sm:text-sm">{t('pricing.compare.values.unlimited')}</span>;
      case 'hoursPerMonth':
        return <span className="text-xs font-bold text-soot sm:text-sm">{t('pricing.compare.values.hoursPerMonth', { hours: durationLabel(t as never, 'hour', cell.count) })}</span>;
      case 'perMonth':
        return <span className="text-xs font-bold text-soot sm:text-sm">{t('pricing.compare.values.perMonth', { count: cell.count })}</span>;
      case 'bestFor':
        return <span className="text-xs leading-snug text-moss sm:text-sm">{t(`pricing.compare.values.bestFor.${cell.plan}` as never)}</span>;
      case 'tier':
        return <span className="text-xs font-semibold text-soot sm:text-sm">{plan.tier ? translateMessage(plan.tier) : '—'}</span>;
      default:
        return null;
    }
  };

  return (
    <section aria-labelledby="plan-compare-title" className="mb-20">
      <div className="mx-auto mb-8 max-w-2xl text-center">
        <span aria-hidden="true" className="mx-auto mb-3 block h-1 w-12 rounded-full bg-gradient-to-r from-brand-gold to-eucalyptus" />
        <h2 id="plan-compare-title" className="mb-2 text-2xl font-serif-display font-semibold text-soot sm:text-3xl">{t('pricing.compare.title')}</h2>
        <p className="text-xs leading-relaxed text-moss sm:text-sm">{t('pricing.compare.subtitle')}</p>
        <p className="mt-2 text-[11px] text-moss/80 md:hidden">{t('pricing.compare.scrollHint')}</p>
      </div>

      <div className="relative overflow-x-auto rounded-3xl border border-eucalyptus/30 bg-plaster-surface shadow-ambient">
        <table className="w-full border-separate border-spacing-0 text-start" style={{ minWidth: `${180 + plans.length * 150}px` }}>
          <caption className="sr-only">{t('pricing.compare.title')}</caption>
          <thead>
            <tr>
              <th scope="col" className="sticky start-0 z-10 w-[180px] border-b border-soot bg-soot p-4 text-start text-[11px] font-bold uppercase tracking-wider text-brand-gold">
                {t('pricing.compare.feature')}
              </th>
              {plans.map((plan) => (
                <th
                  key={plan.id}
                  scope="col"
                  className={`border-b border-t-4 border-b-mist p-4 text-center align-top ${plan.featured ? 'border-t-brand-gold bg-gradient-to-b from-brand-gold-soft to-accent-soft' : 'border-t-eucalyptus bg-gradient-to-b from-accent-soft/60 to-plaster-surface'}`}
                >
                  <div className="flex flex-col items-center gap-1.5">
                    {plan.featured ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-brand-gold px-2.5 py-0.5 text-[10px] font-bold text-soot">
                        <Sparkles size={10} aria-hidden="true" />
                        {translateMessage(plan.badge || 'Recommended')}
                      </span>
                    ) : (
                      <span className="h-[20px]" aria-hidden="true" />
                    )}
                    <span className="text-base font-serif-display font-semibold text-soot-light">{translateMessage(plan.name)}</span>
                    {plan.price !== null && (
                      <span className="flex items-baseline gap-1 text-soot">
                        <PriceTag amount={plan.price} className="text-lg font-bold" />
                        <span className="text-[11px] font-medium text-moss">{translateMessage(plan.period)}</span>
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.id} className={row.emphasis ? 'bg-brand-gold-soft/40' : index % 2 === 1 ? 'bg-accent-soft/30' : ''}>
                <th scope="row" className={`sticky start-0 z-10 border-b border-mist p-4 text-start text-xs font-semibold text-soot sm:text-sm ${row.emphasis ? 'bg-brand-gold-soft' : index % 2 === 1 ? 'bg-mist-light' : 'bg-plaster-surface'}`}>
                  {t(`pricing.compare.rows.${row.id}` as never)}
                </th>
                {plans.map((plan) => (
                  <td key={plan.id} className={`border-b border-mist p-4 text-center align-middle ${plan.featured ? 'bg-brand-gold-soft/50' : ''}`}>
                    {renderCell(row.cells[plan.id], plan)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {hasUnlimited && <p className="mt-3 text-center text-[11px] text-moss">{t('pricing.compare.fairUse')}</p>}
    </section>
  );
}
