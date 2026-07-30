// app/dashboard/page.js

'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useDevice } from '../../context/DeviceContext';
import AppLayout from '../../components/AppLayout';
import api from '../../lib/axios';
import toast from 'react-hot-toast';
import { FiSend } from 'react-icons/fi';
import Breadcrumb from '../../components/Breadcrumb';

const DEFAULT_DEVICE_ID = ':260001';

// ============================================================
// TOGGLE SWITCH COMPONENT
// ============================================================
function ToggleSwitch({ isOn, onToggle, isDark }) {
    return (
        <button
            onClick={onToggle}
            className={`relative inline-flex items-center h-5 sm:h-6 md:h-7 rounded-full w-10 sm:w-11 md:w-12 flex-shrink-0 transition-all duration-300 ease-in-out focus:outline-none hover:scale-105 ${isOn ? 'bg-[#DAA249]' : isDark ? 'bg-slate-600' : 'bg-gray-300'}`}
        >
            <span className={`inline-block w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-5 md:h-5 transform bg-white rounded-full transition-all duration-300 ease-in-out shadow-md ${isOn ? 'translate-x-5 sm:translate-x-6 md:translate-x-6' : 'translate-x-1'}`} />
        </button>
    );
}

// ============================================================
// STAT CARD COMPONENT
// ============================================================
function StatCard({ title, value, subtitle, children, isDark }) {
    const cardBg = isDark ? "bg-slate-800" : "bg-white";
    const textColor = isDark ? "text-slate-300" : "text-slate-700";
    const valueColor = isDark ? "text-white" : "text-slate-900";
    const subtitleColor = isDark ? "text-slate-400" : "text-slate-600";
    const borderColor = isDark ? "border-slate-700" : "border-black/5";

    return (
        <div className={`rounded-xl sm:rounded-2xl p-2 sm:p-3 md:p-4 lg:p-5 shadow-sm border ${borderColor} ${cardBg} min-w-0 transition-all duration-300 hover:shadow-md hover:scale-[1.02]`}>
            <div className="flex items-center gap-2 sm:gap-3 md:gap-4 min-w-0">
                <div className="flex-shrink-0 transition-transform duration-300 hover:scale-110">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 lg:w-14 lg:h-14 rounded-full flex items-center justify-center">
                        {children}
                    </div>
                </div>
                <div className="flex flex-col text-left min-w-0 flex-1">
                    <p className={`text-[9px] xs:text-[10px] sm:text-xs md:text-sm font-bold uppercase tracking-wide ${textColor}`}>{title}</p>
                    <p className={`text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold ${valueColor} leading-tight`}>{value}</p>
                    {subtitle && <p className={`text-[8px] xs:text-[9px] sm:text-[10px] md:text-xs ${subtitleColor} leading-tight`}>{subtitle}</p>}
                </div>
            </div>
        </div>
    );
}

// app/dashboard/page.js - Update the NodeCard component

function NodeCard({ node, onToggleChange, onSubmitSetpoints, isDark, selectedDevice }) {
    const [valveStates, setValveStates] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (node.valves) {
            const states = {};
            node.valves.forEach((valve, index) => {
                states[index] = valve.status === 'OPEN' ? 1 : 0;
            });
            setValveStates(states);
        }
    }, [node.valves]);

    const cardBg = isDark ? 'bg-slate-800' : 'bg-white';
    const borderColor = isDark ? 'border-slate-700' : 'border-slate-200/80';
    const headerBg = isDark ? 'bg-gradient-to-r from-slate-700 to-slate-800' : 'bg-gradient-to-r from-amber-50 to-yellow-50';
    const headerBorder = isDark ? 'border-slate-700' : 'border-slate-200/60';
    const titleColor = isDark ? 'text-white' : 'text-slate-800';
    const valveText = isDark ? 'text-slate-200' : 'text-slate-900';
    const mutedText = isDark ? 'text-slate-400' : 'text-slate-600';
    const dividerColor = isDark ? 'border-[#ffffff40]' : 'border-gray-200';
    const statusBg = node.online ? (isDark ? 'bg-emerald-900/30 text-emerald-400' : 'bg-emerald-100 text-emerald-700') : (isDark ? 'bg-rose-900/30 text-rose-400' : 'bg-rose-100 text-rose-700');

    const handleValveToggle = (index) => {
        const newStatus = valveStates[index] === 1 ? 0 : 1;
        setValveStates(prev => ({
            ...prev,
            [index]: newStatus
        }));
        onToggleChange(node.nodeId || node.id, index + 1, newStatus);
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        try {
            const valveCount = node.valves?.length || 0;

            // Get all valve statuses
            let valve1Status = 0;
            let valve2Status = 0;
            let valve3Status = 0;
            let valve4Status = 0;

            if (valveCount >= 1) valve1Status = valveStates[0] || 0;
            if (valveCount >= 2) valve2Status = valveStates[1] || 0;
            if (valveCount >= 3) valve3Status = valveStates[2] || 0;
            if (valveCount >= 4) valve4Status = valveStates[3] || 0;

            await onSubmitSetpoints(
                node.nodeId || node.id,
                valve1Status,
                valve2Status,
                valve3Status,
                valve4Status
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const valveCount = node.valves?.length || 0;

    // Get valve color based on name
    const getValveColor = (valveName) => {
        switch (valveName) {
            case 'Valve 1': return 'border-emerald-300 dark:border-emerald-700 bg-emerald-300 dark:bg-emerald-900/40';
            case 'Valve 2': return 'border-blue-300 dark:border-blue-700 bg-blue-300 dark:bg-blue-900/40';
            case 'Valve 3': return 'border-purple-300 dark:border-purple-700 bg-purple-300 dark:bg-purple-900/40';
            case 'Valve 4': return 'border-amber-300 dark:border-amber-700 bg-amber-300 dark:bg-amber-900/40';
            default: return 'border-gray-300 dark:border-gray-700 bg-gray-300 dark:bg-gray-900/40';
        }
    };

    const getValveOpenColor = (valveName) => {
        switch (valveName) {
            case 'Valve 1': return 'bg-emerald-500';
            case 'Valve 2': return 'bg-blue-500';
            case 'Valve 3': return 'bg-purple-500';
            case 'Valve 4': return 'bg-amber-500';
            default: return 'bg-gray-500';
        }
    };

    const getValveClosedColor = (valveName) => {
        switch (valveName) {
            case 'Valve 1': return 'bg-emerald-500';
            case 'Valve 2': return 'bg-blue-500';
            case 'Valve 3': return 'bg-purple-500';
            case 'Valve 4': return 'bg-amber-500';
            default: return 'bg-gray-500';
        }
    };

    return (
        <div className={`${cardBg} rounded-xl sm:rounded-2xl shadow-sm border ${borderColor} hover:shadow-lg transition-all duration-300 ease-in-out hover:-translate-y-1 overflow-hidden`}>
            <div className={`px-3 sm:px-4 md:px-5 py-2.5 sm:py-3 md:py-4 ${headerBg} border-b ${headerBorder} flex items-center justify-between gap-2`}>
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                    <div className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 rounded-full bg-[#DAA249] flex items-center justify-center text-white text-xs sm:text-sm md:text-base font-bold flex-shrink-0">
                        {node.nodeId || node.id || 0}
                    </div>
                    <h3 className={`text-sm sm:text-base md:text-lg lg:text-xl font-semibold ${titleColor} truncate`}>Node {node.nodeId || node.id || 0}</h3>
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
                    <span className={`text-[8px] xs:text-[9px] sm:text-[10px] md:text-xs lg:text-sm px-1.5 sm:px-2 md:px-2.5 lg:px-3 py-0.5 sm:py-1 rounded-full font-medium ${statusBg} whitespace-nowrap`}>
                        {node.online ? 'ONLINE' : 'OFFLINE'}
                    </span>
                </div>
            </div>

            <div className="p-3 sm:p-4 md:p-5 space-y-3 sm:space-y-4">
                {node.valves && node.valves.map((valve, index) => {
                    const isOpen = valveStates[index] === 1;
                    const valveNumber = index + 1;

                    return (
                        <React.Fragment key={valve.id || index}>
                            {index > 0 && <div className={`my-2 sm:my-3 md:my-4 border-t ${dividerColor}`}></div>}

                            <div className="flex items-center justify-between gap-1.5 sm:gap-2 md:gap-4">
                                <div className="flex items-center gap-1.5 sm:gap-2 md:gap-4 flex-1 min-w-0">
                                    <div className="flex-shrink-0 transition-transform duration-300 hover:scale-110">
                                        <div className={`w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 lg:w-12 lg:h-12 rounded-full ${getValveColor(valve.valveName)} border-2 flex items-center justify-center shadow-md transition-all duration-300`}>
                                            <img src="/valve.png" alt={valve.valveName} className={`w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 lg:w-7 lg:h-7 object-contain transition-all duration-300 ${isOpen ? 'brightness-0 saturate-100 invert-40 sepia-80 hue-rotate-100 saturate-800' : 'brightness-0 saturate-100 invert-15 sepia-100 hue-rotate-330 saturate-600'}`} />
                                        </div>
                                    </div>
                                    <div className={`w-0.5 sm:w-1 h-7 sm:h-8 md:h-10 lg:h-12 rounded-full flex-shrink-0 ${isOpen ? getValveOpenColor(valve.valveName) : getValveClosedColor(valve.valveName)} transition-all duration-300`}></div>
                                    <div className="flex-1 min-w-0">
                                        <p className={`text-xs sm:text-sm md:text-base lg:text-xl font-semibold ${valveText} `}>{valve.valveName}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2 flex-shrink-0 ml-1">
                                    <span className={`text-[8px] xs:text-[9px] sm:text-[10px] md:text-sm lg:text-base font-semibold ${isOpen ? 'text-[#DAA249]' : isDark ? 'text-slate-500' : 'text-gray-400'}`}>
                                        {isOpen ? 'ON' : 'OFF'}
                                    </span>
                                    <ToggleSwitch isOn={isOpen} onToggle={() => handleValveToggle(index)} isDark={isDark} />
                                </div>
                            </div>
                        </React.Fragment>
                    );
                })}

                <div className={`flex items-center justify-between pt-2 sm:pt-3 border-t ${dividerColor} flex-wrap gap-1`}>
                    <span className={`text-[10px] xs:text-[11px] sm:text-xs md:text-sm lg:text-base ${mutedText}`}>
                        <span className="font-semibold">{valveCount}</span> Valve{valveCount > 1 ? 's' : ''}
                    </span>
                </div>

                {valveCount > 0 && (
                    <button
                        onClick={handleSubmit}
                        disabled={isSubmitting || node.isPending || !selectedDevice}
                        className={`w-full mt-1 sm:mt-2 md:mt-3 text-white text-[10px] xs:text-[11px] sm:text-sm md:text-base font-semibold py-1.5 sm:py-2 md:py-2.5 lg:py-3 px-3 sm:px-4 rounded-xl transition-all duration-300 ease-in-out shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 sm:gap-2 ${node.isPending ? 'bg-yellow-600 hover:bg-yellow-600' : 'bg-[#BD7D19] hover:bg-[#D0912B] active:scale-95'}`}
                    >
                        {isSubmitting ? (
                            <span className="flex items-center justify-center gap-1.5 sm:gap-2">
                                <span className="animate-spin rounded-full h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4 border-2 border-white border-t-transparent"></span>
                                <span className="hidden xs:inline text-[10px] sm:text-sm">Submitting...</span>
                                <span className="xs:hidden text-[10px]">...</span>
                            </span>
                        ) : node.isPending ? (
                            <span className="flex items-center justify-center gap-1.5 sm:gap-2">
                                <span className="animate-spin rounded-full h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4 border-2 border-white border-t-transparent"></span>
                                <span className="hidden xs:inline text-[10px] sm:text-sm">Waiting...</span>
                                <span className="xs:hidden text-[10px]">...</span>
                            </span>
                        ) : (
                            <>
                                <FiSend size={12} className="sm:w-3.5 sm:h-3.5 md:w-4 md:h-4 lg:w-5 lg:h-5" />
                                <span className="hidden xs:inline text-[10px] sm:text-sm md:text-base">Submit Setpoints</span>
                                <span className="xs:hidden text-[10px]">Submit</span>
                            </>
                        )}
                    </button>
                )}
            </div>
        </div>
    );
}

// ============================================================
// MAIN DASHBOARD PAGE
// ============================================================
export default function DashboardPage() {
    const router = useRouter();
    const { user, isAuthenticated } = useAuth();
    const { isDark } = useTheme();

    // ✅ Get device context values (only what's needed)
    const {
        deviceOnline,
        iotTimer
    } = useDevice();

    const [loading, setLoading] = useState(true);
    const [devices, setDevices] = useState([]);
    const [selectedDevice, setSelectedDevice] = useState(null);
    const [nodes, setNodes] = useState([]);
    const [totalNodes, setTotalNodes] = useState(0);
    const [totalValves, setTotalValves] = useState(0);
    const [openValves, setOpenValves] = useState(0);
    const [closedValves, setClosedValves] = useState(0);

    // ✅ Use the destructured values
    const isOnline = deviceOnline;
    const iotTime = iotTimer ?? '0';
    const statusText = isOnline ? 'Online' : 'Offline';

    useEffect(() => {
        if (!isAuthenticated()) {
            router.push('/login');
            return;
        }
        fetchDevices();
    }, [isAuthenticated, router]);

    useEffect(() => {
        if (user && selectedDevice && selectedDevice !== DEFAULT_DEVICE_ID) {
            fetchNodes(selectedDevice);
        }
    }, [user, selectedDevice]);

    useEffect(() => {
        if (!selectedDevice || selectedDevice === DEFAULT_DEVICE_ID) {
            setNodes([]);
            updateStats([]);
            return;
        }

        fetchNodes(selectedDevice);

        const interval = setInterval(() => {
            fetchNodes(selectedDevice);
        }, 5000);

        return () => clearInterval(interval);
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
                await fetchNodes(deviceToSelect);
            } else {
                setSelectedDevice(DEFAULT_DEVICE_ID);
                setNodes([]);
                updateStats([]);
            }
        } catch (error) {
            console.error('Failed to load devices:', error);
            toast.error('Failed to load devices');
            setSelectedDevice(DEFAULT_DEVICE_ID);
            setNodes([]);
            updateStats([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchNodes = async (deviceId) => {
        try {
            const response = await api.get(`/api/devices/${deviceId}/nodes`);
            const nodesData = response.data || [];
            const nodesWithOnline = nodesData.map(node => ({
                ...node,
                online: node.online ?? false,
                isPending: node.isPending ?? false // Ensure isPending exists
            }));
            setNodes(nodesWithOnline);
            updateStats(nodesWithOnline);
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

    const handleToggleChange = (nodeId, valveNumber, newStatus) => {
        setNodes(prevNodes =>
            prevNodes.map(n => {
                if (n.nodeId === nodeId || n.id === nodeId) {
                    return {
                        ...n,
                        valves: n.valves.map((v, index) => {
                            if (index === valveNumber - 1) {
                                const status = newStatus === 1 ? 'OPEN' : 'CLOSE';
                                const setting = newStatus === 1 ? 'ON' : 'OFF';
                                return { ...v, status, setting };
                            }
                            return v;
                        })
                    };
                }
                return n;
            })
        );
    };

    const handleSubmitSetpoints = async (nodeId, valve1Status, valve2Status, valve3Status, valve4Status) => {
        // ✅ Check if node is already in pending state
        const isNodePending = nodes.some(n =>
            (n.nodeId === nodeId || n.id === nodeId) && n.isPending === true
        );

        if (isNodePending) {
            toast.info('⏳ Waiting for FD confirmation... Button will enable when FD matches.', { id: 'submit-setpoints' });
            return;
        }

        // Store loading toast ID
        let loadingToastId = null;

        try {
            // Show loading toast with unique ID
            loadingToastId = toast.loading('Sending setpoints to device... Waiting for FD confirmation...');

            // ✅ DISABLE BUTTON - Mark node as pending (will stay disabled until FD confirms)
            setNodes(prevNodes =>
                prevNodes.map(n => {
                    if (n.nodeId === nodeId || n.id === nodeId) {
                        return { ...n, isPending: true };
                    }
                    return n;
                })
            );

            // ❌ NO TIMEOUT - This will wait forever until FD confirms
            const response = await api.post(`/api/devices/${selectedDevice}/submit-setpoints`, {
                nodeId: nodeId,
                valve1Status: valve1Status || 0,
                valve2Status: valve2Status || 0,
                valve3Status: valve3Status || 0,
                valve4Status: valve4Status || 0
            });

            console.log('Submit setpoints response:', response.data);

            // ✅ Handle CONFIRMED response - Button will be enabled
            if (response.data.confirmed === true || response.data.response === 'CONFIRMED') {
                const actualValve1 = response.data.actualValve1Status || valve1Status;
                const actualValve2 = response.data.actualValve2Status || valve2Status;
                const actualValve3 = response.data.actualValve3Status || valve3Status;
                const actualValve4 = response.data.actualValve4Status || valve4Status;

                // ✅ ENABLE BUTTON - Update node status
                setNodes(prevNodes =>
                    prevNodes.map(n => {
                        if (n.nodeId === nodeId || n.id === nodeId) {
                            return {
                                ...n,
                                online: true,
                                isPending: false, // ✅ Re-enable button
                                pendingData: null,
                                valves: n.valves.map((v, index) => {
                                    let status;
                                    if (index === 0) status = actualValve1 === 1 ? 'OPEN' : 'CLOSE';
                                    else if (index === 1) status = actualValve2 === 1 ? 'OPEN' : 'CLOSE';
                                    else if (index === 2) status = actualValve3 === 1 ? 'OPEN' : 'CLOSE';
                                    else if (index === 3) status = actualValve4 === 1 ? 'OPEN' : 'CLOSE';
                                    else return v;

                                    const setting = status === 'OPEN' ? 'ON' : 'OFF';
                                    return { ...v, status, setting };
                                })
                            };
                        }
                        return n;
                    })
                );

                updateStats(nodes);

                // ✅ Dismiss loading toast
                if (loadingToastId) {
                    toast.dismiss(loadingToastId);
                }

                // ✅ Show success toast with different ID
                toast.success(` Setpoints received successfully from device!`, {
                    id: 'setpoints-success',
                    duration: 4000,
                    icon: '✅'
                });

                return;
            }

            // ✅ Handle MQTT error
            if (response.data.response === 'MQTT_ERROR' || response.data.response === 'MQTT_UNAVAILABLE') {
                // ✅ ENABLE BUTTON on MQTT error
                setNodes(prevNodes =>
                    prevNodes.map(n => {
                        if (n.nodeId === nodeId || n.id === nodeId) {
                            return { ...n, isPending: false };
                        }
                        return n;
                    })
                );

                if (loadingToastId) {
                    toast.dismiss(loadingToastId);
                }
                toast.error('🔌 MQTT service unavailable. Please try again.', { id: 'setpoints-error' });
                return;
            }

            // Handle success (fallback)
            if (response.data.success) {
                const actualValve1 = response.data.actualValve1Status || valve1Status;
                const actualValve2 = response.data.actualValve2Status || valve2Status;

                // ✅ ENABLE BUTTON
                setNodes(prevNodes =>
                    prevNodes.map(n => {
                        if (n.nodeId === nodeId || n.id === nodeId) {
                            return {
                                ...n,
                                online: true,
                                isPending: false,
                                pendingData: null,
                                valves: n.valves.map((v, index) => {
                                    let status;
                                    if (index === 0) {
                                        status = actualValve1 === 1 ? 'OPEN' : 'CLOSE';
                                    } else if (index === 1) {
                                        status = actualValve2 === 1 ? 'OPEN' : 'CLOSE';
                                    } else {
                                        return v;
                                    }
                                    const setting = status === 'OPEN' ? 'ON' : 'OFF';
                                    return { ...v, status, setting };
                                })
                            };
                        }
                        return n;
                    })
                );

                updateStats(nodes);

                // ✅ Dismiss loading toast
                if (loadingToastId) {
                    toast.dismiss(loadingToastId);
                }

                // ✅ Show success toast with different ID
                toast.success(`✅ Setpoints received successfully from device!`, {
                    id: 'setpoints-success',
                    duration: 4000,
                    icon: '✅'
                });
            } else {
                // ✅ ENABLE BUTTON on error
                setNodes(prevNodes =>
                    prevNodes.map(n => {
                        if (n.nodeId === nodeId || n.id === nodeId) {
                            return { ...n, isPending: false };
                        }
                        return n;
                    })
                );

                if (loadingToastId) {
                    toast.dismiss(loadingToastId);
                }
                toast.error(response.data.error || 'Failed to submit setpoints', { id: 'setpoints-error' });
            }

        } catch (error) {
            console.error('Failed to submit setpoints:', error);

            // ✅ ENABLE BUTTON on error - IMPORTANT!
            setNodes(prevNodes =>
                prevNodes.map(n => {
                    if (n.nodeId === nodeId || n.id === nodeId) {
                        return { ...n, isPending: false };
                    }
                    return n;
                })
            );

            // Dismiss loading toast
            if (loadingToastId) {
                toast.dismiss(loadingToastId);
            }

            if (error.response?.status === 504) {
                toast.error('⏰ Device not responding. Please try again.', { id: 'setpoints-error' });
            } else if (error.response?.status === 503) {
                toast.error('🔌 MQTT service unavailable. Please try again.', { id: 'setpoints-error' });
            } else if (error.response?.status === 409) {
                toast.error('⏳ Node is busy. Please wait and try again.', { id: 'setpoints-error' });
            } else {
                toast.error(error.response?.data?.error || 'Failed to submit setpoints', { id: 'setpoints-error' });
            }
        }

    };

    const textColor = isDark ? 'text-white' : 'text-slate-800';
    const mutedText = isDark ? 'text-slate-400' : 'text-slate-400';

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#DAA249] border-t-transparent"></div>
            </div>
        );
    }

    const pageContent = (
        <>
            <Breadcrumb />

            {/* Stats Grid - Responsive */}
            <div className="grid grid-cols-3 sm:grid-cols-5  lg:grid-cols-5 gap-2 sm:gap-3 md:gap-4">
                <StatCard title="Total Nodes" value={totalNodes} subtitle="Available Nodes" isDark={isDark}>
                    <div className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 lg:w-14 lg:h-14 rounded-full bg-purple-300 flex items-center justify-center flex-shrink-0">
                        <img src="/node.png" alt="Node" className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 lg:w-10 lg:h-10 object-contain" />
                    </div>
                </StatCard>
                <StatCard title="Total Valves" value={totalValves} subtitle="Available Valves" isDark={isDark}>
                    <div className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 lg:w-14 lg:h-14 rounded-full bg-orange-300 flex items-center justify-center flex-shrink-0">
                        <img src="/valve.png" alt="Valve" className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 lg:w-10 lg:h-10 object-contain" />
                    </div>
                </StatCard>
                <StatCard title="Open Valves" value={openValves} subtitle="Active" isDark={isDark}>
                    <div className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 lg:w-14 lg:h-14 rounded-full bg-emerald-300 flex items-center justify-center flex-shrink-0">
                        <img src="/valve.png" alt="Valve" className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 lg:w-10 lg:h-10 object-contain" />
                    </div>
                </StatCard>
                <StatCard title="Closed Valves" value={closedValves} subtitle="Inactive" isDark={isDark}>
                    <div className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 lg:w-14 lg:h-14 rounded-full bg-red-300 flex items-center justify-center flex-shrink-0">
                        <img src="/valve.png" alt="Valve" className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 lg:w-10 lg:h-10 object-contain" />
                    </div>
                </StatCard>
                <StatCard title="IOT TIME" value={iotTime} subtitle={statusText} isDark={isDark}>
                    <div className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 lg:w-14 lg:h-14 rounded-full bg-yellow-300 flex items-center justify-center flex-shrink-0">
                        <img src="/alarm-clock.png" alt="Clock" className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 lg:w-10 lg:h-10 object-contain" />
                    </div>
                </StatCard>
            </div>

            {/* Node Overview */}
            <div className="min-w-0 mt-4 sm:mt-6 md:mt-8">
                <h2 className={`text-base sm:text-xl md:text-2xl lg:text-3xl font-bold ${textColor} mb-3 sm:mb-4 md:mb-5 flex items-center gap-2 sm:gap-3 flex-wrap`}>
                    <i className="fas fa-server text-[#DAA249] text-sm sm:text-base md:text-xl lg:text-2xl flex-shrink-0"></i>
                    <span className="truncate text-xl sm:text-xl font-bold">Node Overview</span>
                    <span className={`text-[10px] sm:text-xs md:text-sm lg:text-base font-normal whitespace-nowrap ${mutedText}`}>
                        ({nodes.length} nodes)
                    </span>
                </h2>

                {nodes.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3 sm:gap-4 md:gap-5 lg:gap-6">
                        {nodes.map((node) => (
                            <NodeCard
                                key={node.id || node.nodeId}
                                node={node}
                                onToggleChange={handleToggleChange}
                                onSubmitSetpoints={handleSubmitSetpoints}
                                isDark={isDark}
                                selectedDevice={selectedDevice}  // ✅ Pass selectedDevice here
                            />
                        ))}
                    </div>
                ) : (
                    <div className="bg-white dark:bg-slate-800 rounded-xl sm:rounded-2xl p-6 sm:p-8 md:p-10 text-center border border-gray-200 dark:border-slate-700 transition-all duration-300">
                        <i className="fas fa-server text-3xl sm:text-4xl md:text-5xl text-gray-400 dark:text-gray-500 mb-4"></i>
                        <p className="text-gray-500 dark:text-gray-400 text-sm sm:text-base md:text-lg break-words">No nodes available for this device</p>
                        <p className="text-xs sm:text-sm md:text-base text-gray-400 dark:text-gray-500 mt-1 break-words">
                            Go to the Nodes Management page to add nodes
                        </p>
                    </div>
                )}
            </div>
        </>
    );

    return <AppLayout>{pageContent}</AppLayout>;
}