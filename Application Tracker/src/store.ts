import { useEffect, useState } from 'react';
import type { Application } from './types';
import { WORKSPACE_APPLICATIONS } from './workspaceData';

// v2 key: renaming the key forces every browser to start fresh with the new seed data
// (old "gradtracker_apps" key is simply ignored from now on)
const APPS_KEY = 'gradtracker_apps_recovered_v1';

function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = (value: T | ((prev: T) => T)) => {
    setStoredValue(prev => {
      const next = typeof value === 'function' ? (value as (p: T) => T)(prev) : value;
      try { window.localStorage.setItem(key, JSON.stringify(next)); } catch { /* quota */ }
      return next;
    });
  };

  return [storedValue, setValue] as const;
}

export function useDarkMode() {
  return useLocalStorage('gradtracker_dark', false);
}

export function useApplications() {
  const [applications, setApplications] = useState<Application[]>(WORKSPACE_APPLICATIONS);
  const [apiEnabled, setApiEnabled] = useState(false);
  const apiUrl = 'http://127.0.0.1:4173/api/applications';

  const persist = async (next: Application[]) => {
    if (!apiEnabled) return;
    const response = await fetch(apiUrl, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(next),
    });
    if (!response.ok) throw new Error(await response.text());
    setApplications(await response.json());
  };

  useEffect(() => {
    let cancelled = false;
    async function loadFromApi() {
      try {
        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error(await response.text());
        const apps = await response.json();
        if (!cancelled) {
          setApplications(apps);
          setApiEnabled(true);
        }
      } catch {
        if (!cancelled) {
          setApplications(WORKSPACE_APPLICATIONS);
          setApiEnabled(false);
        }
      }
    }
    loadFromApi();
    return () => { cancelled = true; };
  }, []);

  const addApplication = (app: Omit<Application, 'id' | 'updatedAt'>) => {
    const newApp: Application = {
      ...app,
      id: Math.random().toString(36).slice(2, 11),
      updatedAt: new Date().toISOString(),
    };
    setApplications(prev => {
      const next = [...prev, newApp];
      persist(next).catch(console.error);
      return next;
    });
    return newApp;
  };

  const updateApplication = (updated: Application) => {
    setApplications(prev => {
      const next = prev.map(a => a.id === updated.id ? { ...updated, updatedAt: new Date().toISOString() } : a);
      persist(next).catch(console.error);
      return next;
    });
  };

  const deleteApplication = (id: string) => {
    setApplications(prev => {
      const next = prev.filter(a => a.id !== id);
      persist(next).catch(console.error);
      return next;
    });
  };

  const importApplications = (apps: Application[]) => {
    setApplications(apps);
    persist(apps).catch(console.error);
  };

  return { applications, addApplication, updateApplication, deleteApplication, importApplications };
}
