import { motion } from 'framer-motion';
import { format, parseISO, differenceInDays } from 'date-fns';
import type { Application } from '../types';
import { EVENT_ICONS } from '../types';
import SchoolLogo from './SchoolLogo';
import { TierBadge, LadderBadge, StatusBadge } from './Badges';

interface Props {
  app: Application;
  onClick: () => void;
}

export default function ApplicationCard({ app, onClick }: Props) {
  const today = new Date();
  const hasDeadline = Boolean(app.deadline);
  const daysLeft = hasDeadline ? differenceInDays(parseISO(app.deadline), today) : null;
  const deadlineUrgent = daysLeft !== null && daysLeft < 30;
  const lastEvents = [...app.events].sort((a, b) => a.date.localeCompare(b.date)).slice(-2);

  return (
    <motion.div
      whileHover={{ y: -3, boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      onClick={onClick}
      className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-4 cursor-pointer select-none"
    >
      {/* Header row */}
      <div className="flex items-start gap-3">
        <SchoolLogo school={app.school} logoUrl={app.schoolLogo} size={44} />
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm text-gray-900 dark:text-gray-100 truncate">{app.school}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{app.program}</p>
        </div>
        <TierBadge tier={app.tier} />
      </div>

      {/* Badges row */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        <LadderBadge ladder={app.ladder} />
        <StatusBadge status={app.status} />
      </div>

      {/* Details row */}
      <div className="mt-3 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
        <span className="truncate max-w-[140px]">{app.language}</span>
        <span>~{app.budget}w USD</span>
      </div>

      {/* Deadline */}
      {hasDeadline && (
        <div className={`mt-2 text-xs font-medium ${deadlineUrgent ? 'text-red-600 dark:text-red-400' : 'text-gray-500 dark:text-gray-400'}`}>
          Due: {format(parseISO(app.deadline), 'MMM d, yyyy')}
          {daysLeft !== null && daysLeft <= 30 && ` (${daysLeft}d)`}
        </div>
      )}

      {/* Mini event timeline */}
      {lastEvents.length > 0 && (
        <div className="mt-3 pt-3 border-t border-gray-50 dark:border-gray-800 flex items-center gap-3">
          {lastEvents.map(ev => (
            <div key={ev.id} className="flex items-center gap-1 text-xs text-gray-400 dark:text-gray-500">
              <span>{EVENT_ICONS[ev.type]}</span>
              <span>{format(parseISO(ev.date), 'MMM d')}</span>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
