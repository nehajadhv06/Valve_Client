// app/users/page.js
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import AppLayout from '../../components/AppLayout';
import api from '../../lib/axios';
import toast from 'react-hot-toast';
import { FiUserPlus, FiEdit, FiTrash2, FiLock, FiToggleLeft, FiToggleRight, FiSearch, FiRefreshCw, FiUser, FiMail, FiShield, FiCheckCircle, FiXCircle, FiSave, FiX, FiPlus, FiEye, FiEyeOff, FiCopy, FiAlertCircle } from 'react-icons/fi';
import Breadcrumb from '../../components/Breadcrumb';

const ACCENT = '#DAA249';
const ACCENT_HOVER = '#C8923F';

export default function UsersPage() {
    const { isAdmin, user, loading: authLoading } = useAuth();
    const { isDark } = useTheme();
    const router = useRouter();
    const [users, setUsers] = useState([]);
    const [devices, setDevices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Modal states
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showResetModal, setShowResetModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);

    // Reset Password states
    const [resetPasswordForm, setResetPasswordForm] = useState({
        newPassword: '',
        confirmPassword: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [resetting, setResetting] = useState(false);
    const [resetSuccess, setResetSuccess] = useState(false);
    const [tempPassword, setTempPassword] = useState('');
    const [countdown, setCountdown] = useState(30);

    // Form states
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        role: 'USER',
        active: true,
        assignedDeviceIds: []
    });

    const [tempSelectedDevices, setTempSelectedDevices] = useState([]);
    const [availableDevices, setAvailableDevices] = useState([]);

    // Check admin access
    useEffect(() => {
        if (!authLoading && !isAdmin()) {
            router.push('/dashboard');
        }
    }, [isAdmin, authLoading, router]);

    // Load data
    useEffect(() => {
        if (!authLoading && isAdmin()) {
            fetchUsers();
            fetchDevices();
        }
    }, [isAdmin, authLoading]);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const response = await api.get('/api/admin/users');
            setUsers(response.data);
        } catch (error) {
            console.error('Failed to load users:', error);
            toast.error('Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    const fetchDevices = async () => {
        try {
            const response = await api.get('/api/admin/devices');
            setDevices(response.data);
        } catch (error) {
            console.error('Failed to load devices:', error);
        }
    };

    const handleAddUser = async (e) => {
        e.preventDefault();
        try {
            const submitData = {
                ...formData,
                assignedDeviceIds: tempSelectedDevices
            };
            await api.post('/api/admin/users', submitData);
            toast.success('User created successfully');
            setShowAddModal(false);
            resetForm();
            fetchUsers();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to create user');
        }
    };

    const handleUpdateUser = async (e) => {
        e.preventDefault();
        if (!selectedUser) return;

        try {
            const submitData = {
                email: formData.email,
                password: formData.password || undefined,
                role: formData.role,
                active: formData.active,
                assignedDeviceIds: tempSelectedDevices
            };

            await api.put(`/api/admin/users/${selectedUser.id}`, submitData);
            toast.success('User updated successfully');
            setShowEditModal(false);
            resetForm();
            fetchUsers();
            fetchDevices();
        } catch (error) {
            console.error('Update error:', error);
            toast.error(error.response?.data?.error || 'Failed to update user');
        }
    };

    const handleDeleteUser = async (userId) => {
        if (!confirm('Are you sure you want to delete this user?')) return;

        try {
            await api.delete(`/api/admin/users/${userId}`);
            toast.success('User deleted successfully');
            fetchUsers();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to delete user');
        }
    };

    const handleResetClick = (user) => {
        setSelectedUser(user);
        setResetPasswordForm({ newPassword: '', confirmPassword: '' });
        setResetSuccess(false);
        setTempPassword('');
        setCountdown(30);
        setShowResetModal(true);
    };

    const handleResetFormChange = (e) => {
        const { name, value } = e.target;
        setResetPasswordForm(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const validateResetForm = () => {
        if (!resetPasswordForm.newPassword) {
            toast.error('New password is required');
            return false;
        }
        if (resetPasswordForm.newPassword.length < 6) {
            toast.error('Password must be at least 6 characters');
            return false;
        }
        if (resetPasswordForm.newPassword !== resetPasswordForm.confirmPassword) {
            toast.error('Passwords do not match');
            return false;
        }
        return true;
    };

    const handleResetPassword = async () => {
        if (!validateResetForm()) return;

        setResetting(true);
        try {
            await api.post(`/api/admin/users/${selectedUser.id}/reset-password`, {
                newPassword: resetPasswordForm.newPassword
            });

            setTempPassword(resetPasswordForm.newPassword);
            setResetSuccess(true);
            setCountdown(30);

            toast.success(`Password reset successful for ${selectedUser.username}`);
            fetchUsers();
        } catch (error) {
            console.error('Reset error:', error);
            toast.error(error.response?.data?.message || 'Failed to reset password');
        } finally {
            setResetting(false);
        }
    };

    const handleCopyPassword = () => {
        navigator.clipboard.writeText(tempPassword);
        toast.success('Password copied to clipboard!');
    };

    const handleCloseResetModal = () => {
        setShowResetModal(false);
        setResetSuccess(false);
        setTempPassword('');
        setResetPasswordForm({ newPassword: '', confirmPassword: '' });
    };

    const handleToggleStatus = async (userId) => {
        try {
            await api.patch(`/api/admin/users/${userId}/toggle-status`);
            toast.success('User status updated');
            fetchUsers();
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const getDeviceIdsForUser = (user) => {
        if (!user.assignedDeviceIds?.length) return [];
        return user.assignedDeviceIds.map(id => {
            const dev = devices.find(d => d.id === id);
            return dev ? dev.deviceId || dev.id : id;
        });
    };

    const resetForm = () => {
        setFormData({
            username: '',
            email: '',
            password: '',
            role: 'USER',
            active: true,
            assignedDeviceIds: []
        });
        setTempSelectedDevices([]);
        setAvailableDevices([]);
        setSelectedUser(null);
    };

    const openEditModal = (user) => {
        setSelectedUser(user);
        const userDeviceIds = user.assignedDeviceIds || [];

        setFormData({
            username: user.username,
            email: user.email,
            password: '',
            role: user.role,
            active: user.active,
            assignedDeviceIds: userDeviceIds
        });

        setTempSelectedDevices([...userDeviceIds]);

        const assignedIds = new Set(userDeviceIds);
        const available = devices.filter(d => !assignedIds.has(d.deviceId || d.id));
        setAvailableDevices(available);

        setShowEditModal(true);
    };

    const openAddModal = () => {
        setFormData({
            username: '',
            email: '',
            password: '',
            role: 'USER',
            active: true,
            assignedDeviceIds: []
        });
        setTempSelectedDevices([]);
        setAvailableDevices(devices.filter(d => !d.assignedTo));
        setShowAddModal(true);
    };

    const handleAddDeviceToSelection = (deviceId) => {
        if (!tempSelectedDevices.includes(deviceId)) {
            setTempSelectedDevices([...tempSelectedDevices, deviceId]);
            setAvailableDevices(availableDevices.filter(d => (d.deviceId || d.id) !== deviceId));
        }
    };

    const handleRemoveDeviceFromSelection = (deviceId) => {
        setTempSelectedDevices(tempSelectedDevices.filter(id => id !== deviceId));
        const device = devices.find(d => (d.deviceId || d.id) === deviceId);
        if (device && !availableDevices.find(d => (d.deviceId || d.id) === deviceId)) {
            setAvailableDevices([...availableDevices, device]);
        }
        toast.success('Device removed from assignment');
    };

    const filteredUsers = users.filter(u => {
        const username = u.username ? u.username.toLowerCase() : '';
        const email = u.email ? u.email.toLowerCase() : '';
        const search = searchTerm ? searchTerm.toLowerCase() : '';
        return username.includes(search) || email.includes(search);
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
                                placeholder="Search users..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button
                            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg transition flex items-center justify-center gap-2 text-sm sm:text-base font-medium text-white hover:opacity-90`}
                            style={{ backgroundColor: ACCENT }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = ACCENT_HOVER}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = ACCENT}
                            onClick={openAddModal}
                        >
                            <FiUserPlus /> <span>Add User</span>
                        </button>
                        <button
                            className={`px-4 py-2 rounded-lg transition flex items-center justify-center gap-2 text-sm sm:text-base font-medium ${isDark ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                            onClick={fetchUsers}
                        >
                            <FiRefreshCw /> <span className="hidden xs:inline sm:inline">Refresh</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Desktop / tablet table */}
            <div className={`hidden md:block rounded-xl shadow-sm overflow-hidden border ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className={isDark ? 'bg-gray-800' : 'bg-gray-50'}>
                            <tr>
                                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>#</th>
                                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Username</th>
                                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Email</th>
                                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Role</th>
                                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Status</th>
                                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Devices</th>
                                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Created At</th>
                                <th className={`px-6 py-3 text-right text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Actions</th>
                            </tr>
                        </thead>
                        <tbody className={`divide-y ${isDark ? 'divide-gray-800' : 'divide-gray-200'}`}>
                            {filteredUsers.map((u, index) => (
                                <tr key={u.id} className={`transition ${isDark ? 'hover:bg-gray-800' : 'hover:bg-gray-50'}`}>
                                    <td className={`px-6 py-4 text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>{index + 1}</td>
                                    <td className={`px-6 py-4 text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                        <div className="flex items-center gap-2">
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isDark ? 'bg-[#DAA249]/20 text-[#DAA249]' : 'bg-[#DAA249]/15 text-[#DAA249]'}`}>
                                                <FiUser size={16} />
                                            </div>
                                            <span>{u.username}</span>
                                            {u.id === user?.id && (
                                                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${isDark ? 'bg-[#DAA249]/20 text-[#DAA249]' : 'bg-[#DAA249]/15 text-[#DAA249]'}`}>You</span>
                                            )}
                                        </div>
                                    </td>
                                    <td className={`px-6 py-4 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                        <div className="flex items-center gap-2">
                                            <FiMail className={isDark ? 'text-gray-500' : 'text-gray-400'} size={14} />
                                            {u.email}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${u.role === 'ADMIN'
                                            ? isDark ? 'bg-red-900/30 text-red-400' : 'bg-red-100 text-red-800'
                                            : isDark ? 'bg-[#DAA249]/20 text-[#DAA249]' : 'bg-[#DAA249]/15 text-[#DAA249]'
                                            }`}>
                                            <FiShield className="inline mr-1" size={12} />
                                            {u.role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm">
                                        {u.active ? (
                                            <span className={`flex items-center gap-1 ${isDark ? 'text-green-400' : 'text-green-600'}`}>
                                                <FiCheckCircle size={14} /> Active
                                            </span>
                                        ) : (
                                            <span className={`flex items-center gap-1 ${isDark ? 'text-red-400' : 'text-red-600'}`}>
                                                <FiXCircle size={14} /> Inactive
                                            </span>
                                        )}
                                    </td>
                                    <td className={`px-6 py-4 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                        <div className="flex flex-wrap gap-1">
                                            {getDeviceIdsForUser(u).map((devId) => (
                                                <span key={devId} className={`px-2 py-0.5 rounded-full text-xs ${isDark ? 'bg-gray-700 text-gray-200' : 'bg-gray-200 text-gray-800'}`}>
                                                    {devId}
                                                </span>
                                            ))}
                                        </div>
                                    </td>
                                    <td className={`px-6 py-4 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                        {u.createdAt ? new Date(u.createdAt).toLocaleString() : '—'}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                onClick={() => openEditModal(u)}
                                                className={`p-1.5 rounded-lg transition ${isDark ? 'text-[#DAA249] hover:bg-[#DAA249]/20' : 'text-[#DAA249] hover:bg-[#DAA249]/10'}`}
                                                title="Edit User"
                                            >
                                                <FiEdit size={18} />
                                            </button>
                                            <button
                                                onClick={() => handleResetClick(u)}
                                                className={`p-1.5 rounded-lg transition ${isDark ? 'text-yellow-400 hover:bg-yellow-900/20' : 'text-yellow-600 hover:bg-yellow-50'}`}
                                                title="Reset Password"
                                            >
                                                <FiLock size={18} />
                                            </button>
                                            <button
                                                onClick={() => handleToggleStatus(u.id)}
                                                className={`p-1.5 rounded-lg transition ${u.active
                                                    ? isDark ? 'text-orange-400 hover:bg-orange-900/20' : 'text-orange-600 hover:bg-orange-50'
                                                    : isDark ? 'text-green-400 hover:bg-green-900/20' : 'text-green-600 hover:bg-green-50'
                                                    }`}
                                                title={u.active ? 'Deactivate' : 'Activate'}
                                            >
                                                {u.active ? <FiToggleLeft size={18} /> : <FiToggleRight size={18} />}
                                            </button>
                                            {u.id !== user?.id && (
                                                <button
                                                    onClick={() => handleDeleteUser(u.id)}
                                                    className={`p-1.5 rounded-lg transition ${isDark ? 'text-red-400 hover:bg-red-900/20' : 'text-red-600 hover:bg-red-50'}`}
                                                    title="Delete User"
                                                >
                                                    <FiTrash2 size={18} />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Mobile card list */}
            <div className="md:hidden space-y-3">
                {filteredUsers.map((u, index) => (
                    <div key={u.id} className={`rounded-xl shadow-sm border p-4 ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${isDark ? 'bg-[#DAA249]/20 text-[#DAA249]' : 'bg-[#DAA249]/15 text-[#DAA249]'}`}>
                                    <FiUser size={18} />
                                </div>
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span className={`font-semibold truncate ${isDark ? 'text-white' : 'text-gray-900'}`}>{u.username}</span>
                                        {u.id === user?.id && (
                                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${isDark ? 'bg-[#DAA249]/20 text-[#DAA249]' : 'bg-[#DAA249]/15 text-[#DAA249]'}`}>You</span>
                                        )}
                                    </div>
                                    <div className={`flex items-center gap-1 text-xs truncate ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                        <FiMail size={12} /> <span className="truncate">{u.email}</span>
                                    </div>
                                </div>
                            </div>
                            <span className={`flex-shrink-0 px-2 py-1 rounded-full text-xs font-medium ${u.role === 'ADMIN'
                                ? isDark ? 'bg-red-900/30 text-red-400' : 'bg-red-100 text-red-800'
                                : isDark ? 'bg-[#DAA249]/20 text-[#DAA249]' : 'bg-[#DAA249]/15 text-[#DAA249]'
                                }`}>
                                {u.role}
                            </span>
                        </div>

                        <div className="flex items-center justify-between mt-3 text-sm">
                            {u.active ? (
                                <span className={`flex items-center gap-1 ${isDark ? 'text-green-400' : 'text-green-600'}`}>
                                    <FiCheckCircle size={14} /> Active
                                </span>
                            ) : (
                                <span className={`flex items-center gap-1 ${isDark ? 'text-red-400' : 'text-red-600'}`}>
                                    <FiXCircle size={14} /> Inactive
                                </span>
                            )}
                            <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}</span>
                        </div>

                        {getDeviceIdsForUser(u).length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-3">
                                {getDeviceIdsForUser(u).map((devId) => (
                                    <span key={devId} className={`px-2 py-0.5 rounded-full text-xs ${isDark ? 'bg-gray-700 text-gray-200' : 'bg-gray-200 text-gray-800'}`}>
                                        {devId}
                                    </span>
                                ))}
                            </div>
                        )}

                        <div className={`flex items-center justify-end gap-1 mt-3 pt-3 border-t ${isDark ? 'border-gray-800' : 'border-gray-100'}`}>
                            <button
                                onClick={() => openEditModal(u)}
                                className={`p-2 rounded-lg transition ${isDark ? 'text-[#DAA249] hover:bg-[#DAA249]/20' : 'text-[#DAA249] hover:bg-[#DAA249]/10'}`}
                                title="Edit User"
                            >
                                <FiEdit size={18} />
                            </button>
                            <button
                                onClick={() => handleResetClick(u)}
                                className={`p-2 rounded-lg transition ${isDark ? 'text-yellow-400 hover:bg-yellow-900/20' : 'text-yellow-600 hover:bg-yellow-50'}`}
                                title="Reset Password"
                            >
                                <FiLock size={18} />
                            </button>
                            <button
                                onClick={() => handleToggleStatus(u.id)}
                                className={`p-2 rounded-lg transition ${u.active
                                    ? isDark ? 'text-orange-400 hover:bg-orange-900/20' : 'text-orange-600 hover:bg-orange-50'
                                    : isDark ? 'text-green-400 hover:bg-green-900/20' : 'text-green-600 hover:bg-green-50'
                                    }`}
                                title={u.active ? 'Deactivate' : 'Activate'}
                            >
                                {u.active ? <FiToggleLeft size={18} /> : <FiToggleRight size={18} />}
                            </button>
                            {u.id !== user?.id && (
                                <button
                                    onClick={() => handleDeleteUser(u.id)}
                                    className={`p-2 rounded-lg transition ${isDark ? 'text-red-400 hover:bg-red-900/20' : 'text-red-600 hover:bg-red-50'}`}
                                    title="Delete User"
                                >
                                    <FiTrash2 size={18} />
                                </button>
                            )}
                        </div>
                    </div>
                ))}
                {filteredUsers.length === 0 && (
                    <div className={`text-center text-sm py-8 rounded-xl border p-8 ${isDark ? 'bg-gray-900 border-gray-800 text-gray-400' : 'bg-white border-gray-200 text-gray-500'}`}>No users found</div>
                )}
            </div>

            {/* Modals */}
            {showAddModal && (
                <UserModal
                    title="Add New User"
                    isDark={isDark}
                    formData={formData}
                    setFormData={setFormData}
                    devices={devices}
                    tempSelectedDevices={tempSelectedDevices}
                    setTempSelectedDevices={setTempSelectedDevices}
                    availableDevices={availableDevices}
                    setAvailableDevices={setAvailableDevices}
                    onAddDevice={handleAddDeviceToSelection}
                    onRemoveDevice={handleRemoveDeviceFromSelection}
                    onSubmit={handleAddUser}
                    onClose={() => {
                        setShowAddModal(false);
                        resetForm();
                    }}
                />
            )}

            {showEditModal && (
                <UserModal
                    title="Edit User"
                    isDark={isDark}
                    formData={formData}
                    setFormData={setFormData}
                    devices={devices}
                    tempSelectedDevices={tempSelectedDevices}
                    setTempSelectedDevices={setTempSelectedDevices}
                    availableDevices={availableDevices}
                    setAvailableDevices={setAvailableDevices}
                    onAddDevice={handleAddDeviceToSelection}
                    onRemoveDevice={handleRemoveDeviceFromSelection}
                    onSubmit={handleUpdateUser}
                    onClose={() => {
                        setShowEditModal(false);
                        resetForm();
                    }}
                    isEdit={true}
                />
            )}

            {showResetModal && (
                <ResetPasswordModal
                    selectedUser={selectedUser}
                    resetPasswordForm={resetPasswordForm}
                    handleResetFormChange={handleResetFormChange}
                    showPassword={showPassword}
                    setShowPassword={setShowPassword}
                    showConfirmPassword={showConfirmPassword}
                    setShowConfirmPassword={setShowConfirmPassword}
                    resetting={resetting}
                    handleResetPassword={handleResetPassword}
                    handleCloseResetModal={handleCloseResetModal}
                    resetSuccess={resetSuccess}
                    tempPassword={tempPassword}
                    handleCopyPassword={handleCopyPassword}
                    countdown={countdown}
                    isDark={isDark}
                />
            )}
        </>
    );

    return <AppLayout>{pageContent}</AppLayout>;
}

// ===== USER MODAL COMPONENT =====
const UserModal = ({
    title,
    formData,
    setFormData,
    devices,
    tempSelectedDevices,
    setTempSelectedDevices,
    availableDevices,
    setAvailableDevices,
    onAddDevice,
    onRemoveDevice,
    onSubmit,
    onClose,
    isEdit,
    isDark = false
}) => {
    const [selectedDeviceToAdd, setSelectedDeviceToAdd] = useState('');

    const handleAddDeviceClick = () => {
        if (selectedDeviceToAdd) {
            onAddDevice(selectedDeviceToAdd);
            setSelectedDeviceToAdd('');
            toast.success('Device added to assignment');
        }
    };

    // Dynamic classes based on dark mode
    const modalBg = isDark ? 'bg-gray-900' : 'bg-white';
    const borderColor = isDark ? 'border-gray-700' : 'border-gray-200';
    const textColor = isDark ? 'text-white' : 'text-gray-900';
    const labelColor = isDark ? 'text-gray-300' : 'text-gray-700';
    const inputBg = isDark ? 'bg-gray-800' : 'bg-gray-50';
    const inputBorder = isDark ? 'border-gray-700' : 'border-gray-300';
    const inputText = isDark ? 'text-white' : 'text-gray-900';
    const dividerColor = isDark ? 'border-gray-700' : 'border-gray-200';

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
            <div className={`${modalBg} rounded-2xl w-full max-w-md max-h-[92vh] overflow-y-auto border ${borderColor}`}>
                {/* Modal Header - Fixed with gradient */}
                <div className="px-5 sm:px-6 py-4 rounded-t-2xl flex justify-between items-center bg-gradient-to-r from-[#DAA249] to-[#C8923F]">
                    <h2 className="text-lg sm:text-xl font-bold text-white">{title}</h2>
                    <button
                        onClick={onClose}
                        className="text-white hover:text-gray-200 transition"
                    >
                        <FiX size={24} />
                    </button>
                </div>

                {/* Modal Body */}
                <div className="p-5 sm:p-6">
                    <form onSubmit={onSubmit}>
                        <div className="space-y-4">
                            <div>
                                <label className={`block text-sm font-medium ${labelColor} mb-1`}>Username</label>
                                <input
                                    type="text"
                                    className={`w-full px-4 py-2 border ${inputBorder} rounded-lg ${inputBg} ${inputText} focus:outline-none focus:ring-2 focus:ring-[#DAA249] focus:border-transparent`}
                                    value={formData.username}
                                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                    disabled={isEdit}
                                    required
                                />
                            </div>

                            <div>
                                <label className={`block text-sm font-medium ${labelColor} mb-1`}>Email</label>
                                <input
                                    type="email"
                                    className={`w-full px-4 py-2 border ${inputBorder} rounded-lg ${inputBg} ${inputText} focus:outline-none focus:ring-2 focus:ring-[#DAA249] focus:border-transparent`}
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    required
                                />
                            </div>

                            <div>
                                <label className={`block text-sm font-medium ${labelColor} mb-1`}>
                                    {isEdit ? 'New Password (leave blank to keep current)' : 'Password'}
                                </label>
                                <input
                                    type="password"
                                    className={`w-full px-4 py-2 border ${inputBorder} rounded-lg ${inputBg} ${inputText} focus:outline-none focus:ring-2 focus:ring-[#DAA249] focus:border-transparent`}
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    required={!isEdit}
                                />
                            </div>

                            <div>
                                <label className={`block text-sm font-medium ${labelColor} mb-1`}>Role</label>
                                <select
                                    className={`w-full px-4 py-2 border ${inputBorder} rounded-lg ${inputBg} ${inputText} focus:outline-none focus:ring-2 focus:ring-[#DAA249] focus:border-transparent`}
                                    value={formData.role}
                                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                >
                                    <option value="USER">User</option>
                                    <option value="ADMIN">Admin</option>
                                </select>
                            </div>

                            <div>
                                <label className={`block text-sm font-medium ${labelColor} mb-1`}>Status</label>
                                <div className="flex items-center gap-4">
                                    <label className={`flex items-center gap-2 cursor-pointer ${textColor}`}>
                                        <input
                                            type="radio"
                                            checked={formData.active === true}
                                            onChange={() => setFormData({ ...formData, active: true })}
                                            className="w-4 h-4 text-[#DAA249] focus:ring-[#DAA249]"
                                        />
                                        <span className="text-sm">Active</span>
                                    </label>
                                    <label className={`flex items-center gap-2 cursor-pointer ${textColor}`}>
                                        <input
                                            type="radio"
                                            checked={formData.active === false}
                                            onChange={() => setFormData({ ...formData, active: false })}
                                            className="w-4 h-4 text-red-600 focus:ring-red-500"
                                        />
                                        <span className="text-sm">Inactive</span>
                                    </label>
                                </div>
                            </div>

                            <div>
                                <label className={`block text-sm font-medium ${labelColor} mb-1`}>Assign Devices</label>
                                <div className="flex flex-col sm:flex-row gap-2 mb-2">
                                    <select
                                        className={`flex-1 px-4 py-2 border ${inputBorder} rounded-lg ${inputBg} ${inputText} focus:outline-none focus:ring-2 focus:ring-[#DAA249] focus:border-transparent min-w-0`}
                                        value={selectedDeviceToAdd}
                                        onChange={(e) => setSelectedDeviceToAdd(e.target.value)}
                                    >
                                        <option value="">Select a device...</option>
                                        {availableDevices.map(d => (
                                            <option key={d.id} value={d.deviceId || d.id}>
                                                {d.deviceId || d.id} ({d.uniqueId || 'No Unique ID'})
                                            </option>
                                        ))}
                                    </select>
                                    <button
                                        type="button"
                                        className="px-4 py-2 text-white rounded-lg transition flex items-center justify-center gap-1 flex-shrink-0 hover:opacity-90"
                                        style={{ backgroundColor: ACCENT }}
                                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = ACCENT_HOVER}
                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = ACCENT}
                                        onClick={handleAddDeviceClick}
                                        disabled={!selectedDeviceToAdd}
                                    >
                                        <FiPlus /> Add
                                    </button>
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    {tempSelectedDevices.length === 0 ? (
                                        <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>No devices assigned</span>
                                    ) : (
                                        tempSelectedDevices.map(deviceId => {
                                            const device = devices.find(d => (d.deviceId || d.id) === deviceId);
                                            return device ? (
                                                <span
                                                    key={deviceId}
                                                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm ${isDark ? 'bg-[#DAA249]/20 text-[#DAA249]' : 'bg-[#DAA249]/15 text-[#DAA249]'}`}
                                                >
                                                    {device.deviceId || device.id}
                                                    <button
                                                        type="button"
                                                        onClick={() => onRemoveDevice(deviceId)}
                                                        className="text-[#DAA249] hover:opacity-70"
                                                    >
                                                        <FiX size={14} />
                                                    </button>
                                                </span>
                                            ) : null;
                                        })
                                    )}
                                </div>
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
                                className="flex-1 px-4 py-2 text-white rounded-lg transition flex items-center justify-center gap-2 hover:opacity-90"
                                style={{ backgroundColor: ACCENT }}
                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = ACCENT_HOVER}
                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = ACCENT}
                            >
                                <FiSave size={18} /> {isEdit ? 'Update' : 'Create'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

const ResetPasswordModal = ({
    selectedUser,
    resetPasswordForm,
    handleResetFormChange,
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword,
    resetting,
    handleResetPassword,
    handleCloseResetModal,
    resetSuccess,
    tempPassword,
    handleCopyPassword,
    countdown,
    isDark = false
}) => {
    const modalBg = isDark ? 'bg-gray-900' : 'bg-white';
    const borderColor = isDark ? 'border-gray-700' : 'border-gray-200';
    const textColor = isDark ? 'text-white' : 'text-gray-900';
    const labelColor = isDark ? 'text-gray-300' : 'text-gray-700';
    const inputBg = isDark ? 'bg-gray-800' : 'bg-gray-50';
    const inputBorder = isDark ? 'border-gray-700' : 'border-gray-300';
    const inputText = isDark ? 'text-white' : 'text-gray-900';
    const dividerColor = isDark ? 'border-gray-700' : 'border-gray-200';

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
            <div className={`${modalBg} rounded-2xl w-full max-w-md max-h-[92vh] overflow-y-auto border ${borderColor}`}>
                {/* Modal Header - Fixed with gradient */}
                <div className={`px-5 sm:px-6 py-4 rounded-t-2xl flex justify-between items-center bg-gradient-to-r ${resetSuccess ? 'from-green-500 to-green-600' : 'from-orange-500 to-orange-600'}`}>
                    <h3 className="text-base sm:text-lg font-semibold text-white flex items-center gap-2">
                        <FiLock /> {resetSuccess ? 'Password Reset Successful!' : 'Reset Password'}
                    </h3>
                    <button
                        onClick={handleCloseResetModal}
                        className="text-white hover:text-gray-200 transition"
                    >
                        <FiX size={24} />
                    </button>
                </div>

                {/* Modal Body */}
                <div className="p-5 sm:p-6">
                    {!resetSuccess ? (
                        <>
                            <div className={`p-3 rounded-lg mb-4 flex items-center gap-3 ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}>
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${isDark ? 'bg-[#DAA249]/20 text-[#DAA249]' : 'bg-[#DAA249]/15 text-[#DAA249]'}`}>
                                    <FiUser size={20} />
                                </div>
                                <div className="min-w-0">
                                    <h4 className={`font-semibold ${textColor} truncate`}>{selectedUser?.username}</h4>
                                    <p className={`text-sm truncate ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{selectedUser?.email}</p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className={`block text-sm font-medium ${labelColor} mb-1`}>New Password</label>
                                    <div className="relative">
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            className={`w-full px-4 py-2 border ${inputBorder} rounded-lg ${inputBg} ${inputText} focus:outline-none focus:ring-2 focus:ring-[#DAA249] focus:border-transparent pr-10`}
                                            name="newPassword"
                                            value={resetPasswordForm.newPassword}
                                            onChange={handleResetFormChange}
                                            placeholder="Enter new password"
                                        />
                                        <button
                                            type="button"
                                            className={`absolute right-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'}`}
                                            onClick={() => setShowPassword(!showPassword)}
                                        >
                                            {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <label className={`block text-sm font-medium ${labelColor} mb-1`}>Confirm Password</label>
                                    <div className="relative">
                                        <input
                                            type={showConfirmPassword ? "text" : "password"}
                                            className={`w-full px-4 py-2 border ${inputBorder} rounded-lg ${inputBg} ${inputText} focus:outline-none focus:ring-2 focus:ring-[#DAA249] focus:border-transparent pr-10`}
                                            name="confirmPassword"
                                            value={resetPasswordForm.confirmPassword}
                                            onChange={handleResetFormChange}
                                            placeholder="Confirm new password"
                                        />
                                        <button
                                            type="button"
                                            className={`absolute right-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'}`}
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        >
                                            {showConfirmPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                                        </button>
                                    </div>
                                </div>

                                <div className={`p-3 rounded-lg flex items-start gap-2 text-sm ${isDark ? 'bg-[#DAA249]/20 text-[#DAA249]' : 'bg-[#DAA249]/10 text-[#8a6a2e]'}`}>
                                    <FiAlertCircle className="flex-shrink-0 mt-0.5" size={16} />
                                    <span>Password must be at least 6 characters long</span>
                                </div>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="text-center py-4">
                                <FiCheckCircle className="mx-auto text-green-500" size={48} />
                                <h4 className={`text-lg sm:text-xl font-bold ${textColor} mt-2`}>Password Reset Successful!</h4>
                                <p className={`text-sm sm:text-base ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>New password for {selectedUser?.username}</p>
                            </div>

                            <div className={`p-4 rounded-lg flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 border-2 border-green-500 ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}>
                                <code className={`font-mono text-base sm:text-lg font-bold break-all text-center sm:text-left ${isDark ? 'text-green-400' : 'text-green-600'}`}>
                                    {tempPassword}
                                </code>
                                <button
                                    onClick={handleCopyPassword}
                                    className={`px-3 py-1 border rounded-lg transition flex items-center gap-1 text-sm flex-shrink-0 ${isDark ? 'border-gray-700 hover:bg-gray-700 text-gray-300' : 'border-gray-300 hover:bg-gray-200 text-gray-700'}`}
                                >
                                    <FiCopy size={14} /> Copy
                                </button>
                            </div>

                            <div className="mt-4">
                                <div className={`flex justify-between text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                    <span>⏱️ This password will auto-hide in {countdown} seconds</span>
                                </div>
                                <div className="mt-2 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                    <div className="h-full bg-green-500 transition-all duration-1000" style={{ width: `${(countdown / 30) * 100}%` }} />
                                </div>
                            </div>

                            <div className={`mt-4 p-3 rounded-lg flex items-start gap-2 text-sm ${isDark ? 'bg-yellow-900/20 text-yellow-300' : 'bg-yellow-50 text-yellow-700'}`}>
                                <FiAlertCircle className="flex-shrink-0 mt-0.5" size={16} />
                                <span>Please share this password with the user securely.</span>
                            </div>
                        </>
                    )}
                </div>

                <div className={`flex gap-3 px-5 sm:px-6 pb-5 sm:pb-6 pt-0 border-t ${dividerColor}`}>
                    {!resetSuccess ? (
                        <>
                            <button
                                type="button"
                                onClick={handleCloseResetModal}
                                className={`flex-1 px-4 py-2 border rounded-lg transition ${isDark ? 'border-gray-700 text-gray-300 hover:bg-gray-800' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleResetPassword}
                                disabled={resetting}
                                className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {resetting ? (
                                    <>
                                        <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                                        Resetting...
                                    </>
                                ) : (
                                    <>
                                        <FiLock size={18} /> Reset Password
                                    </>
                                )}
                            </button>
                        </>
                    ) : (
                        <button
                            type="button"
                            onClick={handleCloseResetModal}
                            className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                        >
                            Done
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};