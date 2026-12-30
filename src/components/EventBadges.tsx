'use client';

import { useTranslation } from 'react-i18next';

type EventStatus = 'funding' | 'funded' | 'ongoing' | 'ended';

const STATUS_STYLES: Record<'solid' | 'translucent', Record<EventStatus, string>> = {
  solid: {
    funding: 'bg-orange-500',
    funded: 'bg-gray-500',
    ongoing: 'bg-[#43c5f5]',
    ended: 'bg-gray-700',
  },
  translucent: {
    funding: 'bg-orange-500/90',
    funded: 'bg-gray-500/90',
    ongoing: 'bg-[#43c5f5]/90',
    ended: 'bg-gray-700/90',
  },
};

const STATUS_LABEL_KEYS: Record<EventStatus, string> = {
  funding: 'event.funding',
  funded: 'event.funded',
  ongoing: 'event.ongoing',
  ended: 'event.ended',
};

interface EventBadgesProps {
  type?: string;
  color: string;
  status?: string;
  size?: 'sm' | 'md';
  translucent?: boolean;
  className?: string;
}

export default function EventBadges({
  type,
  color,
  status,
  size = 'md',
  translucent = false,
  className = '',
}: EventBadgesProps) {
  const { t } = useTranslation();

  const statusKey = status && status in STATUS_LABEL_KEYS ? (status as EventStatus) : null;
  if (!type && !statusKey) return null;

  const paddingClass = size === 'sm' ? 'px-2 py-1' : 'px-3 py-1';
  const surfaceClass = translucent ? 'backdrop-blur-sm shadow-sm' : '';
  const baseBadgeClass = `inline-block ${paddingClass} text-[10px] sm:text-xs font-bold text-white rounded-full ${surfaceClass}`;
  const statusPalette = translucent ? STATUS_STYLES.translucent : STATUS_STYLES.solid;

  return (
    <div className={`flex gap-1.5 ${className}`.trim()}>
      {type && (
        <span className={`${baseBadgeClass} ${color}`.trim()}>
          {t(`event_type.${type}`, { defaultValue: type })}
        </span>
      )}
      {statusKey && (
        <span className={`${baseBadgeClass} ${statusPalette[statusKey]}`.trim()}>
          {t(STATUS_LABEL_KEYS[statusKey])}
        </span>
      )}
    </div>
  );
}
