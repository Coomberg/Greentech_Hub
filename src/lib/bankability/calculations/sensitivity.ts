// =============================================================================
// Bankability Studio — Sensitivity / Tornado / Scenarios
// =============================================================================

import { ProjectInputs, TornadoEntry, ScenarioResult, RiskFlag, SensitivityResult } from '../types'
import { runFinancialModel } from './npv'
import { calculateBankabilityScore } from './bankabilityScore'

const SENSITIVITY_DELTA = 0.20

function runWithOverride(inputs: ProjectInputs, override: Partial<ProjectInputs>): number | null {
  const modified: ProjectInputs = {
    ...inputs,
    costs: { ...inputs.costs, ...(override.costs ?? {}) },
    revenue: { ...inputs.revenue, ...(override.revenue ?? {}) },
    financial: { ...inputs.financial, ...(override.financial ?? {}) },
  }
  const result = runFinancialModel(modified)
  return result.irr
}

export function generateTornado(inputs: ProjectInputs, baseIRR: number): TornadoEntry[] {
  const { costs, revenue, financial } = inputs

  const variables: { label: string; low: Partial<ProjectInputs>; high: Partial<ProjectInputs> }[] = [
    {
      label: 'Power Price / Strike Price',
      low: { revenue: { ...revenue, powerPrice: revenue.powerPrice * (1 - SENSITIVITY_DELTA) } },
      high: { revenue: { ...revenue, powerPrice: revenue.powerPrice * (1 + SENSITIVITY_DELTA) } },
    },
    {
      label: 'CapEx (Equipment Costs)',
      low: { costs: { ...costs, capexTotal: costs.capexTotal * (1 + SENSITIVITY_DELTA) } },
      high: { costs: { ...costs, capexTotal: costs.capexTotal * (1 - SENSITIVITY_DELTA) } },
    },
    {
      label: 'Capacity Factor',
      low: { costs: { ...costs, capacityFactor: costs.capacityFactor * (1 - SENSITIVITY_DELTA) } },
      high: { costs: { ...costs, capacityFactor: costs.capacityFactor * (1 + SENSITIVITY_DELTA) } },
    },
    {
      label: 'Discount Rate / WACC',
      low: { financial: { ...financial, costOfDebt: financial.costOfDebt * (1 + SENSITIVITY_DELTA), costOfEquity: financial.costOfEquity * (1 + SENSITIVITY_DELTA) } },
      high: { financial: { ...financial, costOfDebt: financial.costOfDebt * (1 - SENSITIVITY_DELTA), costOfEquity: financial.costOfEquity * (1 - SENSITIVITY_DELTA) } },
    },
    {
      label: 'OpEx Escalation',
      low: { costs: { ...costs, annualOpex: costs.annualOpex * (1 + SENSITIVITY_DELTA) } },
      high: { costs: { ...costs, annualOpex: costs.annualOpex * (1 - SENSITIVITY_DELTA) } },
    },
  ]

  const entries: TornadoEntry[] = variables.map((v) => {
    const irrLow = runWithOverride(inputs, v.low) ?? baseIRR
    const irrHigh = runWithOverride(inputs, v.high) ?? baseIRR
    return {
      variable: v.label,
      irrBase: baseIRR,
      irrLow,
      irrHigh,
      impact: Math.abs(irrHigh - irrLow),
    }
  })

  return entries.sort((a, b) => b.impact - a.impact)
}

export function generateScenarios(inputs: ProjectInputs): ScenarioResult[] {
  const scenarios: { label: 'Base Case' | 'Downside' | 'Upside'; override: Partial<ProjectInputs> }[] = [
    { label: 'Base Case', override: {} },
    {
      label: 'Downside',
      override: {
        revenue: { ...inputs.revenue, powerPrice: inputs.revenue.powerPrice * 0.85 },
        costs: { ...inputs.costs, capexTotal: inputs.costs.capexTotal * 1.15, capacityFactor: inputs.costs.capacityFactor * 0.90 },
      },
    },
    {
      label: 'Upside',
      override: {
        revenue: { ...inputs.revenue, powerPrice: inputs.revenue.powerPrice * 1.15 },
        costs: { ...inputs.costs, capexTotal: inputs.costs.capexTotal * 0.90, capacityFactor: inputs.costs.capacityFactor * 1.10 },
      },
    },
  ]

  return scenarios.map(({ label, override }) => {
    const modified: ProjectInputs = {
      ...inputs,
      costs: { ...inputs.costs, ...(override.costs ?? {}) },
      revenue: { ...inputs.revenue, ...(override.revenue ?? {}) },
      financial: { ...inputs.financial, ...(override.financial ?? {}) },
    }
    const result = runFinancialModel(modified)
    const score = calculateBankabilityScore(modified, result)

    return {
      label,
      powerPrice: modified.revenue.powerPrice,
      capex: modified.costs.capexTotal,
      capacityFactor: modified.costs.capacityFactor,
      irr: result.irr,
      npv: result.npv,
      minDSCR: result.minDSCR,
      bankabilityScore: score.score,
    }
  })
}

export function generateRiskFlags(inputs: ProjectInputs, scenarios: ScenarioResult[]): RiskFlag[] {
  const flags: RiskFlag[] = []
  const { fundamentals, costs, revenue, financial } = inputs
  const downside = scenarios.find((s) => s.label === 'Downside')
  const base = scenarios.find((s) => s.label === 'Base Case')

  if (downside && downside.minDSCR < financial.targetDSCR) {
    flags.push({
      id: 'dscr-breach-downside', severity: 'high', category: 'financial',
      message: `DSCR falls below ${financial.targetDSCR}x covenant in downside scenario (${downside.minDSCR.toFixed(2)}x). Lender may require additional reserves.`,
    })
  }

  if (revenue.policyStack.feocRisk) {
    flags.push({
      id: 'feoc-risk', severity: 'high', category: 'policy',
      message: 'FEOC sourcing risk flagged — may disqualify project from OBBBA/IRA Investment Tax Credit and Production Tax Credit.',
    })
  }

  if (base && base.irr !== null && downside && downside.irr !== null) {
    const irrDrop = base.irr - downside.irr
    if (irrDrop > 0.03) {
      flags.push({
        id: 'power-price-sensitivity', severity: 'medium', category: 'market',
        message: `IRR highly sensitive to power price — a 15% price reduction drops IRR by ${(irrDrop * 100).toFixed(1)}pp, potentially below lender threshold.`,
      })
    }
  }

  const { capacityFactor } = costs
  const { type, jurisdiction } = fundamentals
  if (type === 'Solar PV' && jurisdiction === 'United Kingdom' && capacityFactor > 0.14) {
    flags.push({
      id: 'cf-above-p90', severity: 'medium', category: 'technical',
      message: `Capacity factor assumption (${(capacityFactor * 100).toFixed(1)}%) is above P50 for UK solar. Consider stress-testing at P90 (9.5%) for lender submission.`,
    })
  }
  if (type === 'Onshore Wind' && jurisdiction === 'United Kingdom' && capacityFactor > 0.32) {
    flags.push({
      id: 'wind-cf-high', severity: 'medium', category: 'technical',
      message: `Capacity factor assumption (${(capacityFactor * 100).toFixed(1)}%) is above UK P50 average for onshore wind. Independent P90 assessment recommended.`,
    })
  }

  const activePolicyCount = Object.entries(revenue.policyStack).filter(([k, v]) => k !== 'feocRisk' && v).length
  if (activePolicyCount === 0) {
    flags.push({
      id: 'no-policy-support', severity: 'low', category: 'policy',
      message: 'No policy instruments selected. Revenue is entirely merchant or unsubsidised, which may reduce bankability for DFI or green bond lenders.',
    })
  }

  if (revenue.revenueStructure === 'Merchant') {
    flags.push({
      id: 'merchant-revenue', severity: 'medium', category: 'market',
      message: 'Merchant revenue structure introduces material price risk. A fixed-price PPA or CfD would significantly improve DSCR stability and lender confidence.',
    })
  }

  if (fundamentals.stage === 'Concept') {
    flags.push({
      id: 'concept-stage-capex', severity: 'low', category: 'financial',
      message: 'Project is at Concept stage — CapEx estimates may carry \u00b125\u201340% uncertainty. An EPC wrap or fixed-price procurement will be required before senior debt commitment.',
    })
  }

  return flags
}

export function runSensitivityAnalysis(inputs: ProjectInputs): SensitivityResult {
  const baseResult = runFinancialModel(inputs)
  const baseIRR = baseResult.irr ?? 0
  const scenarios = generateScenarios(inputs)
  const tornado = generateTornado(inputs, baseIRR)
  const riskFlags = generateRiskFlags(inputs, scenarios)
  return { tornado, scenarios, riskFlags }
}
