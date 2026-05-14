import React from 'react'
import { AlertTriangle, FileText } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Line, LineChart, ReferenceLine, BarChart, Bar, CartesianGrid } from 'recharts'
import { BankabilityProject, BankabilityTab } from '../../../../lib/bankability/types'
import { fmtCurrency, fmtPercent, fmtNumber, fmtLCOEUnit, scoreStatus, statusBorder, statusText } from '../../../../lib/bankability/format'

interface Props {
  project: BankabilityProject | null
  onNavigate: (tab: BankabilityTab) => void
}

const TOOLTIP_STYLE = {
  background: '#1E293B',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '8px',
  color: '#fff',
  fontSize: '11px',
}

export default function FinancialModelsTab({ project, onNavigate }: Props) {
  if (!project || !project.modelResult) {
    return (
      <div className="module-card rounded-xl p-10 text-center">
        <AlertTriangle size={28} className="text-yellow-400 mx-auto mb-3" />
        <p className="text-white text-sm font-semibold mb-1">No financial model available</p>
        <p className="text-white/40 text-xs mb-5">Create a new project or open a completed one from the Projects tab.</p>
        <button onClick={() => onNavigate('new-project')}
          className="px-5 py-2 rounded-lg bg-green-500/20 text-green-400 border border-green-500/30 text-sm font-semibold hover:bg-green-500/30 transition">
          + New Project Model
        </button>
      </div>
    )
  }

  const m = project.modelResult
  const f = project.inputs.fundamentals
  const fin = project.inputs.financial
  const score = project.bankabilityScore?.score ?? 0
  const scoreSt = scoreStatus(score)
  const lcoeUnit = fmtLCOEUnit(f.type)
  const lcoeValue = m.lcoe.lcoh ?? m.lcoe.lcos ?? m.lcoe.lcoe

  const dscrStatus = m.minDSCR >= fin.targetDSCR ? 'green' : m.minDSCR >= 1.15 ? 'amber' : 'red'
  const irrStatus = m.irr !== null && m.irr >= fin.targetIRR ? 'green' : 'amber'
  const lcoeStatus = lcoeValue <= m.lcoe.benchmarkMid ? 'green' : lcoeValue <= m.lcoe.benchmarkHigh ? 'amber' : 'red'

  return (
    <div>
      {/* Project header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-white text-lg font-bold">{f.name}</h2>
          <p className="text-white/40 text-xs">{f.type} · {f.capacity} {f.capacityUnit} · {f.jurisdiction} · {f.stage}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
            scoreSt === 'green' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
            scoreSt === 'amber' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
            'bg-red-500/20 text-red-400 border border-red-500/30'
          }`}>{project.bankabilityScore?.label} · {score}/100</span>
          <button onClick={() => onNavigate('report')}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30 transition text-xs font-semibold">
            <FileText size={13} /> Generate Report
          </button>
        </div>
      </div>

      {/* Core metrics row */}
      <div className="grid grid-cols-6 gap-3 mb-5">
        <div className={`metric-card p-3 border-l-2 ${statusBorder(lcoeStatus)}`}>
          <p className="text-white/40 text-[10px] font-medium uppercase tracking-wider">LCOE</p>
          <p className="text-white text-lg font-bold mt-1 font-mono">{lcoeValue.toFixed(lcoeValue < 20 ? 2 : 1)}</p>
          <p className={`text-[10px] mt-0.5 ${statusText(lcoeStatus)} opacity-70`}>
            {lcoeUnit} · Bench £{m.lcoe.benchmarkLow.toFixed(0)}-{m.lcoe.benchmarkHigh.toFixed(0)}
          </p>
        </div>
        <div className={`metric-card p-3 border-l-2 ${statusBorder(irrStatus)}`}>
          <p className="text-white/40 text-[10px] font-medium uppercase tracking-wider">IRR Pre-Tax</p>
          <p className="text-white text-lg font-bold mt-1 font-mono">{fmtPercent(m.irr)}</p>
          <p className={`text-[10px] mt-0.5 ${statusText(irrStatus)} opacity-70`}>Target {fmtPercent(fin.targetIRR)}</p>
        </div>
        <div className="metric-card p-3 border-l-2 border-green-500">
          <p className="text-white/40 text-[10px] font-medium uppercase tracking-wider">NPV @ WACC</p>
          <p className="text-white text-lg font-bold mt-1 font-mono">{fmtCurrency(m.npv)}</p>
          <p className="text-green-400/60 text-[10px] mt-0.5">WACC {(m.wacc * 100).toFixed(1)}%</p>
        </div>
        <div className={`metric-card p-3 border-l-2 ${statusBorder(dscrStatus)}`}>
          <p className="text-white/40 text-[10px] font-medium uppercase tracking-wider">Min DSCR</p>
          <p className="text-white text-lg font-bold mt-1 font-mono">{m.minDSCR.toFixed(2)}x</p>
          <p className={`text-[10px] mt-0.5 ${statusText(dscrStatus)} opacity-70`}>Covenant {fin.targetDSCR}x</p>
        </div>
        <div className="metric-card p-3 border-l-2 border-sky-500">
          <p className="text-white/40 text-[10px] font-medium uppercase tracking-wider">Payback</p>
          <p className="text-white text-lg font-bold mt-1 font-mono">{m.paybackPeriod}y</p>
          <p className="text-sky-400/70 text-[10px] mt-0.5">Target {fin.targetPayback}y</p>
        </div>
        <div className="metric-card p-3 border-l-2 border-indigo-500">
          <p className="text-white/40 text-[10px] font-medium uppercase tracking-wider">Equity Multiple</p>
          <p className="text-white text-lg font-bold mt-1 font-mono">{m.equityMultiple.toFixed(2)}x</p>
          <p className="text-indigo-400/70 text-[10px] mt-0.5">Lifetime</p>
        </div>
      </div>

      {/* Cash flow & DSCR charts */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="module-card rounded-xl p-5">
          <h3 className="text-white/70 text-sm font-semibold mb-3">{f.lifetime}-Year Cash Flow (£m)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={m.cashFlows}>
              <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="year" tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => v.toFixed(2)} />
              <Area type="monotone" dataKey="revenue" fill="#16A34A20" stroke="#16A34A" name="Revenue" strokeWidth={1.5} />
              <Area type="monotone" dataKey="ebitda" fill="#3B82F620" stroke="#3B82F6" name="EBITDA" strokeWidth={1.5} />
              <Area type="monotone" dataKey="debtService" fill="#F59E0B20" stroke="#F59E0B" name="Debt Service" strokeWidth={1.5} />
              <Area type="monotone" dataKey="netCashFlow" fill="#8B5CF620" stroke="#8B5CF6" name="Net Cash" strokeWidth={1.5} />
            </AreaChart>
          </ResponsiveContainer>
          <div className="flex items-center gap-3 mt-2 text-[10px] flex-wrap">
            <Legend color="#16A34A" label="Revenue" />
            <Legend color="#3B82F6" label="EBITDA" />
            <Legend color="#F59E0B" label="Debt Service" />
            <Legend color="#8B5CF6" label="Net Cash" />
          </div>
        </div>

        <div className="module-card rounded-xl p-5">
          <h3 className="text-white/70 text-sm font-semibold mb-3">DSCR Profile (covenant = {fin.targetDSCR}x)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={m.cashFlows.filter((r) => r.debtService > 0)}>
              <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="year" tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} domain={[0, 'auto']} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => v.toFixed(2) + 'x'} />
              <ReferenceLine y={fin.targetDSCR} stroke="#EF4444" strokeDasharray="4 4" label={{ value: 'Covenant', fill: '#EF4444', fontSize: 10, position: 'right' }} />
              <Line type="monotone" dataKey="dscr" stroke="#16A34A" strokeWidth={2} dot={{ r: 2.5, fill: '#16A34A' }} name="DSCR" />
            </LineChart>
          </ResponsiveContainer>
          <div className="flex items-center gap-3 mt-2 text-[10px]">
            <span className="text-white/50">Avg DSCR <span className="text-white font-mono font-bold">{m.avgDSCR.toFixed(2)}x</span></span>
            <span className="text-white/50">Min DSCR <span className={`font-mono font-bold ${statusText(dscrStatus)}`}>{m.minDSCR.toFixed(2)}x</span></span>
          </div>
        </div>
      </div>

      {/* LCOE breakdown */}
      <div className="module-card rounded-xl p-5 mb-4">
        <h3 className="text-white/70 text-sm font-semibold mb-3">LCOE Cost Composition vs Benchmark Band</h3>
        <div className="grid grid-cols-4 gap-4">
          <div className="col-span-3">
            <div className="h-10 bg-white/3 border border-white/10 rounded-lg overflow-hidden flex">
              <div className="flex items-center justify-center text-[10px] font-semibold text-white" style={{ background: '#16A34A', width: `${m.lcoe.capexShare}%` }} title={`CapEx ${m.lcoe.capexShare.toFixed(0)}%`}>
                {m.lcoe.capexShare > 8 && `CapEx ${m.lcoe.capexShare.toFixed(0)}%`}
              </div>
              <div className="flex items-center justify-center text-[10px] font-semibold text-white" style={{ background: '#F59E0B', width: `${m.lcoe.opexShare}%` }} title={`OpEx ${m.lcoe.opexShare.toFixed(0)}%`}>
                {m.lcoe.opexShare > 8 && `OpEx ${m.lcoe.opexShare.toFixed(0)}%`}
              </div>
              <div className="flex items-center justify-center text-[10px] font-semibold text-white" style={{ background: '#8B5CF6', width: `${m.lcoe.financingShare}%` }} title={`Financing ${m.lcoe.financingShare.toFixed(0)}%`}>
                {m.lcoe.financingShare > 8 && `Financing ${m.lcoe.financingShare.toFixed(0)}%`}
              </div>
            </div>
            <div className="mt-2 relative h-6 bg-gradient-to-r from-green-500/30 via-yellow-500/30 to-red-500/30 rounded-lg">
              {(() => {
                const min = Math.min(m.lcoe.benchmarkLow * 0.6, lcoeValue * 0.9)
                const max = Math.max(m.lcoe.benchmarkHigh * 1.3, lcoeValue * 1.1)
                const pct = ((lcoeValue - min) / (max - min)) * 100
                const lowPct = ((m.lcoe.benchmarkLow - min) / (max - min)) * 100
                const highPct = ((m.lcoe.benchmarkHigh - min) / (max - min)) * 100
                return (
                  <>
                    <div className="absolute top-0 bottom-0 border-l border-dashed border-green-400/60" style={{ left: `${lowPct}%` }} />
                    <div className="absolute top-0 bottom-0 border-l border-dashed border-red-400/60" style={{ left: `${highPct}%` }} />
                    <div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border-2 border-slate-900 shadow-lg" style={{ left: `calc(${pct}% - 6px)` }} />
                  </>
                )
              })()}
            </div>
            <p className="text-white/35 text-[10px] mt-1">Marker = project LCOE; dashed lines = benchmark band low / high.</p>
          </div>
          <div className="space-y-1 font-mono text-xs">
            <div className="flex justify-between"><span className="text-white/50">Project</span><span className={statusText(lcoeStatus)}>{lcoeValue.toFixed(1)}</span></div>
            <div className="flex justify-between"><span className="text-white/50">Bench Low</span><span className="text-green-400">{m.lcoe.benchmarkLow.toFixed(1)}</span></div>
            <div className="flex justify-between"><span className="text-white/50">Bench Mid</span><span className="text-white">{m.lcoe.benchmarkMid.toFixed(1)}</span></div>
            <div className="flex justify-between"><span className="text-white/50">Bench High</span><span className="text-red-400">{m.lcoe.benchmarkHigh.toFixed(1)}</span></div>
          </div>
        </div>
      </div>

      {/* Annual details table (first 10 years) */}
      <div className="module-card rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-white/70 text-sm font-semibold">Annual Cash Flow Table — First 10 Years</h3>
          <span className="text-white/30 text-[10px] font-mono">All values £m · DSCR multiplier</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-white/8 text-white/40 text-[10px] uppercase tracking-wider">
                <th className="text-left py-2 font-semibold">Year</th>
                <th className="text-right py-2 font-semibold">Revenue</th>
                <th className="text-right py-2 font-semibold">OpEx</th>
                <th className="text-right py-2 font-semibold">EBITDA</th>
                <th className="text-right py-2 font-semibold">Debt Svc</th>
                <th className="text-right py-2 font-semibold">Net CF</th>
                <th className="text-right py-2 font-semibold">Cum CF</th>
                <th className="text-right py-2 font-semibold">DSCR</th>
              </tr>
            </thead>
            <tbody className="font-mono">
              {m.cashFlows.slice(0, 10).map((r) => (
                <tr key={r.year} className="border-b border-white/5 text-white/80 hover:bg-white/3">
                  <td className="py-1.5 text-white/60">{r.year}</td>
                  <td className="py-1.5 text-right">{fmtNumber(r.revenue, 2)}</td>
                  <td className="py-1.5 text-right">{fmtNumber(r.opex, 2)}</td>
                  <td className="py-1.5 text-right">{fmtNumber(r.ebitda, 2)}</td>
                  <td className="py-1.5 text-right">{fmtNumber(r.debtService, 2)}</td>
                  <td className={`py-1.5 text-right ${r.netCashFlow >= 0 ? 'text-green-400' : 'text-red-400'}`}>{fmtNumber(r.netCashFlow, 2)}</td>
                  <td className={`py-1.5 text-right ${r.cumulativeCashFlow >= 0 ? 'text-green-400' : 'text-white/50'}`}>{fmtNumber(r.cumulativeCashFlow, 2)}</td>
                  <td className="py-1.5 text-right">{r.dscr > 90 ? '—' : r.dscr.toFixed(2) + 'x'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5 text-white/50">
      <span className="w-2 h-2 rounded-sm" style={{ background: color }} />
      {label}
    </span>
  )
}
