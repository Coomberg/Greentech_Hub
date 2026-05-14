import React, { useState } from 'react'
import { Radio, AlertTriangle, CheckCircle2, WifiOff, Activity, Thermometer, Wind, Droplets, Gauge } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area } from 'recharts'
import ModuleHeader from '../../hub/ModuleHeader'
import { TELEMETRY_SENSORS, BUILDING_ASSETS } from '../../../data/hubModuleData'

const ENERGY_TIMELINE = Array.from({ length: 24 }, (_, i) => ({
  hour: `${String(i).padStart(2, '0')}:00`,
  electricity: 280 + Math.sin(i / 4) * 120 + (i >= 7 && i <= 18 ? 140 : 0),
  gas: 180 + (i >= 5 && i <= 9 ? 120 : i >= 16 && i <= 20 ? 80 : 20),
  water: 12 + (i >= 7 && i <= 17 ? 8 : 2) + Math.random() * 3,
}))

const ENVIRONMENTAL_TIMELINE = Array.from({ length: 12 }, (_, i) => ({
  time: `${String(8 + i).padStart(2, '0')}:00`,
  co2: 420 + Math.sin(i / 3) * 280 + (i >= 2 && i <= 8 ? 200 : 0),
  humidity: 42 + Math.sin(i / 4) * 12,
  temp: 20.5 + Math.sin(i / 5) * 2.4,
  pm25: 8 + Math.random() * 12,
}))

const categoryIcons: Record<string, React.ReactNode> = {
  'sub-metering': <Gauge size={14} />,
  'air-quality': <Wind size={14} />,
  'predictive': <Activity size={14} />,
  'compliance': <Thermometer size={14} />,
}

const categoryColors: Record<string, string> = {
  'sub-metering': 'text-blue-400 bg-blue-500/20',
  'air-quality': 'text-green-400 bg-green-500/20',
  'predictive': 'text-orange-400 bg-orange-500/20',
  'compliance': 'text-purple-400 bg-purple-500/20',
}

const statusConfig: Record<string, { color: string; icon: React.ReactNode }> = {
  online: { color: 'text-green-400', icon: <CheckCircle2 size={12} /> },
  warning: { color: 'text-yellow-400', icon: <AlertTriangle size={12} /> },
  offline: { color: 'text-red-400', icon: <WifiOff size={12} /> },
}

export default function TelemetryModule() {
  const [selectedBuilding, setSelectedBuilding] = useState('bldg-001')
  const building = BUILDING_ASSETS.find(b => b.id === selectedBuilding)
  const sensors = TELEMETRY_SENSORS.filter(s => {
    if (selectedBuilding === 'bldg-001') return s.building === 'Darlington Memorial Hospital'
    if (selectedBuilding === 'bldg-002') return s.building === 'Etc. College — Middlesbrough'
    if (selectedBuilding === 'bldg-003') return s.building === 'Darlington Town Hall'
    if (selectedBuilding === 'bldg-004') return s.building === 'Redcar Leisure Centre'
    return false
  })
  const onlineSensors = TELEMETRY_SENSORS.filter(s => s.status === 'online').length
  const warningSensors = TELEMETRY_SENSORS.filter(s => s.status === 'warning').length
  const totalSensorsDeployed = BUILDING_ASSETS.reduce((s, b) => s + b.sensorsDeployed, 0)

  return (
    <div className="p-6">
      <ModuleHeader
        title="Real-Time Telemetry — Neronis\u00ae Protocol"
        subtitle="Level 1 Processing — High-resolution IoT ingestion, sub-metering, environmental sensing"
        icon={<Radio size={22} className="text-teal-400" />}
        accentColor="bg-teal-500/20"
      />

      {/* KPIs */}
      <div className="grid grid-cols-6 gap-3 mb-6">
        {[
          { label: 'Buildings Monitored', value: BUILDING_ASSETS.length.toString(), sub: 'NHS, LA, College', color: 'border-teal-500' },
          { label: 'Sensors Deployed', value: totalSensorsDeployed.toString(), sub: 'Across all assets', color: 'border-blue-500' },
          { label: 'Online', value: onlineSensors.toString(), sub: `${warningSensors} warnings`, color: 'border-green-500' },
          { label: 'Baselines Set', value: `${BUILDING_ASSETS.filter(b => b.baselineEstablished).length}/${BUILDING_ASSETS.length}`, sub: 'For ROI tracking', color: 'border-purple-500' },
          { label: 'Active Alerts', value: BUILDING_ASSETS.reduce((s, b) => s + b.alertsActive, 0).toString(), sub: 'Requires attention', color: 'border-orange-500' },
          { label: 'Data Points/Day', value: '842K', sub: 'Normalised telemetry', color: 'border-cyan-500' },
        ].map((kpi) => (
          <div key={kpi.label} className={`metric-card p-3 border-l-2 ${kpi.color}`}>
            <p className="text-white/40 text-[10px] font-medium uppercase tracking-wider">{kpi.label}</p>
            <p className="text-white text-lg font-bold mt-1">{kpi.value}</p>
            <p className="text-white/30 text-[10px] mt-1">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Building Selector */}
      <div className="flex items-center gap-3 mb-6">
        <select
          value={selectedBuilding}
          onChange={(e) => setSelectedBuilding(e.target.value)}
          className="bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:border-teal-500/50"
        >
          {BUILDING_ASSETS.map(b => (
            <option key={b.id} value={b.id} className="bg-slate-800">{b.name}</option>
          ))}
        </select>
        {building && (
          <div className="flex items-center gap-4 text-xs text-white/40">
            <span>{building.sensorsDeployed} sensors</span>
            <span>{building.energyConsumption.toLocaleString()} MWh/yr</span>
            <span className={building.baselineEstablished ? 'text-green-400' : 'text-yellow-400'}>
              {building.baselineEstablished ? 'Baseline established' : 'Baseline pending'}
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        {/* Energy Consumption Timeline */}
        <div className="module-card rounded-xl p-5">
          <h3 className="text-white/70 text-sm font-semibold mb-4">24hr Energy Consumption (kW / m3/hr)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={ENERGY_TIMELINE}>
              <XAxis dataKey="hour" tick={{ fill: '#94A3B8', fontSize: 9 }} interval={3} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
              <Area type="monotone" dataKey="electricity" fill="#3B82F620" stroke="#3B82F6" name="Electricity (kW)" />
              <Area type="monotone" dataKey="gas" fill="#F59E0B20" stroke="#F59E0B" name="Gas (kW equiv)" />
              <Area type="monotone" dataKey="water" fill="#06B6D420" stroke="#06B6D4" name="Water (m3/hr)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Environmental Quality */}
        <div className="module-card rounded-xl p-5">
          <h3 className="text-white/70 text-sm font-semibold mb-4">Indoor Environmental Quality (IEQ)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={ENVIRONMENTAL_TIMELINE}>
              <XAxis dataKey="time" tick={{ fill: '#94A3B8', fontSize: 9 }} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
              <Line type="monotone" dataKey="co2" stroke="#EF4444" name="CO2 (ppm)" dot={false} />
              <Line type="monotone" dataKey="humidity" stroke="#3B82F6" name="Humidity (%)" dot={false} />
              <Line type="monotone" dataKey="pm25" stroke="#8B5CF6" name="PM2.5 (ug/m3)" dot={false} />
            </LineChart>
          </ResponsiveContainer>
          <div className="flex items-center gap-4 mt-2 text-[10px] text-white/30">
            <span>CO2 threshold: 1000ppm</span>
            <span>Humidity target: 40-60%</span>
            <span>PM2.5 limit: 25 ug/m3</span>
          </div>
        </div>
      </div>

      {/* Sensor Grid */}
      <div className="module-card rounded-xl p-5 mb-6">
        <h3 className="text-white/70 text-sm font-semibold mb-4">Live Sensor Readings</h3>
        <div className="grid grid-cols-2 gap-3">
          {sensors.map((sensor) => {
            const status = statusConfig[sensor.status]
            const catColor = categoryColors[sensor.category]
            const isInRange = sensor.value >= sensor.threshold.min && sensor.value <= sensor.threshold.max
            const pct = Math.min(100, ((sensor.value - sensor.threshold.min) / (sensor.threshold.max - sensor.threshold.min)) * 100)
            return (
              <div key={sensor.id} className={`p-3 rounded-lg bg-white/3 border border-white/5 ${sensor.status === 'warning' ? 'border-yellow-500/30' : ''}`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${catColor}`}>
                      {sensor.category.toUpperCase().replace('-', ' ')}
                    </span>
                    <span className={`flex items-center gap-1 text-[10px] ${status.color}`}>
                      {status.icon} {sensor.status}
                    </span>
                  </div>
                  <span className="text-white/25 text-[10px] font-mono">{sensor.lastReading}</span>
                </div>
                <p className="text-white text-sm font-semibold mb-1">{sensor.name}</p>
                <p className="text-white/30 text-[10px] mb-2">{sensor.location}</p>
                <div className="flex items-center justify-between">
                  <span className={`text-lg font-bold font-mono ${isInRange ? 'text-green-400' : 'text-yellow-400'}`}>
                    {sensor.value} <span className="text-xs text-white/30">{sensor.unit}</span>
                  </span>
                  <div className="w-24">
                    <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${isInRange ? 'bg-green-500' : 'bg-yellow-500'}`}
                        style={{ width: `${Math.max(2, Math.min(100, pct))}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[8px] text-white/20 mt-0.5">
                      <span>{sensor.threshold.min}</span>
                      <span>{sensor.threshold.max} {sensor.unit}</span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Building Asset Table */}
      <div className="module-card rounded-xl p-5 mb-6">
        <h3 className="text-white/70 text-sm font-semibold mb-4">Monitored Building Assets</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/8">
              {['Building', 'Type', 'Location', 'Sensors', 'Energy (MWh/yr)', 'Baseline', 'ROI Tracked', 'Alerts'].map(h => (
                <th key={h} className="text-left text-white/40 text-xs font-medium py-2 px-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {BUILDING_ASSETS.map((asset) => (
              <tr key={asset.id} className="border-b border-white/4 hover:bg-white/3 transition-colors cursor-pointer"
                onClick={() => setSelectedBuilding(asset.id)}>
                <td className="py-3 px-3 text-white font-medium">{asset.name}</td>
                <td className="py-3 px-3">
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-teal-500/20 text-teal-400">
                    {asset.type.toUpperCase().replace('-', ' ')}
                  </span>
                </td>
                <td className="py-3 px-3 text-white/50 text-xs">{asset.location}</td>
                <td className="py-3 px-3 text-white/60 font-mono text-xs">{asset.sensorsDeployed}</td>
                <td className="py-3 px-3 text-white/60 font-mono text-xs">{asset.energyConsumption.toLocaleString()}</td>
                <td className="py-3 px-3">
                  {asset.baselineEstablished
                    ? <CheckCircle2 size={14} className="text-green-400" />
                    : <span className="text-white/25 text-xs">Pending</span>
                  }
                </td>
                <td className="py-3 px-3">
                  {asset.roiTracked
                    ? <CheckCircle2 size={14} className="text-green-400" />
                    : <span className="text-white/25 text-xs">No</span>
                  }
                </td>
                <td className="py-3 px-3">
                  {asset.alertsActive > 0
                    ? <span className="text-yellow-400 font-mono font-bold text-xs">{asset.alertsActive}</span>
                    : <span className="text-green-400/50 text-xs">Clear</span>
                  }
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Scientific Rationale */}
      <div className="module-card rounded-xl p-4">
        <h4 className="text-white/50 text-xs font-semibold uppercase tracking-wider mb-3">Neronis\u00ae Protocol — Scientific Basis</h4>
        <div className="grid grid-cols-4 gap-4 text-[10px]">
          {[
            { cat: 'Sub-metering', detail: 'Phase-level monitoring identifies asset-specific waste invisible in headline billing data.' },
            { cat: 'Air Quality', detail: 'CO2, humidity, PM2.5 sensing correlates with occupant wellbeing. Humans spend 90% of time indoors.' },
            { cat: 'Predictive', detail: 'Vibration and harmonic analysis enables preventative maintenance, reducing emergency downtime.' },
            { cat: 'Compliance', detail: 'Automated Legionella temperature logging and leak detection for regulatory reporting.' },
          ].map(r => (
            <div key={r.cat} className="p-2 bg-teal-500/10 rounded-lg">
              <p className="text-teal-400/80 font-medium mb-1">{r.cat}</p>
              <p className="text-white/40 leading-relaxed">{r.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
