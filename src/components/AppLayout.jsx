// app/components/AppLayout.jsx

'use client';

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useDevice } from '../context/DeviceContext';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';

const LG_BREAKPOINT = 1024;

export default function AppLayout({ children }) {
    const { user, isAdmin, logout } = useAuth();
    const { isDark, toggleTheme } = useTheme();
    const { deviceOnline, deviceName, isLoading, iotTimer } = useDevice();
    const pathname = usePathname();

    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isLargeScreen, setIsLargeScreen] = useState(false);

    // Detect screen size on mount and resize
    useEffect(() => {
        const checkScreen = () => {
            const large = window.innerWidth >= LG_BREAKPOINT;
            setIsLargeScreen(large);
        };

        checkScreen();
        // Open sidebar by default on large screens
        if (window.innerWidth >= LG_BREAKPOINT) {
            setIsSidebarOpen(true);
        }

        window.addEventListener('resize', checkScreen);
        return () => window.removeEventListener('resize', checkScreen);
    }, []);

    const handleMenuToggle = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    const handleSidebarClose = () => {
        setIsSidebarOpen(false);
    };

    const handleLogout = () => {
        logout();
    };

    return (
        <div className={`min-h-screen ${isDark ? 'bg-gray-900' : 'bg-gray-50'} dashboard-container`}>
            <Sidebar
                isDark={isDark}
                isOpen={isSidebarOpen}
                isLargeScreen={isLargeScreen}
                onClose={handleSidebarClose}
                onLogout={handleLogout}
                username={user?.username}
                isAdmin={isAdmin()}
                currentPath={pathname}
            />

            <div
                className="flex flex-col min-h-screen transition-all duration-300 ease-in-out"
                style={{ marginLeft: isLargeScreen && isSidebarOpen ? '260px' : '0' }}
            >
                <Header
                    isDark={isDark}
                    onThemeToggle={toggleTheme}
                    onMenuToggle={handleMenuToggle}
                    username={user?.username}
                    deviceOnline={deviceOnline}
                    deviceName={deviceName}
                    isLoading={isLoading}
                    iotTimer={iotTimer}
                />

                <main className="flex-1 p-3 sm:p-6 md:p-8 lg:p-10 min-w-0">
                    {children}
                </main>
            </div>
        </div>
    );
}