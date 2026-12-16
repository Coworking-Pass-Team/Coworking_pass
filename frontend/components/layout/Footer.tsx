'use client';

import { Mail, MapPin } from 'lucide-react';
import { useI18n, type TranslationKey } from '@/i18n';
import { useSpaceText } from '@/i18n/space-text';
import LogoImage from './Logo';
import { useApp } from '@/app/store';
import type { Screen } from '@/types';

const CONTACT_EMAIL = 'info@muttakasa.com';
const CITIES = ['Riyadh', 'Jeddah', 'Makkah', 'Khobar', 'Madinah'] as const;

/*
 * Two footers, neither repeating the sticky header or the portal sidebar:
 *  - Guests get a dark marketplace footer: brand & trust, Explore by city, Partners & support, and a legal bar.
 *  - Signed-in members get a quiet single-row utility footer (copyright, support, legal, email).
 * Both pad their end edge on the physical right, where the floating language button sits in either direction.
 */

const darkLink =
  'rounded-md text-sm text-white/75 underline-offset-4 transition-colors hover:text-white hover:underline focus:outline-none focus-visible:text-white focus-visible:ring-2 focus-visible:ring-brand-gold/70';

function GuestFooter() {
  const { t } = useI18n();
  const st = useSpaceText();
  const { navigate } = useApp();
  const year = new Date().getFullYear();

  const partnerLinks: Array<{ label: TranslationKey; screen: Screen }> = [
    { label: 'footer.listYourSpace', screen: 'choose-type' },
    { label: 'footer.supportDesk', screen: 'contact' },
    { label: 'footer.createAccount', screen: 'signup' },
  ];

  return (
    <footer className="mt-auto w-full overflow-hidden bg-soot text-white">
      <div aria-hidden="true" className="h-px w-full bg-gradient-to-r from-transparent via-eucalyptus/80 to-transparent" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 py-12 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)] md:gap-12">
          {/* Brand & trust */}
          <div className="min-w-0 space-y-4">
            <button
              type="button"
              onClick={() => navigate('landing')}
              className="flex items-center gap-3 rounded-xl text-start focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold/70"
              title={t('nav.goHome')}
              aria-label={t('nav.homeAria')}
            >
              <span className="inline-flex items-center justify-center rounded-xl bg-white p-1.5 shadow-sm ring-1 ring-white/20">
                <LogoImage className="!h-8 sm:!h-8" />
              </span>
              <span className="text-xl font-semibold text-white">{t('common.appName')}</span>
            </button>
            <p className="max-w-sm text-sm leading-relaxed text-white/70">{t('footer.tagline')}</p>
            <a href={`mailto:${CONTACT_EMAIL}`} dir="ltr" className={`${darkLink} inline-flex items-center gap-2`}>
              <Mail size={15} className="text-[#8FD9CF]" aria-hidden="true" />
              <span>{CONTACT_EMAIL}</span>
            </a>
            <p className="flex items-center gap-2 text-xs text-white/60">
              <span className="flag-emoji" aria-hidden="true">🇸🇦</span>
              <span>{t('footer.madeInSaudi')}</span>
            </p>
          </div>

          {/* Explore by city */}
          <nav aria-label={t('footer.exploreByCity')} className="min-w-0">
            <h2 className="mb-4 text-xs font-semibold text-[#8FD9CF]">{t('footer.exploreByCity')}</h2>
            <ul className="space-y-2.5">
              {CITIES.map((city) => (
                <li key={city}>
                  <button type="button" onClick={() => navigate('browse', { city })} className={`${darkLink} inline-flex items-center gap-2`}>
                    <MapPin size={13} className="text-white/35" aria-hidden="true" />
                    <span>{st.cityName(city)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Partners & support */}
          <nav aria-label={t('footer.partnersSupport')} className="min-w-0">
            <h2 className="mb-4 text-xs font-semibold text-[#8FD9CF]">{t('footer.partnersSupport')}</h2>
            <ul className="space-y-2.5">
              {partnerLinks.map((l) => (
                <li key={l.label}>
                  <button type="button" onClick={() => navigate(l.screen)} className={darkLink}>
                    {t(l.label)}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Legal bar; the end padding keeps the floating language button (bottom-right) clear */}
        <div className="flex flex-col gap-3 border-t border-white/10 pt-6 pb-20 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between sm:pb-6 sm:pr-16 2xl:pr-0">
          <p>{t('footer.copyright', { year })}</p>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <li>
              <button type="button" onClick={() => navigate('privacy-policy')} className={`${darkLink} !text-xs`}>
                {t('footer.privacy')}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('terms-of-service')} className={`${darkLink} !text-xs`}>
                {t('footer.terms')}
              </button>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

function AppFooter() {
  const { t } = useI18n();
  const { navigate, currentUser } = useApp();
  const year = new Date().getFullYear();
  const isAdmin = currentUser?.role === 'admin';

  const links: Array<{ label: TranslationKey; screen: Screen }> = [
    { label: 'footer.supportTickets', screen: isAdmin ? 'admin-support' : 'my-tickets' },
    ...(isAdmin ? [] : [{ label: 'footer.contactSupport' as TranslationKey, screen: 'contact' as Screen }]),
    { label: 'footer.privacy', screen: 'privacy-policy' },
    { label: 'footer.terms', screen: 'terms-of-service' },
  ];
  const quiet =
    'rounded-md text-xs font-medium text-moss transition-colors hover:text-soot focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]';

  return (
    <footer className="mt-auto w-full border-t border-soot/[0.08] bg-white/70">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 pt-5 pb-20 sm:pb-5 sm:pr-20 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2.5 text-xs text-moss">
          <span className="inline-flex items-center justify-center rounded-lg bg-white p-1 ring-1 ring-soot/10">
            <LogoImage className="!h-5 sm:!h-5" />
          </span>
          <span>{t('footer.copyright', { year })}</span>
          <span className="flag-emoji" aria-label={t('footer.madeInSaudi')} role="img">🇸🇦</span>
        </div>
        <nav aria-label={t('footer.quickLinks')}>
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {links.map((l) => (
              <li key={l.label}>
                <button type="button" onClick={() => navigate(l.screen)} className={quiet}>
                  {t(l.label)}
                </button>
              </li>
            ))}
            <li>
              <a href={`mailto:${CONTACT_EMAIL}`} dir="ltr" className={quiet}>
                {CONTACT_EMAIL}
              </a>
            </li>
          </ul>
        </nav>
      </div>
      </div>
    </footer>
  );
}

export default function Footer() {
  const { currentUser } = useApp();
  return currentUser ? <AppFooter /> : <GuestFooter />;
}
