import React from 'react'
import { LayoutDashboard, MapPin, ArrowRight, Plus, Info } from 'lucide-react'
import { BarChart, Bar, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, LabelList } from 'recharts'
import ModuleHeader from '../hub/ModuleHeader'
import { REGIONAL_PROJECTS } from '../../data/regionalProjects'
import { NE_BANKABILITY_SAMPLES } from '../../data/bankabilitySamples'
import { BUILDING_ASSETS, ESG_ENTITIES, DIGITAL_TWIN_MODELS, PUBLIC_ESTATES, HYDROGEN_BATCHES, SKILLS_GAPS } from '../../data/hubModuleData'
import { ModuleId, TechnologyType, RegionalProject } from '../../types'

const TIMELINE_DATA = [
  { quarter: 'Q2 2026', assessed: 3, pipeline: 5 },
  { quarter: 'Q3 2026', assessed: 8, pipeline: 4 },
  { quarter: 'Q4 2026', assessed: 15, pipeline: 6 },
  { quarter: 'Q1 2027', assessed: 22, pipeline: 8 },
  { quarter: 'Q2 2027', assessed: 32, pipeline: 10 },
  { quarter: 'Q3 2027', assessed: 42, pipeline: 8 },
  { quarter: 'Q4 2027', assessed: 50, pipeline: 5 },
]

const statusColors: Record<string, string> = {
  operational: 'bg-green-500',
  construction: 'bg-blue-500',
  feed: 'bg-yellow-500',
  'pre-feed': 'bg-orange-500',
  pipeline: 'bg-gray-500',
}

const statusLabels: Record<string, string> = {
  operational: 'Operational',
  construction: 'Construction',
  feed: 'FEED',
  'pre-feed': 'Pre-FEED',
  pipeline: 'Pipeline',
}

// Greens-only palette — primary hub green stepping through emerald to pale green
// so each technology keeps visual distinction while staying on-brand.
const TECH_COLOURS: Record<string, string> = {
  'offshore-wind': '#16A34A',  // hub-green (primary)
  'ccus': '#15803D',           // hub-green-dark
  'hydrogen': '#10B981',       // emerald-500
  'hybrid': '#22C55E',         // hub-green-light
  'bess': '#34D399',           // emerald-400
  'solar': '#6EE7B7',          // emerald-300
  'onshore-wind': '#047857',   // emerald-700
}

const TECH_LABELS: Record<TechnologyType, string> = {
  'offshore-wind': 'Offshore Wind',
  'onshore-wind': 'Onshore Wind',
  'solar': 'Solar PV',
  'bess': 'BESS',
  'hydrogen': 'Green Hydrogen',
  'ccus': 'CCUS',
  'hybrid': 'Solar + BESS Hybrid',
}

/**
 * Resolve the display score for a regional project.
 * If a Bankability Studio sample is linked and has a computed score, that
 * wins (single source of truth). Otherwise fall back to the desktop score
 * in regionalProjects.ts.
 */
function displayScore(project: RegionalProject): number | null {
  const sample = NE_BANKABILITY_SAMPLES.find((s) => s.linkedRegionalProjectId === project.id)
  if (sample?.bankabilityScore) return sample.bankabilityScore.score
  return project.bankabilityScore
}

/** Projects that have a full Bankability Studio model with a computed score. */
function completeModelledProjects(): RegionalProject[] {
  return REGIONAL_PROJECTS.filter((p) => {
    const sample = NE_BANKABILITY_SAMPLES.find((s) => s.linkedRegionalProjectId === p.id)
    return sample?.status === 'Complete' && !!sample.bankabilityScore
  })
}

interface Props {
  onNavigate: (module: ModuleId) => void
  onOpenOnboarding?: () => void
}

export default function RegionalDashboard({ onNavigate, onOpenOnboarding }: Props) {
  const totalProjects = REGIONAL_PROJECTS.length
  const projectsWithAssessment = REGIONAL_PROJECTS.filter((p) => displayScore(p) !== null)
  const completeModelled = completeModelledProjects()
  const totalCapexM = REGIONAL_PROJECTS.reduce((sum, p) => sum + p.capexM, 0)
  const totalCapexLabel = totalCapexM >= 1000 ? `\u00a3${(totalCapexM / 1000).toFixed(1)}bn` : `\u00a3${totalCapexM.toFixed(0)}m`

  const avgScoreModelled = completeModelled.length > 0
    ? Math.round(completeModelled.reduce((sum, p) => sum + (displayScore(p) ?? 0), 0) / completeModelled.length)
    : 0

  const totalJobs = REGIONAL_PROJECTS.reduce((sum, p) => sum + p.estimatedJobs, 0).toLocaleString()

  // Aggregate CapEx by technology for the bar chart (excluding zero-capex entries)
  const capexByTech: Record<string, number> = {}
  REGIONAL_PROJECTS.forEach((p) => {
    if (p.capexM <= 0) return
    capexByTech[p.technology] = (capexByTech[p.technology] || 0) + p.capexM
  })
  const pipelineByTech = Object.entries(capexByTech)
    .map(([tech, capexM]) => ({
      tech,
      label: TECH_LABELS[tech as TechnologyType] ?? tech,
      capexBn: capexM / 1000,
      capexLabel: capexM >= 1000 ? `\u00a3${(capexM / 1000).toFixed(1)}bn` : `\u00a3${capexM.toFixed(0)}m`,
      color: TECH_COLOURS[tech] ?? '#64748B',
      share: capexM / totalCapexM,
    }))
    .sort((a, b) => b.capexBn - a.capexBn)

  const topTech = pipelineByTech[0]

  return (
    <div className="p-6">
      <ModuleHeader
        title="North East Clean Energy Intelligence Hub"
        subtitle="Regional pipeline overview — North East Combined Authority area"
        icon={<LayoutDashboard size={22} className="text-emerald-400" />}
        accentColor="bg-emerald-500/20"
      />

      {/* Action Bar */}
      {onOpenOnboarding && (
        <div className="flex items-center justify-between mb-6">
          <div />
          <button
            onClick={onOpenOnboarding}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30 transition text-sm font-semibold"
          >
            <Plus size={16} /> Onboard New Entity
          </button>
        </div>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-5 gap-4 mb-6">
        <div className="metric-card p-4 border-l-2 border-green-500">
          <p className="text-white/40 text-xs font-medium">Pipeline Value</p>
          <p className="text-white text-2xl font-bold mt-1">{totalCapexLabel}</p>
          <p className="text-white/30 text-xs mt-1">Sum of tracked project CapEx</p>
        </div>
        <div className="metric-card p-4 border-l-2 border-blue-500" title="All regional projects registered in the Hub, regardless of assessment state.">
          <div className="flex items-center gap-1">
            <p className="text-white/40 text-xs font-medium">Projects Tracked</p>
            <Info size={10} className="text-white/30" />
          </div>
          <p className="text-white text-2xl font-bold mt-1">{totalProjects} <span className="text-white/40 text-base">of {totalProjects}</span></p>
          <p className="text-white/30 text-xs mt-1">{projectsWithAssessment.length} with bankability assessment</p>
        </div>
        <div className={`metric-card p-4 border-l-2 ${avgScoreModelled >= 75 ? 'border-green-500' : avgScoreModelled >= 50 ? 'border-yellow-500' : 'border-red-500'}`}
          title="Average of projects with a full financial model run in Bankability Studio. Desktop-assessed projects are excluded so this number matches the Bankability Studio Overview.">
          <div className="flex items-center gap-1">
            <p className="text-white/40 text-xs font-medium">Avg Bankability</p>
            <Info size={10} className="text-white/30" />
          </div>
          <p className="text-white text-2xl font-bold mt-1">{avgScoreModelled}<span className="text-white/40 text-base">/100</span></p>
          <p className="text-white/30 text-xs mt-1">Across {completeModelled.length} completed models</p>
        </div>
        <div className="metric-card p-4 border-l-2 border-cyan-500">
          <p className="text-white/40 text-xs font-medium">SMEs Activated</p>
          <p className="text-white text-2xl font-bold mt-1">4/6</p>
          <p className="text-white/30 text-xs mt-1">Target: 100+ by Year 3</p>
        </div>
        <div className="metric-card p-4 border-l-2 border-purple-500">
          <p className="text-white/40 text-xs font-medium">Regional Jobs</p>
          <p className="text-white text-2xl font-bold mt-1">{totalJobs}</p>
          <p className="text-white/30 text-xs mt-1">Across all projects</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        {/* Pipeline by Technology — horizontal bar chart, desc sort */}
        <div className="module-card rounded-xl p-5">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-white/70 text-sm font-semibold">Pipeline by Technology</h3>
            <span className="text-white/25 text-[10px] font-mono">CapEx {totalCapexLabel}</span>
          </div>
          {topTech && topTech.share > 0.5 && (
            <p className="text-white/40 text-[10px] mb-3">
              <span className="text-green-400 font-semibold">{(topTech.share * 100).toFixed(0)}% {topTech.label}</span>
              {' '}— reflects NE clean energy concentration
            </p>
          )}
          <ResponsiveContainer width="100%" height={Math.max(180, pipelineByTech.length * 30)}>
            <BarChart data={pipelineByTech} layout="vertical" margin={{ top: 4, right: 50, left: 12, bottom: 4 }}>
              <XAxis type="number" tick={{ fill: '#94A3B8', fontSize: 9 }} hide />
              <YAxis type="category" dataKey="label" tick={{ fill: '#CBD5E1', fontSize: 10 }} width={110} />
              <Tooltip
                cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                contentStyle={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                formatter={(v: number, _n: string, ctx: any) => [`${ctx.payload.capexLabel} (${(ctx.payload.share * 100).toFixed(1)}%)`, ctx.payload.label]}
              />
              <Bar dataKey="capexBn" radius={[0, 4, 4, 0]}>
                {pipelineByTech.map((row, i) => (
                  <Cell key={i} fill={row.color} />
                ))}
                <LabelList
                  dataKey="capexLabel"
                  position="right"
                  fill="#E2E8F0"
                  fontSize={10}
                  fontFamily="DM Mono, monospace"
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Assessment Timeline */}
        <div className="module-card rounded-xl p-5">
          <h3 className="text-white/70 text-sm font-semibold mb-4">Assessment Roadmap (3-Year Target: 50)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={TIMELINE_DATA}>
              <XAxis dataKey="quarter" tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
              <Bar dataKey="assessed" fill="#16A34A" radius={[4, 4, 0, 0]} name="Cumulative Assessed" />
              <Bar dataKey="pipeline" fill="#3B82F6" radius={[4, 4, 0, 0]} name="New Pipeline" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Module Quick Access */}
        <div className="module-card rounded-xl p-5">
          <h3 className="text-white/70 text-sm font-semibold mb-4">Intelligence Modules</h3>
          <div className="space-y-1.5 max-h-[220px] overflow-y-auto">
            {[
              { id: 'telemetry' as ModuleId, label: 'Telemetry — Neronis\u00ae', count: `${BUILDING_ASSETS.length} buildings`, color: 'bg-teal-500/20 text-teal-400' },
              { id: 'climate-intelligence' as ModuleId, label: 'Climate Intelligence', count: `${ESG_ENTITIES.length} entities`, color: 'bg-indigo-500/20 text-indigo-400' },
              { id: 'digital-twin' as ModuleId, label: 'Digital Twin & Forecast', count: `${DIGITAL_TWIN_MODELS.length} models`, color: 'bg-sky-500/20 text-sky-400' },
              { id: 'bankability' as ModuleId, label: 'Bankability Studio', count: `${completeModelled.length} modelled`, color: 'bg-green-500/20 text-green-400' },
              { id: 'grid' as ModuleId, label: 'Grid & BESS Stacker', count: '5 nodes', color: 'bg-yellow-500/20 text-yellow-400' },
              { id: 'neyped' as ModuleId, label: 'NEYPED Public Estate', count: `${PUBLIC_ESTATES.length} estates`, color: 'bg-amber-500/20 text-amber-400' },
              { id: 'hydrogen-dlt' as ModuleId, label: 'Green H2 Certifier', count: `${HYDROGEN_BATCHES.length} batches`, color: 'bg-emerald-500/20 text-emerald-400' },
              { id: 'supplychain' as ModuleId, label: 'Supply-Chain Cockpit', count: '6 SMEs', color: 'bg-cyan-500/20 text-cyan-400' },
              { id: 'policy' as ModuleId, label: 'Policy Navigator', count: '7 active', color: 'bg-orange-500/20 text-orange-400' },
              { id: 'just-transition' as ModuleId, label: 'Just Transition', count: `${SKILLS_GAPS.filter(g => g.priority === 'critical').length} critical`, color: 'bg-lime-500/20 text-lime-400' },
              { id: 'api-fabric' as ModuleId, label: 'Data API Fabric', count: '8 feeds', color: 'bg-purple-500/20 text-purple-400' },
            ].map((mod) => (
              <button
                key={mod.id}
                onClick={() => onNavigate(mod.id)}
                className="w-full flex items-center justify-between p-2.5 rounded-lg bg-white/3 hover:bg-white/6 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${mod.color}`}>{mod.count}</span>
                  <span className="text-white/70 text-xs">{mod.label}</span>
                </div>
                <ArrowRight size={12} className="text-white/30" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Project Pipeline Table */}
      <div className="module-card rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white/70 text-sm font-semibold">Regional Project Pipeline</h3>
          <span className="text-white/30 text-xs font-mono">{totalProjects} projects tracked</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/8">
                {['Project', 'Technology', 'Capacity', 'CapEx', 'Status', 'Bankability', 'Grid', 'Location'].map(h => (
                  <th key={h} className="text-left text-white/40 text-xs font-medium py-2 px-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {REGIONAL_PROJECTS.map((project) => {
                const score = displayScore(project)
                const isManufacturing = project.assessmentType === 'operational-manufacturing'
                return (
                  <tr key={project.id} className="border-b border-white/4 hover:bg-white/3 transition-colors cursor-pointer" onClick={() => onNavigate('bankability')}>
                    <td className="py-3 px-3">
                      <span className="text-white font-medium">{project.name}</span>
                    </td>
                    <td className="py-3 px-3 text-white/60">{project.technology.replace('-', ' ')}</td>
                    <td className="py-3 px-3 text-white/60 font-mono text-xs">{project.capacity}</td>
                    <td className="py-3 px-3 text-white/60 font-mono text-xs">{project.capex}</td>
                    <td className="py-3 px-3">
                      <span
                        className="inline-flex items-center gap-1.5 text-xs"
                        title={project.statusLabel}
                      >
                        <span className={`w-2 h-2 rounded-full ${statusColors[project.status]}`} />
                        {project.statusLabel ?? statusLabels[project.status]}
                        {project.statusLabel && <Info size={10} className="text-white/30" />}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      {score !== null ? (
                        <span className={`font-mono font-bold text-xs ${
                          score >= 75 ? 'text-green-400' :
                          score >= 50 ? 'text-yellow-400' : 'text-red-400'
                        }`}>
                          {score}/100
                        </span>
                      ) : isManufacturing ? (
                        <span
                          className="inline-flex items-center gap-1 text-white/40 text-[10px] font-medium"
                          title="Manufacturing facility — supply-chain indicator only, not project-financed via this model."
                        >
                          Manufacturing asset
                          <Info size={10} className="text-white/30" />
                        </span>
                      ) : project.assessmentType === 'full-model' ? (
                        <span
                          className="text-yellow-400/70 text-[10px]"
                          title="Full financial model exists in Bankability Studio — currently in modelling-in-progress state pending calibration."
                        >Modelling in progress</span>
                      ) : (
                        <span className="text-white/25 text-xs">Not assessed</span>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <span className={`text-xs font-medium ${
                        project.gridStatus === 'connected' ? 'text-green-400' :
                        project.gridStatus === 'queued' ? 'text-yellow-400' :
                        project.gridStatus === 'constrained' ? 'text-red-400' :
                        project.gridStatus === 'n/a' ? 'text-white/30' : 'text-white/25'
                      }`}>
                        {project.gridStatus.replace('-', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span className="text-white/40 text-xs flex items-center gap-1">
                        <MapPin size={10} /> {project.location}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
