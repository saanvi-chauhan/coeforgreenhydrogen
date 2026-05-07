import React from 'react';
import { Activity, AlertTriangle, CheckCircle } from 'lucide-react';

const SensorCard = ({ title, value, unit, status, min, max }) => {
  const isAlert = status === 'alert';

  return (
    <div className={`glass-card glass-card-hover ${isAlert ? 'alert-pulse' : ''}`} style={{ padding: '24px', flex: 1 }}>
      <div className="flex-between" style={{ alignItems: 'flex-start', marginBottom: '16px' }}>
        <div style={{ padding: '8px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)' }}>
          <Activity size={20} style={{ color: isAlert ? '#f87171' : '#22d3ee' }} />
        </div>
        {isAlert ? (
          <div className="flex-row" style={{ gap: '4px', color: '#f87171', fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            <AlertTriangle size={14} /> Critical
          </div>
        ) : (
          <div className="flex-row" style={{ gap: '4px', color: '#34d399', fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            <CheckCircle size={14} /> Optimal
          </div>
        )}
      </div>

      <h3 style={{ color: 'rgba(255,255,255,0.6)', fontSize: '12px', fontWeight: '500', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{title}</h3>
      <div className="flex-row" style={{ alignItems: 'baseline', gap: '8px' }}>
        <span style={{ fontSize: '36px', fontWeight: 'bold', color: '#fff', letterSpacing: '-0.02em' }}>
          {typeof value === 'number' ? value.toFixed(2) : value}
        </span>
        <span style={{ color: 'rgba(255,255,255,0.4)', fontWeight: '500', fontSize: '14px' }}>{unit}</span>
      </div>

      <div className="flex-between" style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.05)', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.3)', fontWeight: 'bold' }}>
        <span>Min: {min}</span>
        <span>Max: {max}</span>
      </div>
    </div>
  );
};

export default SensorCard;
