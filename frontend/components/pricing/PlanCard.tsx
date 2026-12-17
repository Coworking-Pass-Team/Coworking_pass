'use client';

import type { ReactNode } from 'react';
import { Check, CheckCircle2, Sparkles } from 'lucide-react';
import { useI18n } from '@/i18n';
import PriceTag from '@/components/ui/PriceTag';

export interface PlanItem {
  id: string;
  name: string;
  price: number | null;
  period: string;
  desc: string;
  features: string[];
  featured: boolean;
  tier?: string;
  badge?: string;
  cta?: string;
  level: number;
}

/** Brand colors per package (all from the theme tokens: navy, teal, gold). Class names are written out so Tailwind keeps them. */
const ACCENTS: Record<string, { bar: string; tick: string; chip: string; tint: string }> = {
  day: { bar: 'from-brand-teal to-eucalyptus', tick: 'bg-accent text-white', chip: 'bg-accent-soft text-eucalyptus-dark', tint: 'from-accent-soft/80' },
  monthly: { bar: 'from-soot to-soot-light', tick: 'bg-soot text-brand-gold', chip: 'bg-soot text-plaster', tint: 'from-mist-light' },
  yearly: { bar: 'from-brand-gold to-brand-gold-dark', tick: 'bg-brand-gold text-soot', chip: 'bg-brand-gold-soft text-brand-gold-dark', tint: 'from-brand-gold-soft' },
  team: { bar: 'from-brand-teal to-soot-light', tick: 'bg-accent text-white', chip: 'bg-accent-soft text-eucalyptus-dark', tint: 'from-accent-soft/80' },
  business: { bar: 'from-soot to-brand-gold', tick: 'bg-soot text-brand-gold', chip: 'bg-brand-gold-soft text-brand-gold-dark', tint: 'from-mist-light' },
};
const FALLBACK_ACCENT = ACCENTS.day;

const HIGHLIGHTS = 3;

interface PlanCardProps {
  plan: PlanItem;
  isCurrent: boolean;
  /** Classes of the call-to-action button and its content, decided by the page (upgrade, switch, manage ...) */
  ctaClassName: string;
  ctaContent: ReactNode;
  onSelect: () => void;
}

/**
 * A package card. By default it shows only the name, a one-line description, the price, three highlights and the button.
 * The full list of inclusions lives in the comparison table below the cards.
 */
export default function PlanCard({ plan, isCurrent, ctaClassName, ctaContent, onSelect }: PlanCardProps) {
  const { t, translateMessage } = useI18n();
  const accent = ACCENTS[plan.id] ?? FALLBACK_ACCENT;
  const highlights = plan.features.slice(0, HIGHLIGHTS);

  return (
    <div className="group relative">
      <article
        className={`relative flex h-full flex-col overflow-hidden rounded-3xl bg-gradient-to-b ${accent.tint} to-plaster-surface to-60% transition-all duration-300 md:group-hover:-translate-y-1 md:group-hover:shadow-float ${
          isCurrent
            ? 'border-2 border-eucalyptus shadow-glow'
            : plan.featured
            ? 'border-2 border-brand-gold shadow-glow'
            : 'border border-eucalyptus/25 shadow-xs md:group-hover:border-eucalyptus'
        }`}
      >
        <div aria-hidden="true" className={`h-1.5 w-full bg-gradient-to-r ${accent.bar}`} />

        <div className="flex flex-1 flex-col p-6 sm:p-7">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div className="min-w-0">
              {plan.tier && <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-eucalyptus-dark">{translateMessage(plan.tier)}</span>}
              <h2 className="text-2xl font-serif-display font-semibold text-soot">{translateMessage(plan.name)}</h2>
            </div>
            {isCurrent ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-accent-soft px-2.5 py-1 text-[11px] font-bold text-eucalyptus-dark">
                <CheckCircle2 size={12} aria-hidden="true" />
                {t('pricing.yourCurrent')}
              </span>
            ) : plan.featured ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-gold px-2.5 py-1 text-[11px] font-bold text-soot">
                <Sparkles size={11} aria-hidden="true" />
                {translateMessage(plan.badge || 'Recommended')}
              </span>
            ) : null}
          </div>

          <p className="mb-5 line-clamp-2 text-xs leading-relaxed text-moss">{translateMessage(plan.desc)}</p>

          <div className="mb-5">
            {plan.price !== null ? (
              <>
                <div className="flex items-baseline gap-1.5">
                  <PriceTag amount={plan.price} className="text-4xl font-serif-display font-semibold tracking-tight text-soot-light" />
                  <span className="text-xs font-medium text-moss">{translateMessage(plan.period)}</span>
                </div>
                <span className="mt-1 block text-[10px] text-moss">{t('pricing.includesVat')}</span>
              </>
            ) : (
              <div className="text-2xl font-serif-display text-soot">{t('pricing.customQuote')}</div>
            )}
          </div>

          <ul className="mb-5 space-y-2.5">
            {highlights.map((f) => (
              <li key={f} className="flex items-start gap-2.5 text-xs font-medium text-soot sm:text-sm">
                <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${accent.tick}`}>
                  <Check size={10} className="stroke-[3]" aria-hidden="true" />
                </span>
                <span className="leading-snug">{translateMessage(f)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-auto space-y-3">
            <button type="button" onClick={onSelect} className={ctaClassName}>
              {ctaContent}
            </button>
          </div>
        </div>
      </article>

    </div>
  );
}
