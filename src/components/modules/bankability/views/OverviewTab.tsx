import React from 'react'
import { TrendingUp, CheckCircle2, FileText, Landmark, ChevronRight, Zap, Scale, Factory, Info } from 'lucide-react'
import { BankabilityProject, BankabilityTab } from '../../../../lib/bankability/types'
import { fmtCurrency, fmtPercent, scoreStatus, statusBorder, statusText } from '../../../../lib/bankability/format'

interface Props {
  projects: BankabilityProject[]
  onOpenProject: (id: string) => void
  onNavigate: (tab: BankabilityTab) => void
}

export default function OverviewTab({ projects, onOpenProject, onNavigate }: Props) {
  const complete = projects.filter((p) => p.status === 'Complete')
  const draft = projects.filter((p) => p.status === 'Draft')

  const irrs = complete.map((p) => p.modelResult?.irr).filter((x): x is number => typeof x === 'number')
  const avgIrr = irrs.length > 0 ? irrs.reduce((a, b) => a + b, 0) / irrs.length : null

  const scores = complete.map((p) => p.bankabilityScore?.score).filter((x): x is number => typeof x === 'number')
  const avgScore = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0

  const bankableCount = complete.filter((p) => (p.bankabilityScore?.score ?? 0) >= 75).length
  const totalCapex = complete.reduce((sum, p) => sum + (p.inputs.costs.capexTotal + p.inputs.costs.preDevCosts), 0)
  const inProgressCount = draft.length

  return (
    <div>
      {/* KPI Row */}
      <div className="grid grid-cols-5 gap-3 mb-5">
        <div className="metric-card p-3 border-l-2 border-green-500"
          title="Total projects with an entry in Bankability Studio, including Complete models and those still in progress.">
          <div className="flex items-center gap-1">
            <p className="text-white/40 text-[10px] font-medium uppercase tracking-wider">Full Financial Models</p>
            <Info size={9} className="text-white/30" />
          </div>
          <p className="text-white text-lg font-bold mt-1 font-mono">{projects.length}</p>
          <p className="text-green-400/60 text-xs mt-1">{complete.length} Complete \u00b7 {inProgressCount} In Progress</p>
        </div>
        <div className="metric-card p-3 border-l-2 border-green-500">
          <p className="text-white/40 text-[10px] font-medium uppercase tracking-wider">Avg Project IRR</p>
          <p className="text-white text-lg font-bold mt-1 font-mono">{fmtPercent(avgIrr)}</p>
          <p className="text-green-400/60 text-xs mt-1">Pre-tax, across {complete.length} completed models</p>
        </div>
        <div className={`metric-card p-3 border-l-2 ${statusBorder(scoreStatus(avgScore))}`}
          title="Average across completed financial models only. Matches the Regional Dashboard Avg Bankability figure for consistency.">
          <div className="flex items-center gap-1">
            <p className="text-white/40 text-[10px] font-medium uppercase tracking-wider">Avg Bankability</p>
            <Info size={9} className="text-white/30" />
          </div>
          <p className="text-white text-lg font-bold mt-1 font-mono">{avgScore.toFixed(0)}<span className="text-white/30 text-sm"> /100</span></p>
          <p className={`${statusText(scoreStatus(avgScore))} text-xs mt-1 opacity-70`}>Across {complete.length} completed models</p>
        </div>
        <div className="metric-card p-3 border-l-2 border-emerald-500">
          <p className="text-white/40 text-[10px] font-medium uppercase tracking-wider">Modelled CapEx</p>
          <p className="text-white text-lg font-bold mt-1 font-mono">{fmtCurrency(totalCapex)}</p>
          <p className="text-emerald-400/60 text-xs mt-1">Complete models only</p>
        </div>
        <div className="metric-card p-3 border-l-2 border-indigo-500">
          <p className="text-white/40 text-[10px] font-medium uppercase tracking-wider">Reports Generated</p>
          <p className="text-white text-lg font-bold mt-1 font-mono">{complete.filter((p) => !!p.aiNarrative?.executiveSummary).length}</p>
          <p className="text-indigo-400/60 text-xs mt-1">AI narratives produced</p>
        </div>
      </div>

      {/* Main content: recent projects + quick actions */}
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2 module-card rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-white/70 text-sm font-semibold">Recent Projects</h3>
            <button onClick={() => onNavigate('projects')} className="text-green-400 text-xs font-semibold hover:text-green-300 flex items-center gap-1">
              View all <ChevronRight size={12} />
            </button>
          </div>
          <div className="space-y-2">
            {projects.slice(0, 5).map((p) => {
              const s = p.bankabilityScore?.score
              const st = s ? scoreStatus(s) : 'amber'
              return (
                <button key={p.id} onClick={() => onOpenProject(p.id)}
                  className="w-full flex items-center justify-between p-3 rounded-lg bg-white/3 hover:bg-white/5 border border-white/5 hover:border-green-500/20 transition text-left group">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${st === 'green' ? 'bg-green-500/15' : st === 'amber' ? 'bg-yellow-500/15' : 'bg-red-500/15'}`}>
                      <Landmark size={14} className={statusText(st)} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-semibold truncate">{p.inputs.fundamentals.name}</p>
                      <p className="text-white/40 text-[10px]">{p.inputs.fundamentals.type} · {p.inputs.fundamentals.capacity} {p.inputs.fundamentals.capacityUnit} · {p.inputs.fundamentals.stage}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-[11px] font-mono">
                    <div className="text-right">
                      <p className="text-white/35 text-[9px] uppercase tracking-wider">IRR</p>
                      <p className="text-white">{fmtPercent(p.modelResult?.irr ?? null)}</p>
                    </div>
                    <div className="text-right w-14">
                      <p className="text-white/35 text-[9px] uppercase tracking-wider">Score</p>
                      <p className={statusText(st)}>{s ?? '—'}<span className="text-white/30">/100</span></p>
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-1 rounded uppercase ${
                      p.status === 'Complete' ? 'bg-green-500/15 text-green-400' :
                      p.status === 'Draft' ? 'bg-yellow-500/15 text-yellow-400' : 'bg-white/10 text-white/40'
                    }`} title={p.statusLabel}>{p.statusLabel ?? p.status}</span>
                    <ChevronRight size={14} className="text-white/20 group-hover:text-white/60 transition" />
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Right column: quick actions + cross-module */}
        <div className="space-y-4">
          <div className="module-card rounded-xl p-5">
            <h3 className="text-white/70 text-sm font-semibold mb-3">Quick Actions</h3>
            <div className="space-y-2">
              <button onClick={() => onNavigate('new-project')}
                className="w-full flex items-center gap-2 p-2.5 rounded-lg bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20 transition text-sm font-semibold">
                <TrendingUp size={14} /> New Project Model
              </button>
              <button onClick={() => onNavigate('financial-models')}
                className="w-full flex items-center gap-2 p-2.5 rounded-lg bg-white/5 text-white/70 border border-white/10 hover:bg-white/10 transition text-sm font-medium">
                <TrendingUp size={14} /> Open Financial Model
              </button>
              <button onClick={() => onNavigate('sensitivity')}
                className="w-full flex items-center gap-2 p-2.5 rounded-lg bg-white/5 text-white/70 border border-white/10 hover:bg-white/10 transition text-sm font-medium">
                <CheckCircle2 size={14} /> Sensitivity Analysis
              </button>
              <button onClick={() => onNavigate('report')}
                className="w-full flex items-center gap-2 p-2.5 rounded-lg bg-white/5 text-white/70 border border-white/10 hover:bg-white/10 transition text-sm font-medium">
                <FileText size={14} /> Bankability Report
              </button>
            </div>
          </div>

          <div className="module-card rounded-xl p-4">
            <h4 className="text-white/50 text-[10px] font-semibold uppercase tracking-wider mb-2">Cross-Module Data Inputs</h4>
            <div className="space-y-1.5 text-[11px]">
              <div
                className="flex items-center gap-2 text-yellow-400/70"
                title="Source: NESO ETYS 2024, Annex 2 \u2014 Zone B7 constraint analysis"
              >
                <Zap size={11} />
                <span>Grid B7 zone \u2014 15% curtailment risk</span>
                <Info size={9} className="text-yellow-400/50" />
              </div>
              <div
                className="flex items-center gap-2 text-orange-400/70"
                title="Source: DESNZ AR6 Allocation Results, September 2024"
              >
                <Scale size={11} />
                <span>Policy \u2014 CfD AR6 strike \u00a352/MWh</span>
                <Info size={9} className="text-orange-400/50" />
              </div>
              <div
                className="flex items-center gap-2 text-cyan-400/70"
                title="Indicative \u2014 calibration pending. Regional-content measurement methodology not yet defined in demo data."
              >
                <Factory size={11} />
                <span>Supply-chain \u2014 82% regional content <span className="text-white/40 italic">(indicative)</span></span>
                <Info size={9} className="text-cyan-400/50" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
