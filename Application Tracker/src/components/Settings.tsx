import { useRef } from 'react';
import { Download, Upload, Trash2, Database } from 'lucide-react';
import type { Application } from '../types';
import { exportJSON } from '../utils';

interface Props {
  applications: Application[];
  onImport: (apps: Application[]) => void;
}

export default function Settings({ applications, onImport }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    exportJSON(applications, `gradtracker-backup-${new Date().toISOString().slice(0, 10)}.json`);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const data = JSON.parse(ev.target?.result as string) as Application[];
        if (Array.isArray(data) && data.length > 0) {
          onImport(data);
          alert(`Imported ${data.length} applications.`);
        } else {
          alert('Invalid backup file.');
        }
      } catch {
        alert('Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleReset = () => {
    if (window.confirm('Reload workspace data from disk? Unsaved browser state will be discarded.')) {
      window.location.reload();
    }
  };

  return (
    <div className="p-6 max-w-xl mx-auto">
      <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-6">Settings</h1>

      <div className="space-y-3">
        {/* Data summary */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-5">
          <div className="flex items-center gap-3 mb-4">
            <Database size={18} className="text-blue-500" />
            <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Data</h2>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            You have <span className="font-semibold text-gray-900 dark:text-gray-100">{applications.length}</span> applications stored locally.
            All data is saved in your browser's localStorage.
          </p>
        </div>

        {/* Export */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-5">
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Export Backup</h2>
          <p className="text-xs text-gray-400 mb-3">Download all your applications as a JSON file.</p>
          <button onClick={handleExport}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
            <Download size={15} /> Export to JSON
          </button>
        </div>

        {/* Import */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-5">
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Import Backup</h2>
          <p className="text-xs text-gray-400 mb-3">Restore from a previously exported JSON file. This will overwrite current data.</p>
          <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={handleImport} />
          <button onClick={() => fileRef.current?.click()}
            className="flex items-center gap-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm font-medium px-4 py-2 rounded-lg transition-colors">
            <Upload size={15} /> Import from JSON
          </button>
        </div>

        {/* Reset */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-red-100 dark:border-red-900/30 p-5">
          <h2 className="text-sm font-semibold text-red-700 dark:text-red-400 mb-1">Reload Workspace Data</h2>
          <p className="text-xs text-gray-400 mb-3">Reload applications from the workspace JSON files on disk.</p>
          <button onClick={handleReset}
            className="flex items-center gap-2 bg-white dark:bg-gray-800 border border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 text-sm font-medium px-4 py-2 rounded-lg transition-colors">
            <Trash2 size={15} /> Reload Data
          </button>
        </div>
      </div>
    </div>
  );
}
