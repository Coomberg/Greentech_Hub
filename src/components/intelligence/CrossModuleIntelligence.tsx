import React from 'react'
import { GitBranch, ArrowRight, Zap, Landmark, Factory, Scale, Database, LayoutDashboard, AlertTriangle, CheckCircle2, Clock, Radio, Brain, Box, Building2, Shield, GraduationCap } from 'lucide-react'
import ModuleHeader from '../hub/ModuleHeader'
import { CROSS_MODULE_EVENTS } from '../../data/regionalProjects'
import { ModuleId } from '../../types'

const moduleConfig: Record<string, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  dashboard: { label: 'Dashboard', color: 'text-emerald-400', bg: 'bg-emerald-500/20', icon: <LayoutDashboard size={14} /> },
  telemetry: { label: 'Telemetry', color: 'text-teal-400', bg: 'bg-teal-500/20', icon: <Radio size={14} /> },
  'climate-intelligence': { label: 'Climate AI', color: 'text-indigo-400', bg: 'bg-indigo-500/20', icon: <Brain size={14} /> },
  'digital-twin': { label: 'Digital Twin', color: 'text-sky-400', bg: 'bg-sky-500/20', icon: <Box size={14} /> },
  bankability: { label: 'Bankability', color: 'text-green-400', bg: 'bg-green-500/20', icon: <Landmark size={14} /> },
  grid: { label: 'Grid & BESS', color: 'text-yellow-400', bg: 'bg-yellow-500/20', icon: <Zap size={14} /> },
  neyped: { label: 'NEYPED', color: 'text-amber-400', bg: 'bg-amber-500/20', icon: <Building2 size={14} /> },
  'hydrogen-dlt': { label: 'Green H2', color: 'text-emerald-400', bg: 'bg-emerald-500/20', icon: <Shield size={14} /> },
  supplychain: { label: 'Supply Chain', color: 'text-cyan-400', bg: 'bg-cyan-500/20', icon: <Factory size={14} /> },
  policy: { label: 'Policy Nav', color: 'text-orange-400', bg: 'bg-orange-500/20', icon: <Scale size={14} /> },
  'just-transition': { label: 'Transition', color: 'text-lime-400', bg: 'bg-lime-500/20', icon: <GraduationCap size={14} /> },
  'api-fabric': { label: 'API Fabric', color: 'text-purple-400', bg: 'bg-purple-500/20', icon: <Database size={14} /> },
}

const DATA_FLOWS = [
  { from: 'telemetry', to: 'digital-twin', label: 'Real-time consumption and environmental data to simulation engine', active: true },
  { from: 'telemetry', to: 'neyped', label: 'Building baselines and audit data for grant applications', active: true },
  { from: 'climate-intelligence', to: 'neyped', label: 'Normalised ESG data to strategic planner', active: true },
  { from: 'climate-intelligence', to: 'bankability', label: 'Disclosure quality scores and Scope 3 data', active: true },
  { from: 'digital-twin', to: 'neyped', label: 'Retrofit simulation results for funding business cases', active: true },
  { from: 'grid', to: 'hydrogen-dlt', label: 'Grid status triggers green hydrogen production', active: true },
  { from: 'hydrogen-dlt', to: 'grid', label: 'Electrolyser demand for grid flexibility', active: true },
  { from: 'api-fabric', to: 'grid', label: 'Grid frequency, BM prices, connection queues', active: true },
  { from: 'api-fabric', to: 'bankability', label: 'Weather data, carbon prices, wholesale prices', active: true },
  { from: 'grid', to: 'bankability', label: 'Curtailment risk, grid connection feasibility', active: true },
  { from: 'policy', to: 'bankability', label: 'Incentive eligibility, IRR uplift estimates', active: true },
  { from: 'supplychain', to: 'policy', label: 'FEOC/PFE supply chain data for compliance', active: true },
  { from: 'neyped', to: 'just-transition', label: 'Project pipeline to skills curriculum alignment', active: true },
  { from: 'just-transition', to: 'dashboard', label: 'Workforce forecasts and skills gap metrics', active: true },
  { from: 'bankability', to: 'dashboard', label: 'Bankability scores, financial metrics', active: true },
]

interface Props {
  onNavigate: (module: ModuleId) => void
}

export default function CrossModuleIntelligence({ onNavigate }: Props) {
  return (
    <div className="p-6">
      <ModuleHeader
        title="Cross-Module Intelligence"
        subtitle="Real-time data flow and event propagation between intelligence modules"
        icon={<GitBranch size={22} className="text-rose-400" />}
        accentColor="bg-rose-500/20"
        statusLabel="MONITORING"
        statusColor="bg-rose-500"
      />

      {/* Architecture Diagram */}
      <div className="module-card rounded-xl p-6 mb-6">
        <h3 className="text-white/70 text-sm font-semibold mb-6">Hub Architecture — Data Flow Map</h3>
        <div className="relative">
          {/* Central Hub */}
          <div className="flex justify-center mb-8">
            <div className="w-40 h-20 rounded-2xl bg-gradient-to-br from-green-500/20 to-teal-500/20 border border-green-500/30 flex flex-col items-center justify-center glow-green">
              <span className="text-green-400 text-xs font-bold">NE-CEIH</span>
              <span className="text-white/30 text-[9px]">Intelligence Hub</span>
            </div>
          </div>

          {/* Module Ring */}
          <div className="grid grid-cols-6 gap-3 mb-8">
            {(['telemetry', 'climate-intelligence', 'digital-twin', 'bankability', 'grid', 'neyped', 'hydrogen-dlt', 'supplychain', 'policy', 'just-transition', 'api-fabric'] as ModuleId[]).map((modId) => {
              const config = moduleConfig[modId]
              return (
                <button
                  key={modId}
                  onClick={() => onNavigate(modId)}
                  className={`${config.bg} border border-white/10 rounded-xl p-4 text-center hover:border-white/20 transition-all cursor-pointer`}
                >
                  <div className={`${config.color} flex justify-center mb-2`}>{config.icon}</div>
                  <p className={`${config.color} text-xs font-semibold`}>{config.label}</p>
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block mt-2 pulse-dot" />
                </button>
              )
            })}
          </div>

          {/* Data Flow Lines */}
          <div className="space-y-1.5">
            {DATA_FLOWS.map((flow, i) => {
              const fromConfig = moduleConfig[flow.from]
              const toConfig = moduleConfig[flow.to]
              return (
                <div key={i} className="flex items-center gap-3 p-2 rounded-lg bg-white/2 hover:bg-white/4 transition-colors">
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${fromConfig.bg} ${fromConfig.color} w-24 text-center`}>
                    {fromConfig.label}
                  </span>
                  <ArrowRight size={12} className="text-white/20 flex-shrink-0" />
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${toConfig.bg} ${toConfig.color} w-24 text-center`}>
                    {toConfig.label}
                  </span>
                  <span className="text-white/30 text-[10px] flex-1">{flow.label}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 pulse-dot flex-shrink-0" />
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Event Log */}
      <div className="module-card rounded-xl p-5">
        <h3 className="text-white/70 text-sm font-semibold mb-4">Cross-Module Event Log</h3>
        <div className="space-y-3">
          {CROSS_MODULE_EVENTS.map((event) => {
            const sourceConfig = moduleConfig[event.sourceModule]
            const targetConfig = moduleConfig[event.targetModule]
            return (
              <div key={event.id} className="p-4 rounded-lg bg-white/3 border border-white/5">
                <div className="flex items-center gap-3 mb-2">
                  <div className="flex items-center gap-1">
                    <Clock size={10} className="text-white/30" />
                    <span className="text-white/30 text-[10px] font-mono">{event.timestamp}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${sourceConfig.bg} ${sourceConfig.color}`}>
                      {sourceConfig.label}
                    </span>
                    <ArrowRight size={10} className="text-white/20" />
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${targetConfig.bg} ${targetConfig.color}`}>
                      {targetConfig.label}
                    </span>
                  </div>
                  <span className="text-white/50 text-xs font-medium">{event.eventType}</span>
                </div>
                <p className="text-white/60 text-sm">{event.description}</p>
                <div className="flex items-start gap-2 mt-2 p-2 rounded bg-white/3">
                  <AlertTriangle size={12} className="text-yellow-400/70 flex-shrink-0 mt-0.5" />
                  <p className="text-white/40 text-[10px] leading-relaxed">{event.impact}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
