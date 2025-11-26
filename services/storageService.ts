import { ConstructionLog } from '../types';

const STORAGE_KEY = 'buildmaster_logs_v1';

export const saveLogs = (logs: ConstructionLog[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
  } catch (e) {
    console.error("Failed to save logs to local storage", e);
  }
};

export const getLogs = (): ConstructionLog[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Failed to load logs from local storage", e);
    return [];
  }
};
