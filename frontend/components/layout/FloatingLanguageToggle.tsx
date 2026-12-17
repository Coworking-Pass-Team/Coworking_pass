'use client';

import { useI18n } from '@/i18n';

/**
 * The one language switch of the site: a single compact button fixed to the bottom-right corner of the screen.
 * It shows the language you would switch to (عربي while reading English, EN while reading Arabic).
 * "right" is the physical right edge in both directions, as the corner is fixed regardless of the text direction.
 */
export default function FloatingLanguageToggle() {
  const { lang, setLang, t } = useI18n();
  const toArabic = lang === 'en';
  return (
    <button
      type="button"
      onClick={() => setLang(toArabic ? 'ar' : 'en')}
      aria-label={toArabic ? t('lang.toggleToArabic') : t('lang.toggleToEnglish')}
      title={toArabic ? t('lang.toggleToArabic') : t('lang.toggleToEnglish')}
      data-testid="language-toggle"
      className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 inline-flex h-11 min-w-11 items-center justify-center rounded-full bg-gradient-to-br from-soot to-soot-light px-4 text-sm font-bold text-brand-gold shadow-float ring-2 ring-brand-gold transition-all duration-200 hover:from-eucalyptus-dark hover:to-accent hover:text-white hover:ring-brand-gold-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 active:scale-95 cursor-pointer"
    >
      <span dir={toArabic ? 'rtl' : 'ltr'} className={toArabic ? 'text-base leading-none' : 'tracking-wide'}>
        {toArabic ? 'عربي' : 'EN'}
      </span>
    </button>
  );
}
