import React, { useState } from 'react'
import { Brain, FileSearch, AlertTriangle, CheckCircle2, XCircle, TrendingDown } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts'
import ModuleHeader from '../../hub/ModuleHeader'
import { ESG_ENTITIES, DISCLOSURE_METRICS } from '../../../data/hubModuleData'

const disclosureStatusConfig: Record<string, { color: string; bg: string }> = {
  strong: { color: 'text-green-400', bg: 'bg-green-500/20' },
  adequate: { color: 'text-blue-400', bg: 'bg-blue-500/20' },
  weak: { color: 'text-yellow-400', bg: 'bg-yellow-500/20' },
  missing: { color: 'text-red-400', bg: 'bg-red-500/20' },
}

const REGIONAL_EMISSIONS = [
  { name: 'Teesside Industrial', scope1: 142000, scope2: 48000, scope3: 0 },
  { name: 'NHS Trusts', scope1: 8940, scope2: 6720, scope3: 0 },
  { name: 'Local Authorities', scope1: 10140, scope2: 7030, scope3: 28200 },
  { name: 'Education', scope1: 1240, scope2: 980, scope3: 3400 },
]

export default function ClimateIntelligenceModule() {
  const [selectedEntity, setSelectedEntity] = useState('esg-001')
  const entity = ESG_ENTITIES.find(e => e.id === selectedEntity)
  const avgDisclosure = Math.round(ESG_ENTITIES.reduce((s, e) => s + e.disclosureQuality, 0) / ESG_ENTITIES.length)
  const entitiesWithScope3 = ESG_ENTITIES.filter(e => e.scope3 !== null).length

  const radarData = DISCLOSURE_METRICS.map(m => ({
    subject: m.category.split(' ').slice(0, 2).join(' '),
    score: m.score,
    fullMark: m.maxScore,
  }))

  return (
    <div className="p-6">
      <ModuleHeader
        title="Climate Intelligence Layer"
        subtitle="Level 2 Processing — Agentic AI for ESG normalization, disclosure quality, Scope 1/2/3 harmonization"
        icon={<Brain size={22} className="text-indigo-400" />}
        accentColor="bg-indigo-500/20"
      />

      {/* KPIs */}
      <div className="grid grid-cols-5 gap-3 mb-6">
        {[
          { label: 'Entities Tracked', value: ESG_ENTITIES.length.toString(), sub: 'LA, NHS, College, Industrial', color: 'border-indigo-500' },
          { label: 'Avg Disclosure', value: `${avgDisclosure}/100`, sub: avgDisclosure >= 70 ? 'Above threshold' : 'Below target', color: avgDisclosure >= 70 ? 'border-green-500' : 'border-yellow-500' },
          { label: 'Scope 3 Coverage', value: `${entitiesWithScope3}/${ESG_ENTITIES.length}`, sub: 'Scope 3 data collected', color: 'border-cyan-500' },
          { label: 'Frameworks Normalised', value: '4', sub: 'GHG, CDP, NHS, SECR', color: 'border-purple-500' },
          { label: 'Governance Gaps', value: ESG_ENTITIES.reduce((s, e) => s + e.governanceGaps.length, 0).toString(), sub: 'Across all entities', color: 'border-orange-500' },
        ].map((kpi) => (
          <div key={kpi.label} className={`metric-card p-3 border-l-2 ${kpi.color}`}>
            <p className="text-white/40 text-[10px] font-medium uppercase tracking-wider">{kpi.label}</p>
            <p className="text-white text-xl font-bold mt-1">{kpi.value}</p>
            <p className="text-white/30 text-[10px] mt-1">{kpi.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        {/* Regional Emissions Breakdown */}
        <div className="module-card rounded-xl p-5">
          <h3 className="text-white/70 text-sm font-semibold mb-4">Regional Emissions by Sector (tCO2e/yr)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={REGIONAL_EMISSIONS} layout="vertical">
              <XAxis type="number" tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <YAxis type="category" dataKey="name" tick={{ fill: '#94A3B8', fontSize: 9 }} width={110} />
              <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
              <Bar dataKey="scope1" fill="#16A34A" stackId="a" name="Scope 1" />
              <Bar dataKey="scope2" fill="#3B82F6" stackId="a" name="Scope 2" />
              <Bar dataKey="scope3" fill="#8B5CF6" stackId="a" name="Scope 3" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-3 p-2 bg-indigo-500/10 rounded-lg">
            <p className="text-indigo-400/80 text-[10px] leading-relaxed">
              The Climate Intelligence Layer normalises data across GHG Protocol, CDP Cities, NHS Green Plan,
              and SECR frameworks. Scope 3 represents the largest share but remains fragmented across 12+ entities.
            </p>
          </div>
        </div>

        {/* Disclosure Quality Radar */}
        <div className="module-card rounded-xl p-5">
          <h3 className="text-white/70 text-sm font-semibold mb-4">Disclosure Quality Assessment</h3>
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.1)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#94A3B8', fontSize: 9 }} />
              <PolarRadiusAxis tick={{ fill: '#94A3B8', fontSize: 9 }} domain={[0, 20]} />
              <Radar name="Score" dataKey="score" stroke="#818CF8" fill="#818CF830" strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-3">
            {DISCLOSURE_METRICS.map((m) => {
              const config = disclosureStatusConfig[m.status]
              return (
                <div key={m.category} className="flex items-center justify-between text-[10px]">
                  <span className="text-white/50">{m.category}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-white/60 font-mono">{m.score}/{m.maxScore}</span>
                    <span className={`px-1.5 py-0.5 rounded font-semibold ${config.bg} ${config.color}`}>{m.status.toUpperCase()}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Entity Selector + Detail */}
      <div className="module-card rounded-xl p-5 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white/70 text-sm font-semibold">Entity ESG Profile</h3>
          <select
            value={selectedEntity}
            onChange={(e) => setSelectedEntity(e.target.value)}
            className="bg-white/5 border border-white/10 rounded px-3 py-1.5 text-white text-xs focus:outline-none focus:border-indigo-500/50"
          >
            {ESG_ENTITIES.map(e => (
              <option key={e.id} value={e.id} className="bg-slate-800">{e.name}</option>
            ))}
          </select>
        </div>

        {entity && (
          <div className="grid grid-cols-3 gap-4">
            {/* Emissions */}
            <div className="space-y-3">
              <h4 className="text-white/50 text-xs font-semibold uppercase tracking-wider">Emissions (tCO2e/yr)</h4>
              {[
                { label: 'Scope 1 (Direct)', value: entity.scope1, color: 'bg-green-500' },
                { label: 'Scope 2 (Location)', value: entity.scope2Location, color: 'bg-blue-500' },
                { label: 'Scope 2 (Market)', value: entity.scope2Market, color: 'bg-blue-400' },
                { label: 'Scope 3 (Value Chain)', value: entity.scope3, color: 'bg-purple-500' },
              ].map(row => (
                <div key={row.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${row.color}`} />
                    <span className="text-white/50 text-xs">{row.label}</span>
                  </div>
                  <span className="text-white font-mono text-sm font-bold">
                    {row.value !== null ? row.value.toLocaleString() : <span className="text-white/25 text-xs">No data</span>}
                  </span>
                </div>
              ))}
              <div className="mt-2 pt-2 border-t border-white/8">
                <div className="flex items-center justify-between">
                  <span className="text-white/40 text-xs">Disclosure Quality</span>
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${entity.disclosureQuality >= 70 ? 'bg-green-500' : entity.disclosureQuality >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
                        style={{ width: `${entity.disclosureQuality}%` }} />
                    </div>
                    <span className="text-white font-mono text-sm font-bold">{entity.disclosureQuality}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Targets */}
            <div className="space-y-3">
              <h4 className="text-white/50 text-xs font-semibold uppercase tracking-wider">Targets & Framework</h4>
              <div className="space-y-2">
                <div className="p-2 rounded bg-white/3">
                  <p className="text-white/30 text-[10px]">Near-Term</p>
                  <p className="text-white text-xs font-medium">{entity.nearTermTarget}</p>
                </div>
                <div className="p-2 rounded bg-white/3">
                  <p className="text-white/30 text-[10px]">Long-Term</p>
                  <p className="text-white text-xs font-medium">{entity.longTermTarget}</p>
                </div>
                <div className="p-2 rounded bg-white/3">
                  <p className="text-white/30 text-[10px]">Net Zero</p>
                  <p className="text-white text-xs font-medium">{entity.netZeroTarget}</p>
                </div>
                <div className="p-2 rounded bg-white/3">
                  <p className="text-white/30 text-[10px]">Framework</p>
                  <p className="text-white text-xs font-medium">{entity.reportingFramework}</p>
                </div>
              </div>
            </div>

            {/* Governance Gaps */}
            <div className="space-y-3">
              <h4 className="text-white/50 text-xs font-semibold uppercase tracking-wider">Governance Gaps</h4>
              <div className="space-y-2">
                {entity.governanceGaps.map((gap, i) => (
                  <div key={i} className="flex items-start gap-2 p-2 rounded bg-yellow-500/10">
                    <AlertTriangle size={12} className="text-yellow-400 flex-shrink-0 mt-0.5" />
                    <p className="text-white/50 text-[10px] leading-relaxed">{gap}</p>
                  </div>
                ))}
              </div>
              <div className="mt-2 space-y-1.5">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-white/40">Water Reuse</span>
                  <span className="text-white/60 font-mono">{entity.waterReuse !== null ? `${entity.waterReuse}%` : 'N/A'}</span>
                </div>
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-white/40">Waste Recycling</span>
                  <span className="text-white/60 font-mono">{entity.wasteRecycling !== null ? `${entity.wasteRecycling}%` : 'N/A'}</span>
                </div>
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-white/40">Last Audit</span>
                  <span className="text-white/60 font-mono">{entity.lastAudit}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Scope 3 Challenge */}
      <div className="module-card rounded-xl p-4">
        <h4 className="text-white/50 text-xs font-semibold uppercase tracking-wider mb-3">The Scope 3 Challenge — Semantic Normalisation</h4>
        <div className="grid grid-cols-3 gap-4 text-[10px]">
          <div className="p-2 bg-indigo-500/10 rounded-lg">
            <p className="text-indigo-400/80 font-medium mb-1">Problem</p>
            <p className="text-white/40 leading-relaxed">
              Scope 3 emissions (value chain) represent the largest footprint share but are buried in PDF reports,
              regulatory filings, and inconsistent spreadsheets across 12+ regional entities.
            </p>
          </div>
          <div className="p-2 bg-indigo-500/10 rounded-lg">
            <p className="text-indigo-400/80 font-medium mb-1">Solution</p>
            <p className="text-white/40 leading-relaxed">
              Agentic AI extracts and normalises data from unstructured documents, harmonising water reuse,
              waste categorisation, and emissions metrics across different reporting frameworks.
            </p>
          </div>
          <div className="p-2 bg-indigo-500/10 rounded-lg">
            <p className="text-indigo-400/80 font-medium mb-1">Outcome</p>
            <p className="text-white/40 leading-relaxed">
              AI-driven benchmarking creates a "confident, investable market" by providing trusted,
              verifiable data on carbon reduction progress for investors and policy leaders.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
