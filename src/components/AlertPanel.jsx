import React from 'react';
import { ShieldAlert, Clock } from 'lucide-react';

const AlertPanel = ({ alerts }) => {
  return (
    <div className="glass-card flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b border-white/5 flex items-center gap-2">
        <ShieldAlert size={18} className="text-red-400" />
        <h3 className="text-white font-bold uppercase tracking-wider text-sm">System Alert Log</h3>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {alerts.length === 0 ? (
          <div className="text-white/20 text-center py-10 italic text-sm">
            No system alerts recorded
          </div>
        ) : (
          alerts.map((alert) => (
            <div key={alert.id} className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
              <div className="flex justify-between items-start mb-1">
                <span className="text-red-400 font-bold text-xs uppercase">{alert.field.replace('_', ' ')}</span>
                <span className="text-white/30 text-[10px] flex items-center gap-1">
                  <Clock size={10} /> {alert.time}
                </span>
              </div>
              <p className="text-white/80 text-xs leading-relaxed">{alert.message}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AlertPanel;
