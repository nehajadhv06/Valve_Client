/////////	node id edit , delete , update changes working code//
// app/nodes/page.js
'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import AppLayout from '../../components/AppLayout';
import api from '../../lib/axios';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit, FiTrash2, FiSave, FiX, FiAlertCircle, FiCpu, FiRefreshCw, FiSearch, FiChevronDown, FiChevronRight, FiSend, FiToggleLeft, FiToggleRight, FiCalendar, FiDownload, FiChevronLeft, FiChevronRight as FiChevronRightIcon } from 'react-icons/fi';
import Breadcrumb from '../../components/Breadcrumb';
import dayjs from 'dayjs';

function AddDeviceModal({ isOpen, onClose, onSuccess, isDark, existingDevices = [] }) {
    const [uniqueId, setUniqueId] = useState('');
    const [deviceIdDisplayed, setDeviceIdDisplayed] = useState('');
    const [loading, setLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const generateDeviceId = (uniqueId) => {
        if (!uniqueId) return '';
        const match = uniqueId.match(/\d+/);
        if (match) {
            const num = match[0].padStart(3, '0');
            return `SR_LVC:260${num}`;
        }
        return '';
    };

    useEffect(() => {
        if (isOpen) {
            setUniqueId('');
            setDeviceIdDisplayed('');
            setIsSuccess(false);
        }
    }, [isOpen]);

    useEffect(() => {
        if (uniqueId && !isSuccess) {
            const generated = generateDeviceId(uniqueId);
            setDeviceIdDisplayed(generated);
        } else if (!uniqueId && !isSuccess) {
            setDeviceIdDisplayed('');
        }
    }, [uniqueId, isSuccess]);

    if (!isOpen) return null;

    const resetForm = () => {
        setUniqueId('');
        setDeviceIdDisplayed('');
        setIsSuccess(false);
    };

    const handleClose = () => {
        resetForm();
        onClose();
    };

    const handleClaim = async (e) => {
        e.preventDefault();

        if (!uniqueId.trim()) {
            toast.error('Please enter a unique ID.');
            return;
        }

        const trimmedUniqueId = uniqueId.trim().toUpperCase();
        const generatedDeviceId = generateDeviceId(trimmedUniqueId);

        // Frontend validation - check if deviceId already exists
        const deviceIdExists = existingDevices.some(d => d.deviceId === generatedDeviceId);
        if (deviceIdExists) {
            toast.error(`Device ID ${generatedDeviceId} is already assigned to another device.`);
            return;
        }

        // Frontend validation - check if uniqueId already exists
        const uniqueIdExists = existingDevices.some(d => d.uniqueId === trimmedUniqueId);
        if (uniqueIdExists) {
            toast.error(`Unique ID ${trimmedUniqueId} is already assigned to another device.`);
            return;
        }

        setLoading(true);
        try {
            const response = await api.post('/api/devices/claim', null, {
                params: { uniqueId: trimmedUniqueId }
            });

            if (response.data) {
                setIsSuccess(true);
                toast.success('Device claimed successfully!');
                if (onSuccess) onSuccess();
                setTimeout(() => {
                    handleClose();
                }, 2000);
            }
        } catch (error) {
            console.error('Claim error:', error);
            toast.error(error.response?.data?.error || 'Failed to claim device');
        } finally {
            setLoading(false);
        }
    };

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
                <div className={`px-5 sm:px-6 py-4 rounded-t-2xl flex justify-between items-center ${isSuccess ? 'bg-green-600' : 'bg-gradient-to-r from-[#DAA249] to-[#C8923F]'}`}>
                    <h5 className="text-white text-base sm:text-lg font-semibold flex items-center gap-2">
                        <FiCpu size={20} />
                        {isSuccess ? 'Device Claimed!' : 'Add New Device'}
                    </h5>
                    <button onClick={handleClose} className="text-white hover:text-gray-200 transition">
                        <FiX size={24} />
                    </button>
                </div>
                <div className="p-5 sm:p-6">
                    <form onSubmit={handleClaim}>
                        <div className="space-y-4">
                            <div>
                                <label className={`block text-sm font-medium ${labelColor} mb-1`}>
                                    Unique ID <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    className={`w-full px-4 py-2 border-2 rounded-lg ${inputBg} ${inputText} ${inputBorder} ${isSuccess ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'focus:border-[#DAA249] focus:ring-2 focus:ring-[#DAA249]/30'} transition-all duration-300`}
                                    placeholder="Enter unique ID"
                                    value={uniqueId}
                                    onChange={(e) => {
                                        const value = e.target.value.toUpperCase();
                                        setUniqueId(value);
                                        if (isSuccess) {
                                            setIsSuccess(false);
                                            setDeviceIdDisplayed('');
                                        }
                                    }}
                                    disabled={loading || isSuccess}
                                    autoFocus={!isSuccess}
                                    required
                                />
                            </div>

                            <div>
                                <label className={`block text-sm font-medium ${labelColor} mb-1`}>
                                    Device ID
                                </label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        className={`w-full px-4 py-2 border-2 rounded-lg text-sm truncate pr-10 ${isSuccess ? 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 font-bold' : deviceIdDisplayed ? `border-[#DAA249] bg-[#DAA249]/10 ${textColor} font-mono font-bold` : `border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-700 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}`}
                                        value={deviceIdDisplayed || (isSuccess ? 'Device claimed!' : 'Will appear after entering Unique ID')}
                                        disabled
                                    />
                                </div>
                            </div>
                        </div>

                        <div className={`flex flex-col sm:flex-row gap-3 mt-6 pt-4 border-t ${dividerColor}`}>
                            <button type="button" onClick={handleClose} disabled={loading} className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                                {isSuccess ? 'Close' : 'Cancel'}
                            </button>
                            {!isSuccess ? (
                                <button type="submit" disabled={loading || !uniqueId} className="flex-1 px-4 py-2 bg-[#DAA249] hover:bg-[#C8923F] text-white rounded-xl shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                                    {loading ? (
                                        <>
                                            <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                                            Claiming...
                                        </>
                                    ) : (
                                        <>
                                            <FiPlus size={18} />
                                            Claim Device
                                        </>
                                    )}
                                </button>
                            ) : (
                                <button type="button" onClick={handleClose} className="flex-1 px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition flex items-center justify-center gap-2">
                                    Done
                                </button>
                            )}
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

function AddNodeModal({ isOpen, onClose, deviceId, onSuccess, isDark, maxNodes = 15 }) {
    const [loading, setLoading] = useState(false);
    const [nodeId, setNodeId] = useState('');
    const [numberOfValves, setNumberOfValves] = useState(1);
    const [availableNodes, setAvailableNodes] = useState([]);
    const [fetching, setFetching] = useState(false);

    useEffect(() => {
        if (isOpen && deviceId) {
            fetchAvailableNodeIds();
        }
    }, [isOpen, deviceId]);

    const fetchAvailableNodeIds = async () => {
        setFetching(true);
        try {
            const response = await api.get(`/api/nodes/available`, {
                params: { deviceId: deviceId }
            });
            const available = response.data.availableNodeIds || [];
            const filteredAvailable = available.filter(id => id >= 1 && id <= maxNodes);
            setAvailableNodes(filteredAvailable);
            if (filteredAvailable.length > 0) {
                setNodeId(filteredAvailable[0]);
            } else {
                setNodeId('');
            }
        } catch (error) {
            console.error('Failed to fetch available nodes:', error);
            toast.error('Failed to fetch available nodes');
            setAvailableNodes([]);
        } finally {
            setFetching(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!nodeId) {
            toast.error('Please select a node to add');
            return;
        }

        setLoading(true);

        try {
            const requestData = {
                deviceId: deviceId,
                nodeId: parseInt(nodeId),
                numberOfValves: parseInt(numberOfValves)
            };

            const response = await api.post('/api/nodes/add', requestData);

            if (response.data.success) {
                toast.success(`${nodeId} added successfully!`);
                if (onSuccess) onSuccess(response.data);
                onClose();
            } else {
                toast.error('Failed to add node');
            }
        } catch (error) {
            console.error('Failed to add node:', error);
            toast.error(error.response?.data?.error || 'Failed to add node');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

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
                <div className="px-5 sm:px-6 py-4 rounded-t-2xl flex justify-between items-center bg-gradient-to-r from-[#DAA249] to-[#C8923F]">
                    <h5 className="text-white text-base sm:text-lg font-semibold flex items-center gap-2">
                        <FiPlus size={20} />
                        Add New Node
                    </h5>
                    <button onClick={onClose} className="text-white hover:text-gray-200 transition">
                        <FiX size={24} />
                    </button>
                </div>
                <div className="p-5 sm:p-6">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className={`block text-sm font-medium ${labelColor} mb-1`}>Device ID</label>
                            <input
                                type="text"
                                className={`w-full px-4 py-2 border rounded-lg ${isDark ? 'bg-gray-800 text-gray-400 border-gray-700' : 'bg-gray-100 text-gray-500 border-gray-300'} cursor-not-allowed`}
                                value={deviceId}
                                disabled
                            />
                        </div>
                        <div>
                            <label className={`block text-sm font-medium ${labelColor} mb-1`}>
                                Select Node Number (1-{maxNodes})
                            </label>
                            {fetching ? (
                                <div className={`w-full px-4 py-2 border rounded-lg ${isDark ? 'bg-gray-800 text-gray-400 border-gray-700' : 'bg-gray-100 text-gray-500 border-gray-300'}`}>
                                    Loading...
                                </div>
                            ) : availableNodes.length > 0 ? (
                                <div className="space-y-3">
                                    <select
                                        className={`w-full px-4 py-2 border rounded-lg ${inputBg} ${inputText} ${inputBorder} focus:outline-none focus:ring-2 focus:ring-[#DAA249]`}
                                        value={nodeId}
                                        onChange={(e) => setNodeId(parseInt(e.target.value))}
                                    >
                                        {availableNodes.map(id => (
                                            <option key={id} value={id}>Node {id}</option>
                                        ))}
                                    </select>
                                    <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                                        <p className="text-sm text-blue-700 dark:text-blue-300">
                                            💡 Adding Node {nodeId} with {numberOfValves} valve{numberOfValves > 1 ? 's' : ''}
                                        </p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                            {availableNodes.length} node{availableNodes.length > 1 ? 's' : ''} available
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className={`w-full px-4 py-2 border rounded-lg ${isDark ? 'bg-gray-800 text-gray-400 border-gray-700' : 'bg-gray-100 text-gray-500 border-gray-300'}`}>
                                    All nodes (1-15) have been added
                                </div>
                            )}
                        </div>
                        <div>
                            <label className={`block text-sm font-medium ${labelColor} mb-1`}>Number of Valves</label>
                            <select
                                className={`w-full px-4 py-2 border rounded-lg ${inputBg} ${inputText} ${inputBorder} focus:outline-none focus:ring-2 focus:ring-[#DAA249]`}
                                value={numberOfValves}
                                onChange={(e) => setNumberOfValves(parseInt(e.target.value))}
                            >
                                <option value="1">1 Valve</option>
                                <option value="2">2 Valves</option>
                                <option value="3">3 Valves</option>
                                <option value="4">4 Valves</option>
                            </select>
                        </div>
                        <div className={`flex flex-col sm:flex-row gap-3 mt-6 pt-4 border-t ${dividerColor}`}>
                            <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading || availableNodes.length === 0 || !nodeId}
                                className="flex-1 px-4 py-2.5 bg-[#DAA249] hover:bg-[#C8923F] text-white rounded-xl transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? (
                                    <>
                                        <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                                        Adding...
                                    </>
                                ) : (
                                    <>
                                        <FiPlus size={18} />
                                        Add Node
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}


function EditNodeModal({ isOpen, onClose, deviceId, node, onSuccess, isDark }) {
    const [loading, setLoading] = useState(false);
    const [currentValves, setCurrentValves] = useState([]);
    const [selectedValves, setSelectedValves] = useState([]);
    const [validationError, setValidationError] = useState('');
    const [isChanged, setIsChanged] = useState(false);

    useEffect(() => {
        if (isOpen && node && deviceId) {
            fetchFreshNodeData();
        }
    }, [isOpen, node, deviceId]);

    const fetchFreshNodeData = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/api/nodes/${deviceId}/${node.nodeId}`);
            const freshNode = response.data;

            if (freshNode && freshNode.valves) {
                const valves = freshNode.valves.map(v => ({
                    valveName: v.valveName,
                    status: v.status
                }));

                const valveNames = valves.map(v => v.valveName);

                console.log('✅ Fresh node data from DB:', {
                    nodeId: freshNode.nodeId,
                    valves: valveNames,
                    status: valves.map(v => `${v.valveName}:${v.status}`).join(', ')
                });

                setCurrentValves(valves);
                setSelectedValves([...valveNames]);
                setIsChanged(false);
                setValidationError('');
            } else {
                console.warn('⚠️ Node not found in database');
                toast.error('Node data not found. Please refresh.');
                setCurrentValves([]);
                setSelectedValves([]);
            }
        } catch (error) {
            console.error('❌ Failed to fetch node:', error);
            toast.error('Failed to load node data. Please try again.');
            setCurrentValves([]);
            setSelectedValves([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!isOpen) {
            setValidationError('');
            setIsChanged(false);
        }
    }, [isOpen]);

    if (!isOpen || !node) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setValidationError('');

        if (selectedValves.length === 0) {
            toast.error('Please select at least one valve');
            return;
        }

        const sortedValves = [...selectedValves].sort();

        const currentSorted = [...currentValves.map(v => v.valveName)].sort();
        const isSame = JSON.stringify(currentSorted) === JSON.stringify(sortedValves);

        if (isSame) {
            toast.info('No changes to apply.');
            onClose();
            return;
        }

        setLoading(true);

        try {
            console.log('📤 Updating node with selected valves:', {
                deviceId: deviceId,
                nodeId: node.nodeId,
                selectedValves: sortedValves,
                currentValves: currentSorted
            });

            const response = await api.patch(`/api/nodes/${deviceId}/${node.nodeId}`, {
                selectedValves: sortedValves
            });

            console.log('📥 Response:', response.data);

            if (response.data.success) {
                const added = response.data.added || [];
                const removed = response.data.removed || [];

                let message = `Node ${node.nodeId} updated successfully!`;
                if (added.length > 0) message += ` Added: ${added.join(', ')}`;
                if (removed.length > 0) message += ` Removed: ${removed.join(', ')}`;

                toast.success(message);

                if (onSuccess) {
                    onSuccess(response.data);
                }
                onClose();
            } else {
                toast.error(response.data.error || 'Failed to update node');
            }
        } catch (error) {
            console.error('Failed to update node:', error);
            const errorMsg = error.response?.data?.error || 'Failed to update node';
            toast.error(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    const handleValveToggle = (valveName) => {
        setValidationError('');

        if (selectedValves.includes(valveName)) {
            if (selectedValves.length <= 1) {
                toast.error('Node must have at least one valve');
                return;
            }
            setSelectedValves(prev => prev.filter(v => v !== valveName));
        } else {
            if (selectedValves.length >= 4) {
                toast.error('Maximum 4 valves allowed');
                return;
            }
            setSelectedValves(prev => [...prev, valveName]);
        }

        setIsChanged(true);
    };

    const isValveCurrent = (valveName) => {
        return currentValves.some(v => v.valveName === valveName);
    };

    const getValveStatus = (valveName) => {
        const valve = currentValves.find(v => v.valveName === valveName);
        return valve ? valve.status : 'CLOSE';
    };

    const isValveSelected = (valveName) => {
        return selectedValves.includes(valveName);
    };

    const canToggleValve = (valveName) => {
        if (isValveSelected(valveName)) return true;
        return selectedValves.length < 4;
    };

    const modalBg = isDark ? 'bg-gray-900' : 'bg-white';
    const borderColor = isDark ? 'border-gray-700' : 'border-gray-200';
    const textColor = isDark ? 'text-white' : 'text-gray-900';
    const labelColor = isDark ? 'text-gray-300' : 'text-gray-700';
    const dividerColor = isDark ? 'border-gray-700' : 'border-gray-200';

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
            <div className={`${modalBg} rounded-2xl w-full max-w-md max-h-[92vh] overflow-y-auto border ${borderColor}`}>
                <div className="px-5 sm:px-6 py-4 rounded-t-2xl flex justify-between items-center bg-gradient-to-r from-blue-500 to-blue-600">
                    <h5 className="text-white text-base sm:text-lg font-semibold flex items-center gap-2">
                        <FiEdit size={20} />
                        Edit Node {node.nodeId}
                    </h5>
                    <button onClick={onClose} className="text-white hover:text-gray-200 transition">
                        <FiX size={24} />
                    </button>
                </div>
                <div className="p-5 sm:p-6">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className={`block text-sm font-medium ${labelColor} mb-1`}>Device ID</label>
                            <input
                                type="text"
                                className={`w-full px-4 py-2 border rounded-lg ${isDark ? 'bg-gray-800 text-gray-400 border-gray-700' : 'bg-gray-100 text-gray-500 border-gray-300'} cursor-not-allowed`}
                                value={deviceId}
                                disabled
                            />
                        </div>
                        <div>
                            <label className={`block text-sm font-medium ${labelColor} mb-1`}>Node Number</label>
                            <input
                                type="text"
                                className={`w-full px-4 py-2 border rounded-lg ${isDark ? 'bg-gray-800 text-gray-400 border-gray-700' : 'bg-gray-100 text-gray-500 border-gray-300'} cursor-not-allowed`}
                                value={node.nodeId}
                                disabled
                            />
                        </div>

                        <div>
                            <label className={`block text-sm font-medium ${labelColor} mb-2`}>
                                Select Valves
                                <span className="ml-2 text-xs font-normal text-gray-500">
                                    {currentValves.length > 0
                                        ? `(Current: ${currentValves.map(v => v.valveName).join(', ')})`
                                        : '(No valves)'}
                                </span>
                            </label>

                            <div className="space-y-2">
                                {/* ========== VALVE 1 ========== */}
                                <div
                                    className={`flex items-center justify-between p-3 rounded-lg border-2 transition-all duration-200 cursor-pointer ${isValveSelected('Valve 1')
                                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                                        : isValveCurrent('Valve 1')
                                            ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                                        } ${!canToggleValve('Valve 1') ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    onClick={() => canToggleValve('Valve 1') && handleValveToggle('Valve 1')}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${isValveSelected('Valve 1')
                                            ? 'bg-blue-500 text-white'
                                            : isValveCurrent('Valve 1')
                                                ? 'bg-green-500 text-white'
                                                : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                                            }`}>
                                            1
                                        </div>
                                        <div>
                                            <span className={`font-medium ${isValveSelected('Valve 1') ? 'text-blue-700 dark:text-blue-300' :
                                                isValveCurrent('Valve 1') ? 'text-green-700 dark:text-green-300' :
                                                    textColor
                                                }`}>
                                                Valve 1
                                            </span>
                                            {isValveCurrent('Valve 1') && (
                                                <div className="text-xs text-gray-500">
                                                    Status: {getValveStatus('Valve 1')}
                                                </div>
                                            )}
                                        </div>
                                        {isValveCurrent('Valve 1') && (
                                            <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">
                                                Current
                                            </span>
                                        )}
                                        {isValveSelected('Valve 1') && !isValveCurrent('Valve 1') && (
                                            <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400">
                                                Will Add
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center">
                                        {canToggleValve('Valve 1') ? (
                                            <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${isValveSelected('Valve 1')
                                                ? 'bg-blue-500 border-blue-500'
                                                : 'border-gray-300 dark:border-gray-600'
                                                }`}>
                                                {isValveSelected('Valve 1') && (
                                                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                    </svg>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="w-5 h-5 rounded border-2 border-gray-300 dark:border-gray-600 bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                                                <span className="text-gray-400 dark:text-gray-500 text-xs">✕</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* ========== VALVE 2 ========== */}
                                <div
                                    className={`flex items-center justify-between p-3 rounded-lg border-2 transition-all duration-200 cursor-pointer ${isValveSelected('Valve 2')
                                        ? 'border-[#f26a8d] bg-[#f26a8d]/10'
                                        : isValveCurrent('Valve 2')
                                            ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                                        } ${!canToggleValve('Valve 2') ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    onClick={() => canToggleValve('Valve 2') && handleValveToggle('Valve 2')}
                                >
                                    <div className="flex items-center gap-3">
                                        <div
                                            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${isValveSelected('Valve 2')
                                                ? 'bg-[#f26a8d] text-white'
                                                : isValveCurrent('Valve 2')
                                                    ? 'bg-green-500 text-white'
                                                    : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                                                }`}
                                        >
                                            2
                                        </div>

                                        <div>
                                            <span
                                                className={`font-medium ${isValveSelected('Valve 2')
                                                    ? 'text-[#f26a8d]'
                                                    : isValveCurrent('Valve 2')
                                                        ? 'text-green-700 dark:text-green-300'
                                                        : textColor
                                                    }`}
                                            >
                                                Valve 2
                                            </span>

                                            {isValveCurrent('Valve 2') && (
                                                <div className="text-xs text-gray-500">
                                                    Status: {getValveStatus('Valve 2')}
                                                </div>
                                            )}
                                        </div>

                                        {isValveCurrent('Valve 2') && (
                                            <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">
                                                Current
                                            </span>
                                        )}

                                        {isValveSelected('Valve 2') && !isValveCurrent('Valve 2') && (
                                            <span className="text-xs px-2 py-0.5 rounded-full bg-[#f26a8d]/10 text-[#f26a8d]">
                                                Will Add
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex items-center">
                                        {canToggleValve('Valve 2') ? (
                                            <div
                                                className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${isValveSelected('Valve 2')
                                                    ? 'bg-[#f26a8d] border-[#f26a8d]'
                                                    : 'border-gray-300 dark:border-gray-600'
                                                    }`}
                                            >
                                                {isValveSelected('Valve 2') && (
                                                    <svg
                                                        className="w-3 h-3 text-white"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        viewBox="0 0 24 24"
                                                    >
                                                        <path
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            strokeWidth={2}
                                                            d="M5 13l4 4L19 7"
                                                        />
                                                    </svg>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="w-5 h-5 rounded border-2 border-gray-300 dark:border-gray-600 bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                                                <span className="text-gray-400 dark:text-gray-500 text-xs">✕</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* ========== VALVE 3 ========== */}
                                <div
                                    className={`flex items-center justify-between p-3 rounded-lg border-2 transition-all duration-200 cursor-pointer ${isValveSelected('Valve 3')
                                        ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                                        : isValveCurrent('Valve 3')
                                            ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                                        } ${!canToggleValve('Valve 3') ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    onClick={() => canToggleValve('Valve 3') && handleValveToggle('Valve 3')}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${isValveSelected('Valve 3')
                                            ? 'bg-purple-500 text-white'
                                            : isValveCurrent('Valve 3')
                                                ? 'bg-green-500 text-white'
                                                : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                                            }`}>
                                            3
                                        </div>
                                        <div>
                                            <span className={`font-medium ${isValveSelected('Valve 3') ? 'text-purple-700 dark:text-purple-300' :
                                                isValveCurrent('Valve 3') ? 'text-green-700 dark:text-green-300' :
                                                    textColor
                                                }`}>
                                                Valve 3
                                            </span>
                                            {isValveCurrent('Valve 3') && (
                                                <div className="text-xs text-gray-500">
                                                    Status: {getValveStatus('Valve 3')}
                                                </div>
                                            )}
                                        </div>
                                        {isValveCurrent('Valve 3') && (
                                            <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">
                                                Current
                                            </span>
                                        )}
                                        {isValveSelected('Valve 3') && !isValveCurrent('Valve 3') && (
                                            <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400">
                                                Will Add
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center">
                                        {canToggleValve('Valve 3') ? (
                                            <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${isValveSelected('Valve 3')
                                                ? 'bg-purple-500 border-purple-500'
                                                : 'border-gray-300 dark:border-gray-600'
                                                }`}>
                                                {isValveSelected('Valve 3') && (
                                                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                    </svg>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="w-5 h-5 rounded border-2 border-gray-300 dark:border-gray-600 bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                                                <span className="text-gray-400 dark:text-gray-500 text-xs">✕</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* ========== VALVE 4 ========== */}
                                <div
                                    className={`flex items-center justify-between p-3 rounded-lg border-2 transition-all duration-200 cursor-pointer ${isValveSelected('Valve 4')
                                        ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20'
                                        : isValveCurrent('Valve 4')
                                            ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                                        } ${!canToggleValve('Valve 4') ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    onClick={() => canToggleValve('Valve 4') && handleValveToggle('Valve 4')}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${isValveSelected('Valve 4')
                                            ? 'bg-amber-500 text-white'
                                            : isValveCurrent('Valve 4')
                                                ? 'bg-green-500 text-white'
                                                : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                                            }`}>
                                            4
                                        </div>
                                        <div>
                                            <span className={`font-medium ${isValveSelected('Valve 4') ? 'text-amber-700 dark:text-amber-300' :
                                                isValveCurrent('Valve 4') ? 'text-green-700 dark:text-green-300' :
                                                    textColor
                                                }`}>
                                                Valve 4
                                            </span>
                                            {isValveCurrent('Valve 4') && (
                                                <div className="text-xs text-gray-500">
                                                    Status: {getValveStatus('Valve 4')}
                                                </div>
                                            )}
                                        </div>
                                        {isValveCurrent('Valve 4') && (
                                            <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">
                                                Current
                                            </span>
                                        )}
                                        {isValveSelected('Valve 4') && !isValveCurrent('Valve 4') && (
                                            <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400">
                                                Will Add
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center">
                                        {canToggleValve('Valve 4') ? (
                                            <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${isValveSelected('Valve 4')
                                                ? 'bg-amber-500 border-amber-500'
                                                : 'border-gray-300 dark:border-gray-600'
                                                }`}>
                                                {isValveSelected('Valve 4') && (
                                                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                    </svg>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="w-5 h-5 rounded border-2 border-gray-300 dark:border-gray-600 bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                                                <span className="text-gray-400 dark:text-gray-500 text-xs">✕</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {isChanged && (
                                <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                    <p className="text-sm text-blue-700 dark:text-blue-300 font-medium">
                                        Changes to apply:
                                    </p>
                                    <div className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                                        {(() => {
                                            const current = currentValves.map(v => v.valveName).sort();
                                            const selected = [...selectedValves].sort();
                                            const added = selected.filter(v => !current.includes(v));
                                            const removed = current.filter(v => !selected.includes(v));

                                            let changes = [];
                                            if (added.length > 0) changes.push(`Add ${added.join(', ')}`);
                                            if (removed.length > 0) changes.push(`Remove ${removed.join(', ')}`);

                                            return changes.length > 0
                                                ? changes.join(' • ')
                                                : 'No changes';
                                        })()}
                                    </div>
                                </div>
                            )}

                            {validationError && (
                                <div className="mt-2 p-2 bg-red-50 dark:bg-red-900/20 rounded-lg text-red-700 dark:text-red-300 text-sm flex items-start gap-2">
                                    <FiAlertCircle className="flex-shrink-0 mt-0.5" size={16} />
                                    <span>{validationError}</span>
                                </div>
                            )}
                        </div>

                        <div className={`flex flex-col sm:flex-row gap-3 mt-6 pt-4 border-t ${dividerColor}`}>
                            <button
                                type="button"
                                onClick={onClose}
                                className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading || !isChanged || selectedValves.length === 0}
                                className={`flex-1 px-4 py-2.5 rounded-xl transition flex items-center justify-center gap-2 ${loading || !isChanged || selectedValves.length === 0
                                    ? 'bg-gray-400 cursor-not-allowed text-gray-200'
                                    : 'bg-blue-500 hover:bg-blue-600 text-white'
                                    }`}
                            >
                                {loading ? (
                                    <>
                                        <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                                        Updating...
                                    </>
                                ) : (
                                    <>
                                        <FiSave size={18} />
                                        Update Node
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

// ============================================================
// DELETE CONFIRMATION MODAL
// ============================================================
function DeleteConfirmationModal({ isOpen, onClose, onConfirm, title, message, warning, isDark, loading }) {
    if (!isOpen) return null;

    const modalBg = isDark ? 'bg-gray-900' : 'bg-white';
    const borderColor = isDark ? 'border-gray-700' : 'border-gray-200';

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
            <div className={`${modalBg} rounded-2xl w-full max-w-md max-h-[92vh] overflow-y-auto border ${borderColor}`}>
                <div className="px-5 sm:px-6 py-4 rounded-t-2xl flex justify-between items-center bg-red-500">
                    <h5 className="text-white text-base sm:text-lg font-semibold flex items-center gap-2">
                        <FiAlertCircle size={20} />
                        {title}
                    </h5>
                    <button onClick={onClose} className="text-white hover:text-gray-200 transition">
                        <FiX size={24} />
                    </button>
                </div>
                <div className="p-5 sm:p-6">
                    <p className={`text-base ${isDark ? 'text-gray-300' : 'text-gray-700'} mb-4`}>{message}</p>
                    {warning && (
                        <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg text-yellow-700 dark:text-yellow-300 text-sm flex items-start gap-2 mb-4">
                            <FiAlertCircle className="flex-shrink-0 mt-0.5" size={16} />
                            <span>{warning}</span>
                        </div>
                    )}
                    <div className="flex flex-col sm:flex-row gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={onConfirm}
                            disabled={loading}
                            className="flex-1 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <>
                                    <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                                    Deleting...
                                </>
                            ) : (
                                <>
                                    <FiTrash2 size={18} />
                                    Delete
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ============================================================
// VALVE EDIT MODAL
// ============================================================
function EditValveModal({ isOpen, onClose, deviceId, nodeId, valve, onSuccess, isDark }) {
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState(valve?.status || 'CLOSE');

    useEffect(() => {
        if (valve) {
            setStatus(valve.status || 'CLOSE');
        }
    }, [valve]);

    if (!isOpen || !valve) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await api.patch(`/api/nodes/${deviceId}/${nodeId}/valve/${valve.valveName}`, {
                status: status
            });

            if (response.data.success) {
                toast.success(`Valve ${valve.valveName} updated successfully!`);
                if (onSuccess) onSuccess(response.data);
                onClose();
            } else {
                toast.error('Failed to update valve');
            }
        } catch (error) {
            console.error('Failed to update valve:', error);
            toast.error(error.response?.data?.error || 'Failed to update valve');
        } finally {
            setLoading(false);
        }
    };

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
                <div className="px-5 sm:px-6 py-4 rounded-t-2xl flex justify-between items-center bg-gradient-to-r from-purple-500 to-purple-600">
                    <h5 className="text-white text-base sm:text-lg font-semibold flex items-center gap-2">
                        <FiEdit size={20} />
                        Edit  {valve.valveName}
                    </h5>
                    <button onClick={onClose} className="text-white hover:text-gray-200 transition">
                        <FiX size={24} />
                    </button>
                </div>
                <div className="p-5 sm:p-6">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className={`block text-sm font-medium ${labelColor} mb-1`}>Device ID</label>
                            <input
                                type="text"
                                className={`w-full px-4 py-2 border rounded-lg ${isDark ? 'bg-gray-800 text-gray-400 border-gray-700' : 'bg-gray-100 text-gray-500 border-gray-300'} cursor-not-allowed`}
                                value={deviceId}
                                disabled
                            />
                        </div>
                        <div>
                            <label className={`block text-sm font-medium ${labelColor} mb-1`}>Node</label>
                            <input
                                type="text"
                                className={`w-full px-4 py-2 border rounded-lg ${isDark ? 'bg-gray-800 text-gray-400 border-gray-700' : 'bg-gray-100 text-gray-500 border-gray-300'} cursor-not-allowed`}
                                value={`Node ${nodeId}`}
                                disabled
                            />
                        </div>
                        <div>
                            <label className={`block text-sm font-medium ${labelColor} mb-1`}>Valve</label>
                            <input
                                type="text"
                                className={`w-full px-4 py-2 border rounded-lg ${isDark ? 'bg-gray-800 text-gray-400 border-gray-700' : 'bg-gray-100 text-gray-500 border-gray-300'} cursor-not-allowed`}
                                value={`${valve.valveName}`}
                                disabled
                            />
                        </div>
                        <div>
                            <label className={`block text-sm font-medium ${labelColor} mb-1`}>Status</label>
                            <select
                                className={`w-full px-4 py-2 border rounded-lg ${inputBg} ${inputText} ${inputBorder} focus:outline-none focus:ring-2 focus:ring-purple-500`}
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                            >
                                <option value="OPEN">OPEN</option>
                                <option value="CLOSE">CLOSE</option>
                            </select>
                        </div>
                        <div className={`flex flex-col sm:flex-row gap-3 mt-6 pt-4 border-t ${dividerColor}`}>
                            <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex-1 px-4 py-2.5 bg-purple-500 hover:bg-purple-600 text-white rounded-xl transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? (
                                    <>
                                        <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                                        Updating...
                                    </>
                                ) : (
                                    <>
                                        <FiSave size={18} />
                                        Update Valve
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

// ============================================================
// MAIN PAGE
// ============================================================
export default function NodesPage() {
    const router = useRouter();
    const { user, isAuthenticated, loading: authLoading } = useAuth();
    const { isDark } = useTheme();

    const [loading, setLoading] = useState(true);
    const [devices, setDevices] = useState([]);
    const [selectedDevice, setSelectedDevice] = useState('');
    const [nodes, setNodes] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isNodeOwner, setIsNodeOwner] = useState(false);
    const [totalNodes, setTotalNodes] = useState(0);
    const [totalValves, setTotalValves] = useState(0);
    const [openValves, setOpenValves] = useState(0);
    const [closedValves, setClosedValves] = useState(0);
    const [expandedNodes, setExpandedNodes] = useState({});

    // ===== History Download States =====
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [selectedDate, setSelectedDate] = useState(null);
    const [currentMonth, setCurrentMonth] = useState(dayjs());
    const [historyData, setHistoryData] = useState([]);
    const [loadingHistory, setLoadingHistory] = useState(false);
    const [datesWithData, setDatesWithData] = useState([]);
    const datePickerRef = useRef(null);

    // Modal states
    const [showAddDeviceModal, setShowAddDeviceModal] = useState(false);
    const [showAddNodeModal, setShowAddNodeModal] = useState(false);
    const [showEditNodeModal, setShowEditNodeModal] = useState(false);
    const [showEditValveModal, setShowEditValveModal] = useState(false);
    const [selectedNode, setSelectedNode] = useState(null);
    const [selectedValve, setSelectedValve] = useState(null);

    // Delete state
    const [deleteModal, setDeleteModal] = useState({
        isOpen: false,
        type: '',
        nodeId: null,
        valveName: null,
        title: '',
        message: '',
        warning: '',
        loading: false
    });

    // Check authentication
    useEffect(() => {
        if (!authLoading && !isAuthenticated()) {
            router.push('/login');
            return;
        }
    }, [isAuthenticated, authLoading, router]);

    // Load devices
    useEffect(() => {
        if (!authLoading && isAuthenticated()) {
            fetchDevices();
        }
    }, [isAuthenticated, authLoading]);

    // Load nodes when device changes
    useEffect(() => {
        if (selectedDevice) {
            fetchNodes(selectedDevice);
            checkDeviceAccess();
            fetchDatesWithHistory();
        }
    }, [selectedDevice]);

    const fetchDevices = async () => {
        try {
            const response = await api.get('/api/devices/my-devices');
            const devicesArray = response.data || [];
            setDevices(devicesArray);
            if (devicesArray.length > 0) {
                const savedDeviceId = localStorage.getItem('selected_device');
                const deviceToSelect = savedDeviceId && devicesArray.some(d => d.deviceId === savedDeviceId)
                    ? savedDeviceId
                    : devicesArray[0].deviceId;
                setSelectedDevice(deviceToSelect);
                localStorage.setItem('selected_device', deviceToSelect);
            }
        } catch (error) {
            console.error('Failed to load devices:', error);
            toast.error('Failed to load devices');
        } finally {
            setLoading(false);
        }
    };

    const fetchNodes = async (deviceId) => {
        try {
            const response = await api.get(`/api/devices/${deviceId}/nodes`);
            const nodesData = response.data || [];
            const nodesWithOnline = nodesData.map(node => ({ ...node, online: node.online ?? false }));
            setNodes(nodesWithOnline);
            updateStats(nodesWithOnline);
            // Auto-expand all nodes
            const expanded = {};
            nodesWithOnline.forEach(node => {
                expanded[node.nodeId] = true;
            });
            setExpandedNodes(expanded);
        } catch (error) {
            console.error('Failed to fetch nodes:', error);
            toast.error('Failed to load nodes');
            setNodes([]);
            updateStats([]);
        }
    };

    const updateStats = (nodesData) => {
        const total = nodesData.length || 0;
        setTotalNodes(total);
        let valveCount = 0;
        let openCount = 0;
        let closedCount = 0;
        nodesData.forEach(node => {
            if (node.valves) {
                valveCount += node.valves.length;
                node.valves.forEach(valve => {
                    if (valve.status === 'OPEN') {
                        openCount++;
                    } else {
                        closedCount++;
                    }
                });
            }
        });
        setTotalValves(valveCount);
        setOpenValves(openCount);
        setClosedValves(closedCount);
    };

    const checkDeviceAccess = async () => {
        try {
            const response = await api.get('/api/devices/my-devices');
            const devicesList = response.data || [];
            const hasAccess = devicesList.some(d => d.deviceId === selectedDevice);
            // ✅ Allow both ADMIN and USER who owns the device
            setIsNodeOwner(hasAccess || user?.role === 'ADMIN');
        } catch (error) {
            console.error('Failed to check device access:', error);
            setIsNodeOwner(false);
        }
    };

    const toggleNodeExpand = (nodeId) => {
        setExpandedNodes(prev => ({
            ...prev,
            [nodeId]: !prev[nodeId]
        }));
    };

    const handleAddDevice = () => {
        setShowAddDeviceModal(true);
    };

    const handleDeviceAdded = () => {
        fetchDevices();
    };

    const handleAddNode = () => {
        if (!isNodeOwner || !selectedDevice) {
            toast.error('You do not have permission to add nodes to this device');
            return;
        }
        setShowAddNodeModal(true);
    };

    const handleNodeAdded = () => {
        fetchNodes(selectedDevice);
        toast.success('Node added successfully!');
    };

    const handleEditNode = (node) => {
        setSelectedNode(node);
        setShowEditNodeModal(true);
    };

    const handleNodeUpdated = () => {
        fetchNodes(selectedDevice);
        fetchDevices();
        toast.success('Node updated successfully!');
    };

    const handleEditValve = (nodeId, valve) => {
        setSelectedNode(nodes.find(n => n.nodeId === nodeId));
        setSelectedValve(valve);
        setShowEditValveModal(true);
    };

    const handleValveUpdated = () => {
        fetchNodes(selectedDevice);
    };

    // Delete Node
    const handleDeleteNode = (nodeId) => {
        const node = nodes.find(n => n.nodeId === nodeId);
        if (!node) return;

        const valveCount = node.valves?.length || 0;
        setDeleteModal({
            isOpen: true,
            type: 'node',
            nodeId: nodeId,
            valveName: null,
            title: 'Delete Node',
            message: `Are you sure you want to delete Node ${nodeId}?`,
            warning: valveCount > 0 ? `This node contains ${valveCount} valve(s). All related data will be permanently removed.` : '',
            loading: false
        });
    };

    // Delete Valve
    const handleDeleteValve = (nodeId, valveName) => {
        const node = nodes.find(n => n.nodeId === nodeId);
        if (!node) return;

        const totalValves = node.valves?.length || 0;
        if (totalValves <= 1) {
            toast.error('Cannot delete the only valve. Delete the node instead.');
            return;
        }

        setDeleteModal({
            isOpen: true,
            type: 'valve',
            nodeId: nodeId,
            valveName: valveName,
            title: `Delete  ${valveName}`,
            message: `Are you sure you want to delete  ${valveName} from Node ${nodeId}?`,
            warning: '',
            loading: false
        });
    };

    const confirmDelete = async () => {
        const { type, nodeId, valveName } = deleteModal;
        setDeleteModal(prev => ({ ...prev, loading: true }));

        try {
            if (type === 'node') {
                await api.delete(`/api/nodes/${selectedDevice}/${nodeId}`);
                toast.success(` ${nodeId} deleted successfully`);
            } else if (type === 'valve') {
                await api.delete(`/api/nodes/${selectedDevice}/${nodeId}/valve/${valveName}`);
                toast.success(`${valveName} deleted successfully`);
            }
            await fetchNodes(selectedDevice);
        } catch (error) {
            console.error('Delete error:', error);
            toast.error(error.response?.data?.error || 'Failed to delete');
        } finally {
            setDeleteModal(prev => ({ ...prev, isOpen: false, loading: false }));
        }
    };

    const isAdminUser = user?.role === 'ADMIN';
    // ✅ Check if user can manage nodes (both ADMIN and authenticated users who own the device)
    const canManageNodes = isAuthenticated && isNodeOwner;

    const filteredNodes = nodes.filter(node => {
        const nodeIdStr = String(node.nodeId || '');
        const search = searchTerm.toLowerCase();
        return nodeIdStr.includes(search);
    });

    // Click outside handler for date picker
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (datePickerRef.current && !datePickerRef.current.contains(event.target)) {
                setShowDatePicker(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    // ===== Date Picker Component =====
    const DatePicker = () => {
        const daysInMonth = currentMonth.daysInMonth();
        const firstDayOfMonth = currentMonth.startOf('month').day();

        const handlePrevMonth = () => {
            setCurrentMonth(currentMonth.subtract(1, 'month'));
        };

        const handleNextMonth = () => {
            setCurrentMonth(currentMonth.add(1, 'month'));
        };

        const handleDateClick = (day) => {
            const date = currentMonth.date(day);
            handleDateSelect(date);
        };

        const monthName = currentMonth.format('MMMM YYYY');

        const isToday = (day) => {
            return currentMonth.date(day).isSame(dayjs(), 'day');
        };

        const hasData = (day) => {
            return hasHistoryData(currentMonth.date(day));
        };

        return (
            <div className={`rounded-xl shadow-2xl border p-4 w-72 sm:w-80 ${isDark ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'}`}>
                <div className="flex items-center justify-between mb-4">
                    <button
                        onClick={handlePrevMonth}
                        className={`p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-gray-800 text-gray-300' : 'hover:bg-gray-100 text-gray-600'}`}
                    >
                        <FiChevronLeft size={20} />
                    </button>
                    <span className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                        {monthName}
                    </span>
                    <button
                        onClick={handleNextMonth}
                        className={`p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-gray-800 text-gray-300' : 'hover:bg-gray-100 text-gray-600'}`}
                    >
                        <FiChevronRightIcon size={20} />
                    </button>
                </div>

                <div className="grid grid-cols-7 gap-1 mb-2">
                    {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day, index) => (
                        <div key={index} className={`text-center text-xs font-medium py-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                            {day}
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-7 gap-1">
                    {Array.from({ length: firstDayOfMonth }).map((_, index) => (
                        <div key={`empty-${index}`} className="py-2" />
                    ))}

                    {Array.from({ length: daysInMonth }).map((_, index) => {
                        const day = index + 1;
                        const hasDataForDay = hasData(day);
                        const isCurrentDay = isToday(day);
                        const isSelected = selectedDate && currentMonth.date(day).isSame(selectedDate, 'day');

                        return (
                            <button
                                key={day}
                                onClick={() => hasDataForDay && handleDateClick(day)}
                                disabled={!hasDataForDay}
                                className={`
                                    py-2 rounded-lg text-sm font-medium transition-all duration-200 relative
                                    ${hasDataForDay
                                        ? `hover:scale-105 cursor-pointer ${isDark ? 'hover:bg-[#DAA249]/20' : 'hover:bg-[#DAA249]/10'}`
                                        : `cursor-not-allowed ${isDark ? 'text-gray-600' : 'text-gray-300'}`
                                    }
                                    ${isCurrentDay && !isSelected ? (isDark ? 'border border-[#DAA249]/50' : 'border border-[#DAA249]') : ''}
                                    ${isSelected ? (isDark ? 'bg-[#DAA249] text-white' : 'bg-[#DAA249] text-white') : ''}
                                    ${hasDataForDay && !isSelected ? (isDark ? 'text-gray-200' : 'text-gray-700') : ''}
                                `}
                            >
                                {day}
                                {hasDataForDay && (
                                    <span className={`absolute bottom-1 left-1/2 transform -translate-x-1/2 w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-[#DAA249]'}`}></span>
                                )}
                            </button>
                        );
                    })}
                </div>

                <div className={`mt-4 pt-3 border-t flex items-center justify-between text-xs ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-[#DAA249]"></span>
                            <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>Has data</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <span className={`w-2 h-2 rounded-full ${isDark ? 'bg-gray-600' : 'bg-gray-300'}`}></span>
                            <span className={isDark ? 'text-gray-500' : 'text-gray-400'}>No data</span>
                        </div>
                    </div>
                    <button
                        onClick={() => setShowDatePicker(false)}
                        className={`px-3 py-1 rounded-lg text-sm transition-colors ${isDark ? 'hover:bg-gray-800 text-gray-300' : 'hover:bg-gray-100 text-gray-600'}`}
                    >
                        Close
                    </button>
                </div>
            </div>
        );
    };

    // ===== History Download Functions =====
    const fetchDatesWithHistory = useCallback(async () => {
        if (!selectedDevice) return;

        try {
            const response = await api.get(`/api/history/dates/${selectedDevice}`);
            setDatesWithData(response.data || []);
        } catch (error) {
            console.error('Failed to fetch history dates:', error);
        }
    }, [selectedDevice]);

    const hasHistoryData = (date) => {
        const dateStr = date.format('YYYY-MM-DD');
        return datesWithData.includes(dateStr);
    };

    const handleDateSelect = async (date) => {
        if (!selectedDevice) {
            toast.error('Please select a device first');
            return;
        }

        const dateStr = date.format('YYYY-MM-DD');

        if (!hasHistoryData(date)) {
            toast.info(`No history data available for ${dateStr}`);
            return;
        }

        setSelectedDate(date);
        setLoadingHistory(true);

        try {
            const response = await api.get(`/api/history/device/${selectedDevice}/date`, {
                params: { date: dateStr }
            });

            const records = response.data || [];

            if (records.length === 0) {
                toast.info(`No history records found for ${dateStr}`);
                setShowDatePicker(false);
                return;
            }

            setHistoryData(records);
            downloadHistory(records, dateStr);
            setShowDatePicker(false);
            toast.success(`Downloaded ${records.length} records for ${dateStr}`);

        } catch (error) {
            console.error('Failed to fetch history:', error);
            toast.error(error.response?.data?.error || 'Failed to download history');
        } finally {
            setLoadingHistory(false);
        }
    };

    const downloadHistory = (records, dateStr) => {
        try {
            let csvContent = 'ID,Device ID,FD String,Timestamp\n';

            records.forEach((record, index) => {
                const timestamp = record.timestamp ? dayjs(record.timestamp).format('YYYY-MM-DD HH:mm:ss') : 'N/A';
                const fdString = record.fdString || record.fd || '';
                const escapedFd = fdString.replace(/"/g, '""');
                csvContent += `${index + 1},"${record.deviceId || selectedDevice}","${escapedFd}","${timestamp}"\n`;
            });

            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `history_${selectedDevice.replace(/:/g, '_')}_${dateStr}.csv`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

        } catch (error) {
            console.error('Download failed:', error);
            toast.error('Failed to generate download file');
        }
    };

    if (authLoading || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-10 w-10 sm:h-12 sm:w-12 border-4 border-[#DAA249] border-t-transparent"></div>
            </div>
        );
    }

    if (!isAuthenticated()) {
        return null;
    }

    const pageContent = (
        <>
            <Breadcrumb />

            {/* Device ID Section */}
            <div className={`rounded-xl shadow-sm border p-4 sm:p-6 mb-6 ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
                <div className="flex flex-col lg:flex-row items-stretch lg:items-end gap-4">
                    <div className="flex-1 w-full min-w-0">
                        <label className={`block text-xs sm:text-sm font-medium mb-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                            Device ID
                        </label>

                        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-3">
                            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#DAA249]/20 flex items-center justify-center flex-shrink-0">
                                <i className="fas fa-microchip text-[#DAA249] text-lg sm:text-xl"></i>
                            </div>

                            <select
                                value={selectedDevice || ''}
                                onChange={(e) => {
                                    const selected = e.target.value;
                                    localStorage.setItem('selected_device', selected);
                                    setSelectedDevice(selected);
                                    fetchNodes(selected);
                                    checkDeviceAccess();
                                    if (isAdminUser) {
                                        fetchDatesWithHistory();
                                    }
                                }}
                                className={`flex-1 min-w-0 h-11 sm:h-12 text-sm sm:text-lg font-bold font-mono border rounded-xl px-3 sm:px-4 focus:outline-none focus:ring-2 focus:ring-[#DAA249] truncate ${isDark
                                    ? 'bg-gray-800 text-white border-gray-700'
                                    : 'bg-gray-50 text-gray-800 border-gray-300'
                                    }`}
                            >
                                {devices.map((device) => (
                                    <option key={device.deviceId} value={device.deviceId}>
                                        {device.deviceId}
                                    </option>
                                ))}
                            </select>

                            <span className={`text-xs sm:text-sm whitespace-nowrap flex-shrink-0 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                ({devices.length} devices)
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto flex-shrink-0">
                        <button
                            onClick={handleAddDevice}
                            className="flex-1 lg:flex-none h-11 sm:h-12 px-4 sm:px-6 rounded-xl border-2 border-[#DAA249] text-[#DAA249] text-sm sm:text-base font-semibold flex items-center justify-center gap-2 hover:bg-[#DAA249] hover:text-white transition whitespace-nowrap"
                        >
                            <i className="fas fa-plus-circle flex-shrink-0"></i>
                            <span className="truncate">Add Device</span>
                        </button>

                        {/* ✅ Show Add Node button for both ADMIN and USER who owns the device */}
                        <button
                            onClick={handleAddNode}
                            disabled={!canManageNodes || !selectedDevice}
                            className={`flex-1 lg:flex-none h-11 sm:h-12 px-4 sm:px-6 rounded-xl text-white text-sm sm:text-base font-semibold flex items-center justify-center gap-2 transition whitespace-nowrap ${canManageNodes && selectedDevice
                                ? 'bg-[#DAA249] hover:bg-[#C8923F]'
                                : 'bg-gray-400 cursor-not-allowed opacity-50'
                                }`}
                        >
                            <i className="fas fa-plus-circle flex-shrink-0"></i>
                            <span className="truncate">Add Node</span>
                        </button>
                    </div>
                </div>
                {!canManageNodes && selectedDevice && (
                    <div className="mt-3 text-xs text-yellow-500 flex items-start gap-1.5 break-words">
                        <span className="flex-shrink-0">⚠️</span>
                        <span>You don't have permission to add nodes to this device</span>
                    </div>
                )}
            </div>

            {/* Controls - Search, Refresh, and Download History */}
            <div className={`rounded-xl shadow-sm p-4 mb-6 border ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
                    <div className="flex-1 min-w-[150px]">
                        <div className={`flex items-center rounded-lg px-3 py-2 ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}>
                            <FiSearch className={`mr-2 flex-shrink-0 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
                            <input
                                type="text"
                                className="bg-transparent border-none outline-none flex-1 text-sm sm:text-base min-w-0 placeholder:text-gray-400 dark:placeholder:text-gray-500"
                                placeholder="Search nodes..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="flex gap-2 flex-wrap items-center">
                        <button
                            className="px-4 py-2 bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-700 transition flex items-center justify-center gap-2 text-sm sm:text-base font-medium"
                            onClick={() => fetchNodes(selectedDevice)}
                        >
                            <FiRefreshCw /> <span className="hidden xs:inline">Refresh</span>
                        </button>

                        {selectedDevice && (
                            <div className="relative inline-block" ref={datePickerRef}>
                                <button
                                    onClick={() => setShowDatePicker(!showDatePicker)}
                                    className="px-4 py-2 bg-[#DAA249] text-white rounded-lg hover:bg-[#C8923F] transition flex items-center justify-center gap-2 text-sm sm:text-base font-medium whitespace-nowrap"
                                    disabled={loadingHistory}
                                >
                                    <FiCalendar />
                                    <span className="hidden xs:inline">Download History</span>
                                </button>

                                {showDatePicker && (
                                    <div
                                        className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 z-[9999]"
                                        style={{
                                            minWidth: '280px',
                                            maxWidth: '320px'
                                        }}
                                    >
                                        <DatePicker />
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Nodes List with CRUD */}
            <div className="space-y-3">
                {filteredNodes.length > 0 ? (
                    filteredNodes.map((node) => {
                        const isExpanded = expandedNodes[node.nodeId] !== false;
                        const valveCount = node.valves?.length || 0;

                        return (
                            <div
                                key={node.id || node.nodeId}
                                className={`rounded-xl shadow-sm border overflow-hidden ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}
                            >
                                {/* Node Header */}
                                <div
                                    className={`px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between cursor-pointer hover:bg-opacity-50 transition ${isDark ? 'hover:bg-gray-800' : 'hover:bg-gray-50'}`}
                                    onClick={() => toggleNodeExpand(node.nodeId)}
                                >
                                    <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                                        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#DAA249] flex items-center justify-center text-white font-bold text-sm sm:text-base flex-shrink-0">
                                            {node.nodeId}
                                        </div>
                                        <div className="min-w-0">
                                            <h3 className={`text-base sm:text-lg font-semibold truncate ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                                Node {node.nodeId}
                                            </h3>
                                            <p className={`text-xs sm:text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                                {valveCount} valve{valveCount !== 1 ? 's' : ''}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${node.online
                                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                                            : 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400'
                                            }`}>
                                            {node.online ? 'ONLINE' : 'OFFLINE'}
                                        </span>
                                        {/* ✅ Show Edit/Delete for all authenticated users who can manage nodes */}
                                        {canManageNodes && (
                                            <>
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); handleEditNode(node); }}
                                                    className="p-1.5 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition"
                                                    title="Edit Node"
                                                >
                                                    <FiEdit size={16} />
                                                </button>
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); handleDeleteNode(node.nodeId); }}
                                                    className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"
                                                    title="Delete Node"
                                                >
                                                    <FiTrash2 size={16} />
                                                </button>
                                            </>
                                        )}
                                        <button className="p-1 text-gray-400">
                                            {isExpanded ? <FiChevronDown size={18} /> : <FiChevronRight size={18} />}
                                        </button>
                                    </div>
                                </div>

                                {/* Valves List - Expanded */}
                                {isExpanded && (
                                    <div className={`px-4 sm:px-6 py-3 sm:py-4 border-t ${isDark ? 'border-gray-800' : 'border-gray-100'}`}>
                                        {node.valves && node.valves.length > 0 ? (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                                                {node.valves.map((valve) => (
                                                    <div
                                                        key={valve.id}
                                                        className={`flex items-center justify-between rounded-lg px-3 sm:px-4 py-2 sm:py-3 border ${isDark ? 'border-gray-800 bg-gray-800/50' : 'border-gray-100 bg-gray-50'}`}
                                                    >
                                                        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                                                            <div className={`w-2 h-2 rounded-full flex-shrink-0 ${valve.status === 'OPEN' ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>

                                                            <span className={`text-sm sm:text-base font-medium truncate ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                                                {valve.valveName}
                                                            </span>
                                                            <span className={`text-xs px-2 py-0.5 rounded-full ${valve.status === 'OPEN'
                                                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                                                                : 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400'
                                                                }`}>
                                                                {valve.status}
                                                            </span>
                                                        </div>
                                                        {/* ✅ Show valve actions for all authenticated users who can manage nodes */}
                                                        {canManageNodes && (
                                                            <div className="flex items-center gap-1 flex-shrink-0">
                                                                <button
                                                                    onClick={() => handleEditValve(node.nodeId, valve)}
                                                                    className="p-1 text-purple-500 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-lg transition"
                                                                    title={`Edit ${valve.valveName}`}
                                                                >
                                                                    <FiEdit size={14} />
                                                                </button>
                                                                {node.valves.length > 1 && (
                                                                    <button
                                                                        onClick={() => handleDeleteValve(node.nodeId, valve.valveName)}
                                                                        className="p-1 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"
                                                                        title={`Delete ${valve.valveName}`}
                                                                    >
                                                                        <FiTrash2 size={14} />
                                                                    </button>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>No valves configured</p>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })
                ) : (
                    <div className={`rounded-xl p-8 sm:p-12 text-center border ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
                        <FiCpu className="mx-auto text-4xl sm:text-5xl text-gray-400 mb-4" />
                        <p className={`text-base sm:text-lg font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            {searchTerm ? 'No nodes match your search' : 'No nodes found for this device'}
                        </p>
                        <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                            {searchTerm ? 'Try adjusting your search' : 'Click "Add Node" to create one'}
                        </p>
                    </div>
                )}
            </div>

            {/* ✅ Modals - Show for all authenticated users who can manage nodes */}
            <AddDeviceModal
                isOpen={showAddDeviceModal}
                onClose={() => setShowAddDeviceModal(false)}
                onSuccess={handleDeviceAdded}
                isDark={isDark}
                existingDevices={devices}
            />

            {canManageNodes && (
                <>
                    <AddNodeModal
                        isOpen={showAddNodeModal}
                        onClose={() => setShowAddNodeModal(false)}
                        deviceId={selectedDevice}
                        onSuccess={handleNodeAdded}
                        isDark={isDark}
                        maxNodes={15}
                    />

                    <EditNodeModal
                        isOpen={showEditNodeModal}
                        onClose={() => setShowEditNodeModal(false)}
                        deviceId={selectedDevice}
                        node={selectedNode}
                        onSuccess={handleNodeUpdated}
                        isDark={isDark}
                    />

                    <EditValveModal
                        isOpen={showEditValveModal}
                        onClose={() => setShowEditValveModal(false)}
                        deviceId={selectedDevice}
                        nodeId={selectedNode?.nodeId}
                        valve={selectedValve}
                        onSuccess={handleValveUpdated}
                        isDark={isDark}
                    />

                    <DeleteConfirmationModal
                        isOpen={deleteModal.isOpen}
                        onClose={() => setDeleteModal(prev => ({ ...prev, isOpen: false }))}
                        onConfirm={confirmDelete}
                        title={deleteModal.title}
                        message={deleteModal.message}
                        warning={deleteModal.warning}
                        isDark={isDark}
                        loading={deleteModal.loading}
                    />
                </>
            )}
        </>
    );

    return <AppLayout>{pageContent}</AppLayout>;
}