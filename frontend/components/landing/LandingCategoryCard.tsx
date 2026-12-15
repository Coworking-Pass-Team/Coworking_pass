'use client';

import { useI18n } from '@/i18n';
import Link from 'next/link';
import { ArrowRight, Building2, Presentation, Clapperboard } from 'lucide-react';
import { useApp } from '@/app/store';
import { SpaceCategory } from '@/types';

interface LandingCategoryCardProps {
  category: SpaceCategory;
  count: number;
}

export default function LandingCategoryCard({
  category,
  count,
}: LandingCategoryCardProps) {
  const { navigate } = useApp();
  const { t } = useI18n();
  // Copy comes from the localization dictionary (English / Arabic), keyed by category
  const title = t(`landing.category.${category}.title` as const);
  const description = t(`landing.category.${category}.desc` as const);

  const handleClick = () => {
    if (typeof navigate === 'function') {
      navigate('browse', { category });
    }
  };

  const getIcon = () => {
    switch (category) {
      case 'office':
        return (
          <div className="w-12 h-12 rounded-2xl bg-accent text-white flex items-center justify-center mb-5 shadow-xs group-hover:bg-eucalyptus-dark transition-colors">
            <Building2 size={24} />
          </div>
        );
      case 'hall':
        return (
          <div className="w-12 h-12 rounded-2xl bg-soot text-brand-gold flex items-center justify-center mb-5 shadow-xs group-hover:bg-soot-light transition-colors">
            <Presentation size={24} />
          </div>
        );
      case 'theater':
        return (
          <div className="w-12 h-12 rounded-2xl bg-brand-gold text-soot flex items-center justify-center mb-5 shadow-xs group-hover:bg-brand-gold-dark group-hover:text-white transition-colors">
            <Clapperboard size={24} />
          </div>
        );
    }
  };

  return (
    <Link
      href={`/spaces?category=${category}`}
      onClick={handleClick}
      className="p-6 rounded-3xl bg-gradient-to-b from-accent-soft/60 to-plaster-surface border border-eucalyptus/25 hover:border-eucalyptus shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer group flex flex-col justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-eucalyptus"
      aria-label={t('landing.categoryAria', { title, count })}
    >
      <div>
        {getIcon()}
        <div className="flex items-center justify-between mb-1.5">
          <h3 className="text-xl font-semibold text-soot font-serif-display">{title}</h3>
          <span className="text-xs font-bold text-eucalyptus-dark bg-accent-soft border border-eucalyptus/25 px-2.5 py-0.5 rounded-full">
            {t('landing.categoryAvailable', { count })}
          </span>
        </div>
        <p className="text-xs text-soot-light leading-relaxed mb-4">
          {description}
        </p>
      </div>
      <div className="flex items-center gap-1.5 text-xs font-semibold text-eucalyptus-dark group-hover:text-brand-gold-dark transition-colors pt-3 border-t border-eucalyptus/25">
        <span>{t('landing.categoryBrowse', { title })}</span>
        <ArrowRight size={14} className="group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
      </div>
    </Link>
  );
}
