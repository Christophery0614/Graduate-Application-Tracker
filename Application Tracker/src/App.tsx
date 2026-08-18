import { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import type { Application } from './types';
import { useApplications, useDarkMode } from './store';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ListView from './components/ListView';
import Settings from './components/Settings';
import ApplicationDrawer from './components/ApplicationDrawer';
import ApplicationModal from './components/ApplicationModal';

type View = 'dashboard' | 'list' | 'settings';

export default function App() {
  const [darkMode, setDarkMode] = useDarkMode();
  const [view, setView] = useState<View>('dashboard');
  const { applications, addApplication, updateApplication, deleteApplication, importApplications } = useApplications();
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<Application | null>(null);

  // Apply dark mode class on root
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const selectedApp = selectedAppId ? applications.find(a => a.id === selectedAppId) ?? null : null;

  const openAddModal = () => { setEditingApp(null); setIsModalOpen(true); };
  const openEditModal = (app: Application) => { setEditingApp(app); setIsModalOpen(true); };

  const handleSave = (app: Application) => {
    if (editingApp) {
      updateApplication(app);
    } else {
      addApplication(app);
    }
  };

  const handleDelete = (id: string) => {
    deleteApplication(id);
    setSelectedAppId(null);
  };

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors">
      <Sidebar
        view={view}
        onViewChange={setView}
        darkMode={darkMode}
        onToggleDark={() => setDarkMode(d => !d)}
      />

      <main className="flex-1 overflow-auto pt-12 md:pt-0">
        {view === 'dashboard' && <Dashboard applications={applications} />}
        {view === 'list' && (
          <ListView
            applications={applications}
            onSelectApp={id => setSelectedAppId(id)}
            onAddApp={openAddModal}
            onEditApp={id => {
              const a = applications.find(x => x.id === id);
              if (a) openEditModal(a);
            }}
          />
        )}
        {view === 'settings' && (
          <Settings applications={applications} onImport={importApplications} />
        )}
      </main>

      {/* Detail Drawer */}
      <AnimatePresence>
        {selectedApp && (
          <ApplicationDrawer
            key={selectedApp.id}
            app={selectedApp}
            onClose={() => setSelectedAppId(null)}
            onUpdate={updateApplication}
            onDelete={handleDelete}
            onEdit={() => openEditModal(selectedApp)}
          />
        )}
      </AnimatePresence>

      {/* Add / Edit Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <ApplicationModal
            key={editingApp?.id ?? 'new'}
            app={editingApp}
            onClose={() => setIsModalOpen(false)}
            onSave={handleSave}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
