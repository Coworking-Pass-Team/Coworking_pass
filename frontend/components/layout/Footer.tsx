'use client';

import { useI18n, type TranslationKey } from '@/i18n';
import LogoImage from './Logo';
import { useApp } from '@/app/store';
import type { Screen } from '@/types';

type FooterLink = { label: TranslationKey; screen: Screen };

/**
 * Four essential destinations per account state. Legal pages and support live only in the bottom bar, so nothing
 * is repeated between the two rows.
 */
const LINKS: Record<'guest' | 'individual' | 'organization' | 'provider' | 'admin', FooterLink[]> = {
  guest: [
    { label: 'nav.browseSpaces', screen: 'browse' },
    { label: 'footer.plansPricing', screen: 'pricing' },
    { label: 'footer.listYourSpace', screen: 'choose-type' },
    { label: 'footer.memberLogin', screen: 'login' },
  ],
  individual: [
    { label: 'footer.memberDashboard', screen: 'ind-dashboard' },
    { label: 'footer.browseWorkspaces', screen: 'browse' },
    { label: 'footer.myActiveBookings', screen: 'my-bookings' },
    { label: 'footer.myProfile', screen: 'ind-profile' },
  ],
  organization: [
    { label: 'footer.companyDashboard', screen: 'org-dashboard' },
    { label: 'nav.browseSpaces', screen: 'browse' },
    { label: 'footer.teamBookings', screen: 'team-bookings' },
    { label: 'footer.teamMembers', screen: 'company-team' },
  ],
  provider: [
    { label: 'footer.providerDashboard', screen: 'provider-dashboard' },
    { label: 'footer.myListedSpaces', screen: 'provider-spaces' },
    { label: 'footer.reservations', screen: 'provider-bookings' },
    { label: 'footer.partnerProfile', screen: 'provider-profile' },
  ],
  admin: [
    { label: 'footer.controlPanel', screen: 'admin-dashboard' },
    { label: 'footer.manageVenues', screen: 'admin-spaces' },
    { label: 'footer.manageUsers', screen: 'admin-users' },
    { label: 'footer.globalReports', screen: 'admin-reports' },
  ],
};

const LEGAL: FooterLink[] = [
  { label: 'footer.privacy', screen: 'privacy-policy' },
  { label: 'footer.terms', screen: 'terms-of-service' },
  { label: 'footer.support', screen: 'contact' },
];

const linkClass =
  'rounded-md text-sm text-white/80 underline-offset-4 transition-colors hover:text-white hover:underline focus:outline-none focus-visible:text-white focus-visible:ring-2 focus-visible:ring-brand-gold/70';

export default function Footer() {
  const { t } = useI18n();
  const { navigate, currentUser } = useApp();

  const role = currentUser?.role;
  const links = LINKS[role && role in LINKS ? (role as keyof typeof LINKS) : 'guest'];

  return (
    <footer className="mt-auto w-full overflow-hidden bg-soot text-white">
      {/* A thin teal rule ties the footer to the brand accent */}
      <div aria-hidden="true" className="h-px w-full bg-gradient-to-r from-transparent via-eucalyptus/70 to-transparent" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 py-10 md:flex-row md:items-center md:justify-between md:gap-12">
          {/* Brand lockup + one-line tagline */}
          <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
            <button
              type="button"
              onClick={() => navigate('landing')}
              className="group flex shrink-0 items-center gap-3 rounded-xl text-start focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold/70"
              title={t('nav.goHome')}
              aria-label={t('nav.homeAria')}
            >
              <span className="inline-flex items-center justify-center rounded-xl bg-white p-1.5 shadow-sm ring-1 ring-white/20">
                <LogoImage className="!h-8 sm:!h-8" />
              </span>
              <span className="text-xl font-semibold text-white">{t('common.appName')}</span>
            </button>
            <span aria-hidden="true" className="hidden h-8 w-px bg-white/15 sm:block" />
            <p className="max-w-md text-sm leading-relaxed text-white/75">{t('footer.tagline')}</p>
          </div>

          {/* Essential navigation for the current account */}
          <nav aria-label={t('footer.quickLinks')}>
            <ul className="grid grid-cols-2 gap-x-8 gap-y-3 sm:flex sm:flex-wrap sm:items-center sm:gap-x-7">
              {links.map((l) => (
                <li key={l.label}>
                  <button type="button" onClick={() => navigate(l.screen)} className={linkClass}>
                    {t(l.label)}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Bottom bar (padded on the right so the floating language toggle never covers it) */}
        <div className="flex flex-col-reverse gap-4 border-t border-white/10 pt-6 pb-20 sm:pb-6 sm:pr-14 2xl:pr-0 text-xs text-white/70 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <p>{t('footer.rights', { year: new Date().getFullYear() })}</p>
            <span aria-hidden="true" className="hidden text-white/30 sm:inline">·</span>
            <span className="inline-flex items-center gap-1.5 text-white/70">
              <span className="flag-emoji" aria-hidden="true">🇸🇦</span>
              <span>{t('footer.madeInSaudi')}</span>
            </span>
          </div>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {LEGAL.map((l) => (
              <li key={l.label}>
                <button type="button" onClick={() => navigate(l.screen)} className={`${linkClass} !text-xs font-medium`}>
                  {t(l.label)}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
