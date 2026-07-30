// app/components/Sidebar.jsx
'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Sidebar({ isDark, isOpen, isLargeScreen, onClose, onLogout, username, isAdmin, currentPath }) {
    const pathname = usePathname() || currentPath || '/dashboard';

    const navItems = [
        { icon: 'fa-th-large', label: 'Dashboard', href: '/dashboard' },
        { icon: 'fa-server', label: 'Nodes', href: '/nodes' },
        { icon: 'fa-chart-line', label: 'Analytics', href: '/analytics' },
    ];

    if (isAdmin) {
        navItems.push(
            { icon: 'fa-users', label: 'Users', href: '/users' },
            { icon: 'fa-microchip', label: 'Devices', href: '/devices' },
        );
    }

    const bgColor = isDark ? 'bg-slate-900' : 'bg-white';
    const borderColor = isDark ? 'border-slate-700' : 'border-slate-200/80';
    const textColor = isDark ? 'text-slate-300' : 'text-slate-600';
    const hoverBg = isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-50';
    const activeBg = isDark ? 'bg-slate-800' : 'bg-amber-50/70';
    const activeText = isDark ? 'text-[#DAA249]' : 'text-[#DAA249]';

    const isActive = (href) => {
        if (href === '/') return pathname === '/';
        return pathname === href || pathname?.startsWith(href);
    };

    // On small screens, close sidebar when a nav item is clicked
    const handleNavClick = () => {
        if (!isLargeScreen) {
            onClose();
        }
    };

    const sidebarContent = (
        <>
            <div className={`flex flex-col items-center justify-center h-20 sm:h-24 px-2 sm:px-4 border-b ${borderColor}`}>
                <img
                    src={isDark ? "/logo-light.png" : "/logo-dark.png"}
                    alt="Company Logo"
                    className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 object-contain"
                />
                <div className="flex flex-col items-center justify-center w-full mt-0.5 sm:mt-1">
                    <span className={`font-bold text-sm sm:text-base leading-tight tracking-tight text-center ${isDark ? 'text-white' : 'text-slate-800'}`}>
                        <span className="text-[#DAA249]">Irrigation</span> Controller
                    </span>
                </div>
            </div>

            <nav className="flex-1 px-2 sm:px-3 py-4 sm:py-6 space-y-1 overflow-y-auto">
                {navItems.map((item) => {
                    const active = isActive(item.href);
                    return (
                        <Link
                            key={item.label}
                            href={item.href}
                            onClick={handleNavClick}
                            className={`flex items-center gap-2 sm:gap-3 rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base font-medium transition ${active ? `${activeText} ${activeBg}` : `${textColor} ${hoverBg}`}`}
                        >
                            <i className={`fas ${item.icon} w-4 sm:w-5 text-center text-base sm:text-lg flex-shrink-0 ${active ? 'text-[#DAA249]' : isDark ? 'text-slate-500' : 'text-slate-400'}`}></i>
                            <span className="truncate sidebar-label">{item.label}</span>
                        </Link>
                    );
                })}
            </nav>


            <div className={`mt-auto border-t ${borderColor} p-3 sm:p-4`}>
                <button
                    onClick={onLogout}
                    className="logout-btn flex items-center gap-2 sm:gap-3 w-full rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base font-semibold text-rose-600 dark:text-rose-400 transition-all duration-300 ease-in-out bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/40 hover:bg-rose-100 dark:hover:bg-rose-900/40 hover:shadow-md hover:shadow-rose-200/50 dark:hover:shadow-rose-900/30 hover:scale-[1.03] active:scale-[0.97]"
                >
                    <i className="fas fa-sign-out-alt w-4 sm:w-5 text-center text-base sm:text-lg flex-shrink-0"></i>
                    <span className="truncate sidebar-label">Logout</span>
                </button>
            </div>
        </>
    );

    // Large screen: persistent fixed sidebar (no overlay)
    if (isLargeScreen) {
        return (
            <aside
                className={`fixed top-0 left-0 h-full w-[260px] flex flex-col ${bgColor} border-r ${borderColor} shadow-sm z-40 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
            >
                {sidebarContent}
            </aside>
        );
    }

    // Small screen: slide-out overlay with backdrop
    return (
        <>
            {isOpen && (
                <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />
            )}
            <aside
                className={`fixed top-0 left-0 h-full w-[75vw] max-w-[280px] flex flex-col ${bgColor} border-r ${borderColor} shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
            >
                <button onClick={onClose} className="absolute top-3 right-3 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition z-10">
                    <i className={`fas fa-times text-lg sm:text-xl ${isDark ? 'text-white' : 'text-slate-600'}`}></i>
                </button>
                {sidebarContent}
            </aside>
        </>
    );
}