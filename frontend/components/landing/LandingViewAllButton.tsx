'use client';

import { useI18n } from '@/i18n';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useApp } from '@/app/store';

export default function LandingViewAllButton({ isMobile = false }: { isMobile?: boolean }) {
  const { t } = useI18n();
  const { navigate } = useApp();

  const handleClick = () => {
    if (typeof navigate === 'function') {
      navigate('browse');
    }
  };

  if (isMobile) {
    return (
      <Link
        href="/spaces"
        onClick={handleClick}
        className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl border border-eucalyptus/40 bg-accent-soft text-eucalyptus-dark font-semibold text-sm hover:bg-accent hover:text-white transition-colors"
      >
        {t('landing.viewAllSpaces')}
      </Link>
    );
  }

  return (
    <Link
      href="/spaces"
      onClick={handleClick}
      className="hidden sm:flex items-center gap-2 text-sm font-semibold text-eucalyptus-dark hover:text-brand-gold-dark focus-visible:ring-2 focus-visible:ring-eucalyptus rounded-lg px-2 py-1 transition-colors duration-200"
    >
      {t('landing.viewAll')} <ArrowRight size={15} />
    </Link>
  );
}
