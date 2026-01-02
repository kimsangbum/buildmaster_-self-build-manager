import { ConstructionLog } from '../types';

const getStorageKey = (username: string) => `buildmaster_logs_${username}`;

export const saveLogs = (username: string, logs: ConstructionLog[]): void => {
  if (!username) return;
  try {
    localStorage.setItem(getStorageKey(username), JSON.stringify(logs));
  } catch (e) {
    console.error("Failed to save logs to local storage", e);
  }
};

export const getLogs = (username: string): ConstructionLog[] => {
  if (!username) return [];
  try {
    const data = localStorage.getItem(getStorageKey(username));
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Failed to load logs from local storage", e);
    return [];
  }
};

// --- Cloud Sync Feature (using JSONBin.io) ---

export const uploadToCloud = async (
  apiKey: string, 
  binId: string, 
  data: ConstructionLog[]
): Promise<boolean> => {
  try {
    const response = await fetch(`https://api.jsonbin.io/v3/b/${binId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Master-Key': apiKey
      },
      body: JSON.stringify(data)
    });
    return response.ok;
  } catch (e) {
    console.error("Cloud upload failed", e);
    return false;
  }
};

export const downloadFromCloud = async (
  apiKey: string, 
  binId: string
): Promise<ConstructionLog[] | null> => {
  try {
    const response = await fetch(`https://api.jsonbin.io/v3/b/${binId}/latest`, {
      method: 'GET',
      headers: {
        'X-Master-Key': apiKey
      }
    });
    if (response.ok) {
      const json = await response.json();
      return json.record as ConstructionLog[];
    }
    return null;
  } catch (e) {
    console.error("Cloud download failed", e);
    return null;
  }
};

// --- Home Server Feature (Local Python Server) ---
// Use relative path so Nginx can proxy requests to the backend
const HOME_SERVER_URL = ''; 

export const checkServerStatus = async (): Promise<boolean> => {
  try {
    const response = await fetch(`${HOME_SERVER_URL}/api/status`);
    return response.ok;
  } catch (e) {
    return false;
  }
};

export const uploadToHomeServer = async (username: string, logs: ConstructionLog[]): Promise<boolean> => {
  try {
    const response = await fetch(`${HOME_SERVER_URL}/api/logs/${username}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(logs)
    });
    const result = await response.json();
    return result.success;
  } catch (e) {
    console.error("Home server upload failed", e);
    return false;
  }
};

export const downloadFromHomeServer = async (username: string): Promise<ConstructionLog[] | null> => {
  try {
    const response = await fetch(`${HOME_SERVER_URL}/api/logs/${username}`, {
      method: 'GET'
    });
    if (response.ok) {
      const result = await response.json();
      return result.success ? result.logs : null;
    }
    return null;
  } catch (e) {
    console.error("Home server download failed", e);
    return null;
  }
};