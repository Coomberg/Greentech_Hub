// =============================================================================
// Bankability Studio — Type Definitions
// Ported from Bankability Studio standalone app for integration with NE-CEIH Hub
// =============================================================================

export type ProjectType =
  | 'Solar PV'
  | 'Onshore Wind'
  | 'Offshore Wind'
  | 'Battery Storage (BESS)'
  | 'Green Hydrogen'
  | 'Hybrid Solar+BESS'
  | 'Industrial Decarbonisation'
  | 'CCUS'
  | 'Other'

export type Jurisdiction =
  | 'United Kingdom'
  | 'Ireland'
  | 'Germany'
  | 'France'
  | 'Netherlands'
  | 'United States'
  | 'Australia'
  | 'Other'

export type ProjectStage =
  | 'Concept'
  | 'Pre-FEED'
  | 'FEED'
  | 'Ready-to-Build'
  | 'Operational'

export type RevenueStructure =
  | 'Fixed PPA'
  | 'Merchant'
  | 'CfD'
  | 'Capacity Market'
  | 'Merchant + Flexibility'
  | 'PPA + Flexibility'

export type LenderType =
  | 'Commercial Bank'
  | 'Infrastructure Fund'
  | 'Development Finance Institution (DFI)'
  | 'Green Bond'
  | 'Equity Only'
  | 'Mixed'

export type BankabilityProjectStatus = 'Draft' | 'Complete' | 'Archived'

export type Currency = 'GBP' | 'USD' | 'EUR'

export type TrafficLight = 'green' | 'amber' | 'red'

export interface PolicyStack {
  ukCfD: boolean
  ukRTFO: boolean
  ukBNG: boolean
  euGreenDeal: boolean
  usIRA: boolean
  feocRisk: boolean
}

export interface ProjectFundamentals {
  name: string
  type: ProjectType
  jurisdiction: Jurisdiction
  capacity: number
  capacityUnit: 'MW' | 'MWh' | 'tH2/day'
  stage: ProjectStage
  lifetime: number
  description: string
}

export interface CostAssumptions {
  capexTotal: number
  annualOpex: number
  degradationRate: number
  capacityFactor: number
  constructionPeriod: number
  preDevCosts: number
}

export interface RevenueAssumptions {
  revenueStructure: RevenueStructure
  powerPrice: number
  annualEscalation: number
  policyStack: PolicyStack
  estimatedPolicyBenefit: number
}

export interface FinancialParameters {
  debtRatio: number
  costOfDebt: number
  costOfEquity: number
  targetIRR: number
  targetDSCR: number
  targetPayback: number
  lenderType: LenderType
  taxRate: number
  currency: Currency
}

export interface ProjectInputs {
  fundamentals: ProjectFundamentals
  costs: CostAssumptions
  revenue: RevenueAssumptions
  financial: FinancialParameters
}

export interface CashFlowYear {
  year: number
  revenue: number
  opex: number
  ebitda: number
  debtService: number
  netCashFlow: number
  cumulativeCashFlow: number
  dscr: number
}

export interface LCOEResult {
  lcoe: number
  lcoh?: number
  lcos?: number
  capexShare: number
  opexShare: number
  financingShare: number
  benchmarkLow: number
  benchmarkHigh: number
  benchmarkMid: number
}

export interface FinancialModelResult {
  irr: number | null
  irrPostTax: number | null
  npv: number
  minDSCR: number
  avgDSCR: number
  paybackPeriod: number
  equityMultiple: number
  annualRevenue: number
  wacc: number
  cashFlows: CashFlowYear[]
  lcoe: LCOEResult
}

export interface BankabilityScoreBreakdown {
  irrScore: number
  dscrScore: number
  lcoeScore: number
  policyScore: number
  revenueScore: number
  capexScore: number
  total: number
}

export type BankabilityLabel = 'BANKABLE' | 'CONDITIONAL' | 'REQUIRES RESTRUCTURING'

export interface BankabilityScoreResult {
  score: number
  label: BankabilityLabel
  breakdown: BankabilityScoreBreakdown
}

export interface TornadoEntry {
  variable: string
  irrBase: number
  irrLow: number
  irrHigh: number
  impact: number
}

export interface ScenarioResult {
  label: 'Base Case' | 'Downside' | 'Upside'
  powerPrice: number
  capex: number
  capacityFactor: number
  irr: number | null
  npv: number
  minDSCR: number
  bankabilityScore: number
}

export interface RiskFlag {
  id: string
  severity: 'high' | 'medium' | 'low'
  message: string
  category: 'financial' | 'technical' | 'policy' | 'market'
}

export interface SensitivityResult {
  tornado: TornadoEntry[]
  scenarios: ScenarioResult[]
  riskFlags: RiskFlag[]
}

export interface BankabilityProject {
  id: string
  status: BankabilityProjectStatus
  statusLabel?: string
  createdAt: string
  updatedAt: string
  inputs: ProjectInputs
  modelResult?: FinancialModelResult
  sensitivityResult?: SensitivityResult
  bankabilityScore?: BankabilityScoreResult
  aiNarrative?: {
    executiveSummary?: string
    conclusions?: string
  }
  linkedRegionalProjectId?: string
}

export type BankabilityTab =
  | 'overview'
  | 'projects'
  | 'new-project'
  | 'financial-models'
  | 'sensitivity'
  | 'report'
