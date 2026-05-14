import React, { useState } from 'react'
import { Building2, CheckCircle2, AlertTriangle, Clock, Users, FileText, Banknote } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import ModuleHeader from '../../hub/ModuleHeader'
import { PUBLIC_ESTATES, FUNDING_SOURCES } from '../../../data/hubModuleData'

const decarbStatusConfig: Record<string, { label: string; color: string; bg: string; order: number }> = {
  'not-started': { label: 'Not Started', color: 'text-red-400', bg: 'bg-red-500/20', order: 0 },
  'audit-complete': { label: 'Audit Complete', color: 'text-orange-400', bg: 'bg-orange-500/20', order: 1 },
  'strategy-developed': { label: 'Strategy Developed', color: 'text-yellow-400', bg: 'bg-yellow-500/20', order: 2 },
  'in-delivery': { label: 'In Delivery', color: 'text-blue-400', bg: 'bg-blue-500/20', order: 3 },
  'completed': { label: 'Completed', color: 'text-green-400', bg: 'bg-green-500/20', order: 4 },
}

const fundingStatusConfig: Record<string, { color: string; bg: string }> = {
  open: { color: 'text-green-400', bg: 'bg-green-500/20' },
  upcoming: { color: 'text-yellow-400', bg: 'bg-yellow-500/20' },
  closed: { color: 'text-red-400', bg: 'bg-red-500/20' },
}

const ESTATE_ENERGY_DATA = PUBLIC_ESTATES.map(e => ({
  name: e.name.split(' ').slice(0, 2).join(' '),
  energy: e.annualEnergy,
  carbon: e.annualCarbon,
}))

const FUNDING_PIE = [
  { name: 'Secured', value: PUBLIC_ESTATES.reduce((s, e) => s + e.fundingSecured, 0) },
  { name: 'Gap', value: PUBLIC_ESTATES.reduce((s, e) => s + (e.fundingTarget - e.fundingSecured), 0) },
]
const PIE_COLORS = ['#16A34A', '#EF444440']

export default function NEYPEDModule() {
  const [selectedEstate, setSelectedEstate] = useState<string | null>(null)
  const totalBuildings = PUBLIC_ESTATES.reduce((s, e) => s + e.buildingCount, 0)
  const totalCarbon = PUBLIC_ESTATES.reduce((s, e) => s + e.annualCarbon, 0)
  const totalFundingSecured = PUBLIC_ESTATES.reduce((s, e) => s + e.fundingSecured, 0)
  const totalFundingTarget = PUBLIC_ESTATES.reduce((s, e) => s + e.fundingTarget, 0)
  const bmsCount = PUBLIC_ESTATES.filter(e => e.bmsImplemented).length

  return (
    <div className="p-6">
      <ModuleHeader
        title="NEYPED Public Estate Decarbonisation"
        subtitle="Level 4 Processing — Strategic orchestration for NHS Trusts, Local Authorities, Schools & Colleges"
        icon={<Building2 size={22} className="text-amber-400" />}
        accentColor="bg-amber-500/20"
      />

      {/* KPIs */}
      <div className="grid grid-cols-6 gap-3 mb-6">
        {[
          { label: 'Public Estates', value: PUBLIC_ESTATES.length.toString(), sub: `${totalBuildings} buildings total`, color: 'border-amber-500' },
          { label: 'Annual Carbon', value: `${(totalCarbon / 1000).toFixed(1)}k`, sub: 'tCO2e/yr across estate', color: 'border-red-500' },
          { label: 'Funding Secured', value: `\u00a3${(totalFundingSecured / 1000).toFixed(1)}m`, sub: `of \u00a3${(totalFundingTarget / 1000).toFixed(1)}m target`, color: 'border-green-500' },
          { label: 'Funding Gap', value: `\u00a3${((totalFundingTarget - totalFundingSecured) / 1000).toFixed(1)}m`, sub: 'Business cases needed', color: 'border-orange-500' },
          { label: 'BMS Implemented', value: `${bmsCount}/${PUBLIC_ESTATES.length}`, sub: 'Building management', color: 'border-blue-500' },
          { label: 'In Delivery', value: PUBLIC_ESTATES.filter(e => e.decarbStatus === 'in-delivery' || e.decarbStatus === 'completed').length.toString(), sub: 'Active programmes', color: 'border-cyan-500' },
        ].map((kpi) => (
          <div key={kpi.label} className={`metric-card p-3 border-l-2 ${kpi.color}`}>
            <p className="text-white/40 text-[10px] font-medium uppercase tracking-wider">{kpi.label}</p>
            <p className="text-white text-lg font-bold mt-1">{kpi.value}</p>
            <p className="text-white/30 text-[10px] mt-1">{kpi.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        {/* Estate Energy & Carbon */}
        <div className="module-card rounded-xl p-5 col-span-2">
          <h3 className="text-white/70 text-sm font-semibold mb-4">Estate Energy & Carbon Comparison (MWh & tCO2e/yr)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={ESTATE_ENERGY_DATA} layout="vertical">
              <XAxis type="number" tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <YAxis type="category" dataKey="name" tick={{ fill: '#94A3B8', fontSize: 9 }} width={100} />
              <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
              <Bar dataKey="energy" fill="#F59E0B80" name="Energy (MWh/yr)" />
              <Bar dataKey="carbon" fill="#EF444480" name="Carbon (tCO2e/yr)" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Funding Gap Pie */}
        <div className="module-card rounded-xl p-5">
          <h3 className="text-white/70 text-sm font-semibold mb-4">Funding Position</h3>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={FUNDING_PIE} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={40} outerRadius={65} label={({ name, value }) => `${name}: \u00a3${(value / 1000).toFixed(1)}m`}>
                {FUNDING_PIE.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="text-center mt-2">
            <p className="text-white/40 text-[10px]">
              {Math.round((totalFundingSecured / totalFundingTarget) * 100)}% of target secured
            </p>
          </div>
        </div>
      </div>

      {/* Estate Pipeline Table */}
      <div className="module-card rounded-xl p-5 mb-6">
        <h3 className="text-white/70 text-sm font-semibold mb-4">Public Estate Decarbonisation Pipeline</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/8">
              {['Estate', 'Type', 'Buildings', 'Energy (MWh)', 'Carbon (tCO2e)', 'Status', 'Funding', 'BMS', 'Interventions'].map(h => (
                <th key={h} className="text-left text-white/40 text-xs font-medium py-2 px-2">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PUBLIC_ESTATES.map((estate) => {
              const statusConf = decarbStatusConfig[estate.decarbStatus]
              return (
                <tr key={estate.id} className="border-b border-white/4 hover:bg-white/3 transition-colors cursor-pointer"
                  onClick={() => setSelectedEstate(estate.id === selectedEstate ? null : estate.id)}>
                  <td className="py-3 px-2">
                    <p className="text-white font-medium text-xs">{estate.name}</p>
                    <p className="text-white/30 text-[10px]">{estate.location}</p>
                  </td>
                  <td className="py-3 px-2">
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400">
                      {estate.type.toUpperCase().replace('-', ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-2 text-white/60 font-mono text-xs">{estate.buildingCount}</td>
                  <td className="py-3 px-2 text-white/60 font-mono text-xs">{estate.annualEnergy.toLocaleString()}</td>
                  <td className="py-3 px-2 text-red-400/70 font-mono text-xs">{estate.annualCarbon.toLocaleString()}</td>
                  <td className="py-3 px-2">
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${statusConf.bg} ${statusConf.color}`}>
                      {statusConf.label}
                    </span>
                  </td>
                  <td className="py-3 px-2">
                    <div className="flex items-center gap-1.5">
                      <div className="w-14 h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full rounded-full bg-green-500" style={{ width: `${(estate.fundingSecured / estate.fundingTarget) * 100}%` }} />
                      </div>
                      <span className="text-white/50 font-mono text-[10px]">
                        {Math.round((estate.fundingSecured / estate.fundingTarget) * 100)}%
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-2">
                    {estate.bmsImplemented
                      ? <CheckCircle2 size={14} className="text-green-400" />
                      : <span className="text-white/25 text-[10px]">No</span>}
                  </td>
                  <td className="py-3 px-2">
                    {estate.interventions.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {estate.interventions.slice(0, 3).map(iv => (
                          <span key={iv} className="text-[8px] bg-white/5 text-white/40 px-1 py-0.5 rounded">{iv}</span>
                        ))}
                        {estate.interventions.length > 3 && (
                          <span className="text-[8px] text-white/25">+{estate.interventions.length - 3}</span>
                        )}
                      </div>
                    ) : <span className="text-white/20 text-[10px]">None</span>}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Funding Sources */}
      <div className="module-card rounded-xl p-5 mb-6">
        <h3 className="text-white/70 text-sm font-semibold mb-4">Funding Source Mapping — Auto-Matched to Estate Needs</h3>
        <div className="space-y-2">
          {FUNDING_SOURCES.map((fund) => {
            const statusConf = fundingStatusConfig[fund.status]
            return (
              <div key={fund.id} className="flex items-center justify-between p-3 rounded-lg bg-white/3 hover:bg-white/5 transition-colors">
                <div className="flex items-center gap-4">
                  <Banknote size={16} className="text-amber-400/60" />
                  <div>
                    <p className="text-white text-sm font-medium">{fund.name}</p>
                    <p className="text-white/30 text-xs">{fund.provider} — {fund.maxAmount}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex gap-1">
                    {fund.matchedEstates.map(me => {
                      const estate = PUBLIC_ESTATES.find(e => e.id === me)
                      return estate ? (
                        <span key={me} className="text-[8px] bg-amber-500/15 text-amber-400/70 px-1.5 py-0.5 rounded">
                          {estate.name.split(' ').slice(0, 2).join(' ')}
                        </span>
                      ) : null
                    })}
                  </div>
                  <div className="text-right">
                    <span className="text-white/40 text-[10px] font-mono">{fund.deadline}</span>
                  </div>
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${statusConf.bg} ${statusConf.color}`}>
                    {fund.status.toUpperCase()}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Hub & Spoke Model */}
      <div className="module-card rounded-xl p-4">
        <h4 className="text-white/50 text-xs font-semibold uppercase tracking-wider mb-3">Hub & Spoke Coordination Model</h4>
        <div className="grid grid-cols-3 gap-4 text-[10px]">
          <div className="p-2 bg-amber-500/10 rounded-lg">
            <p className="text-amber-400/80 font-medium mb-1">Central Hub (Darlington)</p>
            <p className="text-white/40 leading-relaxed">
              Coordinates NEYPED programme across all public estates. Provides business case development,
              energy audits, and funding strategy. Shares best practices via Share and Learn network meetings.
            </p>
          </div>
          <div className="p-2 bg-amber-500/10 rounded-lg">
            <p className="text-amber-400/80 font-medium mb-1">NHS Spoke</p>
            <p className="text-white/40 leading-relaxed">
              BMS implementation workshops for NHS Trusts. Explores clinical constraints (operating theatre air changes,
              legacy infrastructure) while driving efficiency without compromising patient safety.
            </p>
          </div>
          <div className="p-2 bg-amber-500/10 rounded-lg">
            <p className="text-amber-400/80 font-medium mb-1">College Spoke</p>
            <p className="text-white/40 leading-relaxed">
              Alignment of real-time energy data with curriculum development at Etc. and Stockton Riverside College.
              Green skills pipeline directly informed by NEYPED programme needs.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
