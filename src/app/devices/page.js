// app/devices/page.js
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import AppLayout from '../../components/AppLayout';
import api from '../../lib/axios';
import toast from 'react-hot-toast';
import { FiSearch, FiRefreshCw, FiCpu, FiUser, FiCheckCircle, FiXCircle, FiX, FiPlus, FiTrash2 } from 'react-icons/fi';
import Breadcrumb from '../../components/Breadcrumb';

const ACCENT = '#DAA249';
const ACCENT_HOVER = '#C8923F';

export default function DevicesPage() {
    const { isAdmin, loading: authLoading } = useAuth();
    const { isDark } = useTheme();
    const router = useRouter();
    const [devices, setDevices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [formData, setFormData] = useState({
        deviceType: 'SR_LVC',
        deviceNumber: '',
        uniqueId: ''
    });

    useEffect(() => {
        if (!authLoading && !isAdmin()) {
            router.push('/dashboard');
        }
    }, [isAdmin, authLoading, router]);

    useEffect(() => {
        if (!authLoading && isAdmin()) {
            fetchDevices();
        }
    }, [isAdmin, authLoading]);

    const fetchDevices = async () => {
        setLoading(true);
        try {
            const response = await api.get('/api/admin/devices');
            setDevices(response.data);
        } catch (error) {
            console.error('Failed to load devices:', error);
            toast.error('Failed to load devices');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateDevice = async (e) => {
        e.preventDefault();

        if (!formData.deviceNumber.trim()) {
            toast.error('Device number is required');
            return;
        }

        if (!formData.uniqueId.trim()) {
            toast.error('Unique ID is required');
            return;
        }

        const deviceId = `SR_LVC:${formData.deviceNumber}`;
        const uniqueId = formData.uniqueId.toUpperCase();

        const deviceIdExists = devices.some(d => d.deviceId === deviceId);
        if (deviceIdExists) {
            toast.error(`Device ID ${deviceId} is already assigned to another device`);
            return;
        }

        const uniqueIdExists = devices.some(d => d.uniqueId.toUpperCase() === uniqueId);
        if (uniqueIdExists) {
            toast.error(`Unique ID ${uniqueId} is already assigned to another device`);
            return;
        }

        try {
            const response = await api.post('/api/admin/devices', {
                ...formData,
                uniqueId: uniqueId
            });

            if (response.data) {
                toast.success('Device created successfully');
                setShowAddModal(false);
                setFormData({ deviceType: 'SR_LVC', deviceNumber: '', uniqueId: '' });
                fetchDevices();
            }
        } catch (error) {
            console.error('Failed to create device:', error);
            const errorMsg = error.response?.data?.error || 'Failed to create device';
            toast.error(errorMsg);
        }
    };

    const handleDeleteDevice = async (deviceId) => {
        if (!confirm(`Are you sure you want to delete device ${deviceId}?`)) return;

        try {
            await api.delete(`/api/admin/devices/${deviceId}`);
            toast.success('Device deleted successfully');
            fetchDevices();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to delete device');
        }
    };

    const handleUnassignDevice = async (deviceId) => {
        if (!confirm(`Are you sure you want to unassign device ${deviceId}?`)) return;

        try {
            await api.delete(`/api/admin/devices/${deviceId}/unassign`);
            toast.success('Device unassigned successfully');
            fetchDevices();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to unassign device');
        }
    };

    const isDeviceOnline = (lastActive) => {
        if (!lastActive) return false;
        const lastActiveTime = new Date(lastActive);
        const diffMs = new Date() - lastActiveTime;
        return diffMs < 5 * 60 * 1000;
    };

    const filteredDevices = devices.filter(d => {
        const deviceId = d.deviceId ? d.deviceId.toLowerCase() : '';
        const uniqueId = d.uniqueId ? d.uniqueId.toLowerCase() : '';
        const assignedTo = d.assignedTo ? d.assignedTo.toLowerCase() : '';
        const search = searchTerm ? searchTerm.toLowerCase() : '';
        return deviceId.includes(search) || uniqueId.includes(search) || assignedTo.includes(search);
    });

    if (authLoading || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-10 w-10 sm:h-12 sm:w-12 border-4 border-[#DAA249] border-t-transparent"></div>
            </div>
        );
    }

    if (!isAdmin()) {
        return null;
    }

    const pageContent = (
        <>
            <Breadcrumb />

            {/* Controls */}
            <div className={`rounded-xl shadow-sm p-4 mb-6 border ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
                    <div className="flex-1 min-w-[200px]">
                        <div className={`flex items-center rounded-lg px-3 py-2 ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}>
                            <FiSearch className={`mr-2 flex-shrink-0 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
                            <input
                                type="text"
                                className={`bg-transparent border-none outline-none flex-1 text-sm sm:text-base min-w-0 ${isDark ? 'text-white placeholder:text-gray-500' : 'text-gray-900 placeholder:text-gray-400'}`}
                                placeholder="Search devices..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button
                            className="flex-1 sm:flex-none px-4 py-2 text-white rounded-lg transition flex items-center justify-center gap-2 text-sm sm:text-base font-medium hover:opacity-90"
                            style={{ backgroundColor: ACCENT }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = ACCENT_HOVER}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = ACCENT}
                            onClick={() => setShowAddModal(true)}
                        >
                            <FiPlus /> <span>Create Device</span>
                        </button>
                        <button
                            className={`px-4 py-2 rounded-lg transition flex items-center justify-center gap-2 text-sm sm:text-base font-medium ${isDark ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                            onClick={fetchDevices}
                        >
                            <FiRefreshCw /> <span className="hidden xs:inline sm:inline">Refresh</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Devices Table (desktop / tablet) */}
            <div className={`hidden md:block rounded-xl shadow-sm overflow-hidden border ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className={isDark ? 'bg-gray-800' : 'bg-gray-50'}>
                            <tr>
                                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>#</th>
                                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Device ID</th>
                                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Unique ID</th>
                                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Status</th>
                                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Created At</th>
                                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Assigned To</th>
                                <th className={`px-6 py-3 text-right text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Actions</th>
                            </tr>
                        </thead>
                        <tbody className={`divide-y ${isDark ? 'divide-gray-800' : 'divide-gray-200'}`}>
                            {filteredDevices.map((device, index) => (
                                <tr key={device.id} className={`transition ${isDark ? 'hover:bg-gray-800' : 'hover:bg-gray-50'}`}>
                                    <td className={`px-6 py-4 text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>{index + 1}</td>
                                    <td className={`px-6 py-4 text-sm font-mono ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                        <div className="flex items-center gap-2">
                                            <FiCpu className="text-[#DAA249]" size={16} />
                                            {device.deviceId}
                                        </div>
                                    </td>
                                    <td className={`px-6 py-4 text-sm font-mono ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                        {device.uniqueId}
                                    </td>
                                    <td className="px-6 py-4 text-sm">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${isDeviceOnline(device.lastActive)
                                            ? isDark ? 'bg-green-900/30 text-green-400' : 'bg-green-100 text-green-800'
                                            : isDark ? 'bg-red-900/30 text-red-400' : 'bg-red-100 text-red-800'
                                            }`}>
                                            {isDeviceOnline(device.lastActive) ? 'Online' : 'Offline'}
                                        </span>
                                    </td>
                                    <td className={`px-6 py-4 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                        {device.createdAt ? new Date(device.createdAt).toLocaleString() : '—'}
                                    </td>
                                    <td className={`px-6 py-4 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                        {device.assignedTo ? (
                                            <span className={`flex items-center gap-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                                                <FiUser size={14} /> {device.assignedTo}
                                            </span>
                                        ) : (
                                            <span className={isDark ? 'text-gray-500' : 'text-gray-400'}>Unassigned</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            {device.assignedTo && (
                                                <button
                                                    onClick={() => handleUnassignDevice(device.deviceId)}
                                                    className={`p-1.5 rounded-lg transition ${isDark ? 'text-orange-400 hover:bg-orange-900/20' : 'text-orange-600 hover:bg-orange-50'}`}
                                                    title="Unassign Device"
                                                >
                                                    <FiXCircle size={18} />
                                                </button>
                                            )}
                                            <button
                                                onClick={() => handleDeleteDevice(device.deviceId)}
                                                className={`p-1.5 rounded-lg transition ${isDark ? 'text-red-400 hover:bg-red-900/20' : 'text-red-600 hover:bg-red-50'}`}
                                                title="Delete Device"
                                            >
                                                <FiTrash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Devices card list (mobile) */}
            <div className="md:hidden space-y-3">
                {filteredDevices.map((device, index) => (
                    <div key={device.id} className={`rounded-xl shadow-sm border p-4 ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-2 min-w-0">
                                <FiCpu className="text-[#DAA249] flex-shrink-0" size={18} />
                                <span className={`font-mono font-semibold truncate ${isDark ? 'text-white' : 'text-gray-900'}`}>{device.deviceId}</span>
                            </div>
                            <span className={`flex-shrink-0 px-2 py-1 rounded-full text-xs font-medium ${isDeviceOnline(device.lastActive)
                                ? isDark ? 'bg-green-900/30 text-green-400' : 'bg-green-100 text-green-800'
                                : isDark ? 'bg-red-900/30 text-red-400' : 'bg-red-100 text-red-800'
                                }`}>
                                {isDeviceOnline(device.lastActive) ? 'Online' : 'Offline'}
                            </span>
                        </div>

                        <div className={`text-xs font-mono mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{device.uniqueId}</div>

                        <div className="flex items-center justify-between mt-3 text-sm">
                            <div className={isDark ? 'text-gray-400' : 'text-gray-500'}>
                                {device.assignedTo ? (
                                    <span className={`flex items-center gap-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                                        <FiUser size={14} /> {device.assignedTo}
                                    </span>
                                ) : (
                                    <span className={isDark ? 'text-gray-500' : 'text-gray-400'}>Unassigned</span>
                                )}
                            </div>
                            <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                                {device.createdAt ? new Date(device.createdAt).toLocaleDateString() : '—'}
                            </span>
                        </div>

                        <div className={`flex items-center justify-end gap-1 mt-3 pt-3 border-t ${isDark ? 'border-gray-800' : 'border-gray-100'}`}>
                            {device.assignedTo && (
                                <button
                                    onClick={() => handleUnassignDevice(device.deviceId)}
                                    className={`p-2 rounded-lg transition ${isDark ? 'text-orange-400 hover:bg-orange-900/20' : 'text-orange-600 hover:bg-orange-50'}`}
                                    title="Unassign Device"
                                >
                                    <FiXCircle size={18} />
                                </button>
                            )}
                            <button
                                onClick={() => handleDeleteDevice(device.deviceId)}
                                className={`p-2 rounded-lg transition ${isDark ? 'text-red-400 hover:bg-red-900/20' : 'text-red-600 hover:bg-red-50'}`}
                                title="Delete Device"
                            >
                                <FiTrash2 size={18} />
                            </button>
                        </div>
                    </div>
                ))}
                {filteredDevices.length === 0 && (
                    <div className={`text-center text-sm py-8 rounded-xl border p-8 ${isDark ? 'bg-gray-900 border-gray-800 text-gray-400' : 'bg-white border-gray-200 text-gray-500'}`}>No devices found</div>
                )}
            </div>

            {/* Add Device Modal */}
            {showAddModal && (
                <AddDeviceModal
                    formData={formData}
                    setFormData={setFormData}
                    onSubmit={handleCreateDevice}
                    isDark={isDark}
                    onClose={() => {
                        setShowAddModal(false);
                        setFormData({ deviceType: 'SR_LVC', deviceNumber: '', uniqueId: '' });
                    }}
                />
            )}
        </>
    );

    return <AppLayout>{pageContent}</AppLayout>;
}

// ===== ADD DEVICE MODAL COMPONENT =====
const AddDeviceModal = ({ formData, setFormData, onSubmit, onClose, isDark = false }) => {
    const getGeneratedDeviceIdPreview = () => {
        const num = formData.deviceNumber.trim();
        if (!num) return '(Waiting for number)';
        return `SR_LVC:${num}`;
    };

    const modalBg = isDark ? 'bg-gray-900' : 'bg-white';
    const borderColor = isDark ? 'border-gray-700' : 'border-gray-200';
    const textColor = isDark ? 'text-white' : 'text-gray-900';
    const labelColor = isDark ? 'text-gray-300' : 'text-gray-700';
    const inputBg = isDark ? 'bg-gray-800' : 'bg-gray-50';
    const inputBorder = isDark ? 'border-gray-700' : 'border-gray-300';
    const inputText = isDark ? 'text-white' : 'text-gray-900';
    const dividerColor = isDark ? 'border-gray-700' : 'border-gray-200';
    const previewBg = isDark ? 'bg-gray-800' : 'bg-gray-100';

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
            <div className={`${modalBg} rounded-2xl w-full max-w-md max-h-[92vh] overflow-y-auto border ${borderColor}`}>
                {/* Modal Header - Fixed gradient bar */}
                <div className="px-5 sm:px-6 py-4 rounded-t-2xl flex justify-between items-center bg-gradient-to-r from-[#DAA249] to-[#C8923F]">
                    <h2 className={`text-lg sm:text-xl font-bold ${isDark ? 'text-white' : 'text-white'}`}>Add New Device</h2>
                    <button
                        onClick={onClose}
                        className="text-white hover:text-gray-200 transition"
                    >
                        <FiX size={22} />
                    </button>
                </div>

                {/* Modal Body */}
                <div className="p-5 sm:p-6">
                    <form onSubmit={onSubmit}>
                        <div className="space-y-4">
                            <div>
                                <label className={`block text-sm font-medium ${labelColor} mb-1`}>Device Type</label>
                                <input
                                    type="text"
                                    className={`w-full px-4 py-2 border ${inputBorder} rounded-lg ${isDark ? 'bg-gray-700 text-gray-400' : 'bg-gray-100 text-gray-500'} cursor-not-allowed`}
                                    value="SR_LVC"
                                    disabled
                                />
                            </div>

                            <div>
                                <label className={`block text-sm font-medium ${labelColor} mb-1`}>Device Number</label>
                                <input
                                    type="text"
                                    className={`w-full px-4 py-2 border ${inputBorder} rounded-lg ${inputBg} ${inputText} focus:outline-none focus:ring-2 focus:ring-[#DAA249] focus:border-transparent`}
                                    placeholder="e.g. 260001"
                                    value={formData.deviceNumber}
                                    onChange={(e) => setFormData({ ...formData, deviceNumber: e.target.value.replace(/\D/g, '') })}
                                    required
                                />
                            </div>

                            <div>
                                <label className={`block text-sm font-medium ${labelColor} mb-1`}>Unique ID</label>
                                <input
                                    type="text"
                                    className={`w-full px-4 py-2 border ${inputBorder} rounded-lg ${inputBg} ${inputText} focus:outline-none focus:ring-2 focus:ring-[#DAA249] focus:border-transparent`}
                                    placeholder="Enter Unique ID"
                                    value={formData.uniqueId}
                                    onChange={(e) => setFormData({ ...formData, uniqueId: e.target.value.toUpperCase() })}
                                    required
                                />
                            </div>

                            <div className={`${previewBg} p-3 rounded-lg`}>
                                <label className={`block text-sm font-medium ${labelColor} mb-1`}>Generated Device ID Preview</label>
                                <code className="text-sm font-mono text-[#DAA249] break-all">
                                    {getGeneratedDeviceIdPreview()}
                                </code>
                            </div>

                            <div className={`${previewBg} p-3 rounded-lg mt-2`}>
                                <label className={`block text-sm font-medium ${labelColor} mb-1`}>FD String</label>
                                <code className="text-sm font-mono text-[#DAA249] break-all">
                                    {`{SR_LVC:${formData.deviceNumber},NID:1,V1:1,V2:1,V3:1,V4:1}`}
                                </code>
                            </div>
                        </div>

                        <div className={`flex gap-3 mt-6 pt-4 border-t ${dividerColor}`}>
                            <button
                                type="button"
                                onClick={onClose}
                                className={`flex-1 px-4 py-2 border rounded-lg transition ${isDark ? 'border-gray-700 text-gray-300 hover:bg-gray-800' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="flex-1 px-4 py-2 text-white rounded-lg transition hover:opacity-90"
                                style={{ backgroundColor: ACCENT }}
                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = ACCENT_HOVER}
                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = ACCENT}
                            >
                                Create Device
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};