const SESSION_USER_KEY = 'buildmaster_session_user';

export const login = (username: string, password: string): boolean => {
  // Hardcoded credentials as requested
  if (username.toLowerCase() === 'ksb' && password === '5501') {
    localStorage.setItem(SESSION_USER_KEY, username.toLowerCase());
    return true;
  }
  
  // Optional: Allow a default demo user for testing if needed
  if (username === 'demo' && password === 'demo') {
    localStorage.setItem(SESSION_USER_KEY, 'demo');
    return true;
  }

  return false;
};

export const logout = (): void => {
  localStorage.removeItem(SESSION_USER_KEY);
  window.location.reload();
};

export const getCurrentUser = (): string | null => {
  return localStorage.getItem(SESSION_USER_KEY);
};

export const isLoggedIn = (): boolean => {
  return !!localStorage.getItem(SESSION_USER_KEY);
};