import React, { useState } from 'react'
import { Box, Activity, Cpu, TrendingUp, Zap, Sun, Thermometer } from 'lucide-react'
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, ComposedChart } from 'recharts'
import ModuleHeader from '../../hub/ModuleHeader'
import { DIGITAL_TWIN_MODELS, LOAD_FORECAST_24H, RETROFIT_SCENARIOS } from '../../../data/hubModuleData'

const SOLAR_BESS_SIM = Array.from({ length: 24 }, (_, i) => {
  const solarGen = i >= 6 && i <= 19 ? Math.sin((i - 6) / 13 * Math.PI) * 145 : 0
  const demand = 60 + (i >= 7 && i <= 18 ? 80 : 20) + Math.sin(i / 3) * 15
  const bessCharge = solarGen > demand ? Math.min(solarGen - demand, 50) : 0
  const bessDischarge = solarGen < demand && i >= 17 ? Math.min(demand - solarGen, 40) : 0
  const soc = 20 + (i >= 8 && i <= 16 ? (i - 8) * 8 : i > 16 ? Math.max(20, 84 - (i - 16) * 12) : 20)
  return {
    hour: `${String(i).padStart(2, '0')}:00`,
    solarGen: Math.round(solarGen),
    demand: Math.round(demand),
    bessCharge: Math.round(bessCharge),
    bessDischarge: Math.round(bessDischarge),
    soc: Math.min(100, Math.max(0, Math.round(soc))),
  }
})

const LAEP_ZONES = [
  { zone: 'Darlington Town', evChargers: 24, heatNetwork: 'Active', solarViability: 72, score: 84 },
  { zone: 'Teesworks Industrial', evChargers: 8, heatNetwork: 'Planned', solarViability: 88, score: 91 },
  { zone: 'Redcar Coastal', evChargers: 12, heatNetwork: 'Feasibility', solarViability: 65, score: 68 },
  { zone: 'Middlesbrough Central', evChargers: 18, heatNetwork: 'Active', solarViability: 58, score: 76 },
  { zone: 'County Durham Rural', evChargers: 6, heatNetwork: 'None', solarViability: 82, score: 62 },
  { zone: 'Stockton Riverside', evChargers: 14, heatNetwork: 'Planned', solarViability: 70, score: 72 },
]

const statusColors: Record<string, string> = {
  active: 'text-green-400 bg-green-500/20',
  calibrating: 'text-yellow-400 bg-yellow-500/20',
  pending: 'text-white/40 bg-white/10',
}

export default function DigitalTwinModule() {
  const [selectedModel, setSelectedModel] = useState('dt-001')
  const model = DIGITAL_TWIN_MODELS.find(m => m.id === selectedModel)

  return (
    <div className="p-6">
      <ModuleHeader
        title="Digital Twin & Predictive Modelling"
        subtitle="Level 3 Processing — Dynamic load forecasting, retrofit simulation, spatial-temporal LAEP"
        icon={<Box size={22} className="text-sky-400" />}
        accentColor="bg-sky-500/20"
      />

      {/* Twin Model Selector Cards */}
      <div className="grid grid-cols-5 gap-3 mb-6">
        {DIGITAL_TWIN_MODELS.map((dt) => {
          const isSelected = dt.id === selectedModel
          return (
            <button
              key={dt.id}
              onClick={() => setSelectedModel(dt.id)}
              className={`module-card rounded-xl p-4 text-left transition-all ${isSelected ? 'border-sky-500/40 bg-sky-500/5' : ''}`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${statusColors[dt.status]}`}>
                  {dt.status.toUpperCase()}
                </span>
                <Cpu size={12} className={isSelected ? 'text-sky-400' : 'text-white/20'} />
              </div>
              <p className="text-white text-xs font-semibold leading-tight mb-1">{dt.name.split(' — ')[0]}</p>
              <p className="text-white/30 text-[10px]">{dt.location}</p>
              <div className="mt-2 flex items-center justify-between text-[10px]">
                <span className="text-white/40">Accuracy</span>
                <span className={`font-mono font-bold ${dt.predictionAccuracy >= 90 ? 'text-green-400' : 'text-yellow-400'}`}>
                  {dt.predictionAccuracy}%
                </span>
              </div>
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-white/40">Scenarios</span>
                <span className="text-white/60 font-mono">{dt.scenariosRun}</span>
              </div>
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        {/* 24hr Load Forecast */}
        <div className="module-card rounded-xl p-5">
          <h3 className="text-white/70 text-sm font-semibold mb-1">24hr Load Forecast — Darlington Memorial Hospital</h3>
          <p className="text-white/30 text-[10px] mb-4">L(t) = L_base + L_occ(t) x P(t) + L_therm x (T_ext - T_int)</p>
          <ResponsiveContainer width="100%" height={220}>
            <ComposedChart data={LOAD_FORECAST_24H}>
              <XAxis dataKey="hour" tick={{ fill: '#94A3B8', fontSize: 9 }} interval={3} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
              <Area type="monotone" dataKey="baseLoad" fill="#3B82F620" stroke="#3B82F6" name="Base Load (kW)" stackId="1" />
              <Area type="monotone" dataKey="occupancyLoad" fill="#16A34A20" stroke="#16A34A" name="Occupancy Load (kW)" stackId="1" />
              <Area type="monotone" dataKey="thermalLoad" fill="#F59E0B20" stroke="#F59E0B" name="Thermal Load (kW)" stackId="1" />
              <Line type="monotone" dataKey="totalPredicted" stroke="#818CF8" strokeWidth={2} strokeDasharray="4 4" name="Predicted Total" dot={false} />
              <Line type="monotone" dataKey="actualLoad" stroke="#EF4444" strokeWidth={2} name="Actual (to now)" dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
          <div className="flex items-center gap-4 mt-2 text-[10px] text-white/30">
            <span>MAPE: 5.8%</span>
            <span>Peak predicted: 14:00 (842 kW)</span>
            <span>Source: AMI + Weather API + Occupancy</span>
          </div>
        </div>

        {/* Solar + BESS Simulation */}
        <div className="module-card rounded-xl p-5">
          <h3 className="text-white/70 text-sm font-semibold mb-1">Byers Gill Solar + BESS Dispatch Simulation</h3>
          <p className="text-white/30 text-[10px] mb-4">180 MW solar / 180 MW BESS — State-of-Charge optimisation</p>
          <ResponsiveContainer width="100%" height={220}>
            <ComposedChart data={SOLAR_BESS_SIM}>
              <XAxis dataKey="hour" tick={{ fill: '#94A3B8', fontSize: 9 }} interval={3} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
              <Area type="monotone" dataKey="solarGen" fill="#F59E0B20" stroke="#F59E0B" name="Solar Generation (MW)" />
              <Line type="monotone" dataKey="demand" stroke="#EF4444" strokeWidth={2} name="Grid Demand (MW)" dot={false} />
              <Bar dataKey="bessCharge" fill="#16A34A60" name="BESS Charge (MW)" />
              <Bar dataKey="bessDischarge" fill="#3B82F660" name="BESS Discharge (MW)" />
              <Line type="monotone" dataKey="soc" stroke="#818CF8" strokeWidth={1.5} strokeDasharray="3 3" name="SoC (%)" dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Retrofit Scenarios */}
      <div className="module-card rounded-xl p-5 mb-6">
        <h3 className="text-white/70 text-sm font-semibold mb-4">Retrofit Scenario Simulation — {model?.name.split(' — ')[0] || 'Darlington Memorial Hospital'}</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/8">
              {['Intervention', 'Annual Saving', 'Cost', 'Payback', 'CO2 Reduction', 'ROI', 'Confidence'].map(h => (
                <th key={h} className="text-left text-white/40 text-xs font-medium py-2 px-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {RETROFIT_SCENARIOS.map((scenario) => (
              <tr key={scenario.id} className="border-b border-white/4 hover:bg-white/3 transition-colors">
                <td className="py-3 px-3">
                  <p className="text-white font-medium text-xs">{scenario.name}</p>
                  <p className="text-white/30 text-[10px]">{scenario.intervention}</p>
                </td>
                <td className="py-3 px-3 text-green-400 font-mono text-xs font-bold">{'\u00a3'}{scenario.estimatedSaving}k/yr</td>
                <td className="py-3 px-3 text-white/60 font-mono text-xs">{'\u00a3'}{scenario.estimatedCost}k</td>
                <td className="py-3 px-3">
                  <span className={`font-mono text-xs font-bold ${scenario.paybackYears <= 5 ? 'text-green-400' : scenario.paybackYears <= 8 ? 'text-yellow-400' : 'text-orange-400'}`}>
                    {scenario.paybackYears} yr
                  </span>
                </td>
                <td className="py-3 px-3 text-cyan-400 font-mono text-xs">{scenario.co2Reduction} tCO2e</td>
                <td className="py-3 px-3">
                  <span className={`font-mono text-xs font-bold ${scenario.roiPercent >= 25 ? 'text-green-400' : 'text-blue-400'}`}>
                    {scenario.roiPercent}%
                  </span>
                </td>
                <td className="py-3 px-3">
                  <div className="flex items-center gap-2">
                    <div className="w-12 h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${scenario.confidence >= 90 ? 'bg-green-500' : scenario.confidence >= 80 ? 'bg-blue-500' : 'bg-yellow-500'}`}
                        style={{ width: `${scenario.confidence}%` }} />
                    </div>
                    <span className="text-white/50 font-mono text-[10px]">{scenario.confidence}%</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-3 pt-3 border-t border-white/8 flex items-center justify-between text-xs text-white/40">
          <span>Total annual saving potential: {'\u00a3'}{RETROFIT_SCENARIOS.reduce((s, r) => s + r.estimatedSaving, 0)}k/yr</span>
          <span>Total CO2 reduction: {RETROFIT_SCENARIOS.reduce((s, r) => s + r.co2Reduction, 0).toLocaleString()} tCO2e/yr</span>
        </div>
      </div>

      {/* LAEP Spatial Planning */}
      <div className="module-card rounded-xl p-5">
        <h3 className="text-white/70 text-sm font-semibold mb-4">Local Area Energy Planning (LAEP) — Spatial-Temporal Model</h3>
        <div className="grid grid-cols-6 gap-3">
          {LAEP_ZONES.map((zone) => (
            <div key={zone.zone} className={`p-3 rounded-lg bg-white/3 border border-white/5`}>
              <p className="text-white text-xs font-semibold mb-2">{zone.zone}</p>
              <div className="space-y-1.5 text-[10px]">
                <div className="flex justify-between">
                  <span className="text-white/40">EV Chargers</span>
                  <span className="text-white/60 font-mono">{zone.evChargers}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/40">Heat Network</span>
                  <span className={`font-mono ${zone.heatNetwork === 'Active' ? 'text-green-400' : zone.heatNetwork === 'Planned' ? 'text-yellow-400' : zone.heatNetwork === 'Feasibility' ? 'text-orange-400' : 'text-white/25'}`}>
                    {zone.heatNetwork}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/40">Solar Viability</span>
                  <span className="text-white/60 font-mono">{zone.solarViability}%</span>
                </div>
                <div className="mt-2 pt-2 border-t border-white/8 flex justify-between">
                  <span className="text-white/40">LAEP Score</span>
                  <span className={`font-mono font-bold ${zone.score >= 80 ? 'text-green-400' : zone.score >= 65 ? 'text-yellow-400' : 'text-orange-400'}`}>
                    {zone.score}/100
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 p-2 bg-sky-500/10 rounded-lg">
          <p className="text-sky-400/80 text-[10px] leading-relaxed">
            LAEP models the geographical and temporal distribution of energy needs across the NE corridor.
            Recommendations include agrivoltaics siting (dual land use for solar + agriculture),
            EV charging hub placement, and heat network extension priorities.
          </p>
        </div>
      </div>
    </div>
  )
}
