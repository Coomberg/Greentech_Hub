import React, { useEffect, useState } from 'react'
import { Landmark, LayoutDashboard, FolderOpen, PlusCircle, BarChart3, Activity, FileText } from 'lucide-react'
import ModuleHeader from '../../hub/ModuleHeader'
import { BankabilityProject, BankabilityTab } from '../../../lib/bankability/types'
import { NE_BANKABILITY_SAMPLES } from '../../../data/bankabilitySamples'
import OverviewTab from './views/OverviewTab'
import ProjectsTab from './views/ProjectsTab'
import NewProjectWizard from './views/NewProjectWizard'
import FinancialModelsTab from './views/FinancialModelsTab'
import SensitivityTab from './views/SensitivityTab'
import ReportTab from './views/ReportTab'

const STORAGE_KEY = 'ne_ceih_bankability_projects'

const TABS: { id: BankabilityTab; label: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={14} /> },
  { id: 'projects', label: 'My Projects', icon: <FolderOpen size={14} /> },
  { id: 'new-project', label: 'New Project', icon: <PlusCircle size={14} /> },
  { id: 'financial-models', label: 'Financial Model', icon: <BarChart3 size={14} /> },
  { id: 'sensitivity', label: 'Sensitivity', icon: <Activity size={14} /> },
  { id: 'report', label: 'Report', icon: <FileText size={14} /> },
]

function loadProjects(): BankabilityProject[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
  } catch {
    // fall through to samples
  }
  return NE_BANKABILITY_SAMPLES
}

export default function BankabilityModule() {
  const [projects, setProjects] = useState<BankabilityProject[]>(() => loadProjects())
  const [activeTab, setActiveTab] = useState<BankabilityTab>('overview')
  const [activeProjectId, setActiveProjectId] = useState<string | null>(NE_BANKABILITY_SAMPLES[0]?.id ?? null)

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(projects)) } catch { /* ignore quota */ }
  }, [projects])

  const activeProject = projects.find((p) => p.id === activeProjectId) ?? null

  const openProject = (id: string, targetTab: BankabilityTab = 'financial-models') => {
    setActiveProjectId(id)
    setActiveTab(targetTab)
  }

  const saveProject = (project: BankabilityProject) => {
    setProjects((prev) => {
      const idx = prev.findIndex((p) => p.id === project.id)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = project
        return next
      }
      return [project, ...prev]
    })
    setActiveProjectId(project.id)
    setActiveTab('financial-models')
  }

  const deleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id))
    if (activeProjectId === id) {
      setActiveProjectId(projects[0]?.id ?? null)
    }
  }

  const renderTab = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewTab projects={projects} onOpenProject={openProject} onNavigate={setActiveTab} />
      case 'projects':
        return <ProjectsTab projects={projects} onOpenProject={openProject} onNewProject={() => setActiveTab('new-project')} onDeleteProject={deleteProject} />
      case 'new-project':
        return <NewProjectWizard onComplete={saveProject} onCancel={() => setActiveTab('projects')} />
      case 'financial-models':
        return <FinancialModelsTab project={activeProject} onNavigate={setActiveTab} />
      case 'sensitivity':
        return <SensitivityTab project={activeProject} onNavigate={setActiveTab} />
      case 'report':
        return <ReportTab project={activeProject} onNavigate={setActiveTab} onUpdateProject={saveProject} />
      default:
        return null
    }
  }

  return (
    <div className="p-6">
      <ModuleHeader
        title="Energy Economics & Bankability Studio"
        subtitle="Lender-ready financial models — LCOE, IRR, NPV, DSCR, bankability scoring"
        icon={<Landmark size={22} className="text-green-400" />}
        accentColor="bg-green-500/20"
      />

      {/* Sub-navigation */}
      <div className="flex items-center gap-1 mb-5 p-1 rounded-xl bg-white/3 border border-white/8 w-fit">
        {TABS.map((t) => {
          const isActive = activeTab === t.id
          const disabledForNoProject = (t.id === 'financial-models' || t.id === 'sensitivity' || t.id === 'report') && !activeProject?.modelResult
          return (
            <button key={t.id} onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
                isActive ? 'bg-green-500/20 text-green-400 border border-green-500/25' :
                disabledForNoProject ? 'text-white/25 hover:text-white/50' :
                'text-white/55 hover:text-white/80 hover:bg-white/5'
              }`}>
              {t.icon}
              {t.label}
            </button>
          )
        })}
      </div>

      {/* Active project hint for model-dependent tabs */}
      {(activeTab === 'financial-models' || activeTab === 'sensitivity' || activeTab === 'report') && projects.length > 0 && (
        <div className="flex items-center gap-2 mb-4 text-xs text-white/40">
          <span>Active project:</span>
          <select
            value={activeProjectId ?? ''}
            onChange={(e) => setActiveProjectId(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-md px-2 py-1 text-white text-xs focus:outline-none focus:border-green-500/50 font-mono">
            {projects.filter((p) => !!p.modelResult || activeTab !== 'financial-models').map((p) => (
              <option key={p.id} value={p.id} className="bg-slate-800">{p.inputs.fundamentals.name}</option>
            ))}
          </select>
        </div>
      )}

      {renderTab()}
    </div>
  )
}
