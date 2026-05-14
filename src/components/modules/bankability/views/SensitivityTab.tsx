import React from 'react'
import { AlertTriangle, AlertCircle, Info, TrendingUp, TrendingDown } from 'lucide-react'
import { BankabilityProject, BankabilityTab } from '../../../../lib/bankability/types'
import { fmtCurrency, fmtPercent, statusText } from '../../../../lib/bankability/format'

interface Props {
  project: BankabilityProject | null
  onNavigate: (tab: BankabilityTab) => void
}

const SEVERITY: Record<string, { icon: React.ReactNode; color: string; bg: string; border: string; label: string }> = {
  high: { icon: <AlertTriangle size={14} />, color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/25', label: 'HIGH' },
  medium: { icon: <AlertCircle size={14} />, color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/25', label: 'MEDIUM' },
  low: { icon: <Info size={14} />, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/25', label: 'LOW' },
}

export default function SensitivityTab({ project, onNavigate }: Props) {
  if (!project || !project.sensitivityResult) {
    return (
      <div className="module-card rounded-xl p-10 text-center">
        <AlertTriangle size={28} className="text-yellow-400 mx-auto mb-3" />
        <p className="text-white text-sm font-semibold mb-1">No sensitivity analysis available</p>
        <p className="text-white/40 text-xs mb-5">Open a completed project to see tornado, scenario and risk flag output.</p>
        <button onClick={() => onNavigate('projects')}
          className="px-5 py-2 rounded-lg bg-green-500/20 text-green-400 border border-green-500/30 text-sm font-semibold hover:bg-green-500/30 transition">
          Open Projects
        </button>
      </div>
    )
  }

  const { tornado, scenarios, riskFlags } = project.sensitivityResult
  const f = project.inputs.fundamentals
  const base = scenarios.find((s) => s.label === 'Base Case')
  const baseIRR = base?.irr ?? 0

  // Tornado range for rendering
  const maxImpact = Math.max(...tornado.map((t) => t.impact))
  const widest = Math.max(...tornado.map((t) => Math.max(Math.abs(t.irrHigh - baseIRR), Math.abs(baseIRR - t.irrLow))))

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-white text-lg font-bold">Sensitivity Analysis — {f.name}</h2>
          <p className="text-white/40 text-xs">Tornado chart, scenario comparison and auto-detected risk flags.</p>
        </div>
        <span className="text-white/40 text-xs font-mono">Base IRR {fmtPercent(baseIRR)}</span>
      </div>

      {/* Tornado chart */}
      <div className="module-card rounded-xl p-5 mb-4">
        <h3 className="text-white/70 text-sm font-semibold mb-3">Tornado — IRR Impact (±20% variable change)</h3>
        <div className="space-y-2.5">
          {tornado.map((row) => {
            const leftImpact = baseIRR - row.irrLow
            const rightImpact = row.irrHigh - baseIRR
            const leftPct = widest > 0 ? (leftImpact / widest) * 50 : 0
            const rightPct = widest > 0 ? (rightImpact / widest) * 50 : 0
            return (
              <div key={row.variable} className="flex items-center gap-3 text-xs">
                <span className="text-white/55 w-48 text-right truncate font-medium">{row.variable}</span>
                <div className="flex-1 flex items-center h-6">
                  <div className="flex-1 flex items-center justify-end">
                    <div className="bg-red-500/50 h-5 rounded-l flex items-center justify-start pl-1 text-[9px] text-white/80 font-mono overflow-hidden"
                      style={{ width: `${leftPct}%`, minWidth: leftPct > 0 ? '14px' : 0 }}>
                      {leftPct > 12 && fmtPercent(row.irrLow)}
                    </div>
                  </div>
                  <div className="w-px h-7 bg-white/40" />
                  <div className="flex-1 flex items-center">
                    <div className="bg-green-500/50 h-5 rounded-r flex items-center justify-end pr-1 text-[9px] text-white/80 font-mono overflow-hidden"
                      style={{ width: `${rightPct}%`, minWidth: rightPct > 0 ? '14px' : 0 }}>
                      {rightPct > 12 && fmtPercent(row.irrHigh)}
                    </div>
                  </div>
                </div>
                <span className="text-white/50 w-20 text-left font-mono">Δ {(row.impact * 100).toFixed(1)}pp</span>
              </div>
            )
          })}
        </div>
        <div className="flex items-center justify-center mt-3 text-[10px] text-white/30 font-mono">
          <span className="text-red-400/70 mr-2">← -20% stress</span>
          <span>Base IRR {fmtPercent(baseIRR)}</span>
          <span className="text-green-400/70 ml-2">+20% tailwind →</span>
        </div>
      </div>

      {/* Scenario comparison */}
      <div className="module-card rounded-xl p-5 mb-4">
        <h3 className="text-white/70 text-sm font-semibold mb-3">Scenario Comparison — Base / Downside / Upside</h3>
        <div className="grid grid-cols-3 gap-3">
          {scenarios.map((s) => {
            const icon = s.label === 'Upside' ? <TrendingUp size={14} className="text-green-400" /> :
              s.label === 'Downside' ? <TrendingDown size={14} className="text-red-400" /> :
              <div className="w-3.5 h-3.5 rounded-full bg-white/30" />
            const scoreColor = s.bankabilityScore >= 75 ? 'text-green-400' : s.bankabilityScore >= 50 ? 'text-yellow-400' : 'text-red-400'
            return (
              <div key={s.label} className={`rounded-lg p-3 border ${
                s.label === 'Base Case' ? 'bg-white/5 border-white/10' :
                s.label === 'Downside' ? 'bg-red-500/5 border-red-500/20' :
                'bg-green-500/5 border-green-500/20'
              }`}>
                <div className="flex items-center gap-2 mb-3">
                  {icon}
                  <p className="text-white text-sm font-bold">{s.label}</p>
                </div>
                <div className="space-y-1.5 text-xs font-mono">
                  <Row label="IRR" value={fmtPercent(s.irr)} />
                  <Row label="NPV" value={fmtCurrency(s.npv)} />
                  <Row label="Min DSCR" value={s.minDSCR.toFixed(2) + 'x'} />
                  <Row label="Power Price" value={'£' + s.powerPrice.toFixed(1)} />
                  <Row label="CapEx" value={fmtCurrency(s.capex)} />
                  <Row label="Cap Factor" value={(s.capacityFactor * 100).toFixed(1) + '%'} />
                  <div className="flex items-center justify-between pt-2 mt-2 border-t border-white/8">
                    <span className="text-white/55 text-[11px]">Bankability</span>
                    <span className={`${scoreColor} font-bold`}>{s.bankabilityScore}<span className="text-white/30">/100</span></span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Risk flags */}
      <div className="module-card rounded-xl p-5">
        <h3 className="text-white/70 text-sm font-semibold mb-3">Auto-Detected Risk Flags ({riskFlags.length})</h3>
        {riskFlags.length === 0 ? (
          <p className="text-white/40 text-xs">No risk flags — project passes all auto-checks.</p>
        ) : (
          <div className="space-y-2">
            {riskFlags.map((r) => {
              const sev = SEVERITY[r.severity]
              return (
                <div key={r.id} className={`flex items-start gap-3 p-3 rounded-lg border ${sev.bg} ${sev.border}`}>
                  <span className={sev.color}>{sev.icon}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${sev.bg} ${sev.color}`}>{sev.label}</span>
                      <span className="text-white/40 text-[10px] uppercase tracking-wider font-semibold">{r.category}</span>
                    </div>
                    <p className="text-white/75 text-xs leading-relaxed">{r.message}</p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-white/55 text-[11px]">{label}</span>
      <span className="text-white">{value}</span>
    </div>
  )
}
