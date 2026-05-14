import React, { useState } from 'react'
import { Shield, Link2, CheckCircle2, Clock, AlertTriangle, Zap, Droplets, Lock } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts'
import ModuleHeader from '../../hub/ModuleHeader'
import { HYDROGEN_BATCHES, DLT_TRANSACTIONS } from '../../../data/hubModuleData'

const certStatusConfig: Record<string, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  pending: { label: 'Pending', color: 'text-white/40', bg: 'bg-white/10', icon: <Clock size={12} /> },
  verified: { label: 'Verified', color: 'text-blue-400', bg: 'bg-blue-500/20', icon: <CheckCircle2 size={12} /> },
  certified: { label: 'Certified', color: 'text-green-400', bg: 'bg-green-500/20', icon: <Shield size={12} /> },
  rejected: { label: 'Rejected', color: 'text-red-400', bg: 'bg-red-500/20', icon: <AlertTriangle size={12} /> },
}

const PRODUCTION_TREND = [
  { day: '12 Apr', volume: 4200, renewable: 90, certified: 4200 },
  { day: '13 Apr', volume: 8400, renewable: 85, certified: 8400 },
  { day: '14 Apr', volume: 3800, renewable: 70, certified: 0 },
  { day: '15 Apr', volume: 6200, renewable: 48, certified: 0 },
  { day: '16 Apr', volume: 5100, renewable: 100, certified: 0 },
]

const ENERGY_MIX_TOTAL = (() => {
  const mix: Record<string, number> = {}
  HYDROGEN_BATCHES.forEach(b => {
    b.energySourceMix.forEach(s => {
      const key = s.source.split('(')[0].trim()
      mix[key] = (mix[key] || 0) + (s.percentage * b.volumeKg / 100)
    })
  })
  return Object.entries(mix).map(([name, value]) => ({ name, value: Math.round(value) }))
})()
const MIX_COLORS = ['#3B82F6', '#F59E0B', '#6B7280']

const txTypeConfig: Record<string, { color: string; bg: string }> = {
  production: { color: 'text-blue-400', bg: 'bg-blue-500/20' },
  certification: { color: 'text-green-400', bg: 'bg-green-500/20' },
  transfer: { color: 'text-purple-400', bg: 'bg-purple-500/20' },
  retirement: { color: 'text-orange-400', bg: 'bg-orange-500/20' },
}

export default function HydrogenDLTModule() {
  const [selectedBatch, setSelectedBatch] = useState<string | null>(null)
  const totalVolume = HYDROGEN_BATCHES.reduce((s, b) => s + b.volumeKg, 0)
  const certifiedVolume = HYDROGEN_BATCHES.filter(b => b.certificationStatus === 'certified').reduce((s, b) => s + b.volumeKg, 0)
  const avgCarbon = (HYDROGEN_BATCHES.reduce((s, b) => s + b.carbonIntensity, 0) / HYDROGEN_BATCHES.length).toFixed(2)
  const gridFlexBatches = HYDROGEN_BATCHES.filter(b => b.gridFlexTriggered).length

  return (
    <div className="p-6">
      <ModuleHeader
        title="Green Hydrogen Certifier — DLT Layer"
        subtitle="Distributed Ledger Technology for end-to-end hydrogen certification and GridFlex integration"
        icon={<Shield size={22} className="text-emerald-400" />}
        accentColor="bg-emerald-500/20"
      />

      {/* KPIs */}
      <div className="grid grid-cols-6 gap-3 mb-6">
        {[
          { label: 'Total Production', value: `${(totalVolume / 1000).toFixed(1)}t`, sub: 'H2 this week', color: 'border-emerald-500' },
          { label: 'Certified Green', value: `${(certifiedVolume / 1000).toFixed(1)}t`, sub: `${Math.round(certifiedVolume / totalVolume * 100)}% of production`, color: 'border-green-500' },
          { label: 'Avg Carbon Intensity', value: `${avgCarbon}`, sub: 'kgCO2e/kgH2', color: parseFloat(avgCarbon) < 1 ? 'border-green-500' : 'border-yellow-500' },
          { label: 'DLT Transactions', value: DLT_TRANSACTIONS.length.toString(), sub: 'Immutable records', color: 'border-blue-500' },
          { label: 'GridFlex Triggered', value: `${gridFlexBatches}/${HYDROGEN_BATCHES.length}`, sub: 'Peak renewable prod.', color: 'border-cyan-500' },
          { label: 'Buyers Matched', value: HYDROGEN_BATCHES.filter(b => b.buyer).length.toString(), sub: 'Verified offtake', color: 'border-purple-500' },
        ].map((kpi) => (
          <div key={kpi.label} className={`metric-card p-3 border-l-2 ${kpi.color}`}>
            <p className="text-white/40 text-[10px] font-medium uppercase tracking-wider">{kpi.label}</p>
            <p className="text-white text-lg font-bold mt-1">{kpi.value}</p>
            <p className="text-white/30 text-[10px] mt-1">{kpi.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        {/* Production Trend */}
        <div className="module-card rounded-xl p-5 col-span-2">
          <h3 className="text-white/70 text-sm font-semibold mb-4">Daily Production & Certification (kg H2)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={PRODUCTION_TREND}>
              <XAxis dataKey="day" tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
              <Bar dataKey="volume" fill="#16A34A40" name="Total Production (kg)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="certified" fill="#16A34A" name="Certified Green (kg)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Energy Source Mix */}
        <div className="module-card rounded-xl p-5">
          <h3 className="text-white/70 text-sm font-semibold mb-4">Energy Source Mix (weighted)</h3>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={ENERGY_MIX_TOTAL} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={65}
                label={({ name, value }) => `${name}: ${(value / 1000).toFixed(1)}t`}>
                {ENERGY_MIX_TOTAL.map((_, i) => (
                  <Cell key={i} fill={MIX_COLORS[i % MIX_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 p-2 bg-emerald-500/10 rounded-lg">
            <p className="text-emerald-400/80 text-[10px] leading-relaxed">
              GridFlex integration triggers production during peak renewable periods,
              maximising "green" certification and preventing curtailment.
            </p>
          </div>
        </div>
      </div>

      {/* Batch Table */}
      <div className="module-card rounded-xl p-5 mb-6">
        <h3 className="text-white/70 text-sm font-semibold mb-4">Hydrogen Batch Register</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/8">
              {['Batch Ref', 'Producer', 'Date', 'Volume', 'Renewable %', 'Carbon Intensity', 'Status', 'GridFlex', 'Buyer', 'DLT Hash'].map(h => (
                <th key={h} className="text-left text-white/40 text-xs font-medium py-2 px-2">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {HYDROGEN_BATCHES.map((batch) => {
              const status = certStatusConfig[batch.certificationStatus]
              return (
                <tr key={batch.id} className="border-b border-white/4 hover:bg-white/3 transition-colors cursor-pointer"
                  onClick={() => setSelectedBatch(batch.id === selectedBatch ? null : batch.id)}>
                  <td className="py-3 px-2 text-white font-mono text-xs font-medium">{batch.batchRef}</td>
                  <td className="py-3 px-2 text-white/60 text-xs">{batch.producer}</td>
                  <td className="py-3 px-2 text-white/50 font-mono text-[10px]">{batch.productionDate}</td>
                  <td className="py-3 px-2 text-white/60 font-mono text-xs">{batch.volumeKg.toLocaleString()} kg</td>
                  <td className="py-3 px-2">
                    <span className={`font-mono text-xs font-bold ${batch.renewablePercentage >= 80 ? 'text-green-400' : batch.renewablePercentage >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                      {batch.renewablePercentage}%
                    </span>
                  </td>
                  <td className="py-3 px-2">
                    <span className={`font-mono text-xs font-bold ${batch.carbonIntensity < 1 ? 'text-green-400' : batch.carbonIntensity < 3 ? 'text-yellow-400' : 'text-red-400'}`}>
                      {batch.carbonIntensity} kgCO2e
                    </span>
                  </td>
                  <td className="py-3 px-2">
                    <span className={`flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded ${status.bg} ${status.color}`}>
                      {status.icon} {status.label}
                    </span>
                  </td>
                  <td className="py-3 px-2">
                    {batch.gridFlexTriggered
                      ? <Zap size={14} className="text-green-400" />
                      : <span className="text-white/20 text-xs">No</span>}
                  </td>
                  <td className="py-3 px-2 text-white/50 text-xs">{batch.buyer || <span className="text-white/20">Unmatched</span>}</td>
                  <td className="py-3 px-2">
                    {batch.dltTxHash ? (
                      <span className="text-blue-400/60 font-mono text-[10px]">{batch.dltTxHash}</span>
                    ) : (
                      <span className="text-white/20 text-[10px]">Pending</span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* DLT Transaction Log */}
      <div className="module-card rounded-xl p-5 mb-6">
        <div className="flex items-center gap-3 mb-4">
          <Link2 size={16} className="text-emerald-400" />
          <h3 className="text-white/70 text-sm font-semibold">DLT Transaction Ledger</h3>
          <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-semibold">IMMUTABLE</span>
        </div>
        <div className="space-y-1.5">
          {DLT_TRANSACTIONS.map((tx) => {
            const typeConf = txTypeConfig[tx.type]
            return (
              <div key={tx.id} className="flex items-center gap-4 p-2.5 rounded-lg bg-white/2 hover:bg-white/4 transition-colors text-[10px]">
                <span className="text-white/25 font-mono w-16">#{tx.blockNumber}</span>
                <span className="text-white/30 font-mono w-32">{tx.timestamp}</span>
                <span className={`font-bold px-1.5 py-0.5 rounded w-20 text-center ${typeConf.bg} ${typeConf.color}`}>
                  {tx.type.toUpperCase()}
                </span>
                <span className="text-white/50 font-mono w-36">{tx.batchRef}</span>
                <span className="text-white/40 w-28">{tx.from}</span>
                <span className="text-white/20">{'\u2192'}</span>
                <span className="text-white/40 w-28">{tx.to}</span>
                <span className="text-white/60 font-mono w-20 text-right">{tx.volumeKg.toLocaleString()} kg</span>
                <span className="ml-auto">
                  {tx.verified
                    ? <Lock size={10} className="text-green-400" />
                    : <Clock size={10} className="text-yellow-400" />}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Trust Layer */}
      <div className="module-card rounded-xl p-4">
        <h4 className="text-white/50 text-xs font-semibold uppercase tracking-wider mb-3">DLT Trust Layer Architecture</h4>
        <div className="grid grid-cols-4 gap-4 text-[10px]">
          {[
            { title: 'Source-of-Origin', detail: 'Renewable energy source verified via grid meter data and wind/solar generation timestamps.' },
            { title: 'Carbon Intensity', detail: 'Calculated per-batch using grid emission factors and renewable percentage at time of production.' },
            { title: 'Immutable Ledger', detail: 'Every production, certification, transfer, and retirement event recorded on distributed ledger.' },
            { title: 'GridFlex Integration', detail: 'Production prioritised during peak renewable generation to maximise green status and prevent curtailment.' },
          ].map(r => (
            <div key={r.title} className="p-2 bg-emerald-500/10 rounded-lg">
              <p className="text-emerald-400/80 font-medium mb-1">{r.title}</p>
              <p className="text-white/40 leading-relaxed">{r.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
