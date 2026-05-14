import React, { useState } from 'react'
import { FileText, Download, Sparkles, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { BankabilityProject, BankabilityScoreBreakdown, BankabilityTab } from '../../../../lib/bankability/types'
import { fmtCurrency, fmtPercent, scoreStatus, statusText } from '../../../../lib/bankability/format'

interface Props {
  project: BankabilityProject | null
  onNavigate: (tab: BankabilityTab) => void
  onUpdateProject: (updated: BankabilityProject) => void
}

const BREAKDOWN_LABELS: { key: keyof BankabilityScoreBreakdown; label: string; max: number }[] = [
  { key: 'irrScore', label: 'IRR vs Target', max: 25 },
  { key: 'dscrScore', label: 'DSCR Covenant', max: 20 },
  { key: 'lcoeScore', label: 'LCOE Benchmark', max: 15 },
  { key: 'policyScore', label: 'Policy Stack', max: 15 },
  { key: 'revenueScore', label: 'Revenue Certainty', max: 15 },
  { key: 'capexScore', label: 'CapEx Confidence', max: 10 },
]

export default function ReportTab({ project, onNavigate, onUpdateProject }: Props) {
  const [generating, setGenerating] = useState(false)

  if (!project || !project.bankabilityScore || !project.modelResult) {
    return (
      <div className="module-card rounded-xl p-10 text-center">
        <AlertTriangle size={28} className="text-yellow-400 mx-auto mb-3" />
        <p className="text-white text-sm font-semibold mb-1">No report available yet</p>
        <p className="text-white/40 text-xs mb-5">Open a completed project to generate a bankability report.</p>
        <button onClick={() => onNavigate('projects')}
          className="px-5 py-2 rounded-lg bg-green-500/20 text-green-400 border border-green-500/30 text-sm font-semibold hover:bg-green-500/30 transition">
          Open Projects
        </button>
      </div>
    )
  }

  const score = project.bankabilityScore
  const f = project.inputs.fundamentals
  const m = project.modelResult
  const st = scoreStatus(score.score)
  const circumference = 2 * Math.PI * 90
  const dashArray = (score.score / 100) * circumference
  const gaugeColor = st === 'green' ? '#16A34A' : st === 'amber' ? '#D97706' : '#DC2626'

  const generateNarrative = () => {
    setGenerating(true)
    // Simulated AI narrative (no Claude API key required for demo)
    setTimeout(() => {
      const executiveSummary = `${f.name} is a ${f.capacity} ${f.capacityUnit} ${f.type} development ${f.stage === 'Operational' ? 'in operation' : `at ${f.stage} stage`} in ${f.jurisdiction}, modelled over a ${f.lifetime}-year lifetime. The financial model returns a pre-tax IRR of ${fmtPercent(m.irr)} against a target of ${fmtPercent(project.inputs.financial.targetIRR)}, with minimum DSCR of ${m.minDSCR.toFixed(2)}x versus the ${project.inputs.financial.targetDSCR}x covenant and cumulative NPV of ${fmtCurrency(m.npv)} at a weighted average cost of capital of ${(m.wacc * 100).toFixed(2)}%.

Levelised cost of energy resolves to £${(m.lcoe.lcoh ?? m.lcoe.lcos ?? m.lcoe.lcoe).toFixed(1)}, which is ${score.breakdown.lcoeScore >= 10 ? 'competitive against' : 'above'} the technology benchmark range (£${m.lcoe.benchmarkLow.toFixed(0)}–${m.lcoe.benchmarkHigh.toFixed(0)}). Payback is achieved in year ${m.paybackPeriod} and projected equity multiple across the project life is ${m.equityMultiple.toFixed(2)}x.

Aggregate bankability score is ${score.score}/100, classifying the project as ${score.label}. ${score.label === 'BANKABLE' ? 'The structure is consistent with senior debt appetite from the nominated lender class and no material covenant breaches are expected under the base case.' : score.label === 'CONDITIONAL' ? 'The project requires focused mitigation on the weakest score components before it will achieve a confident senior debt commitment.' : 'Material restructuring of capital stack, offtake, or cost base is required before the project can support senior debt financing.'}`

      const conclusions = `Key bankability drivers: the ${score.breakdown.revenueScore >= 15 ? 'fixed-price revenue structure' : 'revenue structure'} and ${project.inputs.revenue.policyStack.ukCfD ? 'UK CfD support' : project.inputs.revenue.policyStack.usIRA ? 'IRA tax credit eligibility' : 'policy stack'} underpin revenue certainty, while ${m.minDSCR >= project.inputs.financial.targetDSCR ? 'DSCR headroom is adequate under base case loading' : 'DSCR headroom is tight and lender reserves may be required'}. ${project.sensitivityResult && project.sensitivityResult.tornado[0] ? `Sensitivity analysis identifies ${project.sensitivityResult.tornado[0].variable.toLowerCase()} as the single largest IRR driver, with a ${(project.sensitivityResult.tornado[0].impact * 100).toFixed(1)}pp spread across the ±20% stress band.` : ''}

Recommended mitigants: ${project.sensitivityResult && project.sensitivityResult.riskFlags.length > 0 ? project.sensitivityResult.riskFlags.slice(0, 2).map((r) => r.message.split('.')[0].toLowerCase()).join('; ') : 'continue to firm up EPC pricing, secure long-term offtake, and complete independent P90 capacity factor assessment prior to financial close'}. Document package should include independent engineer review, detailed financial model audit, and sponsor covenant schedule prior to senior-debt credit committee.`

      onUpdateProject({
        ...project,
        aiNarrative: { executiveSummary, conclusions },
      })
      setGenerating(false)
    }, 1400)
  }

  const narrative = project.aiNarrative

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-white text-lg font-bold">Bankability Report — {f.name}</h2>
          <p className="text-white/40 text-xs">Lender-ready package with score gauge, breakdown, risk flags and AI narrative.</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={generateNarrative} disabled={generating}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition ${
              generating ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 animate-pulse' :
              narrative ? 'bg-white/5 text-white/70 border border-white/10 hover:bg-white/10' :
              'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 hover:bg-indigo-500/30'
            }`}>
            <Sparkles size={13} /> {generating ? 'Generating narrative...' : narrative ? 'Regenerate AI Narrative' : 'Generate AI Narrative'}
          </button>
          <button onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 text-white/70 border border-white/10 hover:bg-white/10 transition text-xs font-semibold">
            <Download size={13} /> Export PDF
          </button>
        </div>
      </div>

      {/* Gauge + score panel */}
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="module-card rounded-xl p-5 flex flex-col items-center justify-center">
          <div className="relative w-56 h-56">
            <svg viewBox="0 0 200 200" className="w-56 h-56 -rotate-90">
              <circle cx="100" cy="100" r="90" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="14" />
              <circle cx="100" cy="100" r="90" fill="none" stroke={gaugeColor} strokeWidth="14" strokeLinecap="round"
                strokeDasharray={`${dashArray} ${circumference}`} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-5xl font-bold font-mono" style={{ color: gaugeColor }}>{score.score}</span>
              <span className="text-white/40 text-xs">/100</span>
              <span className="mt-2 text-xs font-bold tracking-wider uppercase" style={{ color: gaugeColor }}>{score.label}</span>
            </div>
          </div>
        </div>

        <div className="col-span-2 module-card rounded-xl p-5">
          <h3 className="text-white/70 text-sm font-semibold mb-3">Score Breakdown</h3>
          <div className="space-y-2">
            {BREAKDOWN_LABELS.map((b) => {
              const value = score.breakdown[b.key] as number
              const pct = (value / b.max) * 100
              const c = value / b.max >= 0.8 ? '#16A34A' : value / b.max >= 0.5 ? '#D97706' : '#DC2626'
              return (
                <div key={b.key}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-white/70">{b.label}</span>
                    <span className="font-mono font-bold text-white">{value}<span className="text-white/30">/{b.max}</span></span>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: c }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Key deal metrics table */}
      <div className="module-card rounded-xl p-5 mb-4">
        <h3 className="text-white/70 text-sm font-semibold mb-3">Key Deal Metrics</h3>
        <div className="grid grid-cols-4 gap-4 text-xs">
          <DealRow label="Capacity" value={`${f.capacity} ${f.capacityUnit}`} />
          <DealRow label="Stage" value={f.stage} />
          <DealRow label="Lifetime" value={`${f.lifetime} yrs`} />
          <DealRow label="Jurisdiction" value={f.jurisdiction} />
          <DealRow label="Total CapEx" value={fmtCurrency(project.inputs.costs.capexTotal + project.inputs.costs.preDevCosts)} />
          <DealRow label="WACC" value={fmtPercent(m.wacc)} />
          <DealRow label="IRR (pre-tax)" value={fmtPercent(m.irr)} />
          <DealRow label="IRR (post-tax)" value={fmtPercent(m.irrPostTax)} />
          <DealRow label="NPV" value={fmtCurrency(m.npv)} status={m.npv >= 0 ? 'green' : 'red'} />
          <DealRow label="Min DSCR" value={`${m.minDSCR.toFixed(2)}x`} status={m.minDSCR >= project.inputs.financial.targetDSCR ? 'green' : 'red'} />
          <DealRow label="Payback" value={`${m.paybackPeriod} yrs`} />
          <DealRow label="Equity Multiple" value={`${m.equityMultiple.toFixed(2)}x`} />
        </div>
      </div>

      {/* AI Narrative */}
      <div className="module-card rounded-xl p-5 mb-4">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles size={14} className="text-indigo-400" />
          <h3 className="text-white/80 text-sm font-semibold">AI-Assisted Narrative</h3>
          {narrative && <span className="text-[9px] bg-green-500/20 text-green-400 px-2 py-0.5 rounded font-semibold">GENERATED</span>}
        </div>
        {narrative ? (
          <div className="space-y-4 text-sm text-white/75 leading-relaxed">
            <div>
              <p className="text-white/50 text-[10px] font-semibold uppercase tracking-wider mb-1">Executive Summary</p>
              <p className="whitespace-pre-wrap">{narrative.executiveSummary}</p>
            </div>
            <div>
              <p className="text-white/50 text-[10px] font-semibold uppercase tracking-wider mb-1">Conclusions & Recommended Mitigants</p>
              <p className="whitespace-pre-wrap">{narrative.conclusions}</p>
            </div>
          </div>
        ) : (
          <div className="text-center py-6">
            <FileText size={28} className="text-white/20 mx-auto mb-3" />
            <p className="text-white/50 text-sm">Click <span className="text-indigo-400 font-semibold">Generate AI Narrative</span> to produce a lender-ready executive summary and conclusions.</p>
          </div>
        )}
      </div>

      {/* Disclaimer */}
      <div className="p-3 bg-white/3 border border-white/8 rounded-lg flex items-start gap-2">
        <CheckCircle2 size={13} className="text-white/30 mt-0.5 flex-shrink-0" />
        <p className="text-white/40 text-[10px] leading-relaxed">
          This bankability report is generated from modelled data, technology benchmarks calibrated by Dr Kevin O\u2019Brien (March 2026) and AI-assisted narrative. It is intended for indicative lender discussions only and does not constitute investment advice, a financial model audit, or an underwriting commitment.
        </p>
      </div>
    </div>
  )
}

function DealRow({ label, value, status }: { label: string; value: string; status?: 'green' | 'amber' | 'red' }) {
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-white/5">
      <span className="text-white/50">{label}</span>
      <span className={`font-mono font-semibold ${status ? statusText(status) : 'text-white'}`}>{value}</span>
    </div>
  )
}
