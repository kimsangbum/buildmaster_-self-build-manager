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

// --- Cloud Sync Feature (using JSONBin.io as a simple backend) ---
// Note: In a real app, API keys should not be exposed client-side or should be user-provided.
// Here we allow the user to input their own bin credentials to share data.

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