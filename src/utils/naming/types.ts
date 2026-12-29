import type { SajuResult } from '@gracefullight/saju';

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

export type NameLanguage = 'korean' | 'english' | 'japanese' | 'mixed' | 'empty';
export type AppraisalGender = 'female' | 'male' | 'none';

export interface AppraisalInput {
  customName: string;
  nameTheme: string;
  birthDate: string;
  mbti: string;
  gender: AppraisalGender;
  detectedLang: Exclude<NameLanguage, 'mixed' | 'empty'>;
}

export interface AppraisalResult {
  totalScore: number;
  sajuBalance: string;
  mbtiSynergy: string;
  strokesLuck: string;
  comment: string;
  missingKanjiList: string[];
}
