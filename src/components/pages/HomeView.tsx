'use client';

import { useState, useMemo, createContext, useContext, useCallback, memo, Suspense, useEffect } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import type { Components, DateHeaderProps } from 'react-big-calendar';
import { useTranslation } from 'react-i18next';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { ko } from 'date-fns/locale/ko';
import { ja } from 'date-fns/locale/ja';
import { enUS } from 'date-fns/locale/en-US';
import { CustomToolbar, CustomEvent } from '@/components/CustomToolbar';
import DetailPopup from '@/components/DetailPopup';
import BottomDrawer from '@/components/BottomDrawer';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import type { VtuberEvent } from '@/types/Event';
import { useAtomValue } from 'jotai';
import { eventsAtom, filteredEventsAtom } from '@/store/atoms';

const locales = { ko, en: enUS, ja };

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

interface DayEventBucket {
  birthdays: VtuberEvent[];
  annivdays: VtuberEvent[];
  otherEvents: VtuberEvent[];
}

const EMPTY_BUCKET: DayEventBucket = {
  birthdays: [],
  annivdays: [],
  otherEvents: [],
};

const getDateKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

const getStatusWeight = (status?: string) => {
  if (status === 'ongoing') return 1;
  if (status === 'ended') return 2;
  if (status === 'funding') return 3;
  if (status === 'funded') return 4;
  return 5;
};

const compareOtherEvents = (a: VtuberEvent, b: VtuberEvent) => {
  const weightA = getStatusWeight(a.status);
  const weightB = getStatusWeight(b.status);

  if (weightA !== weightB) {
    return weightA - weightB;
  }

  const hasThumbA = a.thumbnail && a.thumbnail.trim() !== '' ? 1 : 0;
  const hasThumbB = b.thumbnail && b.thumbnail.trim() !== '' ? 1 : 0;

  if (hasThumbA !== hasThumbB) {
    return hasThumbB - hasThumbA;
  }

  return 0;
};

interface CalendarCellContextValue {
  eventsByDate: Map<string, DayEventBucket>;
  currentMonth: number;
  onOpenDrawer: (data: { date: Date; events: VtuberEvent[] }) => void;
  onSelectEvent: (id: string) => void;
}

const CalendarCellContext = createContext<CalendarCellContextValue | null>(null);

const CalendarDateHeader = memo(({ label, date: headerDate }: DateHeaderProps) => {
  const ctx = useContext(CalendarCellContext);
  if (!ctx) return null;

  const { eventsByDate, currentMonth, onOpenDrawer, onSelectEvent } = ctx;
  const dayOfWeek = headerDate.getDay();
  const isCurrentMonth = headerDate.getMonth() === currentMonth;

  let textColorClass = 'text-black dark:text-gray-300';
  if (dayOfWeek === 0) textColorClass = 'text-red-500';
  if (dayOfWeek === 6) textColorClass = 'text-blue-500';

  if (!isCurrentMonth) textColorClass += ' opacity-40';

  const { birthdays, annivdays, otherEvents } =
    eventsByDate.get(getDateKey(headerDate)) ?? EMPTY_BUCKET;

  return (
    <div>
      <span className={`w-full text-right font-medium ${textColorClass}`}>{label}</span>

      {otherEvents.length > 0 && (
        <div
          className={`bg-gray-50 text-white text-[10px] sm:text-xs font-semibold px-0.5 py-1.5 ml-1 rounded-md truncate shadow-sm ${!isCurrentMonth && 'opacity-40'}`}
        >
          <button
            className="flex flex-row flex-wrap justify-center w-full gap-1"
            onClick={(e) => {
              e.stopPropagation();
              onOpenDrawer({ date: headerDate, events: otherEvents });
            }}
          >
            {otherEvents.map((event, i) => {
              const isFunding =
                !['생일', '주년'].includes(event.type!) &&
                (event.status === 'funding' || event.status === 'funded');
              const opacityClass = !isCurrentMonth ? 'opacity-40' : '';

              return isFunding ? (
                <span
                  key={`dot-${event.vtuber_id}-${i}`}
                  className={`size-1.5 p-[1px] rounded-full ${event.color} ${opacityClass}`}
                >
                  <span className="block w-full h-full rounded-full bg-gray-50" />
                </span>
              ) : (
                <span
                  key={`dot-${event.vtuber_id}-${i}`}
                  className={`size-1.5 rounded-full ${event.color} ${opacityClass}`}
                />
              );
            })}
          </button>
        </div>
      )}

      <div className="flex flex-col gap-1 mt-1 w-full">
        {birthdays.map((event) => (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelectEvent(event.id);
            }}
            key={event.id}
            className={`${event.color} text-white text-[10px] sm:text-xs font-semibold px-1.5 py-1 ml-1 rounded-md truncate shadow-sm ${!isCurrentMonth ? 'opacity-40' : ''}`}
          >
            {event.title}
          </button>
        ))}
        {annivdays.map((event) => (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelectEvent(event.id);
            }}
            key={event.id}
            className={`${event.color} text-white text-[10px] sm:text-xs font-semibold px-1.5 py-1 ml-1 rounded-md truncate shadow-sm ${!isCurrentMonth ? 'opacity-40' : ''}`}
          >
            {event.title}
          </button>
        ))}
      </div>
    </div>
  );
});

CalendarDateHeader.displayName = 'CalendarDateHeader';

const CALENDAR_COMPONENTS: Components<VtuberEvent, object> = {
  toolbar: CustomToolbar,
  event: CustomEvent,
  month: {
    dateHeader: CalendarDateHeader,
  },
};

const eventPropGetter = () => ({
  style: { backgroundColor: 'transparent' },
});

function UrlEventIdSync({ onUrlEventIdChange }: { onUrlEventIdChange: (id: string | null) => void }) {
  const searchParams = useSearchParams();
  const eventId = searchParams.get('eventId');

  useEffect(() => {
    onUrlEventIdChange(eventId);
  }, [eventId, onUrlEventIdChange]);

  return null;
}

export default function HomeView() {
  const { i18n } = useTranslation();
  const currentLang = i18n.language.split('-')[0];
  const router = useRouter();
  const pathname = usePathname();

  const events = useAtomValue(eventsAtom);
  const filteredEvents = useAtomValue(filteredEventsAtom);

  const [date, setDate] = useState<Date>(() => new Date());
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [urlEventId, setUrlEventId] = useState<string | null>(null);
  const [drawerData, setDrawerData] = useState<{ date: Date; events: VtuberEvent[] } | null>(null);

  const validUrlEventId = useMemo(
    () =>
      urlEventId && events.some((e) => String(e.id) === String(urlEventId)) ? urlEventId : null,
    [urlEventId, events]
  );
  const activeEventId = selectedEventId ?? validUrlEventId;

  const closeDetailModal = () => {
    setSelectedEventId(null);
    setUrlEventId(null);

    if (typeof window !== 'undefined') {
      const newParams = new URLSearchParams(window.location.search);
      if (newParams.has('eventId')) {
        newParams.delete('eventId');
        const qs = newParams.toString();
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
      }
    }
  };

  const viewYear = date.getFullYear();
  const viewMonth = date.getMonth();

  const eventsByDate = useMemo(() => {
    const map = new Map<string, DayEventBucket>();
    const windowStart = new Date(viewYear, viewMonth, 1 - 7);
    windowStart.setHours(0, 0, 0, 0);
    const windowEnd = new Date(viewYear, viewMonth + 1, 14);
    windowEnd.setHours(23, 59, 59, 999);

    const orderedEvents = [
      ...filteredEvents.filter((e) => e.type === '생일' || e.type === '주년'),
      ...filteredEvents
        .filter((e) => e.type !== '생일' && e.type !== '주년')
        .toSorted(compareOtherEvents),
    ];

    for (const event of orderedEvents) {
      const startMs = new Date(event.start).setHours(0, 0, 0, 0);
      const endMs = new Date(event.end).setHours(23, 59, 59, 999);
      if (Number.isNaN(startMs) || Number.isNaN(endMs) || startMs > endMs) continue;

      const rangeStartMs = Math.max(startMs, windowStart.getTime());
      const rangeEndMs = Math.min(endMs, windowEnd.getTime());
      if (rangeStartMs > rangeEndMs) continue;

      const cursor = new Date(rangeStartMs);
      while (cursor.getTime() <= rangeEndMs) {
        const key = getDateKey(cursor);
        let bucket = map.get(key);
        if (!bucket) {
          bucket = { birthdays: [], annivdays: [], otherEvents: [] };
          map.set(key, bucket);
        }

        if (event.type === '생일') {
          bucket.birthdays.push(event);
        } else if (event.type === '주년') {
          bucket.annivdays.push(event);
        } else {
          bucket.otherEvents.push(event);
        }

        cursor.setDate(cursor.getDate() + 1);
      }
    }

    return map;
  }, [filteredEvents, viewYear, viewMonth]);

  const handleOpenDrawer = useCallback(
    (data: { date: Date; events: VtuberEvent[] }) => setDrawerData(data),
    []
  );

  const handleSelectEvent = useCallback((id: string) => setSelectedEventId(id), []);

  const calendarContextValue = useMemo(
    () => ({
      eventsByDate,
      currentMonth: viewMonth,
      onOpenDrawer: handleOpenDrawer,
      onSelectEvent: handleSelectEvent,
    }),
    [eventsByDate, viewMonth, handleOpenDrawer, handleSelectEvent]
  );

  const calendarFormats = useMemo(
    () => ({
      dayHeaderFormat: (d: Date) =>
        new Intl.DateTimeFormat(i18n.language, {
          month: 'long',
          day: 'numeric',
          weekday: 'long',
        }).format(d),
    }),
    [i18n.language]
  );

  return (
    <main className="bg-gray-50 dark:bg-gray-950 h-[100dvh] flex flex-col">
      <Suspense fallback={null}>
        <UrlEventIdSync onUrlEventIdChange={setUrlEventId} />
      </Suspense>
      <section className="w-full max-w-6xl mx-auto pt-4 px-0 sm:px-6 flex-1 flex flex-col min-h-0 overflow-y-auto custom-scrollbar">
        <div className="flex-1 min-h-[700px] sm:min-h-0 bg-white dark:bg-black p-2 sm:p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-900 flex flex-col">
          <CalendarCellContext.Provider value={calendarContextValue}>
            <Calendar<VtuberEvent, object>
              localizer={localizer}
              events={filteredEvents}
              date={date}
              onNavigate={(newDate) => setDate(newDate)}
              onSelectEvent={(event) => setSelectedEventId(event.id)}
              culture={currentLang}
              views={['month']}
              popup={true}
              formats={calendarFormats}
              components={CALENDAR_COMPONENTS}
              eventPropGetter={eventPropGetter}
            />
          </CalendarCellContext.Provider>
        </div>

        {activeEventId && <DetailPopup eventId={activeEventId} closeModal={closeDetailModal} />}

        <BottomDrawer
          drawerData={drawerData}
          onClose={() => setDrawerData(null)}
          onEventClick={(id) => setSelectedEventId(id)}
        />
      </section>
    </main>
  );
}
