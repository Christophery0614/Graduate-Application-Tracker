import { useState } from 'react';
import { motion } from 'framer-motion';
import { format, parseISO } from 'date-fns';
import { X, Trash2, Edit3, Plus, Check, ChevronDown } from 'lucide-react';
import type { Application, AppEvent, EventType, Status, Tier, Ladder, Country } from '../types';
import {
  STATUSES, TIERS, LADDERS, COUNTRIES, COUNTRY_FLAGS, EVENT_TYPES, EVENT_ICONS,
} from '../types';
import SchoolLogo from './SchoolLogo';
import { TierBadge, LadderBadge, StatusBadge } from './Badges';

interface Props {
  app: Application;
  onClose: () => void;
  onUpdate: (app: Application) => void;
  onDelete: (id: string) => void;
  onEdit: () => void;
}

type EditField = keyof Application | null;

function InlineField({
  label, value, field, editingField, onStartEdit, onSave, children,
}: {
  label: string;
  value: string;
  field: EditField;
  editingField: EditField;
  onStartEdit: (f: EditField) => void;
  onSave: (val: string) => void;
  children?: React.ReactNode;
}) {
  const [draft, setDraft] = useState(value);
  const isEditing = editingField === field;

  return (
    <div className="group">
      <p className="text-xs text-gray-400 dark:text-gray-500 mb-0.5">{label}</p>
      {isEditing ? (
        children ? (
          <div className="flex gap-2 items-center">
            {children}
            <button onClick={() => { onSave(draft); onStartEdit(null); }}
              className="p-1 rounded bg-blue-600 text-white">
              <Check size={12} />
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <input
              autoFocus
              className="flex-1 text-sm bg-gray-50 dark:bg-gray-800 border border-blue-400 rounded px-2 py-1 text-gray-900 dark:text-gray-100 outline-none"
              value={draft}
              onChange={e => setDraft(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { onSave(draft); onStartEdit(null); } if (e.key === 'Escape') onStartEdit(null); }}
              onBlur={() => { onSave(draft); onStartEdit(null); }}
            />
          </div>
        )
      ) : (
        <p
          className="text-sm text-gray-900 dark:text-gray-100 cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1"
          onClick={() => { setDraft(value); onStartEdit(field); }}
        >
          {value || <span className="text-gray-400 italic">—</span>}
          <Edit3 size={11} className="opacity-0 group-hover:opacity-100 text-gray-400 ml-1 flex-shrink-0" />
        </p>
      )}
    </div>
  );
}

function SelectField<T extends string>({
  label, value, options, field, editingField, onStartEdit, onSave,
}: {
  label: string; value: T; options: readonly T[];
  field: EditField; editingField: EditField;
  onStartEdit: (f: EditField) => void; onSave: (v: T) => void;
}) {
  const isEditing = editingField === field;
  return (
    <div className="group">
      <p className="text-xs text-gray-400 dark:text-gray-500 mb-0.5">{label}</p>
      {isEditing ? (
        <select
          autoFocus
          className="text-sm bg-gray-50 dark:bg-gray-800 border border-blue-400 rounded px-2 py-1 text-gray-900 dark:text-gray-100 outline-none"
          value={value}
          onChange={e => { onSave(e.target.value as T); onStartEdit(null); }}
          onBlur={() => onStartEdit(null)}
        >
          {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : (
        <p
          className="text-sm text-gray-900 dark:text-gray-100 cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1"
          onClick={() => onStartEdit(field)}
        >
          {value}
          <ChevronDown size={11} className="opacity-0 group-hover:opacity-100 text-gray-400 ml-1" />
        </p>
      )}
    </div>
  );
}

export default function ApplicationDrawer({ app, onClose, onUpdate, onDelete, onEdit }: Props) {
  const [editingField, setEditingField] = useState<EditField>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [addingEvent, setAddingEvent] = useState(false);
  const [newEvent, setNewEvent] = useState<{ date: string; type: EventType; note: string }>({
    date: new Date().toISOString().slice(0, 10),
    type: 'note',
    note: '',
  });

  const save = <K extends keyof Application>(field: K, value: Application[K]) => {
    onUpdate({ ...app, [field]: value });
  };

  const submitEvent = () => {
    if (!newEvent.note.trim()) return;
    const events: AppEvent[] = [
      ...app.events,
      { id: Math.random().toString(36).slice(2, 11), ...newEvent },
    ];

    // Auto-sync status so Dashboard counts update immediately
    let status = app.status;
    if (newEvent.type === 'submitted' && !['已提交', 'Waitlist', '已录取', '已拒绝'].includes(app.status)) {
      status = '已提交';
    } else if (newEvent.type === 'offer') {
      status = '已录取';
    } else if (newEvent.type === 'rejection') {
      status = '已拒绝';
    } else if (newEvent.type === 'interview' && app.status === '规划中') {
      status = '材料准备';
    }

    onUpdate({ ...app, events, status });
    setAddingEvent(false);
    setNewEvent({ date: new Date().toISOString().slice(0, 10), type: 'note', note: '' });
  };

  const sortedEvents = [...app.events].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="flex-1 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Drawer panel */}
      <motion.div
        initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 280 }}
        className="w-full max-w-md bg-white dark:bg-gray-900 shadow-2xl overflow-y-auto flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800 flex-shrink-0">
          <div className="flex items-center gap-3">
            <SchoolLogo school={app.school} logoUrl={app.schoolLogo} size={40} />
            <div>
              <p className="font-semibold text-sm text-gray-900 dark:text-gray-100">{app.school}</p>
              <p className="text-xs text-gray-500">{app.program}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={onEdit}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 transition-colors">
              <Edit3 size={16} />
            </button>
            <button onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 transition-colors">
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Badges */}
        <div className="px-5 py-3 flex gap-2 flex-wrap border-b border-gray-50 dark:border-gray-800">
          <TierBadge tier={app.tier} />
          <LadderBadge ladder={app.ladder} />
          <StatusBadge status={app.status} />
        </div>

        {/* Editable fields */}
        <div className="px-5 py-4 space-y-4 flex-1">
          <div className="grid grid-cols-2 gap-4">
            <SelectField
              label="Status" value={app.status} options={STATUSES}
              field="status" editingField={editingField}
              onStartEdit={setEditingField} onSave={v => save('status', v as Status)}
            />
            <SelectField
              label="Country" value={app.country} options={COUNTRIES}
              field="country" editingField={editingField}
              onStartEdit={setEditingField} onSave={v => save('country', v as Country)}
            />
            <SelectField
              label="Tier" value={app.tier} options={TIERS}
              field="tier" editingField={editingField}
              onStartEdit={setEditingField} onSave={v => save('tier', v as Tier)}
            />
            <SelectField
              label="Ladder" value={app.ladder} options={LADDERS}
              field="ladder" editingField={editingField}
              onStartEdit={setEditingField} onSave={v => save('ladder', v as Ladder)}
            />
          </div>

          <InlineField label="School" value={app.school} field="school"
            editingField={editingField} onStartEdit={setEditingField}
            onSave={v => save('school', v)} />
          <InlineField label="Program" value={app.program} field="program"
            editingField={editingField} onStartEdit={setEditingField}
            onSave={v => save('program', v)} />
          <InlineField label="Deadline" value={app.deadline} field="deadline"
            editingField={editingField} onStartEdit={setEditingField}
            onSave={v => save('deadline', v)}>
            <input type="date" className="text-sm bg-gray-50 dark:bg-gray-800 border border-blue-400 rounded px-2 py-1 text-gray-900 dark:text-gray-100 outline-none"
              defaultValue={app.deadline} onBlur={e => { save('deadline', e.target.value); setEditingField(null); }} />
          </InlineField>
          <InlineField label="Language Req." value={app.language} field="language"
            editingField={editingField} onStartEdit={setEditingField}
            onSave={v => save('language', v)} />
          <InlineField label="Budget (万 USD)" value={String(app.budget)} field="budget"
            editingField={editingField} onStartEdit={setEditingField}
            onSave={v => save('budget', Number(v) || app.budget)} />

          {/* Notes */}
          <div className="group">
            <p className="text-xs text-gray-400 dark:text-gray-500 mb-0.5">Notes</p>
            {editingField === 'notes' ? (
              <textarea
                autoFocus
                className="w-full text-sm bg-gray-50 dark:bg-gray-800 border border-blue-400 rounded px-2 py-1.5 text-gray-900 dark:text-gray-100 outline-none resize-none"
                rows={4}
                defaultValue={app.notes}
                onBlur={e => { save('notes', e.target.value); setEditingField(null); }}
                onKeyDown={e => { if (e.key === 'Escape') setEditingField(null); }}
              />
            ) : (
              <p className="text-sm text-gray-700 dark:text-gray-300 cursor-pointer hover:text-blue-600 whitespace-pre-wrap leading-relaxed"
                onClick={() => setEditingField('notes')}>
                {app.notes || <span className="text-gray-400 italic">No notes — click to add</span>}
              </p>
            )}
          </div>

          {/* Logo URL */}
          <InlineField label="Logo URL" value={app.schoolLogo} field="schoolLogo"
            editingField={editingField} onStartEdit={setEditingField}
            onSave={v => save('schoolLogo', v)} />

          <p className="text-xs text-gray-400">
            Updated: {format(parseISO(app.updatedAt), 'MMM d, yyyy HH:mm')}
          </p>

          {/* Event timeline */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">Timeline</p>
              <button
                onClick={() => setAddingEvent(v => !v)}
                className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:underline"
              >
                <Plus size={13} /> Add event
              </button>
            </div>

            {/* Add event form */}
            {addingEvent && (
              <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg space-y-2">
                <div className="flex gap-2">
                  <input type="date" value={newEvent.date}
                    onChange={e => setNewEvent(p => ({ ...p, date: e.target.value }))}
                    className="flex-1 text-xs bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded px-2 py-1.5 outline-none text-gray-900 dark:text-gray-100" />
                  <select value={newEvent.type}
                    onChange={e => setNewEvent(p => ({ ...p, type: e.target.value as EventType }))}
                    className="text-xs bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded px-2 py-1.5 outline-none text-gray-900 dark:text-gray-100">
                    {EVENT_TYPES.map(t => (
                      <option key={t} value={t}>{EVENT_ICONS[t]} {t}</option>
                    ))}
                  </select>
                </div>
                <input type="text" placeholder="Note…" value={newEvent.note}
                  onChange={e => setNewEvent(p => ({ ...p, note: e.target.value }))}
                  onKeyDown={e => e.key === 'Enter' && submitEvent()}
                  className="w-full text-xs bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded px-2 py-1.5 outline-none text-gray-900 dark:text-gray-100 placeholder-gray-400" />
                <div className="flex gap-2 justify-end">
                  <button onClick={() => setAddingEvent(false)} className="text-xs text-gray-500 hover:text-gray-700 px-2 py-1">Cancel</button>
                  <button onClick={submitEvent} className="text-xs bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700">Save</button>
                </div>
              </div>
            )}

            {/* Event list */}
            {sortedEvents.length === 0 ? (
              <p className="text-xs text-gray-400 italic">No events logged yet.</p>
            ) : (
              <div className="relative pl-5 space-y-4">
                <div className="absolute left-1.5 top-1 bottom-1 w-px bg-gray-200 dark:bg-gray-700" />
                {sortedEvents.map(ev => (
                  <div key={ev.id} className="relative">
                    <div className="absolute -left-[14px] w-3 h-3 rounded-full bg-white dark:bg-gray-900 border-2 border-blue-400 top-0.5" />
                    <div className="flex items-start gap-2">
                      <span className="text-base leading-none">{EVENT_ICONS[ev.type]}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-gray-700 dark:text-gray-300 capitalize">{ev.type}</span>
                          <span className="text-xs text-gray-400">{format(parseISO(ev.date), 'MMM d, yyyy')}</span>
                        </div>
                        {ev.note && <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">{ev.note}</p>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Delete button */}
        <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 flex-shrink-0">
          {showDeleteConfirm ? (
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600 dark:text-gray-400 flex-1">Delete this application?</span>
              <button onClick={() => setShowDeleteConfirm(false)} className="text-sm text-gray-500 hover:text-gray-700 px-3 py-1.5">Cancel</button>
              <button onClick={() => onDelete(app.id)}
                className="text-sm bg-red-600 text-white px-3 py-1.5 rounded-lg hover:bg-red-700">
                Delete
              </button>
            </div>
          ) : (
            <button onClick={() => setShowDeleteConfirm(true)}
              className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors">
              <Trash2 size={15} /> Delete Application
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
