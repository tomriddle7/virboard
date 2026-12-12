import { DateTime } from 'luxon';
import { createLuxonAdapter } from '@gracefullight/saju/adapters/luxon';
import { getSaju } from '@gracefullight/saju';
import type { SajuResult } from '@gracefullight/saju';
import vtuberFirstNameData from './assets/vtuber_first_name.json';
import vtuberLastNameData from './assets/vtuber_last_name.json';
import badNameData from './assets/name_bad_list.json';

export interface KanjiData {
  pronunciation_five_elements?: string;
  resource_five_elements?: string;
  original_stroke_count?: number;
  dictionary_stroke_count?: number;
}

export type ElementKey = 'wood' | 'fire' | 'earth' | 'metal' | 'water';
export type WuXingHanja = '木' | '火' | '土' | '金' | '水';
export type NamingStyle = 'korean' | 'japanese' | 'western';
export type SurnameCategory = 'common' | 'fantasy' | 'twoChar' | 'long' | 'western';
export type NamingGender = 'female' | 'male' | 'neutral';

export interface VtuberFirstNameItem {
  style: NamingStyle;
  element: ElementKey;
  name: string;
  kr: string;
  kanji: string;
  romaji: string;
  meaning: string;
  gender: NamingGender;
  strokes: number;
  pronunciationElements?: string[];
  isPureKorean?: boolean;
  hanjaStrokes?: number[];
  kanjiStrokes?: number;
}

export interface VtuberSurnameItem {
  style: NamingStyle;
  category: SurnameCategory;
  element: ElementKey;
  name: string;
  kr: string;
  kanji: string;
  kana: string;
  romaji: string;
  meaning: string;
  strokes: number;
  charStrokes: number[];
  pronunciationElement?: string;
}

export interface SuriGyeokInfo {
  num: number;
  grade: '대길' | '소길' | '평/흉';
}

export interface Suri4GyeokResult {
  won: SuriGyeokInfo;
  hyung: SuriGyeokInfo;
  lee: SuriGyeokInfo;
  jung: SuriGyeokInfo;
  allLucky: boolean;
  allLuckyOrHalf: boolean;
  jungLucky: boolean;
}

export interface VtuberNamingOptions {
  birthDate: string;
  birthTime?: string;
  debutDate?: string;
  gender: NamingGender;
  surnameStyle: NamingStyle;
  surnameCategory: 'all' | SurnameCategory;
  fixedSurnameKey?: string;
  firstNameStyle: NamingStyle;
  characterAttribute: 'auto' | ElementKey;
  mbti?: string;
  requireLuckyJung?: boolean;
  requireAll4GyeokLucky?: boolean;
  requireYinYang?: boolean;
  requirePhoneticSangsaeng?: boolean;
  limit?: number;
}

export interface VtuberNameCandidate {
  id: string;
  surname: VtuberSurnameItem;
  firstName: VtuberFirstNameItem;
  fullNameDisplay: string;
  fullNameKr: string;
  fullNameRomaji: string;
  strokeList: number[];
  yinYangBalanced: boolean;
  pronunciationElements: WuXingHanja[];
  phoneticSangsaeng: boolean;
  suri: Suri4GyeokResult;
  score: number;
}

export interface VtuberNamingResult {
  saju: SajuResult | null;
  birthPrimaryElement: ElementKey;
  birthSecondaryElement: ElementKey | null;
  debutPrimaryElement: ElementKey | null;
  elementScores: Record<ElementKey, number>;
  targetElement: ElementKey;
  secondaryTargetElement: ElementKey;
  totalMatched: number;
  candidates: VtuberNameCandidate[];
}

let cachedKanjiDict: Record<string, KanjiData> | null = null;

// --- 1. 상수 데이터 (Constants) ---

export const elementLabels: Record<ElementKey, string> = {
  wood: '목(木) - 성장의 기운 (학생, 청춘, 요정, 숲)',
  fire: '화(火) - 확산의 기운 (악마, 드래곤, 빛)',
  earth: '토(土) - 중재의 기운 (평범한 인간, 일상, 대지)',
  metal: '금(金) - 결실의 기운 (사이보그, 기사, 기계)',
  water: '수(水) - 지혜의 기운 (해양, 심해, 얼음)',
};

export const elementStory: Record<ElementKey, string> = {
  wood: '맑고 풋풋한 나무(木)',
  fire: '폭발적인 대중의 관심(火)',
  earth: '단단하고 안정적인 대지(土)',
  metal: '예리하고 빛나는 보석(金)',
  water: '깊고 유연한 물(水)',
};

export const elementToHanja: Record<ElementKey, WuXingHanja> = {
  wood: '木',
  fire: '火',
  earth: '土',
  metal: '金',
  water: '水',
};

export const elementShortLabels: Record<ElementKey, string> = {
  wood: '목(木)',
  fire: '화(火)',
  earth: '토(土)',
  metal: '금(金)',
  water: '수(水)',
};

export const mbtiStory = {
  INTJ: '통찰력 있고 전략적인 INTJ의 기질을 조화시켜',
  INTP: '독창적이고 분석적인 INTP의 성향을 살려',
  ENTJ: '카리스마 넘치고 주도적인 ENTJ의 매력을 더해',
  ENTP: '재치 있고 창의적인 ENTP의 에너지를 담아',
  INFJ: '신비롭고 깊이 있는 INFJ의 분위기를 녹여내어',
  INFP: '감수성이 풍부하고 따뜻한 INFP의 감성을 더해',
  ENFJ: '다정하고 사람을 이끄는 ENFJ의 매력을 살려',
  ENFP: '자유롭고 열정적인 ENFP의 에너지를 듬뿍 담아',
  ISTJ: '차분하고 신뢰감 주는 ISTJ의 매력을 더해',
  ISFJ: '섬세하고 배려심 깊은 ISFJ의 따뜻함을 살려',
  ESTJ: '명확하고 리더십 있는 ESTJ의 기운을 담아',
  ESFJ: '사교적이고 친근한 ESFJ의 에너지를 조화시켜',
  ISTP: '쿨하고 다재다능한 ISTP의 매력을 녹여내어',
  ISFP: '온화하고 예술적인 ISFP의 감성을 더해',
  ESTP: '활동적이고 매력적인 ESTP의 에너지를 살려',
  ESFP: '밝고 긍정적인 에너지가 넘치는 ESFP의 기운을 담아',
};

export const mbtiWeights = {
  INTJ: { wood: 0.8, fire: 1.5, earth: 1.0, metal: 2.0, water: 1.2 },
  INTP: { wood: 0.8, fire: 1.2, earth: 1.0, metal: 2.5, water: 1.5 },
  ENTJ: { wood: 1.0, fire: 2.0, earth: 1.5, metal: 2.0, water: 1.0 },
  ENTP: { wood: 1.0, fire: 1.8, earth: 1.0, metal: 2.0, water: 1.5 },
  INFJ: { wood: 2.0, fire: 1.5, earth: 1.0, metal: 0.8, water: 2.0 },
  INFP: { wood: 2.5, fire: 1.5, earth: 1.0, metal: 0.5, water: 2.0 },
  ENFJ: { wood: 2.0, fire: 2.0, earth: 1.0, metal: 0.8, water: 1.5 },
  ENFP: { wood: 2.0, fire: 2.5, earth: 1.0, metal: 0.5, water: 1.5 },
  ISTJ: { wood: 1.0, fire: 0.8, earth: 2.5, metal: 2.0, water: 1.0 },
  ISFJ: { wood: 1.5, fire: 1.0, earth: 2.5, metal: 1.5, water: 1.5 },
  ESTJ: { wood: 1.0, fire: 1.2, earth: 2.0, metal: 2.5, water: 1.0 },
  ESFJ: { wood: 1.5, fire: 1.5, earth: 2.0, metal: 1.5, water: 1.5 },
  ISTP: { wood: 1.0, fire: 1.0, earth: 1.5, metal: 2.5, water: 1.5 },
  ISFP: { wood: 2.0, fire: 1.5, earth: 1.5, metal: 1.0, water: 2.0 },
  ESTP: { wood: 1.0, fire: 2.0, earth: 1.0, metal: 2.0, water: 1.5 },
  ESFP: { wood: 1.5, fire: 2.5, earth: 1.0, metal: 1.0, water: 2.0 },
};

export const luckyNumbers = [
  1, 3, 5, 6, 7, 8, 11, 13, 15, 16, 17, 18, 21, 23, 24, 25, 29, 31, 32, 33, 35, 37, 41, 45, 47, 48,
  52, 57, 58, 61, 63, 65, 67, 68, 75, 81,
];
export const halfLuckyNumbers = [2, 26, 30, 38, 39, 42, 49, 51, 53, 55, 71, 72, 73, 77];

const luckyNumberSet = new Set(luckyNumbers);
const halfLuckyNumberSet = new Set(halfLuckyNumbers);

export const luckyStrokes = [
  {
    num: 21,
    name: '두령격(頭領格)',
    desc: '탁월한 리더십과 매력으로 거대한 팬덤을 이끌고 굳건히 자리 잡는 대길수입니다.',
  },
  {
    num: 23,
    name: '융창격(隆昌格)',
    desc: '아침 해가 솟아오르듯 인기가 급상승하며, 큰 권위와 명성을 얻는 길수입니다.',
  },
  {
    num: 24,
    name: '입신격(立身格)',
    desc: '무에서 유를 창조하는 기운으로, 초반의 어려움을 딛고 막대한 재물과 인기를 거머쥡니다.',
  },
  {
    num: 31,
    name: '대성격(大成格)',
    desc: '의지가 굳건하고 뜻을 이루어, 장기적으로 흔들림 없이 이름을 널리 알리는 완벽한 길수입니다.',
  },
  {
    num: 32,
    name: '순풍격(順風格)',
    desc: '순조롭게 기회를 만나 뜻을 이루며, 합방이나 콜라보 등에서 귀인의 도움을 받아 대성합니다.',
  },
];

// --- 2. 공통 헬퍼 함수 (Helpers) ---

export const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

/**
 * 사주 오행 문자열 또는 @gracefullight/saju ElementLabel 객체를 내부 ElementKey로 정규화합니다.
 */
export const mapSajuElement = (input: unknown): ElementKey => {
  const map: Record<string, ElementKey> = {
    木: 'wood',
    wood: 'wood',
    목: 'wood',
    火: 'fire',
    fire: 'fire',
    화: 'fire',
    土: 'earth',
    earth: 'earth',
    토: 'earth',
    金: 'metal',
    金: 'metal',
    metal: 'metal',
    금: 'metal',
    水: 'water',
    water: 'water',
    수: 'water',
  };

  if (typeof input === 'string') {
    return map[input] || 'water';
  }

  if (input && typeof input === 'object') {
    const obj = input as Record<string, unknown>;
    const candidate = obj.key ?? obj.hanja ?? obj.elementLabel ?? obj.element ?? obj.korean;
    if (typeof candidate === 'string' && map[candidate]) {
      return map[candidate];
    }
  }

  return 'water';
};

export const isGenerating = (needed: string, provided: string): boolean => {
  const generatingMap: Record<string, string> = {
    wood: 'water',
    fire: 'wood',
    earth: 'fire',
    metal: 'earth',
    water: 'metal',
  };
  return generatingMap[needed] === provided;
};

export const detectLanguage = (
  text: string
): 'korean' | 'english' | 'japanese' | 'mixed' | 'empty' => {
  const sanitized = text.trim();

  if (!sanitized) return 'empty';

  const koreanRegex = /^[가-힣\s]+$/;
  const englishRegex = /^[a-zA-Z\s]+$/;
  const japaneseRegex = /^[ぁ-んァ-ヶ一-龥々〆・\s]+$/;

  if (koreanRegex.test(sanitized)) return 'korean';
  if (englishRegex.test(sanitized)) return 'english';
  if (japaneseRegex.test(sanitized)) return 'japanese';

  return 'mixed';
};

const englishStrokeMap: Record<string, number> = {
  A: 3,
  B: 2,
  C: 1,
  D: 2,
  E: 4,
  F: 3,
  G: 2,
  H: 3,
  I: 1,
  J: 2,
  K: 3,
  L: 2,
  M: 4,
  N: 3,
  O: 1,
  P: 2,
  Q: 2,
  R: 3,
  S: 1,
  T: 2,
  U: 1,
  V: 2,
  W: 4,
  X: 2,
  Y: 3,
  Z: 3,
};

const getEnglishStrokeCount = (name: string): number => {
  let strokes = 0;
  const upperName = name.toUpperCase().replace(/\s/g, '');
  for (const char of upperName) {
    strokes += englishStrokeMap[char] || 0;
  }
  return strokes;
};

const CHOSEONG_ARR = [
  'ㄱ',
  'ㄲ',
  'ㄴ',
  'ㄷ',
  'ㄸ',
  'ㄹ',
  'ㅁ',
  'ㅂ',
  'ㅃ',
  'ㅅ',
  'ㅆ',
  'ㅇ',
  'ㅈ',
  'ㅉ',
  'ㅊ',
  'ㅋ',
  'ㅌ',
  'ㅍ',
  'ㅎ',
];
const CHOSEONG_STROKES = [2, 4, 1, 2, 4, 3, 3, 4, 8, 2, 4, 1, 3, 6, 4, 3, 3, 4, 3];
const JUNGSEONG_STROKES = [2, 3, 3, 4, 2, 3, 3, 4, 2, 4, 5, 3, 3, 2, 4, 5, 3, 3, 1, 2, 1];
const JONGSEONG_STROKES = [
  0, 2, 4, 3, 1, 3, 4, 4, 5, 4, 6, 7, 5, 6, 7, 3, 4, 4, 2, 4, 1, 3, 4, 3, 4, 4, 3, 3,
];

const getKoreanSyllableStrokes = (name: string): number[] => {
  const result: number[] = [];
  const sanitizedName = name.replace(/\s/g, '');
  for (let i = 0; i < sanitizedName.length; i++) {
    const charCode = sanitizedName.charCodeAt(i);
    if (charCode >= 0xac00 && charCode <= 0xd7a3) {
      const offset = charCode - 0xac00;
      const jongseongIndex = offset % 28;
      const jungseongIndex = Math.floor((offset % 588) / 28);
      const choseongIndex = Math.floor(offset / 588);
      result.push(
        CHOSEONG_STROKES[choseongIndex] +
          JUNGSEONG_STROKES[jungseongIndex] +
          JONGSEONG_STROKES[jongseongIndex]
      );
    }
  }
  return result;
};

const getKoreanStrokeCount = (name: string): number => {
  return getKoreanSyllableStrokes(name).reduce((sum, s) => sum + s, 0);
};

const kanaStrokeMap: Record<string, number> = {
  // === 히라가나 ===
  あ: 3,
  い: 2,
  う: 2,
  え: 2,
  お: 3,
  ぁ: 3,
  ぃ: 2,
  ぅ: 2,
  ぇ: 2,
  ぉ: 3,
  か: 3,
  き: 4,
  く: 1,
  け: 3,
  こ: 2,
  が: 5,
  ぎ: 6,
  ぐ: 3,
  げ: 5,
  ご: 4,
  さ: 3,
  し: 1,
  す: 2,
  せ: 3,
  そ: 1,
  ざ: 5,
  じ: 3,
  ず: 4,
  ぜ: 5,
  ぞ: 3,
  た: 4,
  ち: 2,
  つ: 1,
  て: 1,
  と: 2,
  だ: 6,
  ぢ: 4,
  づ: 3,
  で: 3,
  ど: 4,
  っ: 1,
  な: 5,
  に: 3,
  ぬ: 2,
  ね: 4,
  の: 1,
  は: 3,
  ひ: 1,
  ふ: 4,
  へ: 1,
  ほ: 4,
  ば: 5,
  び: 3,
  ぶ: 6,
  べ: 3,
  ぼ: 6,
  ぱ: 5,
  ぴ: 3,
  ぷ: 6,
  ぺ: 3,
  ぽ: 6,
  ま: 3,
  み: 2,
  む: 3,
  め: 2,
  も: 3,
  や: 3,
  ゆ: 2,
  よ: 2,
  ゃ: 3,
  ゅ: 2,
  ょ: 2,
  ら: 2,
  り: 2,
  る: 1,
  れ: 2,
  ろ: 1,
  わ: 2,
  ゐ: 3,
  ゑ: 3,
  を: 3,
  ん: 1,
  // === 가타카나 ===
  ア: 2,
  イ: 2,
  ウ: 3,
  エ: 3,
  オ: 3,
  ァ: 2,
  ィ: 2,
  ゥ: 3,
  ェ: 3,
  ォ: 3,
  カ: 2,
  キ: 3,
  ク: 2,
  ケ: 3,
  コ: 2,
  ガ: 4,
  ギ: 5,
  グ: 4,
  ゲ: 5,
  ゴ: 4,
  サ: 3,
  シ: 3,
  ス: 2,
  セ: 2,
  ソ: 2,
  ザ: 5,
  ジ: 5,
  ズ: 4,
  ゼ: 4,
  ゾ: 4,
  タ: 3,
  チ: 3,
  ツ: 3,
  テ: 3,
  ト: 2,
  ダ: 5,
  ヂ: 5,
  ヅ: 5,
  デ: 5,
  ド: 4,
  ッ: 3,
  ナ: 2,
  ニ: 2,
  ヌ: 2,
  ネ: 4,
  ノ: 1,
  ハ: 2,
  ヒ: 2,
  フ: 1,
  ヘ: 1,
  ホ: 4,
  バ: 4,
  ビ: 4,
  ブ: 3,
  ベ: 3,
  ボ: 6,
  パ: 4,
  ピ: 4,
  プ: 3,
  ペ: 3,
  ポ: 6,
  マ: 2,
  ミ: 3,
  ム: 2,
  メ: 2,
  モ: 3,
  ヤ: 2,
  ユ: 2,
  ヨ: 3,
  ャ: 2,
  ュ: 2,
  ョ: 3,
  ラ: 2,
  リ: 2,
  ル: 2,
  レ: 1,
  ロ: 3,
  ワ: 2,
  ヰ: 4,
  ヱ: 3,
  ヲ: 3,
  ン: 2,
  // === 특수 기호 ===
  ー: 1,
  々: 3,
};

export const getJapaneseStrokeCount = async (
  name: string
): Promise<{ strokes: number; missingChars: string[] }> => {
  let strokes = 0;
  const missingChars: string[] = [];
  const sanitizedName = name.replace(/\s/g, '');

  if (!cachedKanjiDict) {
    const response = await fetch('/db/kanji_strokes.json');
    cachedKanjiDict = await response.json();
  }

  for (const char of sanitizedName) {
    if (kanaStrokeMap[char]) {
      strokes += kanaStrokeMap[char];
    } else if (cachedKanjiDict![char]) {
      strokes += cachedKanjiDict![char].original_stroke_count!;
    } else if (/[\u4e00-\u9faf]/.test(char)) {
      strokes += 7;
      missingChars.push(char);
    } else {
      strokes += 1;
    }
  }

  return { strokes, missingChars };
};

export const getStrokeCount = async (
  name: string,
  language: string
): Promise<{ strokes: number; missingChars: string[] }> => {
  let strokes = 0;
  let missingChars: string[] = [];

  switch (language) {
    case 'korean':
      strokes = getKoreanStrokeCount(name);
      break;
    case 'english':
      strokes = getEnglishStrokeCount(name);
      break;
    case 'japanese': {
      const jpResult = await getJapaneseStrokeCount(name);
      strokes = jpResult.strokes;
      missingChars = jpResult.missingChars;
      break;
    }
    default:
      strokes = 10;
  }

  const finalStrokes = strokes > 81 ? (strokes % 80) + 1 : strokes;

  return {
    strokes: finalStrokes,
    missingChars,
  };
};

// --- 3. qiming-prototype-master 기반 성명학 검증 & 버튜버 작명 엔진 ---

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

const combinedBadRegex = badPatterns.length > 0 ? new RegExp(badPatterns.map((p) => p.source).join('|')) : null;

export const isBadKoreanName = (fullNameKr: string): boolean => {
  const normalized = fullNameKr.replace(/\s+/g, '');
  if (exactBadNames.has(normalized)) return true;
  if (combinedBadRegex && combinedBadRegex.test(normalized)) return true;
  return false;
};

const ALL_ELEMENTS: ElementKey[] = ['wood', 'fire', 'earth', 'metal', 'water'];

export const getAllVtuberSurnames = (): VtuberSurnameItem[] => {
  const map = vtuberLastNameData.vtuberSurnames as Record<ElementKey, VtuberSurnameItem[]>;
  return ALL_ELEMENTS.flatMap((el) => map[el]);
};

export const getAllVtuberFirstNames = (): VtuberFirstNameItem[] => {
  const map = vtuberFirstNameData.vtuberNames as Record<ElementKey, VtuberFirstNameItem[]>;
  return ALL_ELEMENTS.flatMap((el) => map[el]);
};

export const getSurnameKey = (surname: VtuberSurnameItem): string =>
  `${surname.style}:${surname.category}:${surname.name}:${surname.kanji}`;

const getGivenStrokeList = (
  firstName: VtuberFirstNameItem,
  surnameStyle: NamingStyle
): number[] => {
  if (firstName.style === 'korean') {
    if (!firstName.isPureKorean && firstName.hanjaStrokes && firstName.hanjaStrokes.length > 0) {
      return firstName.hanjaStrokes;
    }
    const syl = getKoreanSyllableStrokes(firstName.name);
    return syl.length > 0 ? syl : [firstName.strokes];
  }

  if (firstName.style === 'japanese') {
    if (surnameStyle === 'japanese' && firstName.kanjiStrokes) {
      return [firstName.kanjiStrokes];
    }
    return [firstName.strokes];
  }

  return [firstName.strokes];
};

const formatFullName = (
  surname: VtuberSurnameItem,
  firstName: VtuberFirstNameItem
): { display: string; kr: string; romaji: string } => {
  const kr = `${surname.kr} ${firstName.kr}`;

  // 서양풍이 하나라도 포함되면 이름 + 성(Given Surname) 표기도 병기하거나, 스타일별로 자연스럽게 구성
  if (surname.style === 'western' && firstName.style === 'western') {
    return {
      display: `${firstName.name} ${surname.name}`,
      kr: `${firstName.kr} ${surname.kr}`,
      romaji: `${firstName.romaji} ${surname.romaji}`,
    };
  }

  if (surname.style === 'korean' && firstName.style === 'korean') {
    const hanjaPart =
      surname.kanji && firstName.kanji ? ` (${surname.kanji}${firstName.kanji})` : '';
    return {
      display: `${surname.name}${firstName.name}${hanjaPart}`,
      kr: `${surname.kr}${firstName.kr}`,
      romaji: `${surname.romaji} ${firstName.romaji}`,
    };
  }

  if (surname.style === 'japanese' && firstName.style === 'japanese') {
    return {
      display: `${surname.kanji} ${firstName.kanji || firstName.name}`,
      kr,
      romaji: `${surname.romaji} ${firstName.romaji}`,
    };
  }

  // 혼합 스타일 (예: 일본풍 성씨 + 서양풍 이름, 한국풍 성씨 + 서양풍/일본풍 이름)
  return {
    display: `${surname.name} ${firstName.name}`,
    kr,
    romaji: `${surname.romaji} ${firstName.romaji}`,
  };
};

/**
 * 사주 용신 + 데뷔일 + 캐릭터 속성 + MBTI + 81수리 4격 + 음양조화 + 발음오행을 통합한 버튜버 작명 엔진
 */
export const generateVtuberNames = async (
  options: VtuberNamingOptions
): Promise<VtuberNamingResult> => {
  const adapter = await createLuxonAdapter();
  const calcGender = options.gender === 'male' ? 'male' : 'female';

  const elementScores: Record<ElementKey, number> = {
    wood: 0,
    fire: 0,
    earth: 0,
    metal: 0,
    water: 0,
  };

  let saju: SajuResult | null = null;
  let birthPrimaryElement: ElementKey = 'water';
  let birthSecondaryElement: ElementKey | null = null;

  if (options.birthDate) {
    const [y, m, d] = options.birthDate.split('-').map(Number);
    const [hh, mm] = (options.birthTime || '12:00').split(':').map(Number);
    const birthDt = DateTime.fromObject(
      { year: y, month: m, day: d, hour: hh || 12, minute: mm || 0 },
      { zone: 'Asia/Seoul' }
    );
    if (birthDt.isValid) {
      saju = getSaju(birthDt, { adapter, gender: calcGender });
      birthPrimaryElement = mapSajuElement(saju.yongShen.primary);
      elementScores[birthPrimaryElement] += 10;

      if (saju.yongShen.secondary) {
        birthSecondaryElement = mapSajuElement(saju.yongShen.secondary);
        elementScores[birthSecondaryElement] += 6;
      }
    }
  }

  let debutPrimaryElement: ElementKey | null = null;
  if (options.debutDate) {
    const [dy, dm, dd] = options.debutDate.split('-').map(Number);
    const debutDt = DateTime.fromObject(
      { year: dy, month: dm, day: dd, hour: 12, minute: 0 },
      { zone: 'Asia/Seoul' }
    );
    if (debutDt.isValid) {
      const debutSaju = getSaju(debutDt, { adapter, gender: calcGender });
      debutPrimaryElement = mapSajuElement(debutSaju.yongShen.primary);
      elementScores[debutPrimaryElement] += 5;
    }
  }

  if (options.characterAttribute !== 'auto') {
    elementScores[options.characterAttribute] += 15;
  }

  if (options.mbti && mbtiWeights[options.mbti as keyof typeof mbtiWeights]) {
    const weights = mbtiWeights[options.mbti as keyof typeof mbtiWeights];
    for (const el of ALL_ELEMENTS) {
      const base = elementScores[el] || 1;
      elementScores[el] = Number((base * weights[el]).toFixed(2));
    }
  }

  const rankedElements = [...ALL_ELEMENTS].sort((a, b) => elementScores[b] - elementScores[a]);
  const targetElement = rankedElements[0];
  const secondaryTargetElement = rankedElements[1];

  const surnameMap = vtuberLastNameData.vtuberSurnames as Record<ElementKey, VtuberSurnameItem[]>;
  const firstNameMap = vtuberFirstNameData.vtuberNames as Record<ElementKey, VtuberFirstNameItem[]>;

  // 후보 성씨 풀 수집
  let surnamePool: VtuberSurnameItem[];
  if (options.fixedSurnameKey) {
    const found = getAllVtuberSurnames().find((s) => getSurnameKey(s) === options.fixedSurnameKey);
    surnamePool = found ? [found] : [];
  } else {
    const preferredElements = [targetElement, secondaryTargetElement];
    surnamePool = preferredElements.flatMap((el) => surnameMap[el]).filter(
      (s) =>
        s.style === options.surnameStyle &&
        (options.surnameCategory === 'all' || s.category === options.surnameCategory)
    );

    if (surnamePool.length === 0) {
      surnamePool = getAllVtuberSurnames().filter(
        (s) =>
          s.style === options.surnameStyle &&
          (options.surnameCategory === 'all' || s.category === options.surnameCategory)
      );
    }
  }

  // 후보 이름 풀 수집 (1순위 타겟 오행 + 2순위 차선/상생 오행)
  const firstNameElements = [targetElement, secondaryTargetElement];
  const firstNamePool = firstNameElements
    .flatMap((el) => firstNameMap[el])
    .filter((f) => {
      if (f.style !== options.firstNameStyle) return false;
      if (options.gender === 'neutral') return f.gender === 'neutral';
      return f.gender === options.gender || f.gender === 'neutral';
    });

  const matched: VtuberNameCandidate[] = [];

  for (const surname of surnamePool) {
    for (const firstName of firstNamePool) {
      const formatted = formatFullName(surname, firstName);
      if (isBadKoreanName(formatted.kr)) continue;

      const givenStrokes = getGivenStrokeList(firstName, surname.style);
      const strokeList = [...surname.charStrokes, ...givenStrokes];
      const yinYangBalanced = checkYinYangHarmony(strokeList);

      if (options.requireYinYang && !yinYangBalanced) continue;

      const suri = calculateSuri4Gyeok(surname.strokes, givenStrokes);
      if (options.requireLuckyJung && !suri.jungLucky) continue;
      if (options.requireAll4GyeokLucky && !suri.allLucky) continue;

      const proElements = getProWuXingFromHangul(`${surname.kr}${firstName.kr}`);
      const phoneticSangsaeng = checkPhoneticSangsaeng(proElements);
      if (options.requirePhoneticSangsaeng && !phoneticSangsaeng) continue;

      let score = 20;
      if (firstName.element === targetElement) score += 25;
      else if (firstName.element === secondaryTargetElement) score += 15;
      else if (isGenerating(targetElement, firstName.element)) score += 10;

      if (surname.element === targetElement) score += 15;
      else if (surname.element === secondaryTargetElement) score += 10;
      else if (isGenerating(targetElement, surname.element)) score += 5;

      if (suri.allLucky) score += 20;
      else if (suri.jungLucky) score += 15;
      else if (suri.jung.grade === '소길') score += 8;

      if (yinYangBalanced) score += 10;
      if (phoneticSangsaeng) score += 10;

      matched.push({
        id: `${getSurnameKey(surname)}__${firstName.style}:${firstName.name}`,
        surname,
        firstName,
        fullNameDisplay: formatted.display,
        fullNameKr: formatted.kr,
        fullNameRomaji: formatted.romaji,
        strokeList,
        yinYangBalanced,
        pronunciationElements: proElements,
        phoneticSangsaeng,
        suri,
        score: Math.min(score, 100),
      });
    }
  }

  // 같은 점수대 내에서는 매번 다른 조합이 상단에 나오도록 셔플 후 점수 내림차순 정렬
  const shuffled = shuffleArray(matched);
  shuffled.sort((a, b) => b.score - a.score);

  const limit = options.limit ?? 60;

  return {
    saju,
    birthPrimaryElement,
    birthSecondaryElement,
    debutPrimaryElement,
    elementScores,
    targetElement,
    secondaryTargetElement,
    totalMatched: shuffled.length,
    candidates: shuffled.slice(0, limit),
  };
};
