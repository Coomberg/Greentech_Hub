import React from 'react'
import {
  LayoutDashboard,
  Landmark,
  Zap,
  Factory,
  Scale,
  Database,
  GitBranch,
  Leaf,
  Radio,
  Brain,
  Box,
  Building2,
  Shield,
  GraduationCap,
} from 'lucide-react'
import { ModuleId } from '../../types'

interface SidebarProps {
  activeModule: ModuleId
  onNavigate: (module: ModuleId) => void
}

interface NavItem {
  id: ModuleId
  label: string
  shortLabel: string
  icon: React.ReactNode
  color: string
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Regional Dashboard', shortLabel: 'Dashboard', icon: <LayoutDashboard size={18} />, color: 'text-emerald-400' },
  { id: 'telemetry', label: 'Telemetry — Neronis\u00ae', shortLabel: 'Telemetry', icon: <Radio size={18} />, color: 'text-teal-400' },
  { id: 'climate-intelligence', label: 'Climate Intelligence', shortLabel: 'Climate AI', icon: <Brain size={18} />, color: 'text-indigo-400' },
  { id: 'digital-twin', label: 'Digital Twin & Forecast', shortLabel: 'Digital Twin', icon: <Box size={18} />, color: 'text-sky-400' },
  { id: 'bankability', label: 'Bankability Studio', shortLabel: 'Bankability', icon: <Landmark size={18} />, color: 'text-green-400' },
  { id: 'grid', label: 'Grid & BESS Stacker', shortLabel: 'Grid & BESS', icon: <Zap size={18} />, color: 'text-yellow-400' },
  { id: 'neyped', label: 'NEYPED Public Estate', shortLabel: 'NEYPED', icon: <Building2 size={18} />, color: 'text-amber-400' },
  { id: 'hydrogen-dlt', label: 'Green H2 Certifier', shortLabel: 'Hydrogen DLT', icon: <Shield size={18} />, color: 'text-emerald-400' },
  { id: 'supplychain', label: 'Supply-Chain Cockpit', shortLabel: 'Supply Chain', icon: <Factory size={18} />, color: 'text-cyan-400' },
  { id: 'policy', label: 'Policy Navigator', shortLabel: 'Policy', icon: <Scale size={18} />, color: 'text-orange-400' },
  { id: 'just-transition', label: 'Just Transition', shortLabel: 'Transition', icon: <GraduationCap size={18} />, color: 'text-lime-400' },
  { id: 'api-fabric', label: 'Data API Fabric', shortLabel: 'API Fabric', icon: <Database size={18} />, color: 'text-purple-400' },
  { id: 'intelligence', label: 'Cross-Module Intelligence', shortLabel: 'Intelligence', icon: <GitBranch size={18} />, color: 'text-rose-400' },
]

export default function HubSidebar({ activeModule, onNavigate }: SidebarProps) {
  return (
    <aside className="hub-sidebar flex flex-col w-64 min-h-screen fixed left-0 top-0 z-40 select-none" style={{ boxShadow: '2px 0 24px rgba(0,0,0,0.4)' }}>
      {/* Logo */}
      <div className="px-5 pt-5 pb-4 border-b border-white/8">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-green-500/30 to-teal-500/30 border border-green-400/30 flex items-center justify-center flex-shrink-0 glow-green">
            <Leaf size={18} className="text-green-400" />
          </div>
          <div>
            <p className="text-white text-sm font-bold leading-tight tracking-tight">
              NE Clean Energy
            </p>
            <p className="text-green-400 text-[10px] font-semibold tracking-[0.15em] uppercase leading-tight">
              Intelligence Hub
            </p>
          </div>
        </div>
        <p className="text-white/30 text-[10px] mt-2.5 leading-relaxed font-mono">
          LIPF Regional Proof of Concept
        </p>
      </div>

      {/* Module Navigation */}
      <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
        <p className="text-white/25 text-[10px] font-semibold uppercase tracking-wider px-3 py-2">
          Modules
        </p>
        {NAV_ITEMS.map((item) => {
          const isActive = activeModule === item.id
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-white/10 text-white'
                  : 'text-white/50 hover:text-white/80 hover:bg-white/5'
              }`}
            >
              <span className={isActive ? item.color : 'text-white/35'}>
                {item.icon}
              </span>
              <span className="truncate">{item.label}</span>
              {isActive && (
                <span className={`ml-auto w-1.5 h-1.5 rounded-full bg-green-400 pulse-dot`} />
              )}
            </button>
          )
        })}
      </nav>

      {/* Module Status */}
      <div className="px-4 py-3 border-t border-white/8">
        <div className="flex items-center gap-2 mb-2">
          <span className="w-2 h-2 rounded-full bg-green-500 pulse-dot" />
          <span className="text-white/40 text-[10px]">11 modules active</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-blue-400" />
          <span className="text-white/40 text-[10px]">8 data feeds connected</span>
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 py-3 border-t border-white/8">
        <p className="text-white/20 text-[10px] font-mono">v0.1 — PoC Demo</p>
        <p className="text-white/15 text-[10px] mt-0.5">brilAIante / GIS Innovation Ltd</p>
        <p className="text-white/15 text-[10px]">April 2026</p>
      </div>
    </aside>
  )
}
