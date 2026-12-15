'use client';

import { useId, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useI18n } from '@/i18n';
import ar from '@/i18n/ar.json';
import en from '@/i18n/en.json';

/**
 * Frequently asked questions grouped into categories: a row of category tabs (plus "All") filters the list, and each
 * question is an accordion that opens one at a time. Texts come from landing.faq.categories in both languages.
 */
export default function FaqBrowser() {
  const { t, lang } = useI18n();
  const categories = (lang === 'ar' ? ar : en).landing.faq.categories;
  const [active, setActive] = useState<string>('all');
  const [openKey, setOpenKey] = useState<string | null>(null);
  const baseId = useId();
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const tabs = [{ id: 'all', title: t('landing.faq.allCategories'), count: categories.reduce((n, c) => n + c.items.length, 0) }, ...categories.map((c) => ({ id: c.id, title: c.title, count: c.items.length }))];
  const visible = categories.filter((c) => active === 'all' || c.id === active);

  const select = (id: string) => {
    setActive(id);
    setOpenKey(null);
  };

  // Arrow keys move between tabs (the next/previous follow the reading direction of the page)
  const onTabKeyDown = (e: React.KeyboardEvent, index: number) => {
    const rtl = lang === 'ar';
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const backward = rtl ? 'ArrowRight' : 'ArrowLeft';
    let next = -1;
    if (e.key === forward) next = (index + 1) % tabs.length;
    else if (e.key === backward) next = (index - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    if (next >= 0) {
      e.preventDefault();
      select(tabs[next].id);
      tabRefs.current[tabs[next].id]?.focus();
    }
  };

  return (
    <div>
      <div
        role="tablist"
        aria-label={t('landing.faq.categoriesLabel')}
        className="-mx-1 mb-5 flex gap-2 overflow-x-auto px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {tabs.map((tab, index) => {
          const selected = active === tab.id;
          return (
            <button
              key={tab.id}
              ref={(el) => { tabRefs.current[tab.id] = el; }}
              id={`${baseId}-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${baseId}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => select(tab.id)}
              onKeyDown={(e) => onTabKeyDown(e, index)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eucalyptus sm:text-sm ${
                selected
                  ? 'border-soot bg-gradient-to-br from-soot to-soot-light text-plaster shadow-ambient'
                  : 'border-eucalyptus/30 bg-accent-soft/60 text-eucalyptus-dark hover:border-eucalyptus hover:bg-accent-soft hover:text-soot'
              }`}
            >
              <span>{tab.title}</span>
              <span className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none ${selected ? 'bg-brand-gold text-soot' : 'bg-plaster-surface text-eucalyptus-dark'}`}>{tab.count}</span>
            </button>
          );
        })}
      </div>

      <div id={`${baseId}-panel`} role="tabpanel" aria-labelledby={`${baseId}-tab-${active}`} className="space-y-6 text-start">
        {visible.map((category) => (
          <section key={category.id} aria-labelledby={`${baseId}-heading-${category.id}`}>
            {active === 'all' && (
              <h3 id={`${baseId}-heading-${category.id}`} className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-eucalyptus-dark">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand-gold" />
                {category.title}
              </h3>
            )}
            <div className="space-y-3">
              {category.items.map((item, index) => {
                const key = `${category.id}-${index}`;
                const isOpen = openKey === key;
                return (
                  <div key={key} className={`rounded-2xl border transition-all duration-200 ${isOpen ? 'border-eucalyptus border-s-4 border-s-brand-gold bg-plaster-surface shadow-ambient' : 'border-eucalyptus/20 border-s-4 border-s-eucalyptus/40 bg-accent-soft/40 hover:bg-accent-soft/80'}`}>
                    <h4>
                      <button
                        id={`${baseId}-q-${key}`}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`${baseId}-a-${key}`}
                        onClick={() => setOpenKey(isOpen ? null : key)}
                        className="flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl p-5 text-start font-medium text-soot focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eucalyptus sm:p-6"
                      >
                        <span className="font-serif-display text-base sm:text-lg">{item.q}</span>
                        <ChevronDown aria-hidden="true" size={18} className={`box-content shrink-0 rounded-full p-1 transition-all duration-300 ${isOpen ? 'rotate-180 bg-brand-gold-soft text-brand-gold-dark' : 'bg-plaster-surface text-eucalyptus-dark'}`} />
                      </button>
                    </h4>
                    <div
                      id={`${baseId}-a-${key}`}
                      role="region"
                      aria-labelledby={`${baseId}-q-${key}`}
                      className={`grid transition-[grid-template-rows] duration-300 ease-out ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                    >
                      <div className="overflow-hidden">
                        <p className="mx-5 border-t border-eucalyptus/25 pb-6 pt-3 text-xs leading-relaxed text-soot-light sm:mx-6 sm:text-sm">{item.a}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
