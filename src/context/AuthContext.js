'use client';

import React, { createContext, useState, useContext, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '../lib/axios';
import {
    getAuthToken,
    getUser,
    saveUser,
    setAuthToken as setToken,
    clearAllAuth,
    isAdmin as checkIsAdmin,
    getRememberMe,
    syncAuthState,
    isAuthenticated as checkIsAuthenticated
} from '../utils/tokenUtils';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        console.warn('useAuth must be used within an AuthProvider');
        return {
            user: null,
            loading: false,
            login: () => { },
            logout: () => { },
            isAdmin: () => false,
            isAuthenticated: () => false,
        };
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        // Sync auth state when component mounts
        syncAuthState();
        loadUser();

        // Listen for visibility change to sync when tab gets focus
        const handleVisibilityChange = () => {
            if (!document.hidden) {
                const changed = syncAuthState();
                if (changed) {
                    // Reload user data if sync changed
                    loadUser();
                }
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, []);

    const loadUser = async () => {
        try {
            const token = getAuthToken();
            const userData = getUser();

            console.log(`[Tab ${sessionStorage.getItem('tabId')}] Loading user - Token:`, !!token);
            console.log(`[Tab ${sessionStorage.getItem('tabId')}] Loading user - UserData:`, userData?.username);

            if (token && userData) {
                // Validate token with server
                try {
                    const response = await api.get('/api/auth/validate');
                    console.log('Token validation response:', response.data);

                    if (response.data.valid) {
                        setUser(userData);
                        console.log(`[Tab ${sessionStorage.getItem('tabId')}] User validated:`, userData.username);
                    } else {
                        console.log('Token invalid, clearing auth');
                        clearAllAuth();
                        setUser(null);
                        if (window.location.pathname !== '/login') {
                            router.push('/login');
                        }
                    }
                } catch (error) {
                    console.error('Token validation failed:', error);
                    if (error.response?.status === 401 || error.response?.status === 403) {
                        clearAllAuth();
                        setUser(null);
                        if (window.location.pathname !== '/login') {
                            router.push('/login');
                        }
                    } else {
                        // Network error, use cached user data
                        setUser(userData);
                    }
                }
            } else {
                console.log(`[Tab ${sessionStorage.getItem('tabId')}] No token or user data found`);
                setUser(null);
            }
        } catch (error) {
            console.error('Failed to load user:', error);
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    const login = (userData, token, rememberMe = false) => {
        console.log(`[Tab ${sessionStorage.getItem('tabId')}] Login - User:`, userData.username);
        console.log(`[Tab ${sessionStorage.getItem('tabId')}] Login - Token:`, !!token);

        // Clear any existing session data first
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('user');

        setToken(token, rememberMe);
        saveUser(userData);
        setUser(userData);

        // Verify the token was set correctly
        const verifyToken = sessionStorage.getItem('token');
        console.log(`[Tab ${sessionStorage.getItem('tabId')}] Token stored:`, !!verifyToken);
    };

    const logout = () => {
        console.log(`[Tab ${sessionStorage.getItem('tabId')}] Logging out user:`, user?.username);
        clearAllAuth();
        setUser(null);
        toast.success('Logged out successfully');
        router.push('/login');
    };

    const isAdmin = () => {
        return user?.role === 'ADMIN';
    };

    const isAuthenticated = () => {
        return checkIsAuthenticated();
    };

    return (
        <AuthContext.Provider value={{
            user,
            loading,
            login,
            logout,
            isAdmin,
            isAuthenticated,
        }}>
            {children}
        </AuthContext.Provider>
    );
};