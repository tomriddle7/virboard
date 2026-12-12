import { useState, useEffect, useMemo, useRef, createContext, useContext, useCallback, memo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Calendar, dateFnsLocalizer } from 'react-big-calendar'
import type { Components, DateHeaderProps } from 'react-big-calendar'
import { useTranslation } from 'react-i18next'
import { format, parse, startOfWeek, getDay } from 'date-fns'
import { ko } from 'date-fns/locale/ko'
import { ja } from 'date-fns/locale/ja'
import { enUS } from 'date-fns/locale/en-US'
import { CustomToolbar, CustomEvent } from '@/components/CustomToolbar'
import DetailPopup from '@/components/DetailPopup'
import BottomDrawer from '@/components/BottomDrawer'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import type { VtuberEvent } from '@/types/Event'
import { useAtomValue } from 'jotai';
import {
  selectedAgencyAtom,
  eventsAtom,
  vtubersAtom,
  favoritesAtom,
  showInactiveAtom,  // ✨ 추가
  showGraduatedAtom
} from '@/store/atoms';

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

  const hasThumbA = a.thumbnail && a.thumbnail.trim() !== "" ? 1 : 0;
  const hasThumbB = b.thumbnail && b.thumbnail.trim() !== "" ? 1 : 0;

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

  let textColorClass = "text-black dark:text-gray-300";
  if (dayOfWeek === 0) textColorClass = "text-red-500";
  if (dayOfWeek === 6) textColorClass = "text-blue-500";

  if (!isCurrentMonth) textColorClass += " opacity-40";

  const { birthdays, annivdays, otherEvents } =
    eventsByDate.get(getDateKey(headerDate)) ?? EMPTY_BUCKET;

  return (
    <div>
      <span className={`w-full text-right font-medium ${textColorClass}`}>
        {label}
      </span>

      {/* 나머지 이벤트(광고 등) 점 렌더링 */}
      {otherEvents.length > 0 && (
        <div
          className={`bg-gray-50 text-white text-[10px] sm:text-xs font-semibold px-0.5 py-1.5 ml-1 rounded-md truncate shadow-sm ${!isCurrentMonth && 'opacity-40'}`}
        >
          <button className="flex flex-row flex-wrap justify-center w-full gap-1" onClick={(e) => {
            e.stopPropagation();
            onOpenDrawer({ date: headerDate, events: otherEvents });
          }}>
            {otherEvents.map((event, i) => {
              const isFunding = !['생일', '주년'].includes(event.type!) && (event.status === 'funding' || event.status === 'funded');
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

      {/* 생일 이벤트 버튼 렌더링 */}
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

const CALENDAR_COMPONENTS: Components<VtuberEvent, object> = {
  toolbar: CustomToolbar,
  event: CustomEvent,
  month: {
    dateHeader: CalendarDateHeader,
  },
};

const eventPropGetter = () => ({
  style: { backgroundColor: "transparent" },
});

function Home() {
  const { i18n } = useTranslation();
  const currentLang = i18n.language.split('-')[0];
  const [searchParams, setSearchParams] = useSearchParams();

  // 전역 상태 (Jotai)
  const selectedAgency = useAtomValue(selectedAgencyAtom);
  const events = useAtomValue(eventsAtom);
  const vtubers = useAtomValue(vtubersAtom);

  // 로컬 상태
  const [date, setDate] = useState<Date>(new Date());
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [drawerData, setDrawerData] = useState<{ date: Date, events: VtuberEvent[] } | null>(null);

  // ✨ 방금 읽은 URL 파라미터 ID를 기억해 둘 ref 생성
  const lastProcessedUrlId = useRef<string | null>(null);

  const favorites = useAtomValue(favoritesAtom);

  // 2. 이벤트 필터링 (사용하지 않는 기수/유닛 필터 로직 삭제)
  const showInactive = useAtomValue(showInactiveAtom);
  const showGraduated = useAtomValue(showGraduatedAtom);

  const filteredEvents = useMemo(() => {
    // 1. 빠른 참조를 위해 public 상태인 버튜버만 ID를 키값으로 하는 Map 구조로 만듭니다.
    const publicVtubersMap = new Map(
      vtubers.filter(v => v.privacy === 'Public').map(v => [v.id, v])
    );

    // 2. 전체 이벤트 목록을 순회하며 조건에 맞는 이벤트만 남깁니다.
    return events.filter(event => {
      const vtuber = publicVtubersMap.get(event.vtuber_id);

      // [조건 1] 버튜버가 존재하지 않거나 private 상태이면 이벤트 숨김
      if (!vtuber) return false;

      // [조건 2] 소속사(Agency) 및 즐겨찾기(Favorite) 필터 적용
      if (selectedAgency === 'Favorite') {
        if (!favorites.includes(event.vtuber_id)) return false;
      } else if (selectedAgency !== 'All VTubers') {
        // 선택된 소속사가 포함되어 있는지 검사 (니지산지 EN 등 하위 지부 대응)
        if (!vtuber.agency || !vtuber.agency.toLowerCase().includes(selectedAgency.toLowerCase())) {
          return false;
        }
      }

      // [조건 3] 활동 상태 및 이벤트 타입에 따른 노출 여부 결정
      const isAutoEvent = event.type === '생일' || event.type === '주년';

      if (vtuber.activity === 'Active') {
        return true; // 현역 멤버는 모든 행사(자동/팬 광고) 노출
      }

      if (vtuber.activity === 'Graduated') {
        // 졸업 멤버: 생일/주년은 토글을 따라가고, 팬 광고는 항상 노출
        return isAutoEvent ? showGraduated : true;
      }

      if (vtuber.activity === 'Inactive') {
        // 활동 종료 멤버: 생일/주년은 토글을 따라가고, 팬 광고는 항상 노출
        return isAutoEvent ? showInactive : true;
      }

      // terminated(계약해지) 등 그 외 상태는 모든 행사 숨김 처리
      return false;
    });
  }, [events, vtubers, selectedAgency, favorites, showInactive, showGraduated]);

  useEffect(() => {
    const eventIdFromUrl = searchParams.get('eventId');

    // URL에 파라미터가 완전히 지워졌다면(모달을 완전히 닫았다면) 도장을 지워줍니다. 
    // (이렇게 해야 나중에 브라우저 '뒤로 가기'를 눌렀을 때 다시 정상적으로 열립니다.)
    if (!eventIdFromUrl) {
      lastProcessedUrlId.current = null;
      return;
    }

    // URL 파라미터가 있고, "아직 내가 처리하지 않은" ID일 때만 팝업을 엽니다.
    if (eventIdFromUrl !== lastProcessedUrlId.current && events.length > 0) {
      const exists = events.some(e => String(e.id) === String(eventIdFromUrl));

      if (exists) {
        setSelectedEventId(eventIdFromUrl);
        lastProcessedUrlId.current = eventIdFromUrl; // ✨ 처리 완료 도장 쾅!
      }
    }
    // 🚨 주의: 의존성 배열에서 selectedEventId를 반드시 빼주세요!
  }, [searchParams, events]);

  // 2. 팝업을 닫을 때 주소창의 쿼리 스트링도 함께 제거 (UX 관리)
  const closeDetailModal = () => {
    setSelectedEventId(null);

    if (searchParams.has('eventId')) {
      // 주소창에서 eventId 파라미터만 쏙 빼고 나머지 주소는 유지합니다.
      const newParams = new URLSearchParams(searchParams);
      newParams.delete('eventId');
      setSearchParams(newParams, { replace: true }); // 뒤로가기 기록이 남지 않도록 replace 사용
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
      <section className="w-full max-w-6xl mx-auto pt-4 px-0 sm:px-6 flex-1 flex flex-col min-h-0 overflow-y-auto custom-scrollbar">
        <div className="flex-1 min-h-[700px] sm:min-h-0 bg-white dark:bg-black p-2 sm:p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-900 flex flex-col">
          <CalendarCellContext.Provider value={calendarContextValue}>
            <Calendar<VtuberEvent, object>
              localizer={localizer}
              events={filteredEvents}
              date={date}
              onNavigate={(newDate) => setDate(newDate)}
              onSelectEvent={(event) => setSelectedEventId(event.vtuber_id)}
              culture={currentLang}
              views={["month"]}
              popup={true}
              formats={calendarFormats}
              components={CALENDAR_COMPONENTS}
              eventPropGetter={eventPropGetter}
            />
          </CalendarCellContext.Provider>
        </div>

        {/* 모달 및 서랍 */}
        {selectedEventId && (
          <DetailPopup
            eventId={selectedEventId}
            closeModal={closeDetailModal}
          />
        )}

        <BottomDrawer
          drawerData={drawerData}
          onClose={() => setDrawerData(null)}
          onEventClick={(id) => setSelectedEventId(id)}
        />
      </section>
    </main>
  )
}

export default Home
