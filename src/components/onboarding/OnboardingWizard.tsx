import React, { useEffect, useState } from 'react'
import {
  X, ChevronRight, ChevronLeft, Building2, Factory, GraduationCap, Flame,
  Upload, CheckCircle2, AlertTriangle, FileText, Radio, Brain, Box, Shield,
  Zap, Users, MapPin, Plus, Trash2, Sparkles, Rocket, Landmark, LayoutDashboard,
} from 'lucide-react'
import { ModuleId } from '../../types'

type EntityType = 'nhs-trust' | 'local-authority' | 'school' | 'college' | 'sme-supplier' | 'industrial-cluster' | 'h2-producer'

interface OnboardingState {
  // Stage 1: Registration
  entityName: string
  entityType: EntityType | ''
  location: string
  primaryContact: string
  contactEmail: string
  sector: string
  // Stage 2: Pathway-specific
  buildingCount: number
  totalFloorArea: string
  annualEnergySpend: string
  heatingSystem: string
  existingBMS: boolean
  existingMetering: string
  employees: number
  existingCarbonData: boolean
  certifications: string[]
  electrolyserCapacity: string
  energySourceContracts: string
  gridConnectionDetails: string
  targetBuyers: string
  programmesOffered: string[]
  programmesText: string
  certificationsText: string
  enrollmentData: string
  // Stage 3: Document uploads
  uploadedDocs: { name: string; type: string; status: 'uploading' | 'extracted' | 'pending' }[]
  // Stage 4: Extracted data (simulated)
  extractedScope1: number | null
  extractedScope2: number | null
  extractedScope3: number | null
  extractedEnergyUse: number | null
  extractedFramework: string
  // Stage 5: Module activation
  activatedModules: string[]
}

const ENTITY_TYPES: { id: EntityType; label: string; icon: React.ReactNode; description: string; color: string }[] = [
  { id: 'nhs-trust', label: 'NHS Trust', icon: <Building2 size={24} />, description: 'Hospital trusts and healthcare estates', color: 'border-blue-500 bg-blue-500/10 text-blue-400' },
  { id: 'local-authority', label: 'Local Authority', icon: <Building2 size={24} />, description: 'Council estates, civic buildings, leisure centres', color: 'border-amber-500 bg-amber-500/10 text-amber-400' },
  { id: 'school', label: 'School / Academy', icon: <GraduationCap size={24} />, description: 'Schools and academy trust portfolios', color: 'border-green-500 bg-green-500/10 text-green-400' },
  { id: 'college', label: 'FE College', icon: <GraduationCap size={24} />, description: 'Further education and training providers', color: 'border-lime-500 bg-lime-500/10 text-lime-400' },
  { id: 'sme-supplier', label: 'SME Supplier', icon: <Factory size={24} />, description: 'Regional supply chain companies', color: 'border-cyan-500 bg-cyan-500/10 text-cyan-400' },
  { id: 'industrial-cluster', label: 'Industrial Cluster', icon: <Factory size={24} />, description: 'Heavy industry, manufacturing, process', color: 'border-orange-500 bg-orange-500/10 text-orange-400' },
  { id: 'h2-producer', label: 'Hydrogen Producer', icon: <Flame size={24} />, description: 'Electrolyser operators and H2 infrastructure', color: 'border-emerald-500 bg-emerald-500/10 text-emerald-400' },
]

const STAGE_LABELS = [
  'Entity Registration',
  'Pathway Data Collection',
  'AI Document Extraction',
  'Baseline & Sensor Planning',
  'Module Activation',
  'Ready to Launch',
]

const isBuildingEntity = (type: EntityType | '') => ['nhs-trust', 'local-authority', 'school', 'college'].includes(type as string)

const SIMULATED_DOCS = [
  { name: 'Annual_Energy_Report_2025.pdf', type: 'Energy Report' },
  { name: 'ESG_Sustainability_Statement.pdf', type: 'ESG Report' },
  { name: 'Carbon_Footprint_Assessment.pdf', type: 'Carbon Report' },
  { name: 'Utility_Bills_Q1-Q4.xlsx', type: 'Utility Data' },
]

interface Props {
  onClose: () => void
  onNavigateToModule?: (moduleId: ModuleId) => void
}

export default function OnboardingWizard({ onClose, onNavigateToModule }: Props) {
  const [stage, setStage] = useState(0)
  const [state, setState] = useState<OnboardingState>({
    entityName: '',
    entityType: '',
    location: '',
    primaryContact: '',
    contactEmail: '',
    sector: '',
    buildingCount: 1,
    totalFloorArea: '',
    annualEnergySpend: '',
    heatingSystem: '',
    existingBMS: false,
    existingMetering: '',
    employees: 0,
    existingCarbonData: false,
    certifications: [],
    certificationsText: '',
    electrolyserCapacity: '',
    energySourceContracts: '',
    gridConnectionDetails: '',
    targetBuyers: '',
    programmesOffered: [],
    programmesText: '',
    enrollmentData: '',
    uploadedDocs: [],
    extractedScope1: null,
    extractedScope2: null,
    extractedScope3: null,
    extractedEnergyUse: null,
    extractedFramework: '',
    activatedModules: [],
  })
  const [extracting, setExtracting] = useState(false)
  const [extracted, setExtracted] = useState(false)
  const [sensorDeployPct, setSensorDeployPct] = useState(0)
  const [revealedModules, setRevealedModules] = useState(0)
  const [activationComplete, setActivationComplete] = useState(false)

  const update = (patch: Partial<OnboardingState>) => setState(prev => ({ ...prev, ...patch }))

  // Animate sensor deployment progress when entering Stage 4
  useEffect(() => {
    if (stage === 3 && isBuildingEntity(state.entityType)) {
      setSensorDeployPct(0)
      const interval = setInterval(() => {
        setSensorDeployPct((prev) => {
          if (prev >= 64) { clearInterval(interval); return 64 }
          return prev + 2
        })
      }, 45)
      return () => clearInterval(interval)
    }
  }, [stage, state.entityType])

  // Reveal modules sequentially on Stage 5
  useEffect(() => {
    if (stage === 4) {
      setRevealedModules(0)
      setActivationComplete(false)
      const modCount = getActivatedModules().length
      let i = 0
      const interval = setInterval(() => {
        i += 1
        setRevealedModules(i)
        if (i >= modCount) {
          clearInterval(interval)
          setTimeout(() => setActivationComplete(true), 300)
        }
      }, 280)
      return () => clearInterval(interval)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, state.entityType, extracted])

  const canAdvance = () => {
    if (stage === 0) return state.entityName && state.entityType && state.location
    return true
  }

  const simulateExtraction = () => {
    setExtracting(true)
    // Simulate upload
    update({
      uploadedDocs: SIMULATED_DOCS.map(d => ({ ...d, status: 'uploading' as const }))
    })

    setTimeout(() => {
      update({
        uploadedDocs: SIMULATED_DOCS.map(d => ({ ...d, status: 'extracted' as const }))
      })
    }, 1500)

    setTimeout(() => {
      // Simulate extracted data based on entity type
      const isNHS = state.entityType === 'nhs-trust'
      const isLA = state.entityType === 'local-authority'
      update({
        extractedScope1: isNHS ? 8940 : isLA ? 4820 : 1240,
        extractedScope2: isNHS ? 6720 : isLA ? 3210 : 980,
        extractedScope3: isNHS ? null : isLA ? 12400 : 3400,
        extractedEnergyUse: isNHS ? 42800 : isLA ? 18400 : 5400,
        extractedFramework: isNHS ? 'NHS England Green Plan' : isLA ? 'GHG Protocol / UK LA CO2 Reporting' : 'FE Sector Climate Commitment',
        uploadedDocs: SIMULATED_DOCS.map(d => ({ ...d, status: 'extracted' as const })),
      })
      setExtracting(false)
      setExtracted(true)
    }, 3000)
  }

  const getActivatedModules = () => {
    const modules: { id: string; name: string; icon: React.ReactNode; active: boolean; reason: string }[] = []

    if (isBuildingEntity(state.entityType)) {
      modules.push(
        { id: 'telemetry', name: 'Telemetry \u2014 Neronis\u00ae', icon: <Radio size={14} />, active: true, reason: 'Building portfolio registered for sensor deployment' },
        { id: 'digital-twin', name: 'Digital Twin & Forecast', icon: <Box size={14} />, active: true, reason: 'Building data enables thermal modelling and retrofit simulation' },
        { id: 'neyped', name: 'NEYPED Public Estate', icon: <Building2 size={14} />, active: true, reason: 'Eligible for public sector decarbonisation funding' },
        { id: 'climate-intelligence', name: 'Climate Intelligence', icon: <Brain size={14} />, active: extracted, reason: extracted ? 'ESG data extracted and normalised' : 'Upload documents to activate' },
      )
    }

    if (state.entityType === 'sme-supplier') {
      modules.push(
        { id: 'supplychain', name: 'Supply-Chain Cockpit', icon: <Factory size={14} />, active: true, reason: 'SME registered for VSME compliance tracking' },
        { id: 'policy', name: 'Policy Navigator', icon: <Zap size={14} />, active: true, reason: 'FEOC/PFE compliance assessment enabled' },
        { id: 'climate-intelligence', name: 'Climate Intelligence', icon: <Brain size={14} />, active: extracted, reason: extracted ? 'Scope 1/2 data extracted' : 'Upload carbon data to activate' },
      )
    }

    if (state.entityType === 'industrial-cluster') {
      modules.push(
        { id: 'climate-intelligence', name: 'Climate Intelligence', icon: <Brain size={14} />, active: extracted, reason: extracted ? 'Industrial emissions normalised' : 'Upload ETS data to activate' },
        { id: 'digital-twin', name: 'Digital Twin & Forecast', icon: <Box size={14} />, active: true, reason: 'Energy system modelling enabled' },
        { id: 'grid', name: 'Grid & BESS', icon: <Zap size={14} />, active: true, reason: 'Grid connection data registered' },
      )
    }

    if (state.entityType === 'h2-producer') {
      modules.push(
        { id: 'hydrogen-dlt', name: 'Green H2 Certifier', icon: <Shield size={14} />, active: true, reason: 'Electrolyser registered for DLT certification' },
        { id: 'grid', name: 'Grid & BESS', icon: <Zap size={14} />, active: true, reason: 'Grid connection enables GridFlex integration' },
        { id: 'climate-intelligence', name: 'Climate Intelligence', icon: <Brain size={14} />, active: true, reason: 'Carbon intensity tracking enabled' },
      )
    }

    if (state.entityType === 'college') {
      modules.push(
        { id: 'just-transition', name: 'Just Transition', icon: <GraduationCap size={14} />, active: true, reason: 'Programme data aligned to regional project pipeline' },
      )
    }

    // Always show these
    modules.push(
      { id: 'bankability', name: 'Bankability Studio', icon: <Building2 size={14} />, active: false, reason: 'Requires project-level financial data' },
      { id: 'api-fabric', name: 'Data API Fabric', icon: <Zap size={14} />, active: true, reason: 'Data feeds connected automatically' },
    )

    return modules
  }

  // Stage 6: Ready to Launch / Welcome to the Hub
  const renderStage6 = () => {
    const modules = getActivatedModules()
    const activeModules = modules.filter((m) => m.active)
    const primaryDest: { id: ModuleId; label: string; description: string; icon: React.ReactNode; color: string } =
      state.entityType === 'h2-producer'
        ? { id: 'hydrogen-dlt', label: 'Open Green H2 Certifier', description: 'Register your first production batch on the DLT.', icon: <Shield size={14} />, color: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' }
        : state.entityType === 'industrial-cluster'
        ? { id: 'digital-twin', label: 'Open Digital Twin & Forecast', description: 'Explore energy system modelling and scenarios.', icon: <Box size={14} />, color: 'border-sky-500/30 bg-sky-500/10 text-sky-300' }
        : state.entityType === 'sme-supplier'
        ? { id: 'supplychain', label: 'Open Supply-Chain Cockpit', description: 'Review VSME compliance and qualified projects.', icon: <Factory size={14} />, color: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300' }
        : state.entityType === 'college'
        ? { id: 'just-transition', label: 'Open Just Transition', description: 'See programme alignment to regional project pipeline.', icon: <GraduationCap size={14} />, color: 'border-lime-500/30 bg-lime-500/10 text-lime-300' }
        : { id: 'climate-intelligence', label: 'Open Climate Intelligence', description: 'Review auto-extracted emissions and targets.', icon: <Brain size={14} />, color: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-300' }

    const canOpenBankability = activeModules.some((m) => m.id === 'grid' || m.id === 'hydrogen-dlt' || state.entityType === 'industrial-cluster' || state.entityType === 'h2-producer')

    const go = (id: ModuleId) => {
      if (onNavigateToModule) {
        onNavigateToModule(id)
        onClose()
      } else {
        onClose()
      }
    }

    return (
      <div>
        {/* Hero success */}
        <div className="relative mb-6 module-card rounded-2xl p-6 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 via-transparent to-emerald-500/5 pointer-events-none" />
          <div className="relative flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-500/40 to-emerald-500/30 border border-green-400/30 flex items-center justify-center glow-green flex-shrink-0">
              <Rocket size={24} className="text-green-300" />
            </div>
            <div className="flex-1">
              <p className="text-green-400 text-[10px] uppercase tracking-[0.2em] font-bold">Onboarding Complete</p>
              <h3 className="text-white text-xl font-bold mt-0.5">{state.entityName || 'Entity'} is live on the Hub</h3>
              <p className="text-white/50 text-sm mt-1">
                {activeModules.length} module{activeModules.length !== 1 ? 's' : ''} activated \u00b7 data feeds connected \u00b7 baseline established{extracted ? '' : ' (pending document extraction)'}.
              </p>
            </div>
            <span className="text-[10px] bg-green-500/20 text-green-400 border border-green-500/30 px-2.5 py-1 rounded-md font-semibold flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 pulse-dot" /> LIVE
            </span>
          </div>
        </div>

        {/* Quick summary chips */}
        <div className="grid grid-cols-4 gap-3 mb-6">
          <div className="metric-card p-3 border-l-2 border-green-500">
            <p className="text-white/40 text-[10px] font-medium uppercase tracking-wider">Entity Type</p>
            <p className="text-white text-sm font-semibold mt-1 truncate">{ENTITY_TYPES.find((t) => t.id === state.entityType)?.label ?? '\u2014'}</p>
            <p className="text-green-400/60 text-[10px] mt-0.5 truncate">{state.location}</p>
          </div>
          <div className="metric-card p-3 border-l-2 border-teal-500">
            <p className="text-white/40 text-[10px] font-medium uppercase tracking-wider">Sensors Scheduled</p>
            <p className="text-white text-sm font-semibold mt-1 font-mono">
              {isBuildingEntity(state.entityType)
                ? (state.buildingCount * 4 + state.buildingCount * 3 + Math.ceil(state.buildingCount * 1.5) + state.buildingCount * 2)
                : '\u2014'}
            </p>
            <p className="text-teal-400/60 text-[10px] mt-0.5">{isBuildingEntity(state.entityType) ? `Across ${state.buildingCount} buildings` : 'Not applicable'}</p>
          </div>
          <div className="metric-card p-3 border-l-2 border-indigo-500">
            <p className="text-white/40 text-[10px] font-medium uppercase tracking-wider">ESG Data Extracted</p>
            <p className="text-white text-sm font-semibold mt-1 font-mono">{extracted ? '4 documents' : 'Pending'}</p>
            <p className="text-indigo-400/60 text-[10px] mt-0.5">{extracted ? state.extractedFramework : 'Upload at any time'}</p>
          </div>
          <div className="metric-card p-3 border-l-2 border-emerald-500">
            <p className="text-white/40 text-[10px] font-medium uppercase tracking-wider">Modules Active</p>
            <p className="text-white text-sm font-semibold mt-1 font-mono">{activeModules.length} / {modules.length}</p>
            <p className="text-emerald-400/60 text-[10px] mt-0.5">Auto-routed by pathway</p>
          </div>
        </div>

        {/* Active modules chips */}
        <div className="mb-6">
          <p className="text-white/50 text-[10px] font-semibold uppercase tracking-wider mb-2">Activated modules</p>
          <div className="flex flex-wrap gap-2">
            {activeModules.map((m) => (
              <span key={m.id} className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-green-500/8 border border-green-500/20 text-green-300 text-[11px] font-medium">
                <span className="text-green-400">{m.icon}</span>
                {m.name}
              </span>
            ))}
          </div>
        </div>

        {/* Next-action CTAs */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          <button onClick={() => go(primaryDest.id)}
            className={`flex items-start gap-3 p-4 rounded-xl border transition text-left ${primaryDest.color} hover:brightness-125`}>
            <div className="flex-shrink-0 mt-0.5">{primaryDest.icon}</div>
            <div className="flex-1">
              <p className="text-sm font-bold">{primaryDest.label}</p>
              <p className="text-xs opacity-70 mt-0.5">{primaryDest.description}</p>
            </div>
            <ChevronRight size={15} />
          </button>

          <button onClick={() => go('bankability')}
            disabled={!canOpenBankability && !onNavigateToModule}
            className="flex items-start gap-3 p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-300 hover:brightness-125 transition text-left">
            <div className="flex-shrink-0 mt-0.5"><Landmark size={14} /></div>
            <div className="flex-1">
              <p className="text-sm font-bold">Open Bankability Studio</p>
              <p className="text-xs opacity-70 mt-0.5">Model a project financial pipeline for lender review.</p>
            </div>
            <ChevronRight size={15} />
          </button>

          <button onClick={onClose}
            className="flex items-start gap-3 p-4 rounded-xl border border-white/10 bg-white/3 text-white/70 hover:bg-white/5 transition text-left">
            <div className="flex-shrink-0 mt-0.5"><LayoutDashboard size={14} /></div>
            <div className="flex-1">
              <p className="text-sm font-bold">Return to Regional Dashboard</p>
              <p className="text-xs opacity-60 mt-0.5">See your entity on the map and pipeline view.</p>
            </div>
            <ChevronRight size={15} />
          </button>
        </div>

        <div className="module-card rounded-xl p-4 flex items-start gap-3">
          <Sparkles size={15} className="text-indigo-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-white/80 text-xs font-semibold mb-1">What happens over the next 30 days</p>
            <p className="text-white/50 text-[11px] leading-relaxed">
              Sensor deployment survey \u2192 installation \u2192 data calibration (2\u20134 weeks) \u2192 first automated insights, retrofit recommendations, and inclusion in regional benchmarking panels. You can return to onboarding at any time from the dashboard.
            </p>
          </div>
        </div>
      </div>
    )
  }

  const renderStage = () => {
    switch (stage) {
      case 0: return renderStage1()
      case 1: return renderStage2()
      case 2: return renderStage3()
      case 3: return renderStage4()
      case 4: return renderStage5()
      case 5: return renderStage6()
      default: return null
    }
  }

  // Stage 1: Entity Registration
  const renderStage1 = () => (
    <div>
      <h3 className="text-white text-lg font-bold mb-1">Register New Entity</h3>
      <p className="text-white/40 text-sm mb-6">Select entity type and provide basic information to begin onboarding.</p>

      {/* Entity Type Selection */}
      <div className="mb-6">
        <label className="text-white/50 text-xs font-semibold uppercase tracking-wider block mb-3">Entity Type</label>
        <div className="grid grid-cols-4 gap-3">
          {ENTITY_TYPES.map((type) => (
            <button
              key={type.id}
              onClick={() => update({ entityType: type.id })}
              className={`p-4 rounded-xl border-2 text-left transition-all ${
                state.entityType === type.id
                  ? type.color
                  : 'border-white/10 bg-white/3 text-white/40 hover:border-white/20'
              }`}
            >
              <div className="mb-2">{type.icon}</div>
              <p className="text-sm font-semibold">{type.label}</p>
              <p className="text-[10px] mt-1 opacity-60">{type.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Basic Details */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-white/50 text-xs font-semibold block mb-1.5">Entity Name *</label>
          <input
            type="text"
            value={state.entityName}
            onChange={(e) => update({ entityName: e.target.value })}
            placeholder="e.g. County Durham & Darlington NHS FT"
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 placeholder:text-white/20"
          />
        </div>
        <div>
          <label className="text-white/50 text-xs font-semibold block mb-1.5">Location *</label>
          <input
            type="text"
            value={state.location}
            onChange={(e) => update({ location: e.target.value })}
            placeholder="e.g. Darlington"
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 placeholder:text-white/20"
          />
        </div>
        <div>
          <label className="text-white/50 text-xs font-semibold block mb-1.5">Primary Contact</label>
          <input
            type="text"
            value={state.primaryContact}
            onChange={(e) => update({ primaryContact: e.target.value })}
            placeholder="Full name"
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 placeholder:text-white/20"
          />
        </div>
        <div>
          <label className="text-white/50 text-xs font-semibold block mb-1.5">Contact Email</label>
          <input
            type="email"
            value={state.contactEmail}
            onChange={(e) => update({ contactEmail: e.target.value })}
            placeholder="email@example.com"
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 placeholder:text-white/20"
          />
        </div>
      </div>
    </div>
  )

  // Stage 2: Pathway-specific
  const renderStage2 = () => {
    if (isBuildingEntity(state.entityType)) {
      return (
        <div>
          <h3 className="text-white text-lg font-bold mb-1">Building Portfolio Data</h3>
          <p className="text-white/40 text-sm mb-6">
            {state.entityType === 'nhs-trust' ? 'NHS Trust estate details — clinical constraints and BMS status will inform the Clinical Wedge module.' :
             state.entityType === 'school' ? 'School building portfolio — enables PSDS funding eligibility assessment.' :
             'Building estate information for energy baseline and retrofit modelling.'}
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-white/50 text-xs font-semibold block mb-1.5">Number of Buildings</label>
              <input type="number" value={state.buildingCount} onChange={(e) => update({ buildingCount: parseInt(e.target.value) || 0 })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50" />
            </div>
            <div>
              <label className="text-white/50 text-xs font-semibold block mb-1.5">Total Floor Area (m\u00b2)</label>
              <input type="text" value={state.totalFloorArea} onChange={(e) => update({ totalFloorArea: e.target.value })}
                placeholder="e.g. 42,000" className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 placeholder:text-white/20" />
            </div>
            <div>
              <label className="text-white/50 text-xs font-semibold block mb-1.5">Annual Energy Spend</label>
              <input type="text" value={state.annualEnergySpend} onChange={(e) => update({ annualEnergySpend: e.target.value })}
                placeholder="e.g. \u00a32.4m" className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 placeholder:text-white/20" />
            </div>
            <div>
              <label className="text-white/50 text-xs font-semibold block mb-1.5">Primary Heating System</label>
              <select value={state.heatingSystem} onChange={(e) => update({ heatingSystem: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50">
                <option value="" className="bg-slate-800">Select...</option>
                <option value="gas-boiler" className="bg-slate-800">Gas Boiler</option>
                <option value="oil-boiler" className="bg-slate-800">Oil Boiler</option>
                <option value="heat-pump" className="bg-slate-800">Heat Pump (existing)</option>
                <option value="district-heat" className="bg-slate-800">District Heat Network</option>
                <option value="electric" className="bg-slate-800">Direct Electric</option>
                <option value="mixed" className="bg-slate-800">Mixed / Multiple</option>
              </select>
            </div>
            <div>
              <label className="text-white/50 text-xs font-semibold block mb-1.5">Existing BMS?</label>
              <div className="flex items-center gap-4 mt-2">
                <button onClick={() => update({ existingBMS: true })}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${state.existingBMS ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-white/5 text-white/40 border border-white/10'}`}>
                  Yes
                </button>
                <button onClick={() => update({ existingBMS: false })}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${!state.existingBMS ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-white/5 text-white/40 border border-white/10'}`}>
                  No
                </button>
              </div>
            </div>
            <div>
              <label className="text-white/50 text-xs font-semibold block mb-1.5">Existing Metering Level</label>
              <select value={state.existingMetering} onChange={(e) => update({ existingMetering: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50">
                <option value="" className="bg-slate-800">Select...</option>
                <option value="fiscal-only" className="bg-slate-800">Fiscal meters only (billing)</option>
                <option value="building-level" className="bg-slate-800">Building-level sub-meters</option>
                <option value="asset-level" className="bg-slate-800">Asset-level sub-meters</option>
                <option value="ami" className="bg-slate-800">Advanced Metering Infrastructure (AMI)</option>
              </select>
            </div>
          </div>

          {state.entityType === 'nhs-trust' && (
            <div className="mt-4 p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
              <p className="text-blue-400 text-xs font-semibold mb-1">Clinical Wedge \u2014 NHS-Specific</p>
              <p className="text-white/40 text-[10px] leading-relaxed">
                The Hub\u2019s Clinical Wedge will be activated for this entity. This accounts for precise air change requirements
                in operating theatres, Legionella compliance constraints, and legacy infrastructure challenges specific to NHS estates.
                BMS implementation barriers and potential efficiency savings will be explored without compromising patient safety.
              </p>
            </div>
          )}
        </div>
      )
    }

    if (state.entityType === 'sme-supplier') {
      return (
        <div>
          <h3 className="text-white text-lg font-bold mb-1">SME Supplier Profile</h3>
          <p className="text-white/40 text-sm mb-6">Supply chain data for VSME compliance and project qualification.</p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-white/50 text-xs font-semibold block mb-1.5">Sector</label>
              <input type="text" value={state.sector} onChange={(e) => update({ sector: e.target.value })}
                placeholder="e.g. Steel & Structural" className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 placeholder:text-white/20" />
            </div>
            <div>
              <label className="text-white/50 text-xs font-semibold block mb-1.5">Number of Employees</label>
              <input type="number" value={state.employees || ''} onChange={(e) => update({ employees: parseInt(e.target.value) || 0 })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50" />
            </div>
            <div>
              <label className="text-white/50 text-xs font-semibold block mb-1.5">Existing Carbon Data?</label>
              <div className="flex items-center gap-4 mt-2">
                <button onClick={() => update({ existingCarbonData: true })}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${state.existingCarbonData ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-white/5 text-white/40 border border-white/10'}`}>
                  Yes
                </button>
                <button onClick={() => update({ existingCarbonData: false })}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${!state.existingCarbonData ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' : 'bg-white/5 text-white/40 border border-white/10'}`}>
                  Not yet
                </button>
              </div>
            </div>
            <div>
              <label className="text-white/50 text-xs font-semibold block mb-1.5">Current Certifications</label>
              <input type="text" value={state.certificationsText} onChange={(e) => update({ certificationsText: e.target.value })} placeholder="e.g. ISO 14001, ISO 9001"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 placeholder:text-white/20" />
            </div>
          </div>
          <div className="mt-4 p-3 bg-cyan-500/10 rounded-lg border border-cyan-500/20">
            <p className="text-cyan-400 text-xs font-semibold mb-1">VSME Baseline Generator</p>
            <p className="text-white/40 text-[10px] leading-relaxed">
              The Hub will generate a minimum viable footprint report aligned to EFRAG VSME standard.
              This satisfies enterprise buyer due diligence without imposing full CSRD complexity,
              activating this SME for major project supply chains.
            </p>
          </div>
        </div>
      )
    }

    if (state.entityType === 'h2-producer') {
      return (
        <div>
          <h3 className="text-white text-lg font-bold mb-1">Hydrogen Producer Registration</h3>
          <p className="text-white/40 text-sm mb-6">Electrolyser and grid connection data for DLT certification.</p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-white/50 text-xs font-semibold block mb-1.5">Electrolyser Capacity</label>
              <input type="text" value={state.electrolyserCapacity} onChange={(e) => update({ electrolyserCapacity: e.target.value })}
                placeholder="e.g. 10 MW PEM" className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 placeholder:text-white/20" />
            </div>
            <div>
              <label className="text-white/50 text-xs font-semibold block mb-1.5">Energy Source Contracts</label>
              <input type="text" value={state.energySourceContracts} onChange={(e) => update({ energySourceContracts: e.target.value })}
                placeholder="e.g. Dogger Bank PPA, Grid" className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 placeholder:text-white/20" />
            </div>
            <div>
              <label className="text-white/50 text-xs font-semibold block mb-1.5">Grid Connection Details</label>
              <input type="text" value={state.gridConnectionDetails} onChange={(e) => update({ gridConnectionDetails: e.target.value })}
                placeholder="e.g. Teesside 400kV Hub" className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 placeholder:text-white/20" />
            </div>
            <div>
              <label className="text-white/50 text-xs font-semibold block mb-1.5">Target Buyers</label>
              <input type="text" value={state.targetBuyers} onChange={(e) => update({ targetBuyers: e.target.value })} placeholder="e.g. Northern Gas Networks"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 placeholder:text-white/20" />
            </div>
          </div>
          <div className="mt-4 p-3 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
            <p className="text-emerald-400 text-xs font-semibold mb-1">DLT Green Hydrogen Certification</p>
            <p className="text-white/40 text-[10px] leading-relaxed">
              This producer will be registered on the Hub\u2019s distributed ledger for end-to-end hydrogen certification.
              Production batches will be tracked with renewable source-of-origin verification, carbon intensity scoring,
              and GridFlex integration to prioritise production during peak renewable generation.
            </p>
          </div>
        </div>
      )
    }

    if (state.entityType === 'college') {
      return (
        <div>
          <h3 className="text-white text-lg font-bold mb-1">College / Training Provider Profile</h3>
          <p className="text-white/40 text-sm mb-6">Programme and enrollment data for Just Transition skills alignment.</p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-white/50 text-xs font-semibold block mb-1.5">Number of Buildings</label>
              <input type="number" value={state.buildingCount} onChange={(e) => update({ buildingCount: parseInt(e.target.value) || 0 })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50" />
            </div>
            <div>
              <label className="text-white/50 text-xs font-semibold block mb-1.5">Annual Energy Spend</label>
              <input type="text" value={state.annualEnergySpend} onChange={(e) => update({ annualEnergySpend: e.target.value })}
                placeholder="e.g. \u00a3480k" className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 placeholder:text-white/20" />
            </div>
            <div className="col-span-2">
              <label className="text-white/50 text-xs font-semibold block mb-1.5">Clean Energy Programmes Offered</label>
              <input type="text" value={state.programmesText} onChange={(e) => update({ programmesText: e.target.value })} placeholder="e.g. Wind Turbine Maintenance, Heat Pump Systems, Solar PV Installation"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 placeholder:text-white/20" />
            </div>
            <div>
              <label className="text-white/50 text-xs font-semibold block mb-1.5">Current Enrollment (clean energy)</label>
              <input type="text" value={state.enrollmentData} onChange={(e) => update({ enrollmentData: e.target.value })}
                placeholder="e.g. 148 students" className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 placeholder:text-white/20" />
            </div>
            <div>
              <label className="text-white/50 text-xs font-semibold block mb-1.5">Existing BMS?</label>
              <div className="flex items-center gap-4 mt-2">
                <button onClick={() => update({ existingBMS: true })}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${state.existingBMS ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-white/5 text-white/40 border border-white/10'}`}>
                  Yes
                </button>
                <button onClick={() => update({ existingBMS: false })}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${!state.existingBMS ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-white/5 text-white/40 border border-white/10'}`}>
                  No
                </button>
              </div>
            </div>
          </div>
        </div>
      )
    }

    // Industrial cluster
    return (
      <div>
        <h3 className="text-white text-lg font-bold mb-1">Industrial Cluster Profile</h3>
        <p className="text-white/40 text-sm mb-6">Process and energy data for emissions modelling and digital twin creation.</p>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-white/50 text-xs font-semibold block mb-1.5">Sector</label>
            <input type="text" value={state.sector} onChange={(e) => update({ sector: e.target.value })}
              placeholder="e.g. Petrochemical, Steel, Cement" className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50 placeholder:text-white/20" />
          </div>
          <div>
            <label className="text-white/50 text-xs font-semibold block mb-1.5">Number of Employees</label>
            <input type="number" value={state.employees || ''} onChange={(e) => update({ employees: parseInt(e.target.value) || 0 })}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50" />
          </div>
          <div>
            <label className="text-white/50 text-xs font-semibold block mb-1.5">Existing Metering Level</label>
            <select value={state.existingMetering} onChange={(e) => update({ existingMetering: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500/50">
              <option value="" className="bg-slate-800">Select...</option>
              <option value="fiscal-only" className="bg-slate-800">Fiscal meters only</option>
              <option value="process-level" className="bg-slate-800">Process-level metering</option>
              <option value="asset-level" className="bg-slate-800">Asset-level sub-meters</option>
              <option value="ami" className="bg-slate-800">Advanced Metering Infrastructure (AMI)</option>
            </select>
          </div>
          <div>
            <label className="text-white/50 text-xs font-semibold block mb-1.5">UK ETS Reporting?</label>
            <div className="flex items-center gap-4 mt-2">
              <button onClick={() => update({ existingCarbonData: true })}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${state.existingCarbonData ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-white/5 text-white/40 border border-white/10'}`}>
                Yes
              </button>
              <button onClick={() => update({ existingCarbonData: false })}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${!state.existingCarbonData ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' : 'bg-white/5 text-white/40 border border-white/10'}`}>
                No
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Stage 3: AI Document Extraction
  const renderStage3 = () => (
    <div>
      <h3 className="text-white text-lg font-bold mb-1">AI-Assisted Data Extraction</h3>
      <p className="text-white/40 text-sm mb-6">
        Upload existing reports and the Climate Intelligence Layer will automatically extract and normalise your ESG data.
      </p>

      {/* Upload Zone */}
      <div className="border-2 border-dashed border-white/15 rounded-xl p-8 text-center mb-6 hover:border-indigo-500/30 transition-colors">
        <Upload size={32} className="text-white/20 mx-auto mb-3" />
        <p className="text-white/50 text-sm mb-1">Drop documents here or click to upload</p>
        <p className="text-white/25 text-[10px]">PDF, XLSX, CSV \u2014 Annual reports, ESG filings, energy bills, carbon footprint assessments</p>
        <button
          onClick={simulateExtraction}
          disabled={extracting || extracted}
          className={`mt-4 px-6 py-2.5 rounded-lg text-sm font-semibold transition ${
            extracted ? 'bg-green-500/20 text-green-400 border border-green-500/30'
            : extracting ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 animate-pulse'
            : 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 hover:bg-indigo-500/30'
          }`}
        >
          {extracted ? 'Extraction Complete' : extracting ? 'AI Extracting...' : 'Simulate Document Upload & Extraction'}
        </button>
      </div>

      {/* Uploaded Documents */}
      {state.uploadedDocs.length > 0 && (
        <div className="space-y-2 mb-6">
          {state.uploadedDocs.map((doc, i) => (
            <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-white/3 border border-white/5">
              <div className="flex items-center gap-3">
                <FileText size={16} className="text-indigo-400" />
                <div>
                  <p className="text-white text-sm">{doc.name}</p>
                  <p className="text-white/30 text-[10px]">{doc.type}</p>
                </div>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                doc.status === 'extracted' ? 'bg-green-500/20 text-green-400' :
                doc.status === 'uploading' ? 'bg-indigo-500/20 text-indigo-400 animate-pulse' :
                'bg-white/10 text-white/40'
              }`}>
                {doc.status === 'extracted' ? 'EXTRACTED' : doc.status === 'uploading' ? 'PROCESSING...' : 'PENDING'}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Extracted Data Preview */}
      {extracted && (
        <div className="module-card rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Brain size={16} className="text-indigo-400" />
            <h4 className="text-white/70 text-sm font-semibold">AI-Extracted Data \u2014 Confirm or Adjust</h4>
            <span className="text-[9px] bg-green-500/20 text-green-400 px-2 py-0.5 rounded font-semibold">AUTO-NORMALISED</span>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="p-3 rounded-lg bg-white/3">
              <p className="text-white/40 text-[10px] mb-1">Scope 1 (Direct)</p>
              <p className="text-white text-lg font-bold font-mono">{state.extractedScope1?.toLocaleString()} <span className="text-xs text-white/30">tCO2e/yr</span></p>
              <p className="text-green-400/60 text-[10px]">Extracted from Carbon Footprint Assessment</p>
            </div>
            <div className="p-3 rounded-lg bg-white/3">
              <p className="text-white/40 text-[10px] mb-1">Scope 2 (Location-based)</p>
              <p className="text-white text-lg font-bold font-mono">{state.extractedScope2?.toLocaleString()} <span className="text-xs text-white/30">tCO2e/yr</span></p>
              <p className="text-green-400/60 text-[10px]">Extracted from ESG Statement</p>
            </div>
            <div className="p-3 rounded-lg bg-white/3">
              <p className="text-white/40 text-[10px] mb-1">Scope 3 (Value Chain)</p>
              {state.extractedScope3 !== null ? (
                <p className="text-white text-lg font-bold font-mono">{state.extractedScope3.toLocaleString()} <span className="text-xs text-white/30">tCO2e/yr</span></p>
              ) : (
                <p className="text-yellow-400 text-sm font-semibold">Not found in documents</p>
              )}
              <p className="text-yellow-400/60 text-[10px]">{state.extractedScope3 ? 'Extracted from Annual Report' : 'Recommend: supply chain survey'}</p>
            </div>
            <div className="p-3 rounded-lg bg-white/3">
              <p className="text-white/40 text-[10px] mb-1">Annual Energy Use</p>
              <p className="text-white text-lg font-bold font-mono">{state.extractedEnergyUse?.toLocaleString()} <span className="text-xs text-white/30">MWh/yr</span></p>
              <p className="text-green-400/60 text-[10px]">Extracted from Utility Bills</p>
            </div>
            <div className="p-3 rounded-lg bg-white/3">
              <p className="text-white/40 text-[10px] mb-1">Reporting Framework</p>
              <p className="text-white text-sm font-semibold">{state.extractedFramework}</p>
              <p className="text-green-400/60 text-[10px]">Auto-detected from document headers</p>
            </div>
            <div className="p-3 rounded-lg bg-indigo-500/10">
              <p className="text-indigo-400 text-[10px] mb-1">Regional Benchmark</p>
              <p className="text-white text-sm font-semibold">
                {state.extractedScope1 && state.extractedScope1 > 5000 ? 'Above regional average' : 'Below regional average'}
              </p>
              <p className="text-indigo-400/60 text-[10px]">vs. {ESG_ENTITIES_COUNT} entities already tracked</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )

  // Stage 4: Baseline & Sensor Planning
  const renderStage4 = () => {
    const sensorCategories = [
      { name: 'Sub-Metering', count: isBuildingEntity(state.entityType) ? state.buildingCount * 4 : 0, icon: <Zap size={14} />, description: 'Phase-level current, voltage, power factor per distribution board', recommended: true },
      { name: 'Air Quality', count: isBuildingEntity(state.entityType) ? state.buildingCount * 3 : 0, icon: <Building2 size={14} />, description: 'CO2, humidity, PM2.5, temperature per occupied zone', recommended: true },
      { name: 'Predictive', count: isBuildingEntity(state.entityType) ? Math.ceil(state.buildingCount * 1.5) : 0, icon: <Radio size={14} />, description: 'Vibration, noise, load harmonics on HVAC and pumps', recommended: true },
      { name: 'Compliance', count: isBuildingEntity(state.entityType) ? state.buildingCount * 2 : 0, icon: <Shield size={14} />, description: 'Legionella temperature, water leak detection, occupancy', recommended: state.entityType === 'nhs-trust' },
    ]
    const totalSensors = sensorCategories.reduce((s, c) => s + c.count, 0)

    return (
      <div>
        <h3 className="text-white text-lg font-bold mb-1">Baseline & Sensor Deployment Plan</h3>
        <p className="text-white/40 text-sm mb-6">
          Auto-generated sensor plan based on {state.buildingCount} building(s) and entity type.
          Energy baselines established from uploaded billing data.
        </p>

        {isBuildingEntity(state.entityType) && (
          <>
            {/* Sensor Plan */}
            <div className="grid grid-cols-4 gap-3 mb-6">
              {sensorCategories.map((cat) => (
                <div key={cat.name} className={`module-card rounded-xl p-4 ${cat.recommended ? 'border-green-500/20' : ''}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-teal-400">{cat.icon}</span>
                    {cat.recommended && <span className="text-[8px] bg-green-500/20 text-green-400 px-1.5 py-0.5 rounded">RECOMMENDED</span>}
                  </div>
                  <p className="text-white text-sm font-semibold">{cat.name}</p>
                  <p className="text-white/60 font-mono text-lg font-bold mt-1">{cat.count} <span className="text-xs text-white/30">sensors</span></p>
                  <p className="text-white/30 text-[10px] mt-1">{cat.description}</p>
                </div>
              ))}
            </div>

            <div className="module-card rounded-xl p-4 mb-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white text-sm font-semibold">Total Sensor Deployment</p>
                  <p className="text-white/30 text-xs">Across {state.buildingCount} building(s) \u2014 auto-scheduled by Neronis\u00ae installer network</p>
                </div>
                <span className="text-teal-400 text-2xl font-bold font-mono">{totalSensors}</span>
              </div>
              <div className="mt-3 h-2 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-teal-500 to-green-500 rounded-full transition-all duration-75" style={{ width: `${sensorDeployPct}%` }} />
              </div>
              <div className="flex items-center justify-between mt-1.5">
                <p className="text-white/40 text-[10px]">Installation progress \u2014 week 1 of 6 (surveying)</p>
                <p className="text-teal-400/80 text-[10px] font-mono font-semibold">{sensorDeployPct}% scheduled</p>
              </div>
            </div>
          </>
        )}

        {/* Baseline Status */}
        <div className="module-card rounded-xl p-5">
          <h4 className="text-white/70 text-sm font-semibold mb-4">Energy Baseline Status</h4>
          <div className="grid grid-cols-3 gap-4">
            <div className="p-3 rounded-lg bg-white/3">
              <p className="text-white/40 text-[10px] mb-1">Baseline Established</p>
              <div className="flex items-center gap-2">
                {extracted ? <CheckCircle2 size={16} className="text-green-400" /> : <AlertTriangle size={16} className="text-yellow-400" />}
                <span className={`text-sm font-semibold ${extracted ? 'text-green-400' : 'text-yellow-400'}`}>
                  {extracted ? 'Yes \u2014 from uploaded data' : 'Pending document upload'}
                </span>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-white/3">
              <p className="text-white/40 text-[10px] mb-1">ROI Tracking</p>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-green-400" />
                <span className="text-green-400 text-sm font-semibold">Enabled</span>
              </div>
              <p className="text-white/30 text-[10px] mt-1">Interventions will be measured against baseline</p>
            </div>
            <div className="p-3 rounded-lg bg-white/3">
              <p className="text-white/40 text-[10px] mb-1">Digital Twin Shell</p>
              <div className="flex items-center gap-2">
                {isBuildingEntity(state.entityType) ? <CheckCircle2 size={16} className="text-green-400" /> : <span className="text-white/25 text-sm">N/A</span>}
                <span className={`text-sm font-semibold ${isBuildingEntity(state.entityType) ? 'text-green-400' : 'text-white/25'}`}>
                  {isBuildingEntity(state.entityType) ? 'Created' : 'Not applicable'}
                </span>
              </div>
              <p className="text-white/30 text-[10px] mt-1">Ready for thermal calibration post-sensor install</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Stage 5: Module Activation
  const renderStage5 = () => {
    const modules = getActivatedModules()
    const activeCount = modules.filter(m => m.active).length
    const totalCount = modules.length
    const visibleModules = modules.slice(0, revealedModules)
    const visibleActiveCount = visibleModules.filter((m) => m.active).length
    const gaugePct = (visibleActiveCount / Math.max(totalCount, 1)) * 100

    return (
      <div>
        <h3 className="text-white text-lg font-bold mb-1">Module Activation Summary</h3>
        <p className="text-white/40 text-sm mb-6">
          {activationComplete
            ? <>Your data has activated <span className="text-green-400 font-bold">{activeCount} of {totalCount}</span> intelligence modules.</>
            : <>Routing your data to connected modules\u2026 <span className="text-green-400 font-mono">{revealedModules}/{totalCount}</span></>}
        </p>

        {/* Activation Scorecard */}
        <div className="flex items-center justify-center mb-6">
          <div className="relative w-32 h-32">
            <svg className="w-32 h-32 -rotate-90" viewBox="0 0 36 36">
              <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="3" />
              <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none" stroke="#16A34A" strokeWidth="3"
                strokeDasharray={`${gaugePct}, 100`}
                style={{ transition: 'stroke-dasharray 220ms ease-out' }} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-green-400 text-2xl font-bold">{visibleActiveCount}/{totalCount}</span>
              <span className="text-white/30 text-[10px]">{activationComplete ? 'Modules Active' : 'Activating\u2026'}</span>
            </div>
          </div>
        </div>

        {/* Module List — progressive reveal */}
        <div className="space-y-2 mb-6">
          {modules.map((mod, i) => {
            const visible = i < revealedModules
            return (
              <div key={mod.id}
                className={`flex items-center justify-between p-3 rounded-lg transition-all duration-300 ${
                  !visible ? 'opacity-0 translate-x-2' : 'opacity-100 translate-x-0'
                } ${mod.active ? 'bg-green-500/5 border border-green-500/20' : 'bg-white/3 border border-white/5'}`}>
                <div className="flex items-center gap-3">
                  <span className={mod.active ? 'text-green-400' : 'text-white/20'}>{mod.icon}</span>
                  <div>
                    <p className={`text-sm font-semibold ${mod.active ? 'text-white' : 'text-white/30'}`}>{mod.name}</p>
                    <p className="text-white/40 text-[10px]">{mod.reason}</p>
                  </div>
                </div>
                {mod.active
                  ? <CheckCircle2 size={16} className="text-green-400" />
                  : <AlertTriangle size={14} className="text-white/20" />
                }
              </div>
            )
          })}
        </div>

        {/* Next Steps */}
        <div className="module-card rounded-xl p-5">
          <h4 className="text-white/70 text-sm font-semibold mb-3">What Happens Next</h4>
          <div className="grid grid-cols-3 gap-4 text-[10px]">
            <div className="p-2 bg-teal-500/10 rounded-lg">
              <p className="text-teal-400/80 font-medium mb-1">1. Sensor Deployment</p>
              <p className="text-white/40">Installation team will schedule sensor deployment based on the auto-generated plan.</p>
            </div>
            <div className="p-2 bg-indigo-500/10 rounded-lg">
              <p className="text-indigo-400/80 font-medium mb-1">2. Data Calibration</p>
              <p className="text-white/40">Digital twin models calibrate against real telemetry data over 2-4 weeks.</p>
            </div>
            <div className="p-2 bg-green-500/10 rounded-lg">
              <p className="text-green-400/80 font-medium mb-1">3. First Insights</p>
              <p className="text-white/40">Automated alerts, benchmarking, and retrofit recommendations within 30 days.</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-[920px] max-h-[90vh] bg-hub-slate rounded-2xl border border-white/10 shadow-2xl overflow-hidden flex flex-col" style={{ background: 'linear-gradient(180deg, #1E293B 0%, #0F172A 100%)' }}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/8">
          <div>
            <h2 className="text-white text-sm font-bold">Onboard New Entity</h2>
            <p className="text-white/30 text-[10px]">Step {stage + 1} of {STAGE_LABELS.length}: {STAGE_LABELS[stage]}</p>
          </div>
          <button onClick={onClose} className="text-white/30 hover:text-white/60 transition">
            <X size={20} />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="px-6 pt-4">
          <div className="flex items-center gap-1">
            {STAGE_LABELS.map((label, i) => (
              <React.Fragment key={i}>
                <div className={`flex items-center gap-2 ${i <= stage ? 'text-green-400' : 'text-white/20'}`}>
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border ${
                    i < stage ? 'bg-green-500/20 border-green-500/40' :
                    i === stage ? 'bg-green-500/10 border-green-500/30' :
                    'border-white/10'
                  }`}>
                    {i < stage ? <CheckCircle2 size={12} /> : i + 1}
                  </div>
                  <span className="text-[10px] font-medium hidden xl:inline">{label}</span>
                </div>
                {i < STAGE_LABELS.length - 1 && (
                  <div className={`flex-1 h-px ${i < stage ? 'bg-green-500/40' : 'bg-white/8'}`} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {renderStage()}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-white/8">
          <button
            onClick={() => stage > 0 && setStage(stage - 1)}
            disabled={stage === 0}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
              stage === 0 ? 'text-white/15' : 'text-white/50 hover:text-white/80 hover:bg-white/5'
            }`}
          >
            <ChevronLeft size={16} /> Back
          </button>
          <div className="flex items-center gap-3">
            <button onClick={onClose} className="px-4 py-2 rounded-lg text-white/40 text-sm hover:text-white/60 transition">
              Cancel
            </button>
            {stage < 4 ? (
              <button
                onClick={() => canAdvance() && setStage(stage + 1)}
                disabled={!canAdvance()}
                className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition ${
                  canAdvance()
                    ? 'bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30'
                    : 'bg-white/5 text-white/20 border border-white/5'
                }`}
              >
                Next <ChevronRight size={16} />
              </button>
            ) : stage === 4 ? (
              <button
                onClick={() => setStage(5)}
                disabled={!activationComplete}
                className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition ${
                  activationComplete
                    ? 'bg-green-500/25 text-green-400 border border-green-500/40 hover:bg-green-500/35 glow-green'
                    : 'bg-white/5 text-white/25 border border-white/5 animate-pulse'
                }`}
              >
                {activationComplete ? <>Confirm & Launch <Rocket size={15} /></> : <>Activating modules\u2026</>}
              </button>
            ) : (
              <button
                onClick={onClose}
                className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold bg-green-500/25 text-green-400 border border-green-500/40 hover:bg-green-500/35 transition glow-green"
              >
                <CheckCircle2 size={16} /> Enter the Hub
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

const ESG_ENTITIES_COUNT = 6
