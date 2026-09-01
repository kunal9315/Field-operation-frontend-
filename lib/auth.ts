'use client';

export interface StoredUser {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  status?: string;
  roles?: string[] | { role: { type: string; name: string } }[];
  organizationId?: string;
  [key: string]: any;
}

const TOKEN_KEY = 'accessToken';
const USER_KEY = 'user';

/**
 * Retrieves the access token from localStorage safely
 */
export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

/**
 * Retrieves the stored user object from localStorage
 */
export function getStoredUser(): StoredUser | null {
  if (typeof window === 'undefined') return null;
  const userStr = localStorage.getItem(USER_KEY);
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch (e) {
    console.error('Failed to parse stored user:', e);
    return null;
  }
}

/**
 * Helper to check if a user is authenticated
 */
export function isAuthenticated(): boolean {
  return !!getAuthToken();
}

/**
 * Save authentication session data
 */
export function setAuthSession(token: string, user: StoredUser): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event('auth:changed'));
}

/**
 * Clears authentication tokens and redirects the user to the login screen
 */
export function logout(redirectUrl: string = '/?logged_out=1'): void {
  if (typeof window === 'undefined') return;
  
  // Clear all auth items
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  
  // Dispatch event for any active component listeners
  window.dispatchEvent(new Event('auth:changed'));
  
  // Redirect to login page
  window.location.href = redirectUrl;
}
