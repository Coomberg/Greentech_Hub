// =============================================================================
// Bankability Studio — Bankability Score
// =============================================================================

import {
  ProjectInputs, FinancialModelResult, BankabilityScoreResult,
  BankabilityScoreBreakdown, BankabilityLabel,
} from '../types'
import { countActivePolicies } from '../policyStack'
import { getLCOEBenchmark } from '../benchmarks'

const IRR_SCORE = { maxPoints: 25, atTarget: 25, withinTwoPct: 15, belowThreshold: 5 }
const DSCR_SCORE = { maxPoints: 20, above135: 20, range125to135: 15, range115to125: 8, below115: 0 }
const LCOE_SCORE = { maxPoints: 15, belowMid: 15, inRange: 10, aboveRange: 5 }
const POLICY_SCORE = { maxPoints: 15, twoOrMore: 15, one: 8, none: 0, feocDeduction: 10 }
const REVENUE_SCORE = { maxPoints: 15, fixedPPAorCfD: 15, merchantFlexibility: 10, pureMerchant: 5 }
const CAPEX_SCORE = { maxPoints: 10, feedOrBeyond: 10, preFeed: 6, concept: 3 }

const SCORE_LABELS: { min: number; label: BankabilityLabel }[] = [
  { min: 75, label: 'BANKABLE' },
  { min: 50, label: 'CONDITIONAL' },
  { min: 0, label: 'REQUIRES RESTRUCTURING' },
]

function getLabel(score: number): BankabilityLabel {
  for (const { min, label } of SCORE_LABELS) {
    if (score >= min) return label
  }
  return 'REQUIRES RESTRUCTURING'
}

export function calculateBankabilityScore(
  inputs: ProjectInputs,
  result: FinancialModelResult
): BankabilityScoreResult {
  const { fundamentals, financial, revenue } = inputs
  const { irr, minDSCR, lcoe } = result

  let irrScore = 0
  if (irr !== null) {
    const gap = irr - financial.targetIRR
    if (gap >= 0) irrScore = IRR_SCORE.atTarget
    else if (gap >= -0.02) irrScore = IRR_SCORE.withinTwoPct
    else irrScore = IRR_SCORE.belowThreshold
  }

  let dscrScore = 0
  if (minDSCR > 1.35) dscrScore = DSCR_SCORE.above135
  else if (minDSCR >= 1.25) dscrScore = DSCR_SCORE.range125to135
  else if (minDSCR >= 1.15) dscrScore = DSCR_SCORE.range115to125
  else dscrScore = DSCR_SCORE.below115

  let lcoeScore = LCOE_SCORE.aboveRange
  const benchmark = getLCOEBenchmark(fundamentals.type)
  if (benchmark) {
    const lcoeValue = lcoe.lcoh ?? lcoe.lcos ?? lcoe.lcoe
    if (lcoeValue <= benchmark.mid) lcoeScore = LCOE_SCORE.belowMid
    else if (lcoeValue <= benchmark.high) lcoeScore = LCOE_SCORE.inRange
    else lcoeScore = LCOE_SCORE.aboveRange
  }

  const activePolicies = countActivePolicies(revenue.policyStack)
  let policyScore = 0
  if (activePolicies >= 2) policyScore = POLICY_SCORE.twoOrMore
  else if (activePolicies === 1) policyScore = POLICY_SCORE.one
  if (revenue.policyStack.feocRisk) policyScore = Math.max(0, policyScore - POLICY_SCORE.feocDeduction)

  let revenueScore = REVENUE_SCORE.pureMerchant
  const rs = revenue.revenueStructure
  if (rs === 'Fixed PPA' || rs === 'CfD') revenueScore = REVENUE_SCORE.fixedPPAorCfD
  else if (rs === 'Merchant + Flexibility' || rs === 'PPA + Flexibility' || rs === 'Capacity Market')
    revenueScore = REVENUE_SCORE.merchantFlexibility

  let capexScore = CAPEX_SCORE.concept
  const stage = fundamentals.stage
  if (stage === 'FEED' || stage === 'Ready-to-Build' || stage === 'Operational') capexScore = CAPEX_SCORE.feedOrBeyond
  else if (stage === 'Pre-FEED') capexScore = CAPEX_SCORE.preFeed

  const breakdown: BankabilityScoreBreakdown = {
    irrScore, dscrScore, lcoeScore, policyScore, revenueScore, capexScore,
    total: irrScore + dscrScore + lcoeScore + policyScore + revenueScore + capexScore,
  }

  return { score: breakdown.total, label: getLabel(breakdown.total), breakdown }
}
