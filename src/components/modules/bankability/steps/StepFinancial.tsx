import React from 'react'
import { ProjectInputs, LenderType, Currency } from '../../../../lib/bankability/types'
import { calculateWACC } from '../../../../lib/bankability/calculations/npv'

const LENDERS: LenderType[] = [
  'Commercial Bank', 'Infrastructure Fund', 'Development Finance Institution (DFI)',
  'Green Bond', 'Equity Only', 'Mixed',
]
const CURRENCIES: Currency[] = ['GBP', 'USD', 'EUR']

interface Props {
  inputs: ProjectInputs
  onUpdate: (patch: Partial<ProjectInputs['financial']>) => void
}

export default function StepFinancial({ inputs, onUpdate }: Props) {
  const f = inputs.financial
  const wacc = calculateWACC(f.debtRatio, f.costOfDebt, f.costOfEquity, f.taxRate)

  return (
    <div>
      <h3 className="text-white text-base font-bold mb-1">Financial Parameters</h3>
      <p className="text-white/40 text-xs mb-5">Capital structure, lender targets and tax. Live WACC: <span className="text-green-400 font-mono">{(wacc * 100).toFixed(2)}%</span></p>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="text-white/50 text-xs font-semibold block mb-1.5">Debt Ratio (%)</label>
          <input type="number" step="1" value={(f.debtRatio * 100).toFixed(0)} onChange={(e) => onUpdate({ debtRatio: (parseFloat(e.target.value) || 0) / 100 })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 font-mono" />
        </div>
        <div>
          <label className="text-white/50 text-xs font-semibold block mb-1.5">Cost of Debt (%)</label>
          <input type="number" step="0.1" value={(f.costOfDebt * 100).toFixed(2)} onChange={(e) => onUpdate({ costOfDebt: (parseFloat(e.target.value) || 0) / 100 })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 font-mono" />
        </div>
        <div>
          <label className="text-white/50 text-xs font-semibold block mb-1.5">Cost of Equity (%)</label>
          <input type="number" step="0.1" value={(f.costOfEquity * 100).toFixed(2)} onChange={(e) => onUpdate({ costOfEquity: (parseFloat(e.target.value) || 0) / 100 })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 font-mono" />
        </div>

        <div>
          <label className="text-white/50 text-xs font-semibold block mb-1.5">Target IRR (%)</label>
          <input type="number" step="0.1" value={(f.targetIRR * 100).toFixed(1)} onChange={(e) => onUpdate({ targetIRR: (parseFloat(e.target.value) || 0) / 100 })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 font-mono" />
        </div>
        <div>
          <label className="text-white/50 text-xs font-semibold block mb-1.5">Target Min DSCR</label>
          <input type="number" step="0.05" value={f.targetDSCR.toFixed(2)} onChange={(e) => onUpdate({ targetDSCR: parseFloat(e.target.value) || 0 })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 font-mono" />
        </div>
        <div>
          <label className="text-white/50 text-xs font-semibold block mb-1.5">Target Payback (years)</label>
          <input type="number" value={f.targetPayback || ''} onChange={(e) => onUpdate({ targetPayback: parseInt(e.target.value) || 0 })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 font-mono" />
        </div>

        <div>
          <label className="text-white/50 text-xs font-semibold block mb-1.5">Tax Rate (%)</label>
          <input type="number" step="1" value={(f.taxRate * 100).toFixed(0)} onChange={(e) => onUpdate({ taxRate: (parseFloat(e.target.value) || 0) / 100 })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 font-mono" />
        </div>
        <div>
          <label className="text-white/50 text-xs font-semibold block mb-1.5">Currency</label>
          <select value={f.currency} onChange={(e) => onUpdate({ currency: e.target.value as Currency })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50">
            {CURRENCIES.map((c) => <option key={c} value={c} className="bg-slate-800">{c}</option>)}
          </select>
        </div>
        <div>
          <label className="text-white/50 text-xs font-semibold block mb-1.5">Target Lender</label>
          <select value={f.lenderType} onChange={(e) => onUpdate({ lenderType: e.target.value as LenderType })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50">
            {LENDERS.map((l) => <option key={l} value={l} className="bg-slate-800">{l}</option>)}
          </select>
        </div>
      </div>
    </div>
  )
}
