import type { Tier, Ladder, Status } from '../types';

const TIER_STYLES: Record<Tier, string> = {
  SSS: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
  SS:  'bg-teal-100   text-teal-700   dark:bg-teal-900/40   dark:text-teal-300',
  S:   'bg-cyan-100   text-cyan-700   dark:bg-cyan-900/40   dark:text-cyan-300',
  'A+':'bg-blue-100   text-blue-700   dark:bg-blue-900/40   dark:text-blue-300',
  A:   'bg-green-100  text-green-700  dark:bg-green-900/40  dark:text-green-300',
  'A-':'bg-amber-100  text-amber-700  dark:bg-amber-900/40  dark:text-amber-300',
  'B+':'bg-pink-100   text-pink-700   dark:bg-pink-900/40   dark:text-pink-300',
  B:   'bg-gray-100   text-gray-600   dark:bg-gray-700      dark:text-gray-300',
  C:   'bg-orange-100 text-orange-600 dark:bg-orange-900/40 dark:text-orange-300',
};

const LADDER_STYLES: Record<Ladder, string> = {
  '冲刺+': 'bg-red-100    text-red-700    dark:bg-red-900/40    dark:text-red-300 font-semibold',
  '冲刺':  'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
  '主申+': 'bg-blue-100   text-blue-700   dark:bg-blue-900/40   dark:text-blue-300 font-semibold',
  '主申':  'bg-sky-100    text-sky-700    dark:bg-sky-900/40    dark:text-sky-300',
  '保底':  'bg-green-100  text-green-700  dark:bg-green-900/40  dark:text-green-300',
};

const STATUS_DOTS: Record<Status, string> = {
  '规划中':  '#9CA3AF',
  '材料准备':'#F59E0B',
  '已提交':  '#3B82F6',
  Waitlist:  '#F97316',
  '已录取':  '#10B981',
  '已拒绝':  '#EF4444',
};

export function TierBadge({ tier }: { tier: Tier }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${TIER_STYLES[tier]}`}>
      {tier}
    </span>
  );
}

export function LadderBadge({ ladder }: { ladder: Ladder }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${LADDER_STYLES[ladder]}`}>
      {ladder}
    </span>
  );
}

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-700 dark:text-gray-300">
      <span
        className="inline-block w-2 h-2 rounded-full flex-shrink-0"
        style={{ background: STATUS_DOTS[status] }}
      />
      {status}
    </span>
  );
}
