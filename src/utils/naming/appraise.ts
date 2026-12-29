import { DateTime } from 'luxon';
import { createLuxonAdapter } from '@gracefullight/saju/adapters/luxon';
import { getSaju } from '@gracefullight/saju';
import { KANJI_REPORT_GAS_URL } from '@/constants/env';
import {
  halfLuckyNumbers,
  isGenerating,
  luckyNumbers,
  mapSajuElement,
  mbtiWeights,
} from './constants';
import { getStrokeCount } from './strokes';
import type { AppraisalInput, AppraisalResult } from './types';

export const reportMissingKanji = (customName: string, missingKanjiList: string[]): void => {
  if (!KANJI_REPORT_GAS_URL || missingKanjiList.length === 0) return;

  fetch(KANJI_REPORT_GAS_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customName,
      missingKanji: missingKanjiList.join(', '),
    }),
  }).catch((err) => console.error('구글 시트 전송 실패:', err));
};

export const appraiseVtuberName = async (input: AppraisalInput): Promise<AppraisalResult> => {
  const adapter = await createLuxonAdapter();
  let totalScore = 30;
  let sajuBalance = 'C';
  let mbtiSynergy = '-';
  let strokesLuck = '평(平)';
  let comment = '';

  const strokeData = await getStrokeCount(input.customName, input.detectedLang);
  const { strokes, missingChars: missingKanjiList } = strokeData;

  const isLucky = luckyNumbers.includes(strokes);
  const isHalfLucky = halfLuckyNumbers.includes(strokes);

  if (isLucky) {
    strokesLuck = '대길(大吉)';
    totalScore += 30;
  } else if (isHalfLucky) {
    strokesLuck = '소길(小吉)';
    totalScore += 20;
  } else {
    totalScore += 10;
  }

  const [year, month, day] = input.birthDate.split('-');
  const birthDt = DateTime.fromObject(
    {
      year: Number(year),
      month: Number(month),
      day: Number(day),
      hour: 12,
      minute: 0,
    },
    { zone: 'Asia/Seoul' }
  );

  if (birthDt.isValid) {
    const calcGender: 'male' | 'female' = input.gender === 'none' ? 'female' : input.gender;
    const saju = getSaju(birthDt, { adapter, gender: calcGender });
    const neededElement = mapSajuElement(saju.yongShen.primary);

    if (neededElement === input.nameTheme) {
      sajuBalance = 'S';
      totalScore += 25;
    } else if (isGenerating(neededElement, input.nameTheme)) {
      sajuBalance = 'A';
      totalScore += 20;
    } else {
      sajuBalance = 'B';
      totalScore += 10;
    }
  }

  if (input.mbti && mbtiWeights[input.mbti as keyof typeof mbtiWeights]) {
    const weight =
      mbtiWeights[input.mbti as keyof typeof mbtiWeights][
        input.nameTheme as keyof (typeof mbtiWeights)['INTJ']
      ];
    if (weight >= 2.0) {
      mbtiSynergy = 'S';
      totalScore += 15;
    } else if (weight >= 1.5) {
      mbtiSynergy = 'A';
      totalScore += 10;
    } else {
      mbtiSynergy = 'B';
      totalScore += 5;
    }
  } else {
    totalScore += 10;
  }

  if (totalScore >= 85 && isLucky) {
    comment = `사주의 부족한 기운을 완벽히 채워주며 81수리까지 대길(${strokes}획)인 훌륭한 이름입니다. 하지만 데뷔일의 흥행운까지 고려한 '진짜 운명적 이름'을 만나신다면 폭발적인 성장을 하실 수 있습니다.`;
  } else if (!isLucky) {
    comment = `오행과 캐릭터의 밸런스는 나쁘지 않지만, '수리성명학' 관점에서 획수(${strokes}획)가 아쉽습니다. 방송 초기 성장이 더딜 수 있는 기운이 보여요.`;
  } else if (sajuBalance === 'B' || sajuBalance === 'C') {
    comment =
      '이름의 획수는 좋으나, 사주에서 간절히 필요로 하는 용신(부족한 오행)을 충분히 보완해주지 못하고 있습니다. 롱런을 위해서는 오행 밸런스가 중요합니다.';
  } else {
    comment =
      "전체적으로 무난한 이름입니다. 다만 시청자들의 뇌리에 단번에 박히고 알고리즘의 선택을 받을 '폭발적인 기운'은 다소 부족합니다.";
  }

  return {
    totalScore: Math.min(totalScore, 100),
    sajuBalance,
    mbtiSynergy,
    strokesLuck,
    comment,
    missingKanjiList,
  };
};
