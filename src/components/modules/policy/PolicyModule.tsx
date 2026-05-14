import React, { useState } from 'react'
import { Scale, ShieldCheck, AlertTriangle, CheckCircle2, XCircle, Globe, FileSearch } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import ModuleHeader from '../../hub/ModuleHeader'
import { POLICY_INSTRUMENTS, REGIONAL_PROJECTS } from '../../../data/regionalProjects'

const IRR_UPLIFT_DATA = POLICY_INSTRUMENTS.map(p => ({
  name: p.name.split('(')[0].trim().substring(0, 20),
  low: parseFloat(p.irrUplift.split('-')[0].replace('+', '').replace('%', '')),
  high: parseFloat(p.irrUplift.split('-')[1]?.replace('%', '') || '0'),
}))

const FEOC_CHECK = {
  level1: { status: 'pass' as const, detail: 'No Covered Nation ownership >25%' },
  level2: { status: 'pass' as const, detail: 'No shadow control clauses detected' },
  level3: { status: 'warning' as const, detail: 'BESS cell origin requires verification (Korean cells specified)' },
  traceability: { status: 'pass' as const, detail: 'Critical minerals traceable to non-PFE sources' },
  goldFile: { status: 'incomplete' as const, detail: '4/6 documents complete — missing: Third-Party Audit, Legal Control Review' },
}

const statusConfig = {
  pass: { icon: <CheckCircle2 size={16} />, color: 'text-green-400', bg: 'bg-green-500/10' },
  warning: { icon: <AlertTriangle size={16} />, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
  fail: { icon: <XCircle size={16} />, color: 'text-red-400', bg: 'bg-red-500/10' },
  incomplete: { icon: <FileSearch size={16} />, color: 'text-orange-400', bg: 'bg-orange-500/10' },
}

const typeColors: Record<string, string> = {
  'tax-credit': 'bg-blue-500/20 text-blue-400',
  'subsidy': 'bg-purple-500/20 text-purple-400',
  'cfd': 'bg-green-500/20 text-green-400',
  'certificate': 'bg-cyan-500/20 text-cyan-400',
  'grant': 'bg-orange-500/20 text-orange-400',
}

export default function PolicyModule() {
  const [selectedProject, setSelectedProject] = useState('proj-003')

  return (
    <div className="p-6">
      <ModuleHeader
        title="Policy & Incentive Navigator"
        subtitle="Cross-jurisdiction incentive mapping, OBBBA compliance, FEOC risk scoring"
        icon={<Scale size={22} className="text-orange-400" />}
        accentColor="bg-orange-500/20"
      />

      {/* Active Instruments */}
      <div className="module-card rounded-xl p-5 mb-6">
        <h3 className="text-white/70 text-sm font-semibold mb-4">Active Policy Instruments — NE Region</h3>
        <div className="grid grid-cols-1 gap-2">
          {POLICY_INSTRUMENTS.map((pol) => (
            <div key={pol.id} className="flex items-center justify-between p-3 rounded-lg bg-white/3 hover:bg-white/5 transition-colors">
              <div className="flex items-center gap-4">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${typeColors[pol.type]}`}>
                  {pol.type.toUpperCase().replace('-', ' ')}
                </span>
                <div>
                  <p className="text-white text-sm font-medium">{pol.name}</p>
                  <p className="text-white/30 text-xs">{pol.jurisdiction} — {pol.relevantTechnologies.join(', ')}</p>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-right">
                  <span className="text-green-400 font-mono font-bold text-sm">{pol.irrUplift}</span>
                  <p className="text-white/30 text-[10px]">IRR Uplift</p>
                </div>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                  pol.status === 'active' ? 'bg-green-500/20 text-green-400' :
                  pol.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                  'bg-red-500/20 text-red-400'
                }`}>
                  {pol.status.toUpperCase()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        {/* IRR Uplift Comparison */}
        <div className="module-card rounded-xl p-5">
          <h3 className="text-white/70 text-sm font-semibold mb-4">IRR Uplift by Instrument (%)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={IRR_UPLIFT_DATA} layout="vertical">
              <XAxis type="number" tick={{ fill: '#94A3B8', fontSize: 10 }} domain={[0, 8]} />
              <YAxis type="category" dataKey="name" tick={{ fill: '#94A3B8', fontSize: 9 }} width={120} />
              <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
              <Bar dataKey="low" fill="#16A34A80" name="Low estimate" />
              <Bar dataKey="high" fill="#16A34A" name="High estimate" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* FEOC / PFE Risk Assessment */}
        <div className="module-card rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white/70 text-sm font-semibold">OBBBA FEOC/PFE Risk Assessment</h3>
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="bg-white/5 border border-white/10 rounded px-3 py-1 text-white text-xs focus:outline-none"
            >
              <option value="proj-003" className="bg-slate-800">Teesworks BESS Alpha</option>
              <option value="proj-006" className="bg-slate-800">Sunderland Solar+BESS</option>
            </select>
          </div>

          {/* FEOC Risk Gauge */}
          <div className="flex items-center justify-center mb-5">
            <div className="relative w-32 h-32">
              <svg className="w-32 h-32 -rotate-90" viewBox="0 0 36 36">
                <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="3" />
                <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none" stroke="#16A34A" strokeWidth="3" strokeDasharray="75, 100" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-green-400 text-2xl font-bold">PASS</span>
                <span className="text-white/30 text-[10px]">FEOC Risk Score</span>
              </div>
            </div>
          </div>

          {/* Three-Level Filter */}
          <div className="space-y-2">
            {Object.entries(FEOC_CHECK).map(([key, check]) => {
              const config = statusConfig[check.status]
              return (
                <div key={key} className={`flex items-start gap-3 p-2.5 rounded-lg ${config.bg}`}>
                  <span className={config.color}>{config.icon}</span>
                  <div>
                    <p className={`text-xs font-medium ${config.color}`}>
                      {key === 'level1' ? 'Level 1: Ownership (25% Rule)' :
                       key === 'level2' ? 'Level 2: Contractual Control' :
                       key === 'level3' ? 'Level 3: Component Tracing' :
                       key === 'traceability' ? 'Traceability Cliff (2026)' :
                       'CoC Gold-File Status'}
                    </p>
                    <p className="text-white/40 text-[10px] mt-0.5">{check.detail}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Cross-Module Impact */}
      <div className="module-card rounded-xl p-4">
        <h4 className="text-white/50 text-xs font-semibold uppercase tracking-wider mb-3">Impact on Bankability Studio</h4>
        <div className="flex items-center gap-6 text-[10px]">
          <span className="text-green-400/70">CfD AR6: +£52/MWh strike applied to Dogger Bank IRR model</span>
          <span className="text-yellow-400/70">OBBBA ITC: BESS export credit pending cell-level PFE verification</span>
          <span className="text-cyan-400/70">LCHA: Floor price £10.50/kg applied to Teesside H2 model</span>
        </div>
      </div>
    </div>
  )
}
