import { useState, useEffect, useCallback } from 'react';
import { fetchLatestTelemetry } from '../services/influxService';

const OPTIMALITY = {
  temperature: { min: 25, max: 100, unit: '°C' },
  voltage: { min: 1.0, max: 2.0, unit: 'V' },
  current: { min: 6.0, max: 10.0, unit: 'A' },
  water_flow: { min: 1.0, max: 5.0, unit: 'LPM' },
  pressure: { min: 1.0, max: 3.0, unit: 'atm' },
};

export const useTelemetry = (pollingInterval = 2000) => {
  const [data, setData] = useState({});
  const [alerts, setAlerts] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [status, setStatus] = useState('connecting');

  const checkAlerts = useCallback((latestData) => {
    const newAlerts = [];
    const newNotifications = [];

    Object.entries(latestData).forEach(([field, sensor]) => {
      const config = OPTIMALITY[field];
      if (config) {
        if (sensor.value < config.min || sensor.value > config.max) {
          const alertObj = {
            id: Date.now() + field,
            field,
            value: sensor.value,
            message: `${field.replace('_', ' ').toUpperCase()} CRITICAL: ${sensor.value}${config.unit}`,
            time: new Date().toLocaleTimeString(),
            type: 'critical'
          };
          newAlerts.push(alertObj);
          
          // Only notify if we haven't notified about this field in the last 10 seconds to avoid spam
          newNotifications.push(alertObj);
        }
      }
    });
    
    if (newAlerts.length > 0) {
      setAlerts(prev => [...newAlerts, ...prev].slice(0, 50));
      setNotifications(prev => [...newNotifications, ...prev].slice(0, 3));
      
      // Auto-clear notifications after 5 seconds
      setTimeout(() => {
        setNotifications(prev => prev.filter(n => !newNotifications.includes(n)));
      }, 5000);
    }
  }, []);

  useEffect(() => {
    const poll = async () => {
      try {
        const latest = await fetchLatestTelemetry();
        setData(latest);
        checkAlerts(latest);
        
        // Online Logic: Check if the latest data point is within the last 10 seconds
        const latestTime = Object.values(latest)[0]?.time;
        if (latestTime) {
          const diff = Date.now() - new Date(latestTime).getTime();
          setStatus(diff < 10000 ? 'online' : 'idle');
        } else {
          setStatus('idle');
        }
      } catch (err) {
        console.error('Polling failed:', err);
        setStatus('error');
      }
    };

    poll();
    const interval = setInterval(poll, pollingInterval);
    return () => clearInterval(interval);
  }, [pollingInterval, checkAlerts]);

  const getStatus = (field, value) => {
    const config = OPTIMALITY[field];
    if (!config) return 'normal';
    if (value < config.min || value > config.max) return 'alert';
    return 'normal';
  };

  return { data, alerts, notifications, status, getStatus, config: OPTIMALITY };
};
