import React from 'react'
import { Factory, CheckCircle2, AlertTriangle, XCircle, Users, ShieldCheck, FileText } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadialBarChart, RadialBar } from 'recharts'
import ModuleHeader from '../../hub/ModuleHeader'
import { SME_SUPPLIERS } from '../../../data/regionalProjects'

const COMPLIANCE_BREAKDOWN = [
  { name: 'Compliant', value: SME_SUPPLIERS.filter(s => s.complianceStatus === 'compliant').length, fill: '#16A34A' },
  { name: 'In Progress', value: SME_SUPPLIERS.filter(s => s.complianceStatus === 'in-progress').length, fill: '#F59E0B' },
  { name: 'Not Started', value: SME_SUPPLIERS.filter(s => s.complianceStatus === 'not-started').length, fill: '#EF4444' },
]

const EMISSIONS_DATA = SME_SUPPLIERS.map(s => ({
  name: s.name.split(' ').slice(0, 2).join(' '),
  scope1: s.scope1,
  scope2: s.scope2,
  scope3: s.scope3 || 0,
}))

const statusIcon = {
  'compliant': <CheckCircle2 size={14} className="text-green-400" />,
  'in-progress': <AlertTriangle size={14} className="text-yellow-400" />,
  'not-started': <XCircle size={14} className="text-red-400" />,
}

const statusLabel = {
  'compliant': 'VSME Compliant',
  'in-progress': 'In Progress',
  'not-started': 'Not Started',
}

export default function SupplyChainModule() {
  const avgScore = Math.round(SME_SUPPLIERS.reduce((s, sup) => s + sup.vsmeScore, 0) / SME_SUPPLIERS.length)
  const totalEmployees = SME_SUPPLIERS.reduce((s, sup) => s + sup.employees, 0)
  const qualified = SME_SUPPLIERS.filter(s => s.qualifiedFor.length > 0).length

  return (
    <div className="p-6">
      <ModuleHeader
        title="Supply-Chain SME Cockpit"
        subtitle="VSME-aligned minimum viable reporting for regional supply chain activation"
        icon={<Factory size={22} className="text-cyan-400" />}
        accentColor="bg-cyan-500/20"
      />

      {/* KPIs */}
      <div className="grid grid-cols-5 gap-3 mb-6">
        {[
          { label: 'SMEs Tracked', value: SME_SUPPLIERS.length.toString(), sub: 'Regional suppliers', color: 'border-cyan-500' },
          { label: 'Avg VSME Score', value: `${avgScore}/100`, sub: avgScore >= 70 ? 'Above threshold' : 'Below target', color: avgScore >= 70 ? 'border-green-500' : 'border-yellow-500' },
          { label: 'Compliant', value: `${SME_SUPPLIERS.filter(s => s.complianceStatus === 'compliant').length}/${SME_SUPPLIERS.length}`, sub: 'Full VSME compliance', color: 'border-green-500' },
          { label: 'Qualified for Chains', value: `${qualified}/${SME_SUPPLIERS.length}`, sub: 'Matched to projects', color: 'border-blue-500' },
          { label: 'Regional Jobs', value: totalEmployees.toString(), sub: 'Across tracked SMEs', color: 'border-purple-500' },
        ].map((kpi) => (
          <div key={kpi.label} className={`metric-card p-3 border-l-2 ${kpi.color}`}>
            <p className="text-white/40 text-[10px] font-medium uppercase tracking-wider">{kpi.label}</p>
            <p className="text-white text-xl font-bold mt-1">{kpi.value}</p>
            <p className="text-white/30 text-[10px] mt-1">{kpi.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        {/* Emissions by Supplier */}
        <div className="module-card rounded-xl p-5">
          <h3 className="text-white/70 text-sm font-semibold mb-4">Scope 1/2/3 Emissions by Supplier (tCO2e/yr)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={EMISSIONS_DATA} layout="vertical">
              <XAxis type="number" tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <YAxis type="category" dataKey="name" tick={{ fill: '#94A3B8', fontSize: 9 }} width={110} />
              <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
              <Bar dataKey="scope1" fill="#16A34A" stackId="a" name="Scope 1" radius={[0, 0, 0, 0]} />
              <Bar dataKey="scope2" fill="#3B82F6" stackId="a" name="Scope 2" />
              <Bar dataKey="scope3" fill="#8B5CF6" stackId="a" name="Scope 3" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Compliance Status */}
        <div className="module-card rounded-xl p-5">
          <h3 className="text-white/70 text-sm font-semibold mb-4">VSME Compliance Status</h3>
          <div className="flex items-center gap-8 mb-6">
            {COMPLIANCE_BREAKDOWN.map((item) => (
              <div key={item.name} className="text-center">
                <div className="w-16 h-16 rounded-full border-4 flex items-center justify-center mx-auto mb-2" style={{ borderColor: item.fill }}>
                  <span className="text-white text-lg font-bold">{item.value}</span>
                </div>
                <p className="text-white/50 text-xs">{item.name}</p>
              </div>
            ))}
          </div>
          <div className="p-3 bg-cyan-500/10 rounded-lg">
            <p className="text-cyan-400/80 text-xs font-medium mb-1">VSME Baseline Generator</p>
            <p className="text-white/40 text-[10px] leading-relaxed">
              Produces minimum viable footprint reports aligned to EFRAG VSME standard.
              Satisfies enterprise buyer due diligence without imposing full CSRD complexity.
              Activates SMEs for major project supply chains (Dogger Bank, SeAH Wind, etc.)
            </p>
          </div>
        </div>
      </div>

      {/* Supplier Table */}
      <div className="module-card rounded-xl p-5">
        <h3 className="text-white/70 text-sm font-semibold mb-4">Regional Supplier Tracker</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/8">
              {['Supplier', 'Sector', 'Location', 'Employees', 'VSME Score', 'Status', 'Qualified For'].map(h => (
                <th key={h} className="text-left text-white/40 text-xs font-medium py-2 px-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SME_SUPPLIERS.map((sme) => (
              <tr key={sme.id} className="border-b border-white/4 hover:bg-white/3 transition-colors">
                <td className="py-3 px-3 text-white font-medium">{sme.name}</td>
                <td className="py-3 px-3 text-white/60">{sme.sector}</td>
                <td className="py-3 px-3 text-white/50 text-xs">{sme.location}</td>
                <td className="py-3 px-3 text-white/60 font-mono text-xs">{sme.employees}</td>
                <td className="py-3 px-3">
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${sme.vsmeScore >= 70 ? 'bg-green-500' : sme.vsmeScore >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
                        style={{ width: `${sme.vsmeScore}%` }} />
                    </div>
                    <span className="text-white/60 font-mono text-xs">{sme.vsmeScore}</span>
                  </div>
                </td>
                <td className="py-3 px-3">
                  <div className="flex items-center gap-1.5">
                    {statusIcon[sme.complianceStatus]}
                    <span className="text-xs text-white/50">{statusLabel[sme.complianceStatus]}</span>
                  </div>
                </td>
                <td className="py-3 px-3">
                  {sme.qualifiedFor.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {sme.qualifiedFor.map(q => (
                        <span key={q} className="text-[9px] bg-green-500/15 text-green-400/70 px-1.5 py-0.5 rounded">{q}</span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-white/20 text-xs">None yet</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
