import type { KanjiData, NameLanguage } from './types';

let cachedKanjiDict: Record<string, KanjiData> | null = null;

export const detectLanguage = (text: string): NameLanguage => {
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

export const CHOSEONG_ARR = [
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

export const getKoreanSyllableStrokes = (name: string): number[] => {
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
