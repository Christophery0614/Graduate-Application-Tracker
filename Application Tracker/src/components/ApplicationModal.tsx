import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Check } from 'lucide-react';
import type { Application, Country, Tier, Ladder, Status } from '../types';
import { COUNTRIES, COUNTRY_FLAGS, TIERS, LADDERS, STATUSES } from '../types';
import SchoolLogo from './SchoolLogo';
import { guessLogoUrl } from '../utils';

interface Props {
  app: Application | null; // null = new
  onClose: () => void;
  onSave: (app: Application) => void;
}

const empty: Omit<Application, 'id' | 'updatedAt'> = {
  school: '', schoolLogo: '', program: '', country: 'US',
  tier: 'A+', ladder: '主申', status: '规划中',
  deadline: '', language: '', budget: 10, notes: '', events: [],
};

function ButtonGroup<T extends string>({
  options, value, onChange, label,
}: { options: readonly T[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div>
      <label className="text-xs font-medium text-gray-500 dark:text-gray-400 block mb-1.5">{label}</label>
      <div className="flex flex-wrap gap-1.5">
        {options.map(o => (
          <button
            key={o}
            type="button"
            onClick={() => onChange(o)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              value === o
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

const STATUS_STEPS: Status[] = ['规划中', '材料准备', '已提交', '已录取'];

function StatusStepper({ value, onChange }: { value: Status; onChange: (v: Status) => void }) {
  const specialStatuses: Status[] = ['Waitlist', '已拒绝'];
  const stepIdx = STATUS_STEPS.indexOf(value as Status);

  return (
    <div>
      <label className="text-xs font-medium text-gray-500 dark:text-gray-400 block mb-2">Status</label>
      <div className="flex items-center gap-1 mb-3">
        {STATUS_STEPS.map((s, i) => (
          <div key={s} className="flex items-center flex-1">
            <button type="button" onClick={() => onChange(s)}
              className={`flex-1 text-xs py-1.5 px-1 rounded-lg border font-medium transition-colors text-center ${
                value === s
                  ? 'bg-blue-600 text-white border-blue-600'
                  : i < stepIdx
                    ? 'bg-blue-100 text-blue-600 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-700'
                    : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-500'
              }`}>
              {i < stepIdx ? <Check size={12} className="mx-auto" /> : s}
            </button>
            {i < STATUS_STEPS.length - 1 && <div className={`w-3 h-px flex-shrink-0 ${i < stepIdx ? 'bg-blue-400' : 'bg-gray-200 dark:bg-gray-700'}`} />}
          </div>
        ))}
      </div>
      <div className="flex gap-1.5">
        {specialStatuses.map(s => (
          <button key={s} type="button" onClick={() => onChange(s)}
            className={`text-xs px-3 py-1 rounded-lg border font-medium transition-colors ${
              value === s
                ? s === '已录取' ? 'bg-green-600 text-white border-green-600' : 'bg-orange-600 text-white border-orange-600'
                : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-500 hover:bg-gray-50'
            }`}>
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ApplicationModal({ app, onClose, onSave }: Props) {
  const [form, setForm] = useState<Omit<Application, 'id' | 'updatedAt'>>(() =>
    app ? { ...app } : { ...empty }
  );
  const [logoPreview, setLogoPreview] = useState(app?.schoolLogo ?? '');
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    if (!app && form.school.length > 2) {
      const url = guessLogoUrl(form.school);
      setLogoPreview(url);
      setLogoError(false);
    }
  }, [form.school, app]);

  const set = <K extends keyof typeof form>(k: K, v: typeof form[K]) =>
    setForm(p => ({ ...p, [k]: v }));

  const handleSave = () => {
    if (!form.school.trim() || !form.program.trim()) return;
    const finalApp: Application = {
      ...form,
      schoolLogo: logoError ? '' : logoPreview,
      id: app?.id ?? Math.random().toString(36).slice(2, 11),
      updatedAt: new Date().toISOString(),
    };
    onSave(finalApp);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ type: 'spring', damping: 30, stiffness: 400 }}
        className="relative w-full max-w-2xl bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="sticky top-0 bg-white dark:bg-gray-900 flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800 z-10">
          <div className="flex items-center gap-3">
            <SchoolLogo school={form.school || '?'} logoUrl={logoError ? '' : logoPreview} size={36} />
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
              {app ? 'Edit Application' : 'New Application'}
            </h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500">
            <X size={16} />
          </button>
        </div>

        {/* Form */}
        <div className="px-6 py-5 space-y-5">
          {/* School + program */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400 block mb-1.5">School Name *</label>
              <input type="text" value={form.school} onChange={e => set('school', e.target.value)}
                placeholder="e.g. Cornell University"
                className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-blue-500/40 placeholder-gray-400" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400 block mb-1.5">Program *</label>
              <input type="text" value={form.program} onChange={e => set('program', e.target.value)}
                placeholder="e.g. CS MEng"
                className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-blue-500/40 placeholder-gray-400" />
            </div>
          </div>

          {/* Logo URL override */}
          <div>
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 block mb-1.5">Logo URL (auto-detected, override if needed)</label>
            <input type="text" value={logoPreview} onChange={e => { setLogoPreview(e.target.value); setLogoError(false); }}
              placeholder="https://logo.clearbit.com/cornell.edu"
              className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-blue-500/40 placeholder-gray-400 font-mono" />
            {logoPreview && !logoError && (
              <img src={logoPreview} alt="preview" className="mt-2 w-10 h-10 rounded-full object-contain border border-gray-100"
                onError={() => setLogoError(true)} />
            )}
          </div>

          {/* Country */}
          <div>
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 block mb-1.5">Country</label>
            <div className="flex gap-2">
              {COUNTRIES.map(c => (
                <button key={c} type="button" onClick={() => set('country', c as Country)}
                  className={`flex-1 py-2 rounded-lg border text-sm font-medium transition-colors ${
                    form.country === c
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50'
                  }`}>
                  {COUNTRY_FLAGS[c]} {c}
                </button>
              ))}
            </div>
          </div>

          {/* Tier + Ladder */}
          <ButtonGroup options={TIERS} value={form.tier} onChange={v => set('tier', v as Tier)} label="Tier" />
          <ButtonGroup options={LADDERS} value={form.ladder} onChange={v => set('ladder', v as Ladder)} label="Ladder" />

          {/* Status stepper */}
          <StatusStepper value={form.status} onChange={v => set('status', v as Status)} />

          {/* Deadline + Language */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400 block mb-1.5">Deadline</label>
              <input type="date" value={form.deadline} onChange={e => set('deadline', e.target.value)}
                className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-blue-500/40" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400 block mb-1.5">Language Requirement</label>
              <input type="text" value={form.language} onChange={e => set('language', e.target.value)}
                placeholder="TOEFL 100 / IELTS 7.0"
                className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-blue-500/40 placeholder-gray-400" />
            </div>
          </div>

          {/* Budget */}
          <div>
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 block mb-1.5">
              Budget — <span className="font-normal text-gray-400">{form.budget}万 USD (~${(form.budget * 10).toLocaleString()}k)</span>
            </label>
            <input type="range" min={1} max={30} step={1} value={form.budget} onChange={e => set('budget', Number(e.target.value))}
              className="w-full accent-blue-600" />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>1万</span><span>15万</span><span>30万</span>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 block mb-1.5">Notes</label>
            <textarea rows={3} value={form.notes} onChange={e => set('notes', e.target.value)}
              placeholder="Any notes about this program…"
              className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-blue-500/40 placeholder-gray-400 resize-none" />
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white dark:bg-gray-900 flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 dark:border-gray-800">
          <button onClick={onClose} className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 px-4 py-2">Cancel</button>
          <button onClick={handleSave}
            disabled={!form.school.trim() || !form.program.trim()}
            className="text-sm bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium px-5 py-2 rounded-lg transition-colors">
            {app ? 'Save Changes' : 'Add Application'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
