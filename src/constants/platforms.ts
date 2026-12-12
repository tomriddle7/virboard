export interface PlatformLogoInfo {
  name: string;
  src: string;
}

const PLATFORM_LOGO_MAP: Record<string, PlatformLogoInfo> = {
  youtube: { name: 'YouTube', src: '/images/platforms/youtube.svg' },
  x: { name: 'X', src: '/images/platforms/x.svg' },
  hololive: { name: 'Hololive', src: '/images/platforms/hololive.svg' },
  nijisanji: { name: 'Nijisanji', src: '/images/platforms/nijisanji.svg' },
  chzzk: { name: '치지직', src: '/images/platforms/chzzk.svg' },
  twitch: { name: 'Twitch', src: '/images/platforms/twitch.svg' },
  cafenaver: { name: '네이버 카페', src: '/images/platforms/cafe-naver.svg' },
  stellive: { name: '스텔라이브', src: '/images/platforms/stellive.svg' },
  liveruli: { name: '라이브루리', src: '/images/platforms/liveruli.webp' },
};

export const getPlatformLogoInfo = (platform: string): PlatformLogoInfo => {
  const key = platform.toLowerCase();
  return PLATFORM_LOGO_MAP[key] || { name: platform, src: '/images/platforms/website.svg' };
};
