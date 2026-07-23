import { useState, useCallback } from 'react';

interface FilterState {
  search: string;
  status: string;
  priority: string;
}

const STORAGE_KEY = 'savedFilters';

function loadAll(): Record<string, FilterState> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

export function useSavedFilters() {
  const [presets, setPresets] = useState<Record<string, FilterState>>(loadAll);

  const savePreset = useCallback((name: string, filters: FilterState) => {
    const updated = { ...loadAll(), [name]: filters };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setPresets(updated);
  }, []);

  const deletePreset = useCallback((name: string) => {
    const updated = loadAll();
    delete updated[name];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setPresets(updated);
  }, []);

  return { presets, savePreset, deletePreset };
}
