export type Country = 'US' | 'UK' | 'UAE' | 'SG';
export type Tier = 'SSS' | 'SS' | 'S' | 'A+' | 'A' | 'A-' | 'B+' | 'B' | 'C';
export type Ladder = '冲刺+' | '冲刺' | '主申+' | '主申' | '保底';
export type Status = '规划中' | '材料准备' | '已提交' | 'Waitlist' | '已录取' | '已拒绝';
export type EventType = 'submitted' | 'email' | 'interview' | 'offer' | 'rejection' | 'note';

export interface AppEvent {
  id: string;
  date: string;
  type: EventType;
  note: string;
}

export interface Application {
  id: string;
  school: string;
  schoolLogo: string;
  program: string;
  country: Country;
  tier: Tier;
  ladder: Ladder;
  status: Status;
  deadline: string;
  language: string;
  budget: number;
  notes: string;
  updatedAt: string;
  events: AppEvent[];
}

export const TIER_ORDER: Record<Tier, number> = { SSS: 0, SS: 1, S: 2, 'A+': 3, A: 4, 'A-': 5, 'B+': 6, B: 7, C: 8 };
export const LADDER_ORDER: Record<Ladder, number> = { '冲刺+': 0, '冲刺': 1, '主申+': 2, '主申': 3, '保底': 4 };
export const STATUS_ORDER: Record<Status, number> = { '规划中': 0, '材料准备': 1, '已提交': 2, Waitlist: 3, '已录取': 4, '已拒绝': 5 };

export const COUNTRIES: Country[] = ['US', 'UK', 'UAE', 'SG'];
export const COUNTRY_FLAGS: Record<Country, string> = { US: '🇺🇸', UK: '🇬🇧', UAE: '🇦🇪', SG: '🇸🇬' };
export const TIERS: Tier[] = ['SSS', 'SS', 'S', 'A+', 'A', 'A-', 'B+', 'B', 'C'];
export const LADDERS: Ladder[] = ['冲刺+', '冲刺', '主申+', '主申', '保底'];
export const STATUSES: Status[] = ['规划中', '材料准备', '已提交', 'Waitlist', '已录取', '已拒绝'];
export const EVENT_TYPES: EventType[] = ['submitted', 'email', 'interview', 'offer', 'rejection', 'note'];

export const EVENT_ICONS: Record<EventType, string> = {
  submitted: '📝',
  email: '📧',
  interview: '🎤',
  offer: '✅',
  rejection: '❌',
  note: '💬',
};
