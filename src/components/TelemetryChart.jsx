import React, { useState, useEffect, useMemo } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceDot, Label } from 'recharts';
import { fetchHistoricalData } from '../services/influxService';
import { Database } from 'lucide-react';

const IMPLICATIONS = {
  voltage: {
    spike: "Potential cell drying or gas blockage",
    drop: "Potential cell flooding"
  },
  temperature: {
    spike: "Cooling failure or stack resistance",
    drop: "System sub-cooling / inefficiency"
  },
  pressure: {
    drop: "Possible leak in PEM chamber",
    spike: "Output line blockage detected"
  },
  current: {
    drop: "Efficiency loss or PSU instability"
  }
};

const TelemetryChart = ({ title, field, color = "#4facfe" }) => {
  const [history, setHistory] = useState([]);
  const [anomaly, setAnomaly] = useState(null);

  useEffect(() => {
    const update = async () => {
      try {
        const data = await fetchHistoricalData(field, '-15m');
        setHistory(data);

        // Anomaly Detection: Compare latest to previous
        if (data.length > 2) {
          const latest = data[data.length - 1].value;
          const prev = data[data.length - 2].value;
          const diff = latest - prev;
          const percentChange = (diff / prev) * 100;

          if (Math.abs(percentChange) > 15) { // 15% change threshold
            const type = diff > 0 ? 'spike' : 'drop';
            const message = IMPLICATIONS[field]?.[type];
            if (message) {
              setAnomaly({
                x: data[data.length - 1].time,
                y: latest,
                message: message
              });
              // Auto-clear anomaly after 10s
              setTimeout(() => setAnomaly(null), 10000);
            }
          }
        }
      } catch (err) {
        console.error('Chart update failed:', err);
      }
    };

    update();
    const interval = setInterval(update, 5000);
    return () => clearInterval(interval);
  }, [field]);

  if (history.length === 0) {
    return (
      <div className="glass-card p-6 h-[300px] flex flex-col items-center justify-center text-white/20">
        <Database size={40} className="mb-4 opacity-10" />
        <p className="text-xs font-bold uppercase tracking-widest">Waiting for {title} Data...</p>
        <p className="text-[10px] mt-1">Connect ESP32 to begin analysis</p>
      </div>
    );
  }

  return (
    <div className="glass-card p-6 h-[300px] flex flex-col relative overflow-hidden">
      <h3 className="text-white/80 font-bold mb-4 uppercase tracking-wider text-sm">{title}</h3>
      
      <div className="flex-1 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={history}>
            <defs>
              <linearGradient id={`gradient-${field}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={color} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis dataKey="time" hide={true} />
            <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} axisLine={false} domain={['auto', 'auto']} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1a1f26', border: 'none', borderRadius: '8px', color: '#fff' }}
              itemStyle={{ color: color }}
            />
            
            <Area 
              type="monotone" 
              dataKey="value" 
              stroke={color} 
              strokeWidth={2}
              fillOpacity={1} 
              fill={`url(#gradient-${field})`} 
              animationDuration={1000}
            />

            {anomaly && (
              <ReferenceDot 
                x={anomaly.x} 
                y={anomaly.y} 
                r={6} 
                fill="#f43f5e" 
                stroke="#fff" 
                strokeWidth={2}
              >
                <Label 
                  value={anomaly.message} 
                  position="top" 
                  fill="#f43f5e" 
                  fontSize={10} 
                  fontWeight="bold"
                  offset={10}
                />
              </ReferenceDot>
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default TelemetryChart;
