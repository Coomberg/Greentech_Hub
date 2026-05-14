import React, { useState } from 'react'
import { Search, Landmark, Plus, ChevronRight, Trash2 } from 'lucide-react'
import { BankabilityProject } from '../../../../lib/bankability/types'
import { fmtPercent, fmtCurrency, scoreStatus, statusText } from '../../../../lib/bankability/format'

type Filter = 'All' | 'Complete' | 'Draft' | 'Archived'

interface Props {
  projects: BankabilityProject[]
  onOpenProject: (id: string, targetTab?: 'financial-models' | 'report') => void
  onNewProject: () => void
  onDeleteProject: (id: string) => void
}

export default function ProjectsTab({ projects, onOpenProject, onNewProject, onDeleteProject }: Props) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<Filter>('All')
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const filtered = projects.filter((p) => {
    const matchesSearch = !search ||
      p.inputs.fundamentals.name.toLowerCase().includes(search.toLowerCase()) ||
      p.inputs.fundamentals.type.toLowerCase().includes(search.toLowerCase())
    const matchesFilter = filter === 'All' || p.status === filter
    return matchesSearch && matchesFilter
  })

  return (
    <div>
      {/* Toolbar */}
      <div className="flex items-center gap-3 mb-5">
        <div className="relative flex-1 max-w-md">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or technology..."
            className="w-full bg-white/5 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-white text-sm focus:outline-none focus:border-green-500/50 placeholder:text-white/20" />
        </div>
        <div className="flex items-center gap-1 bg-white/3 rounded-lg p-0.5 border border-white/8">
          {(['All', 'Complete', 'Draft', 'Archived'] as Filter[]).map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${
                filter === f ? 'bg-green-500/20 text-green-400' : 'text-white/50 hover:text-white/70'
              }`}>{f}</button>
          ))}
        </div>
        <button onClick={onNewProject}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30 transition text-sm font-semibold ml-auto">
          <Plus size={14} /> New Project
        </button>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="module-card rounded-xl p-12 text-center">
          <Landmark size={32} className="text-white/20 mx-auto mb-3" />
          <p className="text-white/50 text-sm">No projects match the current filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {filtered.map((p) => {
            const s = p.bankabilityScore?.score
            const st = s ? scoreStatus(s) : 'amber'
            const isDeleting = deletingId === p.id
            return (
              <div key={p.id} className="module-card rounded-xl p-4 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-bold truncate">{p.inputs.fundamentals.name}</p>
                    <p className="text-white/40 text-[11px]">{p.inputs.fundamentals.capacity} {p.inputs.fundamentals.capacityUnit} · {p.inputs.fundamentals.jurisdiction}</p>
                  </div>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase ${
                    p.status === 'Complete' ? 'bg-green-500/15 text-green-400' :
                    p.status === 'Draft' ? 'bg-yellow-500/15 text-yellow-400' :
                    'bg-white/10 text-white/40'
                  }`} title={p.statusLabel}>{p.statusLabel ?? p.status}</span>
                </div>

                <p className="text-[10px] text-white/30 uppercase tracking-wider font-semibold">{p.inputs.fundamentals.type}</p>

                <div className="grid grid-cols-3 gap-2 pt-1 border-t border-white/5">
                  <div>
                    <p className="text-white/35 text-[9px] uppercase tracking-wider">IRR</p>
                    <p className="text-white text-sm font-mono font-bold">{fmtPercent(p.modelResult?.irr ?? null)}</p>
                  </div>
                  <div>
                    <p className="text-white/35 text-[9px] uppercase tracking-wider">Score</p>
                    <p className={`text-sm font-mono font-bold ${statusText(st)}`}>{s ?? '—'}<span className="text-white/30 text-xs">/100</span></p>
                  </div>
                  <div>
                    <p className="text-white/35 text-[9px] uppercase tracking-wider">Min DSCR</p>
                    <p className="text-white text-sm font-mono font-bold">{p.modelResult?.minDSCR !== undefined ? p.modelResult.minDSCR.toFixed(2) + 'x' : '—'}</p>
                  </div>
                </div>

                <div className="text-[10px] text-white/40 font-mono pt-1">
                  CapEx {fmtCurrency(p.inputs.costs.capexTotal + p.inputs.costs.preDevCosts)}
                </div>

                {isDeleting ? (
                  <div className="flex gap-1.5">
                    <button onClick={() => { onDeleteProject(p.id); setDeletingId(null) }}
                      className="flex-1 px-2 py-1.5 rounded-md bg-red-500/20 text-red-400 border border-red-500/30 text-[11px] font-semibold">
                      Confirm delete
                    </button>
                    <button onClick={() => setDeletingId(null)}
                      className="px-2 py-1.5 rounded-md bg-white/5 text-white/50 border border-white/10 text-[11px]">
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-1.5">
                    <button onClick={() => onOpenProject(p.id, 'financial-models')}
                      className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded-md bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20 transition text-[11px] font-semibold">
                      Model <ChevronRight size={11} />
                    </button>
                    <button onClick={() => onOpenProject(p.id, 'report')}
                      className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded-md bg-white/5 text-white/70 border border-white/10 hover:bg-white/10 transition text-[11px] font-semibold">
                      Report
                    </button>
                    <button onClick={() => setDeletingId(p.id)}
                      className="px-2 py-1.5 rounded-md bg-white/5 text-white/40 border border-white/10 hover:text-red-400 hover:border-red-500/30 transition">
                      <Trash2 size={11} />
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
