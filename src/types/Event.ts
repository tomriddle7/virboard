export type VtuberActivity = 'Active' | 'Graduated' | 'Inactive' | 'Terminated';

// 팬 광고 이벤트 인터페이스
export interface VtuberEvent {
  id: string;
  vtuber_id: string;
  thumbnail?: string;
  status?: string;
  title: string;
  start: Date;
  end: Date;
  color: string;
  type?: string;
  location?: string;
  latitude?: string;
  longitude?: string;
  link?: string;
  memo?: string;
}

// JSON에서 막 읽어온 Raw 데이터 타입 정의
export type RawEvent = Omit<VtuberEvent, "start" | "end"> & {
  funding_start_at?: string;
  funding_end_at?: string;
  funding_over_at?: string;
  event_start_at: string;
  event_end_at: string;
};

export interface VtuberProfile {
  privacy: "Public" | "Private";
  activity: VtuberActivity;
  id: string;
  name: string;
  name_en?: string;
  name_ja?: string;
  agency: string;
  nation?: string;
  generation: string[];
  color: string;
  birth: Date;
  debut: Date;
  link?: string;
  unit: string[];
  thumbnail: string;
  platforms: Record<string, string>;
}

export type RawVTuber = Omit<VtuberProfile, "birth" | "debut"> & {
  birth: string;
  debut: string;
};
