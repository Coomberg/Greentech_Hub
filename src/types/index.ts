export type ModuleId =
  | 'dashboard'
  | 'bankability'
  | 'grid'
  | 'supplychain'
  | 'policy'
  | 'api-fabric'
  | 'intelligence'
  | 'telemetry'
  | 'climate-intelligence'
  | 'digital-twin'
  | 'neyped'
  | 'hydrogen-dlt'
  | 'just-transition'

export type ProjectStatus = 'pipeline' | 'pre-feed' | 'feed' | 'construction' | 'operational'
export type TechnologyType = 'offshore-wind' | 'onshore-wind' | 'solar' | 'bess' | 'hydrogen' | 'ccus' | 'hybrid'
export type RiskLevel = 'low' | 'medium' | 'high' | 'critical'

export interface RegionalProject {
  id: string
  name: string
  technology: TechnologyType
  capacity: string
  capex: string
  capexM: number
  status: ProjectStatus
  statusLabel?: string
  location: string
  developer: string
  bankabilityScore: number | null
  gridStatus: 'connected' | 'queued' | 'constrained' | 'not-assessed' | 'n/a'
  policyEligibility: string[]
  supplyChainScore: number | null
  estimatedJobs: number
  co2Reduction: string
  assessmentType?: 'full-model' | 'desktop' | 'operational-manufacturing' | 'pipeline-only'
}

export interface GridNode {
  id: string
  name: string
  zone: string
  availableCapacity: string
  queueDepth: number
  constraintLevel: RiskLevel
  curtailmentRisk: number
  reinforcementTimeline: string
}

export interface BESSRevenueStack {
  projectId: string
  arbitrage: number
  ancillaryServices: number
  capacityMarket: number
  flexibility: number
  hisAvailability: number
  total: number
}

export interface SMESupplier {
  id: string
  name: string
  sector: string
  location: string
  employees: number
  vsmeScore: number
  scope1: number
  scope2: number
  scope3: number | null
  complianceStatus: 'compliant' | 'in-progress' | 'not-started'
  qualifiedFor: string[]
}

export interface PolicyInstrument {
  id: string
  name: string
  jurisdiction: string
  type: 'tax-credit' | 'subsidy' | 'cfd' | 'certificate' | 'grant'
  irrUplift: string
  status: 'active' | 'pending' | 'expiring'
  relevantTechnologies: TechnologyType[]
}

export interface DataFeed {
  id: string
  name: string
  source: string
  type: 'grid' | 'weather' | 'price' | 'emission' | 'policy' | 'telemetry' | 'esg' | 'hydrogen'
  status: 'live' | 'delayed' | 'offline'
  lastUpdate: string
  frequency: string
  consumedBy: ModuleId[]
}

export interface CrossModuleEvent {
  id: string
  timestamp: string
  sourceModule: ModuleId
  targetModule: ModuleId
  eventType: string
  description: string
  impact: string
}

// Level 1: Telemetry / Neronis® Protocol
export interface TelemetrySensor {
  id: string
  name: string
  category: 'sub-metering' | 'air-quality' | 'predictive' | 'compliance'
  metrics: string[]
  location: string
  building: string
  status: 'online' | 'warning' | 'offline'
  lastReading: string
  value: number
  unit: string
  threshold: { min: number; max: number }
  rationale: string
}

export interface BuildingAsset {
  id: string
  name: string
  type: 'nhs-trust' | 'local-authority' | 'school' | 'industrial' | 'college'
  location: string
  sensorsDeployed: number
  energyConsumption: number
  baselineEstablished: boolean
  roiTracked: boolean
  alertsActive: number
}

// Level 2: Climate Intelligence Layer
export interface ESGEntity {
  id: string
  name: string
  type: 'local-authority' | 'nhs-trust' | 'sme' | 'industrial-cluster' | 'college'
  location: string
  scope1: number
  scope2Location: number
  scope2Market: number
  scope3: number | null
  disclosureQuality: number
  reportingFramework: string
  waterReuse: number | null
  wasteRecycling: number | null
  nearTermTarget: string
  longTermTarget: string
  netZeroTarget: string
  lastAudit: string
  governanceGaps: string[]
}

export interface DisclosureMetric {
  category: string
  score: number
  maxScore: number
  status: 'strong' | 'adequate' | 'weak' | 'missing'
  detail: string
}

// Level 3: Digital Twin & Predictive Modeling
export interface DigitalTwinModel {
  id: string
  name: string
  type: 'building' | 'industrial-cluster' | 'energy-system' | 'grid-segment'
  location: string
  status: 'active' | 'calibrating' | 'pending'
  lastSync: string
  predictionAccuracy: number
  scenariosRun: number
}

export interface LoadForecast {
  hour: number
  baseLoad: number
  occupancyLoad: number
  thermalLoad: number
  totalPredicted: number
  actualLoad: number | null
}

export interface RetrofitScenario {
  id: string
  name: string
  intervention: string
  estimatedSaving: number
  estimatedCost: number
  paybackYears: number
  co2Reduction: number
  roiPercent: number
  confidence: number
}

// Level 4: NEYPED Module
export interface PublicEstate {
  id: string
  name: string
  type: 'nhs-trust' | 'local-authority' | 'school' | 'college'
  location: string
  buildingCount: number
  annualEnergy: number
  annualCarbon: number
  decarbStatus: 'not-started' | 'audit-complete' | 'strategy-developed' | 'in-delivery' | 'completed'
  fundingSecured: number
  fundingTarget: number
  bmsImplemented: boolean
  interventions: string[]
}

export interface FundingSource {
  id: string
  name: string
  provider: string
  type: 'grant' | 'loan' | 'match-funding' | 'revenue'
  maxAmount: string
  eligibility: string[]
  deadline: string
  status: 'open' | 'upcoming' | 'closed'
  matchedEstates: string[]
}

// DLT Layer: Green Hydrogen Certifier
export interface HydrogenBatch {
  id: string
  batchRef: string
  producer: string
  electrolyserCapacity: string
  productionDate: string
  volumeKg: number
  energySourceMix: { source: string; percentage: number }[]
  carbonIntensity: number
  certificationStatus: 'pending' | 'verified' | 'certified' | 'rejected'
  dltTxHash: string
  gridFlexTriggered: boolean
  renewablePercentage: number
  buyer: string | null
}

export interface DLTTransaction {
  id: string
  timestamp: string
  type: 'production' | 'certification' | 'transfer' | 'retirement'
  batchRef: string
  from: string
  to: string
  volumeKg: number
  blockNumber: number
  verified: boolean
}

// Just Transition Module
export interface SkillsGap {
  id: string
  sector: string
  role: string
  currentSupply: number
  projectedDemand: number
  gapPercent: number
  priority: 'critical' | 'high' | 'medium' | 'low'
  alignedCourses: string[]
  college: string
}

export interface RegionalWorkforceMetric {
  sector: string
  currentJobs: number
  projectedJobs2030: number
  retrainingNeeded: number
  averageSalary: string
  greenPremium: string
}

export interface CollegeProgramme {
  id: string
  college: string
  programme: string
  sector: string
  enrollmentCurrent: number
  enrollmentTarget: number
  alignedProjects: string[]
  completionRate: number
  employmentRate: number
}
