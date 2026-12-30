'use client';

import type { ToolbarProps, EventProps } from 'react-big-calendar';
import { format } from 'date-fns';
import { useTranslation } from 'react-i18next';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import type { VtuberEvent } from '@/types/Event';

export const CustomToolbar: React.FC<ToolbarProps<VtuberEvent, object>> = (toolbar) => {
  const { t } = useTranslation();
  const goToBack = () => {
    toolbar.onNavigate('PREV');
  };
  const goToNext = () => {
    toolbar.onNavigate('NEXT');
  };
  const goToCurrent = () => {
    toolbar.onNavigate('TODAY');
  };

  return (
    <div className="flex justify-between items-center mb-6">
      <div className="flex space-x-2">
        <button
          onClick={goToCurrent}
          className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-700 rounded-md hover:bg-gray-50 dark:hover:bg-gray-800 transition"
        >
          {t('calendar.today')}
        </button>
        <div className="flex rounded-md shadow-sm">
          <button
            onClick={goToBack}
            className="px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-700 rounded-l-md hover:bg-gray-50 dark:hover:bg-gray-800 transition"
          >
            &lt;
          </button>
          <button
            onClick={goToNext}
            className="px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-700 rounded-r-md hover:bg-gray-50 dark:hover:bg-gray-800 transition"
          >
            &gt;
          </button>
        </div>
      </div>
      <h2 className="text-2xl font-bold text-gray-700 dark:text-gray-300">
        {format(toolbar.date, 'yyyy. MM.')}
      </h2>
      <div className="w-[100px]" />
    </div>
  );
};

export const CustomEvent: React.FC<EventProps<VtuberEvent>> = () => {
  return null;
};
