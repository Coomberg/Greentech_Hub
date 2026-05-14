import React from 'react'
import { Wand2 } from 'lucide-react'
import { ProjectInputs } from '../../../../lib/bankability/types'
import { applyBenchmarkDefaults } from '../../../../lib/bankability/defaults'
import { getBenchmark } from '../../../../lib/bankability/benchmarks'

interface Props {
  inputs: ProjectInputs
  onUpdate: (patch: Partial<ProjectInputs['costs']>) => void
  onApplyDefaults: (inputs: ProjectInputs) => void
}

export default function StepCosts({ inputs, onUpdate, onApplyDefaults }: Props) {
  const c = inputs.costs
  const benchmark = getBenchmark(inputs.fundamentals.type)

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-white text-base font-bold">Cost Assumptions</h3>
          <p className="text-white/40 text-xs">CapEx, OpEx, degradation and capacity factor for {inputs.fundamentals.type}.</p>
        </div>
        <button onClick={() => onApplyDefaults(applyBenchmarkDefaults(inputs))}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-green-500/15 text-green-400 border border-green-500/25 hover:bg-green-500/25 transition">
          <Wand2 size={13} /> Apply Benchmark Defaults
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-white/50 text-xs font-semibold block mb-1.5">CapEx Total (£m)</label>
          <input type="number" step="0.1" value={c.capexTotal || ''} onChange={(e) => onUpdate({ capexTotal: parseFloat(e.target.value) || 0 })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 font-mono" />
        </div>
        <div>
          <label className="text-white/50 text-xs font-semibold block mb-1.5">Pre-Development Costs (£m)</label>
          <input type="number" step="0.1" value={c.preDevCosts || ''} onChange={(e) => onUpdate({ preDevCosts: parseFloat(e.target.value) || 0 })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 font-mono" />
        </div>
        <div>
          <label className="text-white/50 text-xs font-semibold block mb-1.5">Annual OpEx (£m/yr)</label>
          <input type="number" step="0.01" value={c.annualOpex || ''} onChange={(e) => onUpdate({ annualOpex: parseFloat(e.target.value) || 0 })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 font-mono" />
        </div>
        <div>
          <label className="text-white/50 text-xs font-semibold block mb-1.5">Construction Period (months)</label>
          <input type="number" value={c.constructionPeriod || ''} onChange={(e) => onUpdate({ constructionPeriod: parseInt(e.target.value) || 0 })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 font-mono" />
        </div>
        <div>
          <label className="text-white/50 text-xs font-semibold block mb-1.5">
            Capacity Factor (%)
            <span className="ml-2 text-white/25 text-[10px]">P50: {(benchmark.capacityFactor.p50 * 100).toFixed(1)}% · P90: {(benchmark.capacityFactor.p90 * 100).toFixed(1)}%</span>
          </label>
          <input type="number" step="0.1" value={(c.capacityFactor * 100).toFixed(1)} onChange={(e) => onUpdate({ capacityFactor: (parseFloat(e.target.value) || 0) / 100 })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 font-mono" />
        </div>
        <div>
          <label className="text-white/50 text-xs font-semibold block mb-1.5">
            Annual Degradation (%)
            <span className="ml-2 text-white/25 text-[10px]">Benchmark: {(benchmark.degradation * 100).toFixed(2)}%/yr</span>
          </label>
          <input type="number" step="0.01" value={(c.degradationRate * 100).toFixed(2)} onChange={(e) => onUpdate({ degradationRate: (parseFloat(e.target.value) || 0) / 100 })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 font-mono" />
        </div>
      </div>
    </div>
  )
}
