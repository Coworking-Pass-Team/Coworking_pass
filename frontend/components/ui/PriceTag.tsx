'use client';

import { useI18n } from '@/i18n';
import SarSymbol from '@/components/ui/SarSymbol';

/**
 * An amount in Saudi riyals: the riyal symbol followed by the figure. The pair always reads symbol-then-number
 * (the figure stays left-to-right), so spacing is identical in Arabic and English pages. Screen readers hear
 * "1,500 Saudi riyals" instead of a bare symbol.
 */
export default function PriceTag({ amount, decimals, className = '' }: { amount: number; decimals?: number; className?: string }) {
  const { t } = useI18n();
  const figure = decimals === undefined ? amount.toLocaleString('en-US') : amount.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return (
    <span dir="ltr" role="text" aria-label={t('common.sarAmount', { amount: figure })} className={`inline-flex items-center gap-[0.22em] whitespace-nowrap ${className}`}>
      <SarSymbol className="text-[0.8em]" />
      <span aria-hidden="true">{figure}</span>
    </span>
  );
}
