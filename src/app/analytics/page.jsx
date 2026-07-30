"use client";

import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import AppLayout from '../../components/AppLayout';
import Breadcrumb from '../../components/Breadcrumb';
import { FiBarChart2 } from 'react-icons/fi';

export default function AnalyticsPage() {
    const { isDark } = useTheme();

    return (
        <AppLayout>
            <Breadcrumb />

            <div className={`flex flex-col items-center justify-center p-8 sm:p-12 rounded-xl border shadow-sm min-h-[300px] ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
                <FiBarChart2 className={`text-4xl sm:text-5xl mb-4 ${isDark ? 'text-gray-600' : 'text-gray-300'}`} />
                <h2 className={`text-xl sm:text-2xl font-semibold ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    Analytics Content Coming Soon
                </h2>
                <p className={`text-sm mt-2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                    Data visualization and insights will be displayed here.
                </p>
            </div>
        </AppLayout>
    );
}