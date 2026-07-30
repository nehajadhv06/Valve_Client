// components/DeviceStatusIndicator.jsx
import React, { useEffect, useState } from 'react';

const style = `
    @keyframes pulse {
        0% { box-shadow: 0 0 0 0 rgba(40, 167, 69, 0.7); }
        70% { box-shadow: 0 0 0 10px rgba(40, 167, 69, 0); }
        100% { box-shadow: 0 0 0 0 rgba(40, 167, 69, 0); }
    }
    @keyframes pulse-red {
        0% { box-shadow: 0 0 0 0 rgba(220, 53, 69, 0.7); }
        70% { box-shadow: 0 0 0 10px rgba(220, 53, 69, 0); }
        100% { box-shadow: 0 0 0 0 rgba(220, 53, 69, 0); }
    }
`;

const DeviceStatusIndicator = ({ isOnline, showText = true, size = 'medium', lastSeen }) => {
    // Inject styles via useEffect to avoid SSR/hydration issues
    useEffect(() => {
        if (!document.head.querySelector('#device-status-styles')) {
            const styleElement = document.createElement('style');
            styleElement.id = 'device-status-styles';
            styleElement.innerHTML = style;
            document.head.appendChild(styleElement);
        }
    }, []);

    const getSize = () => {
        switch (size) {
            case 'small': return { dot: '15px', fontSize: '1rem' };
            case 'large': return { dot: '25px', fontSize: '1.6rem' };
            default: return { dot: '25px', fontSize: '1.6rem' };
        }
    };

    const dimensions = getSize();

    const getLastSeenText = () => {
        if (!lastSeen) return '';
        const diff = Date.now() - new Date(lastSeen).getTime();
        const seconds = Math.floor(diff / 1000);
        if (seconds < 60) return `${seconds}s ago`;
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes}m ago`;
        const hours = Math.floor(minutes / 60);
        return `${hours}h ago`;
    };

    return (
        <div className="d-flex align-items-center">
            <span
                className="status-indicator"
                style={{
                    width: dimensions.dot,
                    height: dimensions.dot,
                    borderRadius: '50%',
                    backgroundColor: isOnline ? '#28a745' : '#dc3545',
                    display: 'inline-block',
                    marginRight: showText ? '8px' : '0',
                    animation: isOnline ? 'pulse 2s infinite' : 'pulse-red 2s infinite',
                    boxShadow: isOnline ? '0 0 0 rgba(40, 167, 69, 0.4)' : '0 0 0 rgba(220, 53, 69, 0.4)'
                }}
            />
            {showText && (
                <div>
                    <span style={{
                        color: isOnline ? '#28a745' : '#dc3545',
                        fontSize: dimensions.fontSize,
                        fontWeight: '500'
                    }}>
                        {isOnline ? 'Device is Online' : 'Device is Offline'}
                    </span>
                    {!isOnline && lastSeen && (
                        <small className="d-block text-muted" style={{ fontSize: '0.7rem', fontFamily: 'Poppins' }}>
                            Last seen: {getLastSeenText()}
                        </small>
                    )}
                </div>
            )}
        </div>
    );
};

export default DeviceStatusIndicator;
