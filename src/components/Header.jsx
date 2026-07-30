// app/components/Header.jsx

'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../context/AuthContext';

const PAGE_TITLES = {
    '/dashboard': 'Dashboard',
    '/nodes': 'Node Management',
    '/analytics': 'Analytics',
    '/users': 'User Management',
    '/devices': 'Device Management',
};

// Device status badge component with IOT_TIMER display
function DeviceStatusBadge({ isOnline, deviceName, isLoading, iotTimer }) {
    if (!deviceName && !isLoading) return null;

    if (isLoading) {
        return (
            <div className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
                <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-slate-400 animate-pulse"></div>
                <span className="text-[10px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Checking...
                </span>
            </div>
        );
    }

    const statusText = isOnline ? 'Online' : 'Offline';
    const statusColor = isOnline ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400';
    const dotColor = isOnline ? 'bg-emerald-500' : 'bg-rose-500';

    return (
        <div className="flex items-center gap-1.5 sm:gap-3 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow duration-200">
            <div className="relative flex items-center">
                <div className={`w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full ${dotColor}`}></div>
                {isOnline && (
                    <div className="absolute inset-0 w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-emerald-500 animate-ping opacity-75"></div>
                )}
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
                <span className={`text-[10px] sm:text-xs font-semibold ${statusColor}`}>
                    {statusText}
                </span>
            </div>
        </div>
    );
}

// ============================================================
// PROFILE DROPDOWN COMPONENT
// ============================================================
function ProfileDropdown({
    isOpen,
    onClose,
    user,
    isDark,
    onProfileImageChange
}) {
    const dropdownRef = useRef(null);
    const fileInputRef = useRef(null);
    const [profileImage, setProfileImage] = useState(null);
    const [tempImage, setTempImage] = useState(null);
    const [isUploading, setIsUploading] = useState(false);

    // Load profile image from localStorage on mount
    useEffect(() => {
        const savedImage = localStorage.getItem('profileImage');
        if (savedImage) {
            setProfileImage(savedImage);
        }
    }, []);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen, onClose]);

    // Handle file upload
    const handleFileUpload = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        // Validate file type
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
        if (!validTypes.includes(file.type)) {
            alert('Please upload a JPG, JPEG, PNG, or WEBP image.');
            return;
        }

        // Validate file size (2MB max)
        if (file.size > 2 * 1024 * 1024) {
            alert('File size must be less than 2MB.');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const imageData = e.target.result;
            setTempImage(imageData);
        };
        reader.readAsDataURL(file);
    };

    // Handle save/upload photo
    const handleUploadPhoto = () => {
        if (tempImage) {
            localStorage.setItem('profileImage', tempImage);
            setProfileImage(tempImage);
            onProfileImageChange?.(tempImage);
            setTempImage(null);
            setIsUploading(false);
            // Close dropdown after saving
            onClose();
        } else {
            // Open file picker if no temp image
            fileInputRef.current?.click();
        }
    };

    // Handle delete photo
    const handleDeletePhoto = () => {
        if (confirm('Are you sure you want to delete your profile photo?')) {
            localStorage.removeItem('profileImage');
            setProfileImage(null);
            onProfileImageChange?.(null);
            setTempImage(null);
            // Close dropdown after deleting
            onClose();
        }
    };

    // Handle cancel
    const handleCancel = () => {
        setTempImage(null);
        setIsUploading(false);
        onClose();
    };

    if (!isOpen) return null;

    // Determine which image to display
    const displayImage = tempImage || profileImage;
    const username = user?.username || 'User';
    const email = user?.email || 'user@example.com';

    // Dropdown classes based on dark mode
    const bgColor = isDark ? 'bg-slate-900' : 'bg-white';
    const borderColor = isDark ? 'border-slate-700' : 'border-slate-200';
    const textColor = isDark ? 'text-white' : 'text-slate-800';
    const mutedText = isDark ? 'text-slate-400' : 'text-slate-500';
    const hoverBg = isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100';

    return (
        <div
            ref={dropdownRef}
            className={`absolute right-0 top-full mt-2 w-[calc(100vw-2rem)] sm:w-80 max-w-80 rounded-xl shadow-2xl border ${borderColor} ${bgColor} overflow-hidden z-50`}
            style={{ minWidth: '250px' }}
        >
            {/* Header with gradient */}
            <div className="px-5 py-4 bg-gradient-to-r from-[#DAA249] to-[#C8923F] flex items-center justify-between">
                <h3 className="text-white font-semibold text-base">Profile</h3>
                <button
                    onClick={handleCancel}
                    className="text-white hover:text-gray-200 transition"
                >
                    <i className="fas fa-times text-lg"></i>
                </button>
            </div>

            {/* Content */}
            <div className="p-5">
                {/* Profile Picture */}
                <div className="flex flex-col items-center mb-4">
                    <div className="relative">
                        {displayImage ? (
                            <img
                                src={displayImage}
                                alt={username}
                                className="w-20 h-20 rounded-full object-cover border-4 border-[#DAA249]"
                            />
                        ) : (
                            <div className="w-20 h-20 rounded-full bg-[#DAA249] flex items-center justify-center border-4 border-[#DAA249]">
                                <span className="text-white text-3xl font-bold">
                                    {username.charAt(0).toUpperCase()}
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                {/* User Info */}
                <div className="text-center mb-4">
                    <h4 className={`text-base font-semibold ${textColor}`}>{username}</h4>
                    <p className={`text-sm ${mutedText}`}>{email}</p>
                </div>

                {/* Hidden file input */}
                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp"
                    className="hidden"
                    onChange={handleFileUpload}
                />

                {/* Buttons */}
                <div className="space-y-2">
                    {tempImage ? (
                        // Show save button when temp image exists
                        <button
                            onClick={handleUploadPhoto}
                            className="w-full px-4 py-2.5 bg-[#DAA249] text-white rounded-lg hover:bg-[#C8923F] transition flex items-center justify-center gap-2 font-medium"
                        >
                            <i className="fas fa-check"></i>
                            Save Photo
                        </button>
                    ) : (
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className="w-full px-4 py-2.5 bg-[#DAA249] text-white rounded-lg hover:bg-[#C8923F] transition flex items-center justify-center gap-2 font-medium"
                        >
                            <i className="fas fa-upload"></i>
                            Upload Photo
                        </button>
                    )}

                    {profileImage && !tempImage && (
                        <button
                            onClick={handleDeletePhoto}
                            className={`w-full px-4 py-2.5 border rounded-lg transition flex items-center justify-center gap-2 font-medium ${isDark ? 'border-red-500/30 text-red-400 hover:bg-red-900/20' : 'border-red-300 text-red-600 hover:bg-red-50'}`}
                        >
                            <i className="fas fa-trash-alt"></i>
                            Delete Photo
                        </button>
                    )}

                    <button
                        onClick={handleCancel}
                        className={`w-full px-4 py-2.5 border rounded-lg transition flex items-center justify-center gap-2 font-medium ${borderColor} ${textColor} ${hoverBg}`}
                    >
                        <i className="fas fa-times"></i>
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function Header({
    isDark,
    onThemeToggle,
    onMenuToggle,
    deviceOnline = false,
    deviceName = '',
    isLoading = false,
    iotTimer = null
}) {
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [profileImage, setProfileImage] = useState(null);
    const { user } = useAuth(); // Get user from AuthContext
    const pathname = usePathname();

    const pageTitle = PAGE_TITLES[pathname] || 'Dashboard';

    const bgColor = isDark ? 'bg-slate-900/90' : 'bg-white/90';
    const borderColor = isDark ? 'border-slate-700' : 'border-slate-200/80';
    const textColor = isDark ? 'text-white' : 'text-slate-800';
    const avatarBg = isDark ? 'bg-slate-700' : 'bg-amber-100';
    const linkColor = isDark ? 'text-slate-400 hover:text-[#DAA249]' : 'text-slate-500 hover:text-[#DAA249]';
    const separatorColor = isDark ? 'text-slate-600' : 'text-slate-300';

    // Get username from user context or fallback
    const username = user?.username || 'User';
    const email = user?.email || 'user@example.com';
    const firstLetter = username.charAt(0).toUpperCase();

    // Load profile image from localStorage on mount
    useEffect(() => {
        const savedImage = localStorage.getItem('profileImage');
        if (savedImage) {
            setProfileImage(savedImage);
        }
    }, []);

    // Listen for storage changes (for cross-tab sync)
    useEffect(() => {
        const handleStorageChange = (e) => {
            if (e.key === 'profileImage') {
                if (e.newValue) {
                    setProfileImage(e.newValue);
                } else {
                    setProfileImage(null);
                }
            }
        };
        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, []);

    const toggleProfile = () => {
        setIsProfileOpen(!isProfileOpen);
    };

    const closeProfile = () => {
        setIsProfileOpen(false);
    };

    return (
        <header className={`${bgColor} backdrop-blur-sm border-b ${borderColor} sticky top-0 z-30 px-3 sm:px-6 lg:px-8 h-14 flex items-center justify-between shadow-sm gap-2 flex-shrink-0`}>
            <div className="flex items-center gap-2 sm:gap-4 min-w-0 overflow-hidden flex-shrink">
                <button
                    onClick={onMenuToggle}
                    className={`${textColor} hover:text-[#DAA249] p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition flex-shrink-0`}
                    aria-label="Toggle menu"
                >
                    <i className="fas fa-bars text-lg sm:text-xl"></i>
                </button>
                <nav className="flex items-center gap-1.5 text-xs sm:text-sm min-w-0 overflow-hidden">
                    <Link href="/dashboard" className={`${linkColor} transition-colors duration-200 items-center gap-1 hidden sm:flex flex-shrink-0`}>
                        <i className="fas fa-home text-xs"></i>
                        <span>Home</span>
                    </Link>
                    <i className={`fas fa-chevron-right text-[10px] ${separatorColor} hidden sm:block flex-shrink-0`}></i>
                    <span className="text-[#DAA249] font-medium truncate block">{pageTitle}</span>
                </nav>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-3 lg:gap-5 flex-shrink-0">
                {/* Device Status with IOT_TIMER */}
                <DeviceStatusBadge
                    isOnline={deviceOnline}
                    deviceName={deviceName}
                    isLoading={isLoading}
                    iotTimer={iotTimer}
                />

                {/* Theme Toggle */}
                <button
                    onClick={onThemeToggle}
                    className="relative inline-flex items-center h-7 sm:h-8 rounded-full w-12 sm:w-14 transition-colors duration-300 focus:outline-none bg-slate-200 dark:bg-slate-700 flex-shrink-0"
                    aria-label="Toggle theme"
                >
                    <span className={`inline-block w-5 h-5 sm:w-6 sm:h-6 transform bg-white rounded-full transition-transform duration-300 shadow-md flex items-center justify-center ${isDark ? 'translate-x-6 sm:translate-x-7' : 'translate-x-1'}`}>
                        {isDark ? (
                            <i className="fas fa-moon text-slate-700 text-xs sm:text-sm"></i>
                        ) : (
                            <i className="fas fa-sun text-yellow-500 text-xs sm:text-sm"></i>
                        )}
                    </span>
                </button>

                {/* User Avatar with Profile Dropdown */}
                <div className="relative">
                    <button
                        onClick={toggleProfile}
                        className="flex items-center gap-2 sm:gap-3 focus:outline-none group"
                        aria-label="Profile"
                    >
                        <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full ${avatarBg} flex items-center justify-center ${textColor} font-bold text-sm ring-2 ring-white dark:ring-slate-800 shadow-sm flex-shrink-0 overflow-hidden transition-transform duration-200 group-hover:scale-105`}>
                            {profileImage ? (
                                <img
                                    src={profileImage}
                                    alt={username}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <span className="text-[#DAA249] text-sm sm:text-base font-bold">
                                    {firstLetter}
                                </span>
                            )}
                        </div>
                        <span className={`hidden lg:inline text-sm font-medium ${textColor} max-w-[120px] truncate`}>
                            {username}
                        </span>
                    </button>

                    {/* Profile Dropdown */}
                    <ProfileDropdown
                        isOpen={isProfileOpen}
                        onClose={closeProfile}
                        user={user}
                        isDark={isDark}
                        onProfileImageChange={setProfileImage}
                    />
                </div>
            </div>
        </header>
    );
}