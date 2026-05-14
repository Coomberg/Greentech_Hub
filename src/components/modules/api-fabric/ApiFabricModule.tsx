import React from 'react'
import { Database, Wifi, WifiOff, Clock, ArrowRight, Activity } from 'lucide-react'
import ModuleHeader from '../../hub/ModuleHeader'
import { DATA_FEEDS } from '../../../data/regionalProjects'

const MODULE_NAMES: Record<string, string> = {
  bankability: 'Bankability Studio',
  grid: 'Grid & BESS',
  supplychain: 'Supply Chain',
  policy: 'Policy Navigator',
  dashboard: 'Dashboard',
}

const typeColors: Record<string, string> = {
  grid: 'bg-yellow-500/20 text-yellow-400',
  weather: 'bg-blue-500/20 text-blue-400',
  price: 'bg-green-500/20 text-green-400',
  emission: 'bg-purple-500/20 text-purple-400',
  policy: 'bg-orange-500/20 text-orange-400',
}

const statusDot: Record<string, string> = {
  live: 'bg-green-500',
  delayed: 'bg-yellow-500',
  offline: 'bg-red-500',
}

export default function ApiFabricModule() {
  const liveFeeds = DATA_FEEDS.filter(f => f.status === 'live').length
  const totalFeeds = DATA_FEEDS.length

  return (
    <div className="p-6">
      <ModuleHeader
        title="Climate & Energy Data API Fabric"
        subtitle="Unified normalised data backbone powering all intelligence modules"
        icon={<Database size={22} className="text-purple-400" />}
        accentColor="bg-purple-500/20"
      />

      {/* Status KPIs */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Data Feeds', value: `${liveFeeds}/${totalFeeds}`, sub: 'Live / Total', color: 'border-green-500' },
          { label: 'Modules Served', value: '5', sub: 'All modules connected', color: 'border-purple-500' },
          { label: 'API Uptime', value: '99.7%', sub: 'Last 30 days', color: 'border-blue-500' },
          { label: 'Data Points/Day', value: '142K', sub: 'Normalised and indexed', color: 'border-cyan-500' },
        ].map((kpi) => (
          <div key={kpi.label} className={`metric-card p-4 border-l-2 ${kpi.color}`}>
            <p className="text-white/40 text-[10px] font-medium uppercase tracking-wider">{kpi.label}</p>
            <p className="text-white text-2xl font-bold mt-1">{kpi.value}</p>
            <p className="text-white/30 text-[10px] mt-1">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Feed Table */}
      <div className="module-card rounded-xl p-5 mb-6">
        <h3 className="text-white/70 text-sm font-semibold mb-4">Active Data Feeds</h3>
        <div className="space-y-2">
          {DATA_FEEDS.map((feed) => (
            <div key={feed.id} className="flex items-center justify-between p-3 rounded-lg bg-white/3 hover:bg-white/5 transition-colors">
              <div className="flex items-center gap-4">
                <span className={`w-2 h-2 rounded-full ${statusDot[feed.status]} ${feed.status === 'live' ? 'pulse-dot' : ''}`} />
                <div>
                  <p className="text-white text-sm font-medium">{feed.name}</p>
                  <p className="text-white/30 text-xs">{feed.source}</p>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${typeColors[feed.type]}`}>
                  {feed.type.toUpperCase()}
                </span>
                <div className="flex items-center gap-1 text-white/40 text-xs">
                  <Clock size={10} />
                  <span className="font-mono">{feed.lastUpdate}</span>
                </div>
                <span className="text-white/30 text-[10px] font-mono w-20">{feed.frequency}</span>
                <div className="flex items-center gap-1">
                  <ArrowRight size={10} className="text-white/20" />
                  <div className="flex gap-1">
                    {feed.consumedBy.map(mod => (
                      <span key={mod} className="text-[9px] bg-white/5 text-white/40 px-1.5 py-0.5 rounded">
                        {MODULE_NAMES[mod] || mod}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Architecture Diagram */}
      <div className="module-card rounded-xl p-5">
        <h3 className="text-white/70 text-sm font-semibold mb-4">Data Flow Architecture</h3>
        <div className="relative bg-white/2 rounded-lg p-6">
          {/* External Sources */}
          <div className="flex justify-around mb-8">
            {['NESO', 'Elexon', 'Met Office', 'ICE Futures', 'DESNZ', 'NAEI'].map(source => (
              <div key={source} className="text-center">
                <div className="w-16 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-1">
                  <span className="text-blue-400 text-[9px] font-semibold">{source}</span>
                </div>
                <div className="w-px h-6 bg-blue-500/30 mx-auto" />
                <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mx-auto" />
              </div>
            ))}
          </div>

          {/* API Fabric Layer */}
          <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-4 mb-8">
            <div className="flex items-center justify-center gap-3 mb-2">
              <Database size={16} className="text-purple-400" />
              <span className="text-purple-400 text-sm font-bold">Data API Fabric</span>
              <span className="text-[9px] bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded">Normalise / Index / Route</span>
            </div>
            <div className="flex justify-around text-[10px] text-white/30">
              <span>Grid data</span>
              <span>Price feeds</span>
              <span>Weather data</span>
              <span>Emission factors</span>
              <span>Policy updates</span>
            </div>
          </div>

          {/* Module Consumers */}
          <div className="flex justify-around">
            {[
              { name: 'Bankability', color: 'green' },
              { name: 'Grid & BESS', color: 'yellow' },
              { name: 'Supply Chain', color: 'cyan' },
              { name: 'Policy Nav', color: 'orange' },
            ].map(mod => (
              <div key={mod.name} className="text-center">
                <div className="w-1.5 h-1.5 rounded-full mx-auto mb-1" style={{ background: `var(--tw-color-${mod.color}-400, #16A34A)` }} />
                <div className="w-px h-6 mx-auto" style={{ background: `rgba(255,255,255,0.1)` }} />
                <div className={`w-24 h-12 rounded-lg bg-${mod.color}-500/10 border border-${mod.color}-500/20 flex items-center justify-center`}>
                  <span className={`text-${mod.color}-400 text-[10px] font-semibold`}>{mod.name}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* IaaS Note */}
        <div className="mt-4 p-3 bg-purple-500/10 rounded-lg">
          <p className="text-purple-400/80 text-xs font-medium mb-1">Intelligence-as-a-Service</p>
          <p className="text-white/40 text-[10px] leading-relaxed">
            The API Fabric is designed for third-party monetisation. External partners (advisors, consultancies,
            data vendors) can access normalised data streams via API subscription. This creates a secondary
            revenue channel beyond the core platform licence.
          </p>
        </div>
      </div>
    </div>
  )
}
