import React from 'react'
import { ProjectInputs, ProjectType, Jurisdiction, ProjectStage } from '../../../../lib/bankability/types'

const PROJECT_TYPES: ProjectType[] = [
  'Solar PV', 'Onshore Wind', 'Offshore Wind', 'Battery Storage (BESS)',
  'Green Hydrogen', 'Hybrid Solar+BESS', 'Industrial Decarbonisation', 'CCUS', 'Other',
]

const JURISDICTIONS: Jurisdiction[] = [
  'United Kingdom', 'Ireland', 'Germany', 'France', 'Netherlands', 'United States', 'Australia', 'Other',
]

const STAGES: ProjectStage[] = ['Concept', 'Pre-FEED', 'FEED', 'Ready-to-Build', 'Operational']

interface Props {
  inputs: ProjectInputs
  onUpdate: (patch: Partial<ProjectInputs['fundamentals']>) => void
}

export default function StepFundamentals({ inputs, onUpdate }: Props) {
  const f = inputs.fundamentals
  return (
    <div>
      <h3 className="text-white text-base font-bold mb-1">Project Fundamentals</h3>
      <p className="text-white/40 text-xs mb-5">Name, technology, jurisdiction and stage. Defaults will be estimated from these in Step 2.</p>

      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="text-white/50 text-xs font-semibold block mb-1.5">Project Name *</label>
          <input value={f.name} onChange={(e) => onUpdate({ name: e.target.value })}
            placeholder="e.g. Teesworks BESS Alpha"
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 placeholder:text-white/20" />
        </div>

        <div>
          <label className="text-white/50 text-xs font-semibold block mb-1.5">Technology</label>
          <select value={f.type} onChange={(e) => onUpdate({ type: e.target.value as ProjectType })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50">
            {PROJECT_TYPES.map((t) => <option key={t} value={t} className="bg-slate-800">{t}</option>)}
          </select>
        </div>

        <div>
          <label className="text-white/50 text-xs font-semibold block mb-1.5">Jurisdiction</label>
          <select value={f.jurisdiction} onChange={(e) => onUpdate({ jurisdiction: e.target.value as Jurisdiction })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50">
            {JURISDICTIONS.map((j) => <option key={j} value={j} className="bg-slate-800">{j}</option>)}
          </select>
        </div>

        <div>
          <label className="text-white/50 text-xs font-semibold block mb-1.5">Capacity</label>
          <div className="flex gap-2">
            <input type="number" value={f.capacity || ''} onChange={(e) => onUpdate({ capacity: parseFloat(e.target.value) || 0 })}
              className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 font-mono" />
            <select value={f.capacityUnit} onChange={(e) => onUpdate({ capacityUnit: e.target.value as 'MW' | 'MWh' | 'tH2/day' })}
              className="w-28 bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50">
              <option value="MW" className="bg-slate-800">MW</option>
              <option value="MWh" className="bg-slate-800">MWh</option>
              <option value="tH2/day" className="bg-slate-800">tH2/day</option>
            </select>
          </div>
        </div>

        <div>
          <label className="text-white/50 text-xs font-semibold block mb-1.5">Project Stage</label>
          <select value={f.stage} onChange={(e) => onUpdate({ stage: e.target.value as ProjectStage })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50">
            {STAGES.map((s) => <option key={s} value={s} className="bg-slate-800">{s}</option>)}
          </select>
        </div>

        <div>
          <label className="text-white/50 text-xs font-semibold block mb-1.5">Lifetime (years)</label>
          <input type="number" value={f.lifetime || ''} onChange={(e) => onUpdate({ lifetime: parseInt(e.target.value) || 0 })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 font-mono" />
        </div>

        <div className="col-span-2">
          <label className="text-white/50 text-xs font-semibold block mb-1.5">Description</label>
          <textarea value={f.description} onChange={(e) => onUpdate({ description: e.target.value })}
            rows={2} placeholder="Short development narrative, location, offtake intentions, grid position..."
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:border-green-500/50 placeholder:text-white/20 resize-none" />
        </div>
      </div>
    </div>
  )
}
