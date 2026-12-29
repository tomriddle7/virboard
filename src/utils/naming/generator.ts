import { DateTime } from 'luxon';
import { createLuxonAdapter } from '@gracefullight/saju/adapters/luxon';
import { getSaju } from '@gracefullight/saju';
import type { SajuResult } from '@gracefullight/saju';
import vtuberFirstNameData from './assets/vtuber_first_name.json';
import vtuberLastNameData from './assets/vtuber_last_name.json';
import { ALL_ELEMENTS, isGenerating, mapSajuElement, mbtiWeights, shuffleArray } from './constants';
import { getKoreanSyllableStrokes } from './strokes';
import {
  calculateSuri4Gyeok,
  checkPhoneticSangsaeng,
  checkYinYangHarmony,
  getProWuXingFromHangul,
  isBadKoreanName,
} from './suri';
import type {
  ElementKey,
  NamingStyle,
  VtuberFirstNameItem,
  VtuberNameCandidate,
  VtuberNamingOptions,
  VtuberNamingResult,
  VtuberSurnameItem,
} from './types';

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
