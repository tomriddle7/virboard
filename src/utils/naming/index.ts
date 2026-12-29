export type {
  KanjiData,
  ElementKey,
  WuXingHanja,
  NamingStyle,
  SurnameCategory,
  NamingGender,
  VtuberFirstNameItem,
  VtuberSurnameItem,
  SuriGyeokInfo,
  Suri4GyeokResult,
  VtuberNamingOptions,
  VtuberNameCandidate,
  VtuberNamingResult,
  NameLanguage,
  AppraisalGender,
  AppraisalInput,
  AppraisalResult,
} from './types';

export {
  elementLabels,
  elementStory,
  elementToHanja,
  elementShortLabels,
  mbtiStory,
  mbtiWeights,
  luckyNumbers,
  halfLuckyNumbers,
  luckyStrokes,
  shuffleArray,
  mapSajuElement,
  isGenerating,
} from './constants';

export { detectLanguage, getJapaneseStrokeCount, getStrokeCount } from './strokes';

export {
  getProWuXingFromHangul,
  checkPhoneticSangsaeng,
  checkYinYangHarmony,
  calculateSuri4Gyeok,
  isBadKoreanName,
} from './suri';

export {
  getAllVtuberSurnames,
  getAllVtuberFirstNames,
  getSurnameKey,
  generateVtuberNames,
} from './generator';

export { appraiseVtuberName, reportMissingKanji } from './appraise';
