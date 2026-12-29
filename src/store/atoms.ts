import { atom } from 'jotai';
import { atomWithStorage, createJSONStorage } from 'jotai/utils';
import type { VtuberEvent, VtuberProfile } from '@/types/Event';

export const agencyMap = new Map([
  ['Vir', 'All VTubers'],
  ['Fav', 'Favorite'],
  ['Holo', 'Hololive'],
  ['Niji', 'Nijisanji'],
  ['Stel', 'Stelive'],
  ['ProjI', 'ProjectI'],
  ['Ruli', 'Liveruli'],
  ['Indie', 'Independents'],
]);

const getSystemTheme = (): 'light' | 'dark' => {
  // 브라우저 환경이 아닐 경우(안전장치) 기본값 'light' 반환
  if (typeof window === 'undefined') return 'light';

  // OS/브라우저가 다크 모드인지 확인
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

// ✨ 기본값 자리에 getSystemTheme() 호출 결과를 넣어줍니다.
// 사용자가 이미 사이트에서 테마를 수동으로 바꾼 적이 있다면(로컬 스토리지에 값이 있다면) 그 값을 우선하고,
// 처음 접속한 사용자라면 기기 설정값을 따라갑니다.
export const themeAtom = atomWithStorage<'light' | 'dark'>('theme', getSystemTheme());

const agencyKeyStorage = {
  getItem: (key: string, initialValue: string): string => {
    if (typeof window === 'undefined') return initialValue;
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return initialValue;
      let parsed: unknown = raw;
      try {
        parsed = JSON.parse(raw);
      } catch {
        // 기존 raw 문자열('Vir', 'Holo' 등) 호환
      }
      return typeof parsed === 'string' && agencyMap.has(parsed) ? parsed : initialValue;
    } catch {
      return initialValue;
    }
  },
  setItem: (key: string, newValue: string): void => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(key, newValue);
    } catch {
      // 스토리지 접근 불가 환경 무시
    }
  },
  removeItem: (key: string): void => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.removeItem(key);
    } catch {
      // 스토리지 접근 불가 환경 무시
    }
  },
};

export const selectedAgencyKeyAtom = atomWithStorage<string>(
  'current-agency',
  'Vir',
  agencyKeyStorage,
  { getOnInit: true }
);

export const selectedAgencyAtom = atom<string>(
  (get) => agencyMap.get(get(selectedAgencyKeyAtom)) || 'All VTubers'
);
export const submitModalOpenAtom = atom<boolean>(false);

export const eventsAtom = atom<VtuberEvent[]>([]);
export const vtubersAtom = atom<VtuberProfile[]>([]);
export const isDataLoadingAtom = atom<boolean>(true);

// ✨ 3. 즐겨찾기 전역 상태 생성
export const favoritesAtom = atomWithStorage<string[]>('my-favorites', []);

// ✨ SSR 안전 세션 스토리지 설정
const noopStringStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

const getSessionStringStorage = () => {
  if (typeof window === 'undefined') return noopStringStorage;
  try {
    return window.sessionStorage;
  } catch {
    return noopStringStorage;
  }
};

const createSessionStorage = <T>() => createJSONStorage<T>(getSessionStringStorage);

// ✨ 일반 atom에서 atomWithStorage로 변경 (sessionStorage 사용)
export const accessTokenAtom = atomWithStorage<string | null>(
  'google-access-token',
  null,
  createSessionStorage<string | null>()
);

export const driveFileIdAtom = atomWithStorage<string | null>(
  'google-drive-file-id',
  null,
  createSessionStorage<string | null>()
);

export const userInfoAtom = atomWithStorage<{
  name: string;
  picture: string;
} | null>(
  'user-info',
  null,
  createSessionStorage<{ name: string; picture: string } | null>()
);

export const showInactiveAtom = atomWithStorage('show-inactive', false); // 기본값: 숨김
export const showGraduatedAtom = atomWithStorage('show-graduated', false); // 기본값: 숨김

const matchesAgencyFilter = (
  vtuber: VtuberProfile,
  selectedAgency: string,
  favoritesSet: Set<string>
): boolean => {
  if (selectedAgency === 'Favorite') {
    return favoritesSet.has(vtuber.id);
  }
  if (selectedAgency !== 'All VTubers') {
    return Boolean(
      vtuber.agency && vtuber.agency.toLowerCase().includes(selectedAgency.toLowerCase())
    );
  }
  return true;
};

export const publicVtubersAtom = atom((get) =>
  get(vtubersAtom).filter((v) => v.privacy === 'Public')
);

export const publicVtubersMapAtom = atom(
  (get) => new Map(get(publicVtubersAtom).map((v) => [v.id, v]))
);

export const filteredVtubersAtom = atom((get) => {
  const publicVtubers = get(publicVtubersAtom);
  const selectedAgency = get(selectedAgencyAtom);
  const favoritesSet = new Set(get(favoritesAtom));

  return publicVtubers.filter((vtuber) =>
    matchesAgencyFilter(vtuber, selectedAgency, favoritesSet)
  );
});

export const filteredEventsAtom = atom((get) => {
  const events = get(eventsAtom);
  const publicVtubersMap = get(publicVtubersMapAtom);
  const selectedAgency = get(selectedAgencyAtom);
  const favoritesSet = new Set(get(favoritesAtom));
  const showGraduated = get(showGraduatedAtom);
  const showInactive = get(showInactiveAtom);

  return events.filter((event) => {
    const vtuber = publicVtubersMap.get(event.vtuber_id);
    if (!vtuber) return false;

    if (!matchesAgencyFilter(vtuber, selectedAgency, favoritesSet)) return false;

    const isAutoEvent = event.type === '생일' || event.type === '주년';
    if (vtuber.activity === 'Active') return true;
    if (vtuber.activity === 'Graduated') return isAutoEvent ? showGraduated : true;
    if (vtuber.activity === 'Inactive') return isAutoEvent ? showInactive : true;
    return false;
  });
});