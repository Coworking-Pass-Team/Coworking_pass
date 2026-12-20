'use client';

import { useI18n } from '@/i18n';
import { Heart, MapPin, Star, Users, Check, Navigation } from 'lucide-react';
import { Space, BookingPlan, getEffectiveSpacePrice, isHourlyAllowed, formatDistance } from '@/types';
import { useApp } from '@/app/store';
import { useSpaceText } from '@/i18n/space-text';

interface SpaceCardProps {
  space: Space;
  distance?: number | null;
  onSelect: (space: Space) => void;
}

export default function SpaceCard({ space, distance, onSelect }: SpaceCardProps) {
  const { t } = useI18n();
  const st = useSpaceText();
  const { favorites, toggleFavorite, currentUser, getSpaceCrowding } = useApp();
  const isFav = favorites.includes(space.id) || (space.name ? favorites.includes(space.name) : false);
  const userTier = (currentUser?.membershipTier || '').toLowerCase();
  const isHourlySpace = isHourlyAllowed(space);
  const userPlan: BookingPlan = isHourlySpace
    ? 'hourly'
    : userTier.includes('yearly') || userTier.includes('enterprise') || userTier.includes('all-access')
    ? 'yearly'
    : userTier.includes('monthly') || userTier.includes('pro')
    ? 'monthly'
    : 'daily';

  const planInfo = getEffectiveSpacePrice(currentUser, space, userPlan);

  // Live crowding calculation connected to QR code check-in scans
  const crowding = getSpaceCrowding ? getSpaceCrowding(space) : {
    scannedCount: 0,
    totalCapacity: space.totalCapacity || 30,
    availableCapacity: space.availableCapacity ?? 15,
    occupiedSeats: (space.totalCapacity || 30) - (space.availableCapacity ?? 15),
    occupancyPercentage: 50,
    level: 'Moderate' as const,
    badgeClass: 'bg-amber-100/90 text-amber-900 border-amber-200/90',
    barColor: 'bg-[#C0720E]',
    textColor: 'text-[#C0720E]',
    trackColor: 'bg-[#EAF2F4]',
  };

  const isAlmostFull = crowding.availableCapacity > 0 && crowding.availableCapacity <= 5;
  const isFullyBooked = crowding.availableCapacity === 0 || crowding.level === 'Busy';

  const availability = isFullyBooked
    ? { label: t('space.limited'), badgeClass: 'bg-soot/80 text-white border-white/10 backdrop-blur-md font-semibold' }
    : isAlmostFull
    ? { label: t('space.limited'), badgeClass: 'bg-amber-100/90 text-amber-900 border-amber-200/90 backdrop-blur-md font-semibold' }
    : { label: t('space.available'), badgeClass: 'bg-white/85 text-soot border-white/40 backdrop-blur-xl font-medium' };

  const formattedDist = distance !== undefined && distance !== null && !isNaN(distance)
    ? formatDistance(distance)
    : '';

  const amenitiesList = Array.isArray(space.amenities) ? space.amenities : [];

  return (
    <div
      className="bg-white rounded-[1.5rem] p-2.5 shadow-xs hover:shadow-float hover:-translate-y-1.5 transition-all duration-300 cursor-pointer group border border-soot/[0.08] flex flex-col justify-between active:scale-[0.99] w-full"
      onClick={() => onSelect(space)}
    >
      {/* Image Thumbnail */}
      <div className="relative overflow-hidden aspect-[4/3] rounded-[20px] bg-plaster-dark">
        <img
          src={space.images?.[0] ? space.images[0] : 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80'}
          alt={st.name(space) || 'Workspace'}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-soot/50 via-transparent to-transparent" />

        {/* Top-left Status Badge */}
        <div className="absolute top-3.5 start-3.5 flex items-center gap-1.5 flex-wrap max-w-[85%]">
          <span className={`inline-flex items-center gap-1 h-7 px-2.5 rounded-full text-xs border shadow-xs backdrop-blur-xl ${availability.badgeClass}`}>
            {availability.label}
          </span>
        </div>

        {/* Top-right Favorite Button */}
        {currentUser && (
          <button
            type="button"
            aria-label={t('spaceDetails.saveSpace')}
            aria-pressed={isFav}
            className="absolute top-3 end-3 w-9 h-9 rounded-full bg-white/90 hover:bg-white backdrop-blur-sm flex items-center justify-center shadow-xs transition-transform active:scale-90 cursor-pointer"
            onClick={e => {
              e.stopPropagation();
              toggleFavorite(space.id);
            }}
          >
            <Heart
              size={15}
              fill={isFav ? '#18867D' : 'none'}
              stroke={isFav ? '#18867D' : '#132B47'}
              className="transition-colors"
            />
          </button>
        )}

        {/* Bottom-left Rating Overlay */}
        {(space.reviewCount ?? 0) > 0 && (
          <div className="absolute bottom-3 start-3 inline-flex items-center gap-1 h-7 px-2.5 rounded-full bg-soot text-white text-xs font-semibold">
            <Star size={12} fill="#FDB813" stroke="#FDB813" />
            <span>{space.rating}</span>
            <span className="opacity-80">({space.reviewCount})</span>
          </div>
        )}
      </div>

      {/* Card Details */}
      <div className="px-2.5 pt-4 pb-2 flex-1 flex flex-col justify-between">
        <div>
          {/* Title and Price */}
          <div className="flex items-start justify-between gap-2.5 mb-1.5">
            <h3 className="font-semibold text-soot text-base sm:text-[17px] leading-snug group-hover:text-accent transition-colors line-clamp-1 flex-1 min-w-0">
              {st.name(space)}
            </h3>
            <div className="text-end shrink-0">
              {planInfo.isCovered ? (
                <span className="inline-flex items-center gap-1 h-7 px-2.5 rounded-full bg-accent-soft text-accent font-semibold text-xs whitespace-nowrap">
                  <Check size={12} strokeWidth={2.4} className="shrink-0" />
                  <span>{t('space.included')}</span>
                </span>
              ) : planInfo.hasDiscount ? (
                <div>
                  <div className="text-soot font-bold text-xs sm:text-sm">{t('common.sar')} {planInfo.effectivePrice}</div>
                  <div className="text-moss text-[10px] font-medium font-mono">{t('space.percentOff', { percent: planInfo.discountPercentage ?? 0 })}</div>
                  <div className="text-moss text-[10px]">{isHourlySpace ? t('space.perHour') : t('space.perDay')}</div>
                </div>
              ) : (
                <>
                  {/* Safe price extraction */}
                  <div className="text-soot font-bold text-xs sm:text-sm">
                    {t('common.sar')} {isHourlySpace ? (space.pricing?.hourly ?? (space.pricing?.daily ? Math.round(space.pricing.daily / 4) : 150)) : (space.pricing?.daily ?? 0)}
                  </div>
                  <div className="text-moss text-[10px] sm:text-[11px] font-normal block -mt-0.5">
                    {isHourlySpace ? t('space.perHour') : t('space.perDay')}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Location and Distance */}
          <div className="flex items-center gap-3 text-moss text-xs mb-3 flex-wrap">
            <div className="flex items-center gap-1 truncate">
              <MapPin size={12} className="shrink-0 text-moss" />
              <span className="truncate">{st.city(space)}</span>
            </div>
            {formattedDist && (
              <div className="flex items-center gap-1 text-moss text-xs">
                <Navigation size={11} className="shrink-0 text-moss" />
                <span>{formattedDist}</span>
              </div>
            )}
          </div>

          {/* Amenities Chips (تمت الحماية باستخدام amenitiesList) */}
          <div className="flex items-center gap-1.5 flex-wrap mb-3.5">
            {amenitiesList.slice(0, 3).map(a => (
              <span
                key={typeof a === 'string' ? a : (a as any)?.name}
                className="text-[11px] px-2.5 py-1 rounded-full bg-plaster-dark text-soot-light font-medium"
              >
                {st.amenity(typeof a === 'string' ? a : (a as any)?.name)}
              </span>
            ))}
            {amenitiesList.length > 3 && (
              <span className="text-[11px] px-2 py-1 rounded-full bg-plaster-dark text-moss font-medium">
                +{amenitiesList.length - 3}
              </span>
            )}
          </div>

          {/* Available Capacity */}
          <div className="flex items-center gap-1.5 text-xs text-moss mb-3">
            <Users size={13} className="text-moss shrink-0" />
            <span>{t('space.seatsAvailable', { available: crowding.availableCapacity, total: crowding.totalCapacity })}</span>
          </div>
        </div>

        {/* Crowding Indicator Progress Bar Matching Screenshot */}
        <div className="space-y-1.5 pt-3 border-t border-soot/[0.08]">
          <div className="flex items-center justify-between text-xs">
            <span className="text-moss font-normal">{t('space.capacity')}</span>
            <span className={`font-semibold text-xs ${crowding.textColor}`}>
              {t(('crowding.' + crowding.level) as never)}
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-soot/[0.1] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${crowding.barColor}`}
              style={{
                width: `${
                  crowding.level === 'Busy'
                    ? 100
                    : Math.min(100, Math.max(10, crowding.occupancyPercentage))
                }%`,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
