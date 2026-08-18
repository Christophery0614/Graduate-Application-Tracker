import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, AreaChart, Area,
} from 'recharts';
import { format, parseISO, differenceInDays } from 'date-fns';
import { CalendarDays, CheckCircle2, Clock, XCircle, FileText } from 'lucide-react';
import type { Application, Status, Country, Ladder } from '../types';
import { COUNTRY_FLAGS, LADDERS } from '../types';

interface Props {
  applications: Application[];
}

const STATUS_COLORS: Record<Status, string> = {
  '规划中': '#9CA3AF', '材料准备': '#F59E0B', '已提交': '#3B82F6',
  Waitlist: '#F97316', '已录取': '#10B981', '已拒绝': '#EF4444',
};
const COUNTRY_COLORS: Record<Country, string> = { US: '#3B82F6', UK: '#EF4444', UAE: '#10B981', SG: '#F97316' };

function StatCard({ label, value, icon: Icon, color }: { label: string; value: number; icon: React.ElementType; color: string }) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-5 flex items-center gap-4">
      <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: color + '1a' }}>
        <Icon size={20} style={{ color }} />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{value}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{label}</p>
      </div>
    </div>
  );
}

export default function Dashboard({ applications }: Props) {
  const total = applications.length;
  const submitted = applications.filter(a => ['已提交', 'Waitlist', '已录取', '已拒绝'].includes(a.status)).length;
  const offers = applications.filter(a => a.status === '已录取').length;
  const rejections = applications.filter(a => a.status === '已拒绝').length;
  const pending = applications.filter(a => ['规划中', '材料准备', '已提交', 'Waitlist'].includes(a.status)).length;

  // Status donut
  const statusCounts = Object.entries(
    applications.reduce<Partial<Record<Status, number>>>((acc, a) => {
      acc[a.status] = (acc[a.status] ?? 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value: value ?? 0, color: STATUS_COLORS[name as Status] }));

  // Country bar
  const countryCounts = (['US', 'UK', 'UAE', 'SG'] as Country[]).map(c => ({
    country: `${COUNTRY_FLAGS[c]} ${c}`,
    count: applications.filter(a => a.country === c).length,
    fill: COUNTRY_COLORS[c],
  }));

  // Submission timeline (cumulative by submit event date)
  const submitEvents = applications
    .flatMap(a => a.events.filter(e => e.type === 'submitted').map(e => e.date))
    .filter(Boolean)
    .sort();

  let cumulative = 0;
  const timelineData = submitEvents.map(date => {
    cumulative++;
    return { date: format(parseISO(date), 'MMM d'), count: cumulative };
  });

  // Ladder progress
  const ladderProgress = LADDERS.map(ladder => {
    const group = applications.filter(a => a.ladder === ladder);
    const done = group.filter(a => ['已提交', 'Waitlist', '已录取', '已拒绝'].includes(a.status)).length;
    return { ladder, total: group.length, done };
  }).filter(l => l.total > 0);

  // Upcoming deadlines
  const today = new Date();
  const upcoming = applications
    .filter(a => a.deadline && !['已录取', '已拒绝'].includes(a.status))
    .map(a => ({ ...a, daysLeft: differenceInDays(parseISO(a.deadline), today) }))
    .filter(a => a.daysLeft >= 0)
    .sort((a, b) => a.daysLeft - b.daysLeft)
    .slice(0, 5);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Dashboard</h1>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <StatCard label="Total" value={total} icon={FileText} color="#6366F1" />
        <StatCard label="Submitted" value={submitted} icon={CheckCircle2} color="#3B82F6" />
        <StatCard label="Offers" value={offers} icon={CheckCircle2} color="#10B981" />
        <StatCard label="Rejections" value={rejections} icon={XCircle} color="#EF4444" />
        <StatCard label="Pending" value={pending} icon={Clock} color="#F59E0B" />
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Status donut */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-5">
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">Status Distribution</h2>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="50%" height={160}>
              <PieChart>
                <Pie data={statusCounts} cx="50%" cy="50%" innerRadius={45} outerRadius={70}
                  dataKey="value" paddingAngle={2}>
                  {statusCounts.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: 'var(--tw-bg)', border: 'none', borderRadius: 8, fontSize: 12 }}
                  formatter={(v: number) => [v, 'apps']}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2">
              {statusCounts.map(s => (
                <div key={s.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: s.color }} />
                    <span className="text-xs text-gray-600 dark:text-gray-400">{s.name}</span>
                  </div>
                  <span className="text-xs font-medium text-gray-900 dark:text-gray-100">{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Country bar */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-5">
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">By Country / Region</h2>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={countryCounts} margin={{ top: 0, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis dataKey="country" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip
                contentStyle={{ borderRadius: 8, fontSize: 12, border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                formatter={(v: number) => [v, 'apps']}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {countryCounts.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Submission timeline */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-5">
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">Cumulative Submissions</h2>
          {timelineData.length === 0 ? (
            <div className="h-36 flex items-center justify-center text-sm text-gray-400">
              No submissions logged yet — add "submitted" events to applications to see your pace.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={140}>
              <AreaChart data={timelineData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="subGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12, border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }} />
                <Area type="monotone" dataKey="count" stroke="#3B82F6" strokeWidth={2} fill="url(#subGrad)" dot={{ r: 3, fill: '#3B82F6' }} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Ladder progress */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-5">
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">Ladder Progress</h2>
          <div className="space-y-3">
            {ladderProgress.map(({ ladder, total: tot, done }) => (
              <div key={ladder}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{ladder}</span>
                  <span className="text-xs text-gray-500">{done}/{tot} submitted</span>
                </div>
                <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full transition-all"
                    style={{ width: `${tot > 0 ? (done / tot) * 100 : 0}%` }}
                  />
                </div>
              </div>
            ))}
            {ladderProgress.length === 0 && (
              <p className="text-sm text-gray-400">No applications added yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Upcoming deadlines */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-5">
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4 flex items-center gap-2">
          <CalendarDays size={16} /> Upcoming Deadlines
        </h2>
        {upcoming.length === 0 ? (
          <p className="text-sm text-gray-400">No upcoming deadlines — add deadlines to your applications.</p>
        ) : (
          <div className="space-y-2">
            {upcoming.map(a => (
              <div key={a.id} className="flex items-center justify-between py-2 border-b border-gray-50 dark:border-gray-800 last:border-0">
                <div>
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{a.school}</span>
                  <span className="text-xs text-gray-500 ml-2">{a.program}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-500">{format(parseISO(a.deadline), 'MMM d, yyyy')}</span>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    a.daysLeft < 30
                      ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'
                      : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                  }`}>
                    {a.daysLeft === 0 ? 'Today' : `${a.daysLeft}d`}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
