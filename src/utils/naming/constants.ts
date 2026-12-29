import type { ElementKey, WuXingHanja } from './types';

export const ALL_ELEMENTS: ElementKey[] = ['wood', 'fire', 'earth', 'metal', 'water'];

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

export const luckyNumberSet = new Set(luckyNumbers);
export const halfLuckyNumberSet = new Set(halfLuckyNumbers);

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
