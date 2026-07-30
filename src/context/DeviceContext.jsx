// app/context/DeviceContext.jsx

'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../lib/axios';

const DeviceContext = createContext();

export function DeviceProvider({ children }) {
    const [deviceOnline, setDeviceOnline] = useState(false);
    const [deviceName, setDeviceName] = useState('');
    const [selectedDevice, setSelectedDevice] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [iotTimer, setIotTimer] = useState(null);

    // ========== NEW: Confirmation Status ==========
    const [waitingForConfirmation, setWaitingForConfirmation] = useState(false);
    const [lastSentPayload, setLastSentPayload] = useState(null);

    const fetchDeviceStatus = useCallback(async () => {
        try {
            const token = typeof window !== 'undefined'
                ? (sessionStorage.getItem('token') || localStorage.getItem('token'))
                : null;
            if (!token) {
                setDeviceOnline(false);
                setDeviceName('');
                setSelectedDevice(null);
                setIotTimer(null);
                return;
            }

            setIsLoading(true);
            const savedDeviceId = localStorage.getItem('selected_device');
            if (!savedDeviceId) {
                setDeviceOnline(false);
                setDeviceName('');
                setSelectedDevice(null);
                setIotTimer(null);
                return;
            }

            setSelectedDevice(savedDeviceId);

            try {
                const devicesResponse = await api.get('/api/devices/my-devices');
                const devices = devicesResponse.data || [];
                const device = devices.find(d => d.deviceId === savedDeviceId);
                setDeviceName(device?.name || device?.deviceId || savedDeviceId);
            } catch (error) {
                console.error('Failed to fetch devices:', error);
                setDeviceName(savedDeviceId);
            }

            try {
                const statusResponse = await api.get(`/api/devices/${savedDeviceId}/status`);
                const status = statusResponse.data;
                setDeviceOnline(status.online || false);
                setIotTimer(status.iotTimer || null);
            } catch (error) {
                console.error('Failed to fetch device status:', error);
            }

        } catch (error) {
            console.error('Failed to fetch device status:', error);
            setDeviceOnline(false);
            setIotTimer(null);
        } finally {
            setIsLoading(false);
        }
    }, []);

    // ========== NEW: Fetch Confirmation Status ==========
    const fetchConfirmationStatus = useCallback(async () => {
        try {
            const token = typeof window !== 'undefined'
                ? (sessionStorage.getItem('token') || localStorage.getItem('token'))
                : null;
            if (!token) return;

            const savedDeviceId = localStorage.getItem('selected_device');
            if (!savedDeviceId) return;

            const response = await api.get(`/api/devices/${savedDeviceId}/confirmation-status`);
            const status = response.data;

            setWaitingForConfirmation(status.waitingForConfirmation || false);
            setLastSentPayload(status.lastSentPayload || null);

        } catch (error) {
            console.error('Failed to fetch confirmation status:', error);
        }
    }, []);

    // ========== NEW: Clear Pending State ==========
    const clearPendingState = useCallback(async () => {
        try {
            const savedDeviceId = localStorage.getItem('selected_device');
            if (!savedDeviceId) return;
            await api.post(`/api/devices/${savedDeviceId}/clear-pending`);
            setWaitingForConfirmation(false);
            setLastSentPayload(null);
        } catch (error) {
            console.error('Failed to clear pending state:', error);
        }
    }, []);

    // ========== Poll both statuses ==========
    useEffect(() => {
        fetchDeviceStatus();
        fetchConfirmationStatus();

        const interval = setInterval(() => {
            fetchDeviceStatus();
            fetchConfirmationStatus();
        }, 5000);

        return () => clearInterval(interval);
    }, [fetchDeviceStatus, fetchConfirmationStatus]);

    // Listen for device selection changes
    useEffect(() => {
        const handleStorageChange = (e) => {
            if (e.key === 'selected_device') {
                fetchDeviceStatus();
                fetchConfirmationStatus();
            }
        };

        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, [fetchDeviceStatus, fetchConfirmationStatus]);

    // Listen for custom events
    useEffect(() => {
        const handleDeviceStatusUpdate = (event) => {
            if (event.detail?.online !== undefined) {
                setDeviceOnline(event.detail.online);
            }
            if (event.detail?.iotTimer !== undefined) {
                setIotTimer(event.detail.iotTimer);
            }
        };

        window.addEventListener('device-status-update', handleDeviceStatusUpdate);
        return () => window.removeEventListener('device-status-update', handleDeviceStatusUpdate);
    }, []);

    const updateDeviceStatus = useCallback((online, iotTimer = null) => {
        setDeviceOnline(online);
        if (iotTimer !== null) {
            setIotTimer(iotTimer);
        }
        window.dispatchEvent(new CustomEvent('device-status-update', {
            detail: { online, iotTimer }
        }));
    }, []);

    const value = {
        deviceOnline,
        deviceName,
        selectedDevice,
        isLoading,
        iotTimer,
        // ========== NEW: Confirmation status ==========
        waitingForConfirmation,
        lastSentPayload,
        fetchDeviceStatus,
        fetchConfirmationStatus,
        updateDeviceStatus,
        clearPendingState,
    };

    return (
        <DeviceContext.Provider value={value}>
            {children}
        </DeviceContext.Provider>
    );
}

export function useDevice() {
    const context = useContext(DeviceContext);
    if (!context) {
        throw new Error('useDevice must be used within a DeviceProvider');
    }
    return context;
}