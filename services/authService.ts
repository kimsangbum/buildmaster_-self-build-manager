const AUTH_KEY = 'buildmaster_auth_v1';
const SESSION_KEY = 'buildmaster_session';

// Simple hash function for client-side privacy (not high security)
const hashPassword = (password: string): string => {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return hash.toString();
};

export const hasPassword = (): boolean => {
  return !!localStorage.getItem(AUTH_KEY);
};

export const setPassword = (password: string): void => {
  const hash = hashPassword(password);
  localStorage.setItem(AUTH_KEY, hash);
  // Auto login after setting
  localStorage.setItem(SESSION_KEY, 'true');
};

export const verifyPassword = (password: string): boolean => {
  const storedHash = localStorage.getItem(AUTH_KEY);
  const inputHash = hashPassword(password);
  
  if (storedHash === inputHash) {
    localStorage.setItem(SESSION_KEY, 'true');
    return true;
  }
  return false;
};

export const isLoggedIn = (): boolean => {
  return localStorage.getItem(SESSION_KEY) === 'true';
};

export const logout = (): void => {
  localStorage.removeItem(SESSION_KEY);
  window.location.reload();
};