// src/utils/tokenUtils.js

// Storage keys - using sessionStorage for tab isolation
const TOKEN_KEY = 'token';
const USER_KEY = 'user';
const REMEMBER_ME_KEY = 'rememberMe';
const TAB_ID_KEY = 'tabId';

// Generate a unique tab ID
const getTabId = () => {
    if (typeof window === 'undefined') return null;
    let tabId = sessionStorage.getItem(TAB_ID_KEY);
    if (!tabId) {
        tabId = `tab_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        sessionStorage.setItem(TAB_ID_KEY, tabId);
    }
    return tabId;
};

/**
 * Get authentication token - ONLY from sessionStorage (tab-specific)
 */
export const getAuthToken = () => {
    if (typeof window === 'undefined') return null;
    return sessionStorage.getItem(TOKEN_KEY);
};

/**
 * Get user data - ONLY from sessionStorage (tab-specific)
 */
export const getUser = () => {
    if (typeof window === 'undefined') return null;
    const userStr = sessionStorage.getItem(USER_KEY);
    if (userStr) {
        try {
            return JSON.parse(userStr);
        } catch {
            return null;
        }
    }
    return null;
};

/**
 * Set authentication token - store in sessionStorage only
 */
export const setAuthToken = (token, rememberMe = false) => {
    if (typeof window === 'undefined') return;

    // Always store in sessionStorage (tab-specific)
    sessionStorage.setItem(TOKEN_KEY, token);

    // If rememberMe is true, also store in localStorage for cross-tab persistence
    if (rememberMe) {
        localStorage.setItem(TOKEN_KEY, token);
        localStorage.setItem(REMEMBER_ME_KEY, 'true');
    } else {
        // Remove from localStorage if not rememberMe
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(REMEMBER_ME_KEY);
    }

    // Also set cookie for middleware (but this will be overwritten by each tab)
    const days = rememberMe ? 7 : 1;
    const expires = new Date(Date.now() + days * 864e5).toUTCString();
    document.cookie = `token=${token}; expires=${expires}; path=/; SameSite=Lax`;
};

/**
 * Save user data - store in sessionStorage only
 */
export const saveUser = (userData) => {
    if (typeof window === 'undefined') return;

    const userStr = JSON.stringify(userData);
    sessionStorage.setItem(USER_KEY, userStr);

    // If rememberMe is true, also store in localStorage
    if (localStorage.getItem(REMEMBER_ME_KEY) === 'true') {
        localStorage.setItem(USER_KEY, userStr);
    } else {
        localStorage.removeItem(USER_KEY);
    }
};

/**
 * Remove all authentication data from current tab
 */
export const clearAllAuth = () => {
    if (typeof window === 'undefined') return;

    // Clear sessionStorage (tab-specific)
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(TAB_ID_KEY);

    // Clear localStorage (cross-tab) - but only if this tab was the one that set it
    // We check if the token in localStorage matches the one in sessionStorage
    const localToken = localStorage.getItem(TOKEN_KEY);
    const sessionToken = sessionStorage.getItem(TOKEN_KEY);

    if (localToken && sessionToken && localToken === sessionToken) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        localStorage.removeItem(REMEMBER_ME_KEY);
    }

    // Clear cookie
    document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
};

/**
 * Check if user is authenticated in the current tab
 */
export const isAuthenticated = () => {
    if (typeof window === 'undefined') return false;
    const token = sessionStorage.getItem(TOKEN_KEY);
    const user = sessionStorage.getItem(USER_KEY);
    return !!(token && user);
};

/**
 * Check if user is admin
 */
export const isAdmin = () => {
    const user = getUser();
    return user?.role === 'ADMIN';
};

/**
 * Get remember me preference
 */
export const getRememberMe = () => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(REMEMBER_ME_KEY) === 'true';
};

/**
 * Set remember me preference
 */
export const setRememberMe = (value) => {
    if (typeof window === 'undefined') return;
    if (value) {
        localStorage.setItem(REMEMBER_ME_KEY, 'true');
    } else {
        localStorage.removeItem(REMEMBER_ME_KEY);
    }
};

/**
 * Force logout and redirect to login
 */
export const forceLogout = () => {
    clearAllAuth();
    if (typeof window !== 'undefined') {
        window.location.href = '/login';
    }
};

/**
 * Sync auth state when tab gets focus - ONLY if rememberMe is true
 */
export const syncAuthState = () => {
    if (typeof window === 'undefined') return false;

    // Only sync if rememberMe is true
    if (localStorage.getItem(REMEMBER_ME_KEY) !== 'true') {
        return false;
    }

    const sessionToken = sessionStorage.getItem(TOKEN_KEY);
    const localToken = localStorage.getItem(TOKEN_KEY);
    const sessionUser = sessionStorage.getItem(USER_KEY);
    const localUser = localStorage.getItem(USER_KEY);

    // If localStorage has token but sessionStorage doesn't, sync from localStorage
    if (localToken && !sessionToken) {
        sessionStorage.setItem(TOKEN_KEY, localToken);
        if (localUser) {
            sessionStorage.setItem(USER_KEY, localUser);
        }
        return true;
    }

    // If sessionStorage has token but localStorage doesn't (user logged out elsewhere)
    if (sessionToken && !localToken) {
        // Only clear if the token in sessionStorage matches the one that was in localStorage
        clearAllAuth();
        return true;
    }

    return false;
};

// Add event listener for storage changes from other tabs
if (typeof window !== 'undefined') {
    window.addEventListener('storage', (event) => {
        // Only react to localStorage changes
        if (event.key === TOKEN_KEY || event.key === USER_KEY) {
            // If rememberMe is true and token was removed from localStorage (logout in another tab)
            if (localStorage.getItem(REMEMBER_ME_KEY) !== 'true') {
                // If rememberMe is false, we don't care about localStorage changes
                return;
            }

            const sessionToken = sessionStorage.getItem(TOKEN_KEY);
            const newToken = localStorage.getItem(TOKEN_KEY);

            // If token was removed from localStorage (logout in another tab)
            if (!newToken && sessionToken) {
                // Clear this tab's session
                sessionStorage.removeItem(TOKEN_KEY);
                sessionStorage.removeItem(USER_KEY);

                // Redirect to login if not already there
                if (window.location.pathname !== '/login') {
                    window.location.href = '/login';
                }
            }
        }
    });
}