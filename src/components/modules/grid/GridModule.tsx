import React, { useState } from 'react'
import { Zap, AlertTriangle, CheckCircle2, Clock, Signal } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts'
import ModuleHeader from '../../hub/ModuleHeader'
import { GRID_NODES } from '../../../data/regionalProjects'

const BESS_REVENUE_DATA = [
  { stream: 'Arbitrage', base: 2.8, his: 2.1 },
  { stream: 'Ancillary', base: 1.4, his: 1.4 },
  { stream: 'Capacity Mkt', base: 1.2, his: 1.2 },
  { stream: 'Flexibility', base: 0.6, his: 0.5 },
  { stream: 'HIS Availability', base: 0, his: 3.2 },
]

const CURTAILMENT_TREND = [
  { month: 'Jan', curtailment: 12, generation: 88 },
  { month: 'Feb', curtailment: 8, generation: 92 },
  { month: 'Mar', curtailment: 15, generation: 85 },
  { month: 'Apr', curtailment: 22, generation: 78 },
  { month: 'May', curtailment: 28, generation: 72 },
  { month: 'Jun', curtailment: 18, generation: 82 },
]

const constraintColors: Record<string, string> = {
  low: 'text-green-400',
  medium: 'text-yellow-400',
  high: 'text-orange-400',
  critical: 'text-red-400',
}

const constraintBg: Record<string, string> = {
  low: 'bg-green-500/20',
  medium: 'bg-yellow-500/20',
  high: 'bg-orange-500/20',
  critical: 'bg-red-500/20',
}

export default function GridModule() {
  const [mode, setMode] = useState<'merchant' | 'his'>('his')

  return (
    <div className="p-6">
      <ModuleHeader
        title="Grid Constraints & BESS Revenue Stacker"
        subtitle="Connection queues, curtailment analysis, and storage revenue optimisation"
        icon={<Zap size={22} className="text-yellow-400" />}
        accentColor="bg-yellow-500/20"
      />

      {/* Grid Node Map */}
      <div className="grid grid-cols-5 gap-3 mb-6">
        {GRID_NODES.map((node) => (
          <div key={node.id} className={`module-card rounded-xl p-4 border-l-2 ${
            node.constraintLevel === 'critical' ? 'border-red-500' :
            node.constraintLevel === 'high' ? 'border-orange-500' :
            node.constraintLevel === 'medium' ? 'border-yellow-500' : 'border-green-500'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <span className={`text-xs font-bold uppercase ${constraintColors[node.constraintLevel]}`}>
                {node.constraintLevel}
              </span>
              <Signal size={12} className={constraintColors[node.constraintLevel]} />
            </div>
            <p className="text-white text-sm font-semibold leading-tight">{node.name}</p>
            <p className="text-white/30 text-[10px] font-mono mt-1">{node.zone}</p>
            <div className="mt-3 space-y-1.5">
              <div className="flex justify-between text-[10px]">
                <span className="text-white/40">Available</span>
                <span className="text-white/70 font-mono">{node.availableCapacity}</span>
              </div>
              <div className="flex justify-between text-[10px]">
                <span className="text-white/40">Queue Depth</span>
                <span className="text-white/70 font-mono">{node.queueDepth} projects</span>
              </div>
              <div className="flex justify-between text-[10px]">
                <span className="text-white/40">Curtailment</span>
                <span className={`font-mono font-bold ${
                  node.curtailmentRisk > 0.3 ? 'text-red-400' :
                  node.curtailmentRisk > 0.15 ? 'text-yellow-400' : 'text-green-400'
                }`}>{(node.curtailmentRisk * 100).toFixed(0)}%</span>
              </div>
              <div className="flex justify-between text-[10px]">
                <span className="text-white/40">Reinforcement</span>
                <span className="text-white/50 font-mono">{node.reinforcementTimeline}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        {/* BESS Revenue Stacker */}
        <div className="module-card rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white/70 text-sm font-semibold">BESS Revenue Stack: Teesworks Alpha (£m/yr)</h3>
            <div className="flex items-center gap-1 bg-white/5 rounded-lg p-0.5">
              <button onClick={() => setMode('merchant')} className={`px-3 py-1 rounded text-[10px] font-medium transition ${mode === 'merchant' ? 'bg-white/10 text-white' : 'text-white/40'}`}>
                Merchant
              </button>
              <button onClick={() => setMode('his')} className={`px-3 py-1 rounded text-[10px] font-medium transition ${mode === 'his' ? 'bg-green-500/20 text-green-400' : 'text-white/40'}`}>
                HIS Hybrid
              </button>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={BESS_REVENUE_DATA} layout="vertical">
              <XAxis type="number" tick={{ fill: '#94A3B8', fontSize: 10 }} domain={[0, 4]} />
              <YAxis type="category" dataKey="stream" tick={{ fill: '#94A3B8', fontSize: 10 }} width={100} />
              <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
              <Bar dataKey={mode === 'his' ? 'his' : 'base'} fill={mode === 'his' ? '#16A34A' : '#3B82F6'} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/8">
            <span className="text-white/40 text-xs">Total Annual Revenue</span>
            <span className="text-white font-bold font-mono">
              £{mode === 'his' ? '8.4' : '6.0'}m/yr
            </span>
          </div>
          {mode === 'his' && (
            <div className="mt-2 p-2 bg-green-500/10 rounded-lg">
              <p className="text-green-400/80 text-[10px]">
                HIS Hybrid: 25% SoC reserve for data centre, £5.20/kW/month availability fee (CPI-linked).
                Merchant revenue on 75% SoC via Balancing Mechanism.
              </p>
            </div>
          )}
        </div>

        {/* Curtailment Trend */}
        <div className="module-card rounded-xl p-5">
          <h3 className="text-white/70 text-sm font-semibold mb-4">NE Region Curtailment Trend (% of Generation)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={CURTAILMENT_TREND}>
              <XAxis dataKey="month" tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} domain={[0, 100]} />
              <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
              <Bar dataKey="generation" fill="#16A34A40" radius={[4, 4, 0, 0]} name="Delivered %" stackId="a" />
              <Bar dataKey="curtailment" fill="#EF444440" radius={[4, 4, 0, 0]} name="Curtailed %" stackId="a" />
            </BarChart>
          </ResponsiveContainer>
          <div className="flex items-center gap-4 mt-3 pt-3 border-t border-white/8 text-[10px]">
            <span className="text-white/40">BSUoS: £14.21/MWh (Apr-Sep 2026)</span>
            <span className="text-white/40">Source: NESO ETYS 2024</span>
          </div>
        </div>
      </div>

      {/* Data Source Footer */}
      <div className="module-card rounded-xl p-4">
        <h4 className="text-white/50 text-xs font-semibold uppercase tracking-wider mb-3">Feeds from Data API Fabric</h4>
        <div className="flex items-center gap-6 text-[10px]">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
            <span className="text-white/40">NESO Grid Frequency — 2s ago</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
            <span className="text-white/40">Elexon BM Prices — 30s ago</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
            <span className="text-white/40">UKPN NODD Queue — 1h ago</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
            <span className="text-white/40">BSUoS Tariff — 2h ago (delayed)</span>
          </div>
        </div>
      </div>
    </div>
  )
}
