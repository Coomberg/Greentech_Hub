import React from 'react'
import { AlertTriangle } from 'lucide-react'
import { ProjectInputs, RevenueStructure, PolicyStack } from '../../../../lib/bankability/types'
import { POLICY_INSTRUMENTS } from '../../../../lib/bankability/policyStack'

const REVENUE_STRUCTURES: RevenueStructure[] = [
  'Fixed PPA', 'Merchant', 'CfD', 'Capacity Market', 'Merchant + Flexibility', 'PPA + Flexibility',
]

interface Props {
  inputs: ProjectInputs
  onUpdate: (patch: Partial<ProjectInputs['revenue']>) => void
}

export default function StepRevenue({ inputs, onUpdate }: Props) {
  const r = inputs.revenue
  const togglePolicy = (id: keyof PolicyStack) => {
    onUpdate({ policyStack: { ...r.policyStack, [id]: !r.policyStack[id] } })
  }

  return (
    <div>
      <h3 className="text-white text-base font-bold mb-1">Revenue & Policy Stack</h3>
      <p className="text-white/40 text-xs mb-5">Contract structure, power price and applicable policy instruments.</p>

      <div className="grid grid-cols-2 gap-4 mb-5">
        <div>
          <label className="text-white/50 text-xs font-semibold block mb-1.5">Revenue Structure</label>
          <select value={r.revenueStructure} onChange={(e) => onUpdate({ revenueStructure: e.target.value as RevenueStructure })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50">
            {REVENUE_STRUCTURES.map((s) => <option key={s} value={s} className="bg-slate-800">{s}</option>)}
          </select>
        </div>
        <div>
          <label className="text-white/50 text-xs font-semibold block mb-1.5">
            {inputs.fundamentals.type === 'Green Hydrogen' ? 'H2 Price (£/kg)' : 'Power Price (£/MWh)'}
          </label>
          <input type="number" step="0.1" value={r.powerPrice || ''} onChange={(e) => onUpdate({ powerPrice: parseFloat(e.target.value) || 0 })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 font-mono" />
        </div>
        <div>
          <label className="text-white/50 text-xs font-semibold block mb-1.5">Annual Escalation (%)</label>
          <input type="number" step="0.1" value={(r.annualEscalation * 100).toFixed(1)} onChange={(e) => onUpdate({ annualEscalation: (parseFloat(e.target.value) || 0) / 100 })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 font-mono" />
        </div>
        <div>
          <label className="text-white/50 text-xs font-semibold block mb-1.5">Estimated Policy Benefit (£m)</label>
          <input type="number" step="0.1" value={r.estimatedPolicyBenefit || ''} onChange={(e) => onUpdate({ estimatedPolicyBenefit: parseFloat(e.target.value) || 0 })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 font-mono" />
        </div>
      </div>

      <div>
        <label className="text-white/50 text-xs font-semibold uppercase tracking-wider block mb-2">Policy Stack</label>
        <div className="grid grid-cols-2 gap-2">
          {POLICY_INSTRUMENTS.map((p) => {
            const active = r.policyStack[p.id]
            const isFeoc = p.id === 'feocRisk'
            return (
              <button key={p.id} onClick={() => togglePolicy(p.id)}
                className={`text-left p-3 rounded-lg border transition ${
                  active
                    ? (isFeoc ? 'border-red-500/30 bg-red-500/10 text-red-300' : 'border-green-500/30 bg-green-500/10 text-green-300')
                    : 'border-white/10 bg-white/3 text-white/50 hover:border-white/20'
                }`}>
                <div className="flex items-start gap-2">
                  <div className={`w-4 h-4 rounded border mt-0.5 flex items-center justify-center flex-shrink-0 ${active ? (isFeoc ? 'bg-red-500 border-red-500' : 'bg-green-500 border-green-500') : 'border-white/20'}`}>
                    {active && (isFeoc
                      ? <AlertTriangle size={10} className="text-white" />
                      : <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><polyline points="20 6 9 17 4 12" /></svg>)}
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold">{p.name}</p>
                    <p className="text-[10px] opacity-60 mt-0.5">{p.notes}</p>
                    {!isFeoc && (
                      <p className="text-[10px] text-green-400/70 mt-0.5 font-mono">IRR uplift: +{(p.irrUpliftMid * 100).toFixed(1)}%</p>
                    )}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {r.policyStack.feocRisk && (
        <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-start gap-2">
          <AlertTriangle size={14} className="text-red-400 mt-0.5 flex-shrink-0" />
          <p className="text-red-300 text-xs">FEOC flagged — project may lose eligibility for IRA ITC/PTC. Bankability score will deduct 10 points.</p>
        </div>
      )}
    </div>
  )
}
