import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAtom } from 'jotai';
import { submitModalOpenAtom, eventsAtom, vtubersAtom, isDataLoadingAtom } from '@/store/atoms';
import { DATA_BASE_URL } from '@/constants/env';
import type { RawEvent, RawVTuber, VtuberEvent, VtuberProfile } from '@/types/Event';

import LabGuard from '@/components/LabGuard';
import CalendarHeader from '@/components/Header';
import Footer from '@/components/Footer';
import SubmitPopup from '@/components/SubmitPopup';

const Home = lazy(() => import('@/pages/Home'));
const EventMap = lazy(() => import('@/pages/EventMap'));
const Streamers = lazy(() => import('@/pages/Streamers'));
const Labs = lazy(() => import('@/pages/Labs'));
const Naming = lazy(() => import('@/pages/naming/Index'));
const Appraisal = lazy(() => import('@/pages/naming/Appraisal'));

const DATE_TIME_REGEX = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?$/;

// ✨ iOS/Safari 호환성 및 유효하지 않은 날짜 방어를 위한 안전한 날짜 파싱 함수
const parseDateSafe = (dateStr?: string): Date | null => {
  if (!dateStr) return null;
  const trimmed = dateStr.trim();
  if (!trimmed) return null;

  const match = DATE_TIME_REGEX.exec(trimmed);
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const hour = match[4] ? Number(match[4]) : 0;
    const minute = match[5] ? Number(match[5]) : 0;
    const second = match[6] ? Number(match[6]) : 0;

    if (
      month < 1 || month > 12 ||
      day < 1 || day > 31 ||
      hour > 23 || minute > 59 || second > 59
    ) {
      return null;
    }

    const parsed = new Date(year, month - 1, day, hour, minute, second);
    if (
      parsed.getFullYear() !== year ||
      parsed.getMonth() !== month - 1 ||
      parsed.getDate() !== day
    ) {
      return null;
    }
    return parsed;
  }

  // ISO 8601(타임존 오프셋/Z 포함) 등 기타 형식 폴백
  const fallback = new Date(trimmed);
  return Number.isNaN(fallback.getTime()) ? null : fallback;
};

function App() {
  // Jotai 상태 가져오기
  const [, setEvents] = useAtom(eventsAtom);
  const [, setVtubers] = useAtom(vtubersAtom);
  const [, setIsLoading] = useAtom(isDataLoadingAtom);

  const [submitOpen, setSubmitOpen] = useAtom(submitModalOpenAtom);

  // ✨ 앱이 처음 켜질 때 딱 한 번만 실행되는 데이터 팩토리!
  useEffect(() => {
    (async () => {
      try {
        const timestamp = new Date().getTime();
        const [eventList, vtuberList] = (await Promise.all([
          fetch(`${DATA_BASE_URL}/celebration.json?t=${timestamp}`).then(res => res.json()),
          fetch(`${DATA_BASE_URL}/vtubers.json?t=${timestamp}`).then(res => res.json())
        ])) as [RawEvent[], RawVTuber[]];

        // 이벤트 데이터 가공
        const parsedEvents: VtuberEvent[] = eventList.map((event: RawEvent) => {
          const now = new Date();

          // ✨ 1단계: DB에서 명시적으로 가져온 원본 상태를 최우선으로 저장
          let computedStatus = event.status;

          // ✨ 2단계: 보조 로직 (DB 수정을 잊었을 때만 개입하여 상태를 덮어씀)
          // 2-1. DB엔 'ongoing'이라 적혀있지만, 실제 시간이 행사 종료일을 지났을 때
          if (computedStatus === 'ongoing' && event.event_end_at) {
            const eventEndDate = parseDateSafe(event.event_end_at);
            if (eventEndDate) {
              eventEndDate.setHours(23, 59, 59, 999);
              if (now > eventEndDate) {
                computedStatus = 'ended'; // 'ended'로 강제 덮어쓰기
              }
            }
          }

          // 2-2. DB엔 'funding'이라 적혀있지만, 조기 완료일이 있거나 마감일이 지났을 때
          if (computedStatus === 'funding') {
            if (event.funding_over_at) {
              computedStatus = 'funded'; // 조기 완료되었으므로 'funded'로 덮어쓰기
            } else if (event.funding_end_at) {
              const fundingEndDate = parseDateSafe(event.funding_end_at);
              if (fundingEndDate) {
                fundingEndDate.setHours(23, 59, 59, 999);
                if (now > fundingEndDate) {
                  computedStatus = 'funded'; // 기간이 지났으므로 'funded'로 덮어쓰기
                }
              }
            }
          }

          // 2-3. DB엔 'funding'이라 적혀있지만, 행사 시작일이 지났을 때
          if (computedStatus === 'funding' || computedStatus === 'funded') {
            if (event.event_start_at && event.event_end_at) {
              const eventStartDate = parseDateSafe(event.event_start_at);
              const eventEndDate = parseDateSafe(event.event_end_at);
              if (eventStartDate && eventEndDate) {
                eventStartDate.setHours(0, 0, 0, 0);
                eventEndDate.setHours(23, 59, 59, 999);
                if (now >= eventStartDate) {
                  computedStatus = 'ongoing'; // 행사 시작일이 지났으므로 'ongoing'으로 덮어쓰기
                }
                if (now > eventEndDate) {
                  computedStatus = 'ended'; // 행사 종료일이 지났으므로 'ended'로 덮어쓰기
                }
              }
            }
          }

          // ✨ 3단계: 날짜(Date) 할당
          // computedStatus가 현재 시점 기준으로 'funding'이나 'funded'일때만 모금 기간을 달력에 보여주고,
          // 일반 광고('ongoing', 'ended')는 실제 행사 기간을 달력에 보여줍니다.
          const eventStart = computedStatus === 'funding' || computedStatus === 'funded'
            ? event.funding_start_at!
            : event.event_start_at;

          const eventEnd = computedStatus === 'funding' || computedStatus === 'funded'
            ? (event.funding_over_at! || event.funding_end_at!)
            : event.event_end_at;

          // 최종 객체 조립 (유효하지 않은 날짜는 오늘 날짜가 아닌 Invalid Date로 유지하여 캘린더/지도에서 안전하게 제외)
          return {
            ...event,
            status: computedStatus, // 덮어씌워진 안전한 상태값을 주입
            start: parseDateSafe(eventStart) ?? new Date(NaN),
            end: parseDateSafe(eventEnd) ?? new Date(NaN),
          };
        });
        setEvents(parsedEvents);

        // 버튜버 데이터 가공
        const parsedVTubers: VtuberProfile[] = vtuberList.map((vtuber: RawVTuber) => ({
          ...vtuber,
          birth: parseDateSafe(vtuber.birth) ?? new Date(NaN),
          debut: parseDateSafe(vtuber.debut) ?? new Date(NaN),
        }));
        setVtubers(parsedVTubers);

      } catch (error) {
        console.error("fetch error:", error);
      } finally {
        setIsLoading(false); // 로딩 끝!
      }
    })();
  }, [setEvents, setVtubers, setIsLoading]);
  
  const closeSubmitModal = () => setSubmitOpen(false);

  return (
    <BrowserRouter>
      <CalendarHeader />
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/map" element={<EventMap />} />
          <Route path="/streamer" element={<Streamers />} />
          <Route path="/appraisal" element={<Appraisal />} />
          <Route path="/naming">
            <Route
              path=""
              element={
                <LabGuard>
                  <Naming />
                </LabGuard>
              }
            />
            <Route path="appraisal" element={<Appraisal />} />
          </Route>
          <Route path="/labs" element={<Labs />} />
        </Routes>
      </Suspense>
      <Footer />
      <Toaster />
      {submitOpen && <SubmitPopup closeModal={closeSubmitModal} />}
    </BrowserRouter>
  );
}

export default App;