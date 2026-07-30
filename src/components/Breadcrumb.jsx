// app/components/Breadcrumb.jsx
'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { useTheme } from '../context/ThemeContext';

const PAGE_CONFIG = {
    '/dashboard': { title: 'Dashboard', subtitle: 'Valve control overview', icon: 'fa-th-large' },
    '/nodes': { title: 'Node Management', subtitle: 'Node and Valve management', icon: 'fa-server' },
    '/analytics': { title: 'Analytics', subtitle: 'Analytics overview', icon: 'fa-chart-line' },
    '/users': { title: 'User Management', subtitle: 'Manage users, roles, and device assignments', icon: 'fa-users' },
    '/devices': { title: 'Device Management', subtitle: 'Manage devices and assignments', icon: 'fa-microchip' },
};

export default function Breadcrumb() {
    const pathname = usePathname();
    const { isDark } = useTheme();
    const config = PAGE_CONFIG[pathname] || PAGE_CONFIG['/dashboard'];
    const textColor = isDark ? 'text-white' : 'text-slate-800';
    const mutedText = isDark ? 'text-slate-400' : 'text-slate-500';

    return (
        <div className="mb-5 sm:mb-6">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#DAA249]/10 flex items-center justify-center flex-shrink-0">
                    <i className={`fas ${config.icon} text-[#DAA249] text-base sm:text-lg`}></i>
                </div>
                <div className="min-w-0">
                    <h1 className={`text-xl sm:text-2xl font-bold ${textColor} truncate`}>{config.title}</h1>
                    <p className={`text-xs sm:text-sm ${mutedText}`}>{config.subtitle}</p>
                </div>
            </div>
        </div>
    );
}
