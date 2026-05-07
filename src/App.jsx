import React from 'react';
import { useTelemetry } from './hooks/useTelemetry';
import SensorCard from './components/SensorCard';
import TelemetryChart from './components/TelemetryChart';
import AlertPanel from './components/AlertPanel';
import { Database, Zap, Thermometer, Droplets, Gauge, AlertOctagon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function App() {
  const { data, alerts, notifications, status, getStatus, config } = useTelemetry();

  return (
    <div className="min-h-screen p-8 text-white">
      {/* Notification Overlay */}
      <div style={{ position: 'fixed', bottom: '32px', right: '32px', zIndex: 1000, display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <AnimatePresence>
          {notifications.map((n) => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, x: 100, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 100, scale: 0.9 }}
              className="glass-card"
              style={{ 
                padding: '16px 24px', 
                background: 'rgba(220, 38, 38, 0.9)', 
                borderLeft: '4px solid #fff',
                minWidth: '300px',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)'
              }}
            >
              <div className="flex-row" style={{ gap: '12px' }}>
                <AlertOctagon size={24} />
                <div className="flex-col">
                  <div style={{ fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', opacity: 0.8 }}>Critical Sensor Alert</div>
                  <div style={{ fontWeight: '800', fontSize: '14px' }}>{n.message}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Header */}
      <header className="dashboard-container mb-10 flex-between">
        <div className="flex-col">
          <div className="flex-row gap-2 mb-2">
            <div className={`w-2 h-2 rounded-full ${status === 'online' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} style={{ width: '8px', height: '8px', borderRadius: '50%' }} />
            <span style={{ fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.2em', color: status === 'online' ? '#34d399' : '#fbbf24' }}>
              {status === 'online' ? 'Active Data Stream' : 'System Idle - Waiting for ESP32'}
            </span>
          </div>
          <h1 className="text-4xl font-black text-white leading-tight">
            Electrolyser <span className="text-gradient">Insights</span>
          </h1>
        </div>
        
        <div style={{ display: 'flex', gap: '24px' }}>
          <div className="glass-card px-4 py-2 flex-col items-end" style={{ padding: '8px 16px', alignItems: 'flex-end' }}>
            <div style={{ fontSize: '9px', fontWeight: 'bold', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Stack Power</div>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#22d3ee' }}>
              {((data.voltage?.value || 0) * (data.current?.value || 0)).toFixed(1)} <span style={{ fontSize: '12px', fontWeight: 'normal', opacity: 0.5 }}>W</span>
            </div>
          </div>
          <div className="glass-card px-4 py-2 flex-col items-end" style={{ padding: '8px 16px', alignItems: 'flex-end', borderColor: 'rgba(16, 185, 129, 0.2)' }}>
            <div style={{ fontSize: '9px', fontWeight: 'bold', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>DB Connection</div>
            <div style={{ fontSize: '12px', fontFamily: 'monospace', color: '#34d399', marginTop: '4px' }}>SECURE</div>
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <main className="dashboard-container">
        
        {/* Sensor Cards - Side by Side Grid */}
        <section className="sensor-grid">
          <SensorCard 
            title="Temperature" 
            value={data.temperature?.value} 
            unit="°C" 
            status={getStatus('temperature', data.temperature?.value)}
            min={config.temperature.min}
            max={config.temperature.max}
          />
          <SensorCard 
            title="Cell Voltage" 
            value={data.voltage?.value} 
            unit="V" 
            status={getStatus('voltage', data.voltage?.value)}
            min={config.voltage.min}
            max={config.voltage.max}
          />
          <SensorCard 
            title="Stack Current" 
            value={data.current?.value} 
            unit="A" 
            status={getStatus('current', data.current?.value)}
            min={config.current.min}
            max={config.current.max}
          />
          <SensorCard 
            title="Water Flow" 
            value={data.water_flow?.value || 0} 
            unit="LPM" 
            status={getStatus('water_flow', data.water_flow?.value)}
            min={config.water_flow.min}
            max={config.water_flow.max}
          />
          <SensorCard 
            title="Internal Pressure" 
            value={data.pressure?.value || 0} 
            unit="atm" 
            status={getStatus('pressure', data.pressure?.value)}
            min={config.pressure.min}
            max={config.pressure.max}
          />
        </section>

        {/* Charts & Alerts Grid */}
        <div className="analysis-grid">
          {/* Analysis Charts */}
          <div className="charts-grid">
            <TelemetryChart title="Thermal Analysis" field="temperature" color="#f43f5e" />
            <TelemetryChart title="Voltage Stability" field="voltage" color="#0ea5e9" />
            <TelemetryChart title="Current Analysis" field="current" color="#fbbf24" />
            <TelemetryChart title="Pressure Dynamics" field="pressure" color="#a855f7" />
          </div>

          {/* Alert Log Sidebar */}
          <div className="flex-col">
            <AlertPanel alerts={alerts} />
          </div>
        </div>
      </main>

      <footer className="max-w-[1400px] mx-auto mt-12 py-8 border-t border-white/5 flex justify-between items-center text-white/20 text-[10px] font-bold uppercase tracking-[0.2em]">
        <span>Electrolyser Telemetry V1.0</span>
        <span>Secure InfluxDB v2 Protocol</span>
      </footer>
    </div>
  );
}

export default App;
