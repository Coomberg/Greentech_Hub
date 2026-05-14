// =============================================================================
// Bankability Studio — Technology-Specific Default Assumptions
// =============================================================================

import { ProjectType, ProjectInputs } from './types'
import { FINANCIAL_BENCHMARKS, TECHNOLOGY_BENCHMARKS } from './benchmarks'

interface TechDefaults {
  degradationRate: number
  capacityFactor: number
  constructionPeriod: number
  lifetime: number
  costOfDebt: number
  costOfEquity: number
  debtRatio: number
  targetIRR: number
  targetDSCR: number
  targetPayback: number
}

export const TECHNOLOGY_DEFAULTS: Record<string, TechDefaults> = {
  'Solar PV': {
    degradationRate: 0.005, capacityFactor: 0.115, constructionPeriod: 12, lifetime: 30,
    costOfDebt: 0.055, costOfEquity: 0.10, debtRatio: 0.65, targetIRR: 0.10, targetDSCR: 1.25, targetPayback: 12,
  },
  'Onshore Wind': {
    degradationRate: 0.003, capacityFactor: 0.28, constructionPeriod: 18, lifetime: 25,
    costOfDebt: 0.055, costOfEquity: 0.105, debtRatio: 0.60, targetIRR: 0.10, targetDSCR: 1.25, targetPayback: 14,
  },
  'Offshore Wind': {
    degradationRate: 0.003, capacityFactor: 0.40, constructionPeriod: 36, lifetime: 25,
    costOfDebt: 0.055, costOfEquity: 0.115, debtRatio: 0.70, targetIRR: 0.11, targetDSCR: 1.30, targetPayback: 16,
  },
  'Battery Storage (BESS)': {
    degradationRate: 0.02, capacityFactor: 0.25, constructionPeriod: 6, lifetime: 20,
    costOfDebt: 0.06, costOfEquity: 0.12, debtRatio: 0.55, targetIRR: 0.12, targetDSCR: 1.25, targetPayback: 10,
  },
  'Green Hydrogen': {
    degradationRate: 0.01, capacityFactor: 0.40, constructionPeriod: 24, lifetime: 25,
    costOfDebt: 0.06, costOfEquity: 0.12, debtRatio: 0.50, targetIRR: 0.12, targetDSCR: 1.30, targetPayback: 15,
  },
  'Hybrid Solar+BESS': {
    degradationRate: 0.006, capacityFactor: 0.135, constructionPeriod: 15, lifetime: 25,
    costOfDebt: 0.055, costOfEquity: 0.105, debtRatio: 0.60, targetIRR: 0.105, targetDSCR: 1.25, targetPayback: 13,
  },
  'Industrial Decarbonisation': {
    degradationRate: 0.005, capacityFactor: 0.70, constructionPeriod: 30, lifetime: 25,
    costOfDebt: 0.065, costOfEquity: 0.115, debtRatio: 0.55, targetIRR: 0.115, targetDSCR: 1.30, targetPayback: 14,
  },
  'CCUS': {
    degradationRate: 0.004, capacityFactor: 0.80, constructionPeriod: 42, lifetime: 25,
    costOfDebt: 0.06, costOfEquity: 0.12, debtRatio: 0.60, targetIRR: 0.115, targetDSCR: 1.30, targetPayback: 15,
  },
}

export function getDefaults(type: ProjectType): TechDefaults {
  return TECHNOLOGY_DEFAULTS[type] ?? TECHNOLOGY_DEFAULTS['Solar PV']
}

export function applyBenchmarkDefaults(inputs: ProjectInputs): ProjectInputs {
  const d = getDefaults(inputs.fundamentals.type)
  const b = TECHNOLOGY_BENCHMARKS[inputs.fundamentals.type] ?? TECHNOLOGY_BENCHMARKS['Solar PV']
  const capacityKw = inputs.fundamentals.capacity * 1000

  let capexPerKw = 750
  if (b.capexPerKwp) capexPerKw = (b.capexPerKwp.low + b.capexPerKwp.high) / 2
  else if (b.capexPerKw) capexPerKw = (b.capexPerKw.low + b.capexPerKw.high) / 2
  else if (b.capexPerKwh) capexPerKw = (b.capexPerKwh.low + b.capexPerKwh.high) / 2
  const estimatedCapex = parseFloat(((capacityKw * capexPerKw) / 1_000_000).toFixed(1))

  const estimatedOpex = b.defaultOpexPerKw
    ? parseFloat(((capacityKw * b.defaultOpexPerKw) / 1_000_000).toFixed(2))
    : 0

  return {
    ...inputs,
    costs: {
      ...inputs.costs,
      capexTotal: estimatedCapex,
      annualOpex: estimatedOpex,
      degradationRate: d.degradationRate,
      capacityFactor: d.capacityFactor,
      constructionPeriod: d.constructionPeriod,
    },
    financial: {
      ...inputs.financial,
      costOfDebt: d.costOfDebt,
      costOfEquity: d.costOfEquity,
      debtRatio: d.debtRatio,
      targetIRR: d.targetIRR,
      targetDSCR: d.targetDSCR,
      targetPayback: d.targetPayback,
      taxRate: FINANCIAL_BENCHMARKS.corporateTaxRate,
    },
    revenue: {
      ...inputs.revenue,
      annualEscalation: FINANCIAL_BENCHMARKS.inflationEscalator,
    },
  }
}

export function getBlankInputs(): ProjectInputs {
  return {
    fundamentals: {
      name: '', type: 'Solar PV', jurisdiction: 'United Kingdom',
      capacity: 50, capacityUnit: 'MW', stage: 'Pre-FEED', lifetime: 25, description: '',
    },
    costs: {
      capexTotal: 0, annualOpex: 0, degradationRate: 0.005, capacityFactor: 0.115,
      constructionPeriod: 12, preDevCosts: 0,
    },
    revenue: {
      revenueStructure: 'Fixed PPA', powerPrice: 55, annualEscalation: 0.02,
      policyStack: { ukCfD: false, ukRTFO: false, ukBNG: false, euGreenDeal: false, usIRA: false, feocRisk: false },
      estimatedPolicyBenefit: 0,
    },
    financial: {
      debtRatio: 0.60, costOfDebt: 0.055, costOfEquity: 0.10,
      targetIRR: 0.10, targetDSCR: 1.25, targetPayback: 12,
      lenderType: 'Commercial Bank', taxRate: 0.25, currency: 'GBP',
    },
  }
}
