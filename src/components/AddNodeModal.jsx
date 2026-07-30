// app/components/AddNodeModal.jsx
'use client';

import React, { useState, useEffect } from 'react';
import api from '../lib/axios';
import toast from 'react-hot-toast';

export default function AddNodeModal({ isOpen, onClose, deviceId, onSuccess, maxNodes = 15 }) {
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
            // Only show nodes 1-15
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

    // In AddNodeModal.jsx - handleSubmit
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
                numberOfValves: parseInt(numberOfValves)  // Make sure this is an integer
            };

            console.log('📤 Sending request:', requestData);

            const response = await api.post('/api/nodes/add', requestData);

            console.log('📥 Response:', response.data);

            if (response.data.success) {
                toast.success(`Node ${nodeId} added successfully!`);
                if (onSuccess) {
                    onSuccess(response.data);
                }
                onClose();
            }
        } catch (error) {
            console.error('❌ Failed to add node:', error);
            const errorMsg = error.response?.data?.error || 'Failed to add node';
            toast.error(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-sm md:max-w-md lg:max-w-lg max-h-screen overflow-y-auto shadow-xl">
                <div className="p-6">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                            Add New Node
                        </h2>
                        <button
                            onClick={onClose}
                            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Device ID
                            </label>
                            <input
                                type="text"
                                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 cursor-not-allowed"
                                value={deviceId}
                                disabled
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Select Node Number (1-{maxNodes})
                            </label>
                            {fetching ? (
                                <div className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                                    Loading...
                                </div>
                            ) : availableNodes.length > 0 ? (
                                <div className="space-y-3">
                                    <select
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#DAA249]"
                                        value={nodeId}
                                        onChange={(e) => setNodeId(parseInt(e.target.value))}
                                    >
                                        {availableNodes.map(id => (
                                            <option key={id} value={id}>
                                                Node {id}
                                            </option>
                                        ))}
                                    </select>

                                    <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                                        <p className="text-sm text-blue-700 dark:text-blue-300">
                                            💡 Adding Node {nodeId} with {numberOfValves} valve{numberOfValves > 1 ? 's' : ''}
                                        </p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                            {availableNodes.length} node{availableNodes.length > 1 ? 's' : ''} available in total (1-15)
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                                    All nodes (1-15) have been added
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Number of Valves
                            </label>
                            <select
                                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#DAA249]"
                                value={numberOfValves}
                                onChange={(e) => setNumberOfValves(parseInt(e.target.value))}
                            >
                                <option value="1">1 Valve</option>
                                <option value="2">2 Valves</option>
                            </select>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3 mt-6 pt-4 border-t border-gray-200 dark:border-gray-800">
                            <button
                                type="button"
                                onClick={onClose}
                                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading || availableNodes.length === 0 || !nodeId}
                                className="flex-1 px-4 py-2 bg-[#DAA249] text-white rounded-lg hover:bg-[#C8923F] transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? (
                                    <>
                                        <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                                        Adding...
                                    </>
                                ) : (
                                    <>
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                        </svg>
                                        Add Node {nodeId}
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