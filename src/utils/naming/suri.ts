import badNameData from './assets/name_bad_list.json';
import { halfLuckyNumberSet, luckyNumberSet } from './constants';
import { CHOSEONG_ARR } from './strokes';
import type { Suri4GyeokResult, SuriGyeokInfo, WuXingHanja } from './types';

const PRO_WUXING_MAP: Record<WuXingHanja, string[]> = {
  木: ['ㄱ', 'ㅋ'],
  火: ['ㄴ', 'ㄷ', 'ㄹ', 'ㅌ'],
  土: ['ㅇ', 'ㅎ'],
  金: ['ㅅ', 'ㅈ', 'ㅊ'],
  水: ['ㅁ', 'ㅂ', 'ㅍ'],
};

const SANGSAENG_NEXT_MAP: Record<WuXingHanja, WuXingHanja[]> = {
  木: ['木', '火', '水'],
  火: ['火', '土', '木'],
  土: ['土', '金', '火'],
  金: ['金', '水', '土'],
  水: ['水', '木', '金'],
};

/**
 * 한글 문자열의 각 음절 초성에서 발음오행(木·火·土·金·水) 배열을 추출합니다.
 */
export const getProWuXingFromHangul = (text: string): WuXingHanja[] => {
  const elements: WuXingHanja[] = [];
  const sanitized = text.replace(/\s+/g, '');

  for (const ch of sanitized) {
    const code = ch.charCodeAt(0);
    if (code < 0xac00 || code > 0xd7a3) continue;
    const chosung = CHOSEONG_ARR[Math.floor((code - 0xac00) / 588)];
    // 쌍자음은 기본 자음으로 정규화하여 발음오행 매핑
    const baseCho =
      chosung === 'ㄲ'
        ? 'ㄱ'
        : chosung === 'ㄸ'
          ? 'ㄷ'
          : chosung === 'ㅃ'
            ? 'ㅂ'
            : chosung === 'ㅆ'
              ? 'ㅅ'
              : chosung === 'ㅉ'
                ? 'ㅈ'
                : chosung;
    for (const [el, list] of Object.entries(PRO_WUXING_MAP) as [WuXingHanja, string[]][]) {
      if (list.includes(baseCho)) {
        elements.push(el);
        break;
      }
    }
  }
  return elements;
};

/**
 * 인접 음절의 발음오행이 상생/비화 관계로 연결되는지 판별합니다.
 */
export const checkPhoneticSangsaeng = (elements: WuXingHanja[]): boolean => {
  if (elements.length < 2) return true;
  for (let i = 0; i < elements.length - 1; i++) {
    const allowedNext = SANGSAENG_NEXT_MAP[elements[i]];
    if (!allowedNext || !allowedNext.includes(elements[i + 1])) {
      return false;
    }
  }
  return true;
};

/**
 * 글자별 획수 배열에 음(짝수)과 양(홀수)이 고루 섞여 있는지 판별합니다.
 */
export const checkYinYangHarmony = (strokes: number[]): boolean => {
  if (strokes.length < 2) return true;
  const parities = new Set(strokes.map((s) => (s % 2 === 0 ? '음' : '양')));
  return parities.size > 1;
};

const to81 = (n: number): number => {
  if (n <= 0) return 1;
  return ((n - 1) % 81) + 1;
};

const evaluate81Num = (rawNum: number): SuriGyeokInfo => {
  const num = to81(rawNum);
  if (luckyNumberSet.has(num)) return { num, grade: '대길' };
  if (halfLuckyNumberSet.has(num)) return { num, grade: '소길' };
  return { num, grade: '평/흉' };
};

/**
 * 81수리 성명학 4격(원격·형격·이격·정격)을 계산합니다.
 */
export const calculateSuri4Gyeok = (
  surnameStrokes: number,
  givenStrokeList: number[]
): Suri4GyeokResult => {
  const safeGiven = givenStrokeList.length > 0 ? givenStrokeList : [1];
  const givenSum = safeGiven.reduce((sum, s) => sum + s, 0);

  const won = evaluate81Num(givenSum);
  const hyung = evaluate81Num(surnameStrokes + safeGiven[0]);
  const lee = evaluate81Num(surnameStrokes + safeGiven[safeGiven.length - 1]);
  const jung = evaluate81Num(surnameStrokes + givenSum);

  const four = [won, hyung, lee, jung];
  const allLucky = four.every((g) => g.grade === '대길');
  const allLuckyOrHalf = four.every((g) => g.grade !== '평/흉');
  const jungLucky = jung.grade === '대길';

  return { won, hyung, lee, jung, allLucky, allLuckyOrHalf, jungLucky };
};

// name_bad_list.json 기반 불용어 매처 캐싱
const exactBadNames = new Set<string>();
const badPatterns: RegExp[] = [];

for (const item of badNameData.bad_name) {
  if (item.includes('*')) {
    const escaped = item.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
    const prefix = item.startsWith('*') ? '' : '^';
    const suffix = item.endsWith('*') ? '' : '$';
    badPatterns.push(new RegExp(`${prefix}${escaped}${suffix}`));
  } else {
    exactBadNames.add(item);
  }
}

const combinedBadRegex =
  badPatterns.length > 0 ? new RegExp(badPatterns.map((p) => p.source).join('|')) : null;

export const isBadKoreanName = (fullNameKr: string): boolean => {
  const normalized = fullNameKr.replace(/\s+/g, '');
  if (exactBadNames.has(normalized)) return true;
  if (combinedBadRegex && combinedBadRegex.test(normalized)) return true;
  return false;
};
