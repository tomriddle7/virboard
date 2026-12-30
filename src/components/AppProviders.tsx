'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { Provider, useAtom, useSetAtom } from 'jotai';
import { Toaster } from 'react-hot-toast';
import i18n, { SUPPORTED_LANGUAGES, type SupportedLanguage } from '@/i18n';
import { DATA_BASE_URL, GOOGLE_OAUTH_CLIENT_ID } from '@/constants/env';
import {
  eventsAtom,
  isDataLoadingAtom,
  submitModalOpenAtom,
  themeAtom,
  vtubersAtom,
} from '@/store/atoms';
import type { RawEvent, RawVTuber, VtuberEvent, VtuberProfile } from '@/types/Event';
import CalendarHeader from '@/components/Header';
import Footer from '@/components/Footer';
import SubmitPopup from '@/components/SubmitPopup';

const DATE_TIME_REGEX =
  /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?$/;

// iOS/Safari 호환성 및 유효하지 않은 날짜 방어를 위한 안전한 날짜 파싱 함수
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
      month < 1 ||
      month > 12 ||
      day < 1 ||
      day > 31 ||
      hour > 23 ||
      minute > 59 ||
      second > 59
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

  const fallback = new Date(trimmed);
  return Number.isNaN(fallback.getTime()) ? null : fallback;
};

const isSupportedLanguage = (lang: string): lang is SupportedLanguage =>
  (SUPPORTED_LANGUAGES as readonly string[]).includes(lang);

function AppShell({ children }: { children: ReactNode }) {
  const setEvents = useSetAtom(eventsAtom);
  const setVtubers = useSetAtom(vtubersAtom);
  const setIsLoading = useSetAtom(isDataLoadingAtom);
  const [submitOpen, setSubmitOpen] = useAtom(submitModalOpenAtom);
  const [theme, setTheme] = useAtom(themeAtom);
  const [themeReady, setThemeReady] = useState(false);

  // 하이드레이션 이후 테마 동기화 (초기 스크립트가 적용한 dark 클래스를 덮어쓰지 않도록 보호)
  useEffect(() => {
    try {
      const stored = localStorage.getItem('theme');
      if (stored === null && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        setTheme('dark');
      }
    } catch {
      // 스토리지 접근 불가 환경 무시
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setThemeReady(true);
  }, [setTheme]);

  useEffect(() => {
    if (!themeReady) return;
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme, themeReady]);

  // 하이드레이션 이후 브라우저/저장 언어 감지 및 반영
  useEffect(() => {
    let detected = 'en';
    try {
      const stored = localStorage.getItem('i18nextLng');
      const candidate = (stored || navigator.language || 'en').split('-')[0].toLowerCase();
      if (isSupportedLanguage(candidate)) {
        detected = candidate;
      }
    } catch {
      const candidate = (navigator.language || 'en').split('-')[0].toLowerCase();
      if (isSupportedLanguage(candidate)) {
        detected = candidate;
      }
    }

    if (i18n.language !== detected) {
      void i18n.changeLanguage(detected);
    }

    const handleLanguageChanged = (lng: string) => {
      try {
        localStorage.setItem('i18nextLng', lng);
      } catch {
        // 스토리지 접근 불가 환경 무시
      }
    };

    i18n.on('languageChanged', handleLanguageChanged);
    return () => {
      i18n.off('languageChanged', handleLanguageChanged);
    };
  }, []);

  // 앱이 처음 켜질 때 한 번만 실행되는 데이터 로더
  useEffect(() => {
    (async () => {
      try {
        const timestamp = new Date().getTime();
        const [eventList, vtuberList] = (await Promise.all([
          fetch(`${DATA_BASE_URL}/celebration.json?t=${timestamp}`).then((res) => res.json()),
          fetch(`${DATA_BASE_URL}/vtubers.json?t=${timestamp}`).then((res) => res.json()),
        ])) as [RawEvent[], RawVTuber[]];

        const parsedEvents: VtuberEvent[] = eventList.map((event: RawEvent) => {
          const now = new Date();
          let computedStatus = event.status;

          if (computedStatus === 'ongoing' && event.event_end_at) {
            const eventEndDate = parseDateSafe(event.event_end_at);
            if (eventEndDate) {
              eventEndDate.setHours(23, 59, 59, 999);
              if (now > eventEndDate) {
                computedStatus = 'ended';
              }
            }
          }

          if (computedStatus === 'funding') {
            if (event.funding_over_at) {
              computedStatus = 'funded';
            } else if (event.funding_end_at) {
              const fundingEndDate = parseDateSafe(event.funding_end_at);
              if (fundingEndDate) {
                fundingEndDate.setHours(23, 59, 59, 999);
                if (now > fundingEndDate) {
                  computedStatus = 'funded';
                }
              }
            }
          }

          if (computedStatus === 'funding' || computedStatus === 'funded') {
            if (event.event_start_at && event.event_end_at) {
              const eventStartDate = parseDateSafe(event.event_start_at);
              const eventEndDate = parseDateSafe(event.event_end_at);
              if (eventStartDate && eventEndDate) {
                eventStartDate.setHours(0, 0, 0, 0);
                eventEndDate.setHours(23, 59, 59, 999);
                if (now >= eventStartDate) {
                  computedStatus = 'ongoing';
                }
                if (now > eventEndDate) {
                  computedStatus = 'ended';
                }
              }
            }
          }

          const eventStart =
            computedStatus === 'funding' || computedStatus === 'funded'
              ? event.funding_start_at!
              : event.event_start_at;

          const eventEnd =
            computedStatus === 'funding' || computedStatus === 'funded'
              ? event.funding_over_at! || event.funding_end_at!
              : event.event_end_at;

          return {
            ...event,
            status: computedStatus,
            start: parseDateSafe(eventStart) ?? new Date(NaN),
            end: parseDateSafe(eventEnd) ?? new Date(NaN),
          };
        });
        setEvents(parsedEvents);

        const parsedVTubers: VtuberProfile[] = vtuberList.map((vtuber: RawVTuber) => ({
          ...vtuber,
          birth: parseDateSafe(vtuber.birth) ?? new Date(NaN),
          debut: parseDateSafe(vtuber.debut) ?? new Date(NaN),
        }));
        setVtubers(parsedVTubers);
      } catch (error) {
        console.error('fetch error:', error);
      } finally {
        setIsLoading(false);
      }
    })();
  }, [setEvents, setVtubers, setIsLoading]);

  return (
    <>
      <CalendarHeader />
      {children}
      <Footer />
      <Toaster />
      {submitOpen && <SubmitPopup closeModal={() => setSubmitOpen(false)} />}
    </>
  );
}

export default function AppProviders({ children }: { children: ReactNode }) {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_OAUTH_CLIENT_ID}>
      <Provider>
        <AppShell>{children}</AppShell>
      </Provider>
    </GoogleOAuthProvider>
  );
}
