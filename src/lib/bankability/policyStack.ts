// =============================================================================
// Bankability Studio — Policy Stack Definitions
// =============================================================================

import { PolicyStack } from './types'

export interface PolicyInstrument {
  id: keyof PolicyStack
  name: string
  jurisdiction: string
  irrUpliftLow: number
  irrUpliftHigh: number
  irrUpliftMid: number
  bankabilityPointDeduct?: number
  notes: string
  warningMessage?: string
}

export const POLICY_INSTRUMENTS: PolicyInstrument[] = [
  {
    id: 'ukCfD',
    name: 'UK CfD (Contracts for Difference)',
    jurisdiction: 'UK',
    irrUpliftLow: 0.02,
    irrUpliftHigh: 0.04,
    irrUpliftMid: 0.03,
    notes: 'Strike price minus market price, 15-year term. Provides long-term revenue certainty.',
  },
  {
    id: 'ukRTFO',
    name: 'UK RTFO (Renewable Transport Fuel Obligation)',
    jurisdiction: 'UK',
    irrUpliftLow: 0.005,
    irrUpliftHigh: 0.015,
    irrUpliftMid: 0.01,
    notes: 'Applicable to hydrogen and biogas projects only.',
  },
  {
    id: 'ukBNG',
    name: 'UK BNG (Biodiversity Net Gain)',
    jurisdiction: 'UK',
    irrUpliftLow: 0.003,
    irrUpliftHigh: 0.008,
    irrUpliftMid: 0.0055,
    notes: 'Nature-based and land-use projects. Revenue from biodiversity units.',
  },
  {
    id: 'euGreenDeal',
    name: 'EU Green Deal Funding',
    jurisdiction: 'EU',
    irrUpliftLow: 0.01,
    irrUpliftHigh: 0.03,
    irrUpliftMid: 0.02,
    notes: 'Grant or concessional loan — effectively reduces CapEx cost base.',
  },
  {
    id: 'usIRA',
    name: 'US OBBBA / IRA Tax Credits',
    jurisdiction: 'US',
    irrUpliftLow: 0.03,
    irrUpliftHigh: 0.06,
    irrUpliftMid: 0.045,
    notes: 'Investment Tax Credit (ITC) or Production Tax Credit (PTC). Subject to domestic content requirements.',
  },
  {
    id: 'feocRisk',
    name: 'FEOC Risk Flag',
    jurisdiction: 'US',
    irrUpliftLow: 0,
    irrUpliftHigh: 0,
    irrUpliftMid: 0,
    bankabilityPointDeduct: 10,
    notes: 'Foreign Entity of Concern — disqualifies project from ITC/PTC under IRA rules.',
    warningMessage:
      'FEOC Risk flagged: This project may be disqualified from IRA Investment Tax Credit (ITC) and Production Tax Credit (PTC). Deducts 10 bankability points.',
  },
]

export function calculatePolicyIRRUplift(stack: PolicyStack): number {
  return POLICY_INSTRUMENTS.reduce((total, instrument) => {
    if (instrument.id === 'feocRisk') return total
    if (stack[instrument.id]) return total + instrument.irrUpliftMid
    return total
  }, 0)
}

export function getActivePolicies(stack: PolicyStack): PolicyInstrument[] {
  return POLICY_INSTRUMENTS.filter((p) => stack[p.id])
}

export function countActivePolicies(stack: PolicyStack): number {
  return POLICY_INSTRUMENTS.filter((p) => p.id !== 'feocRisk' && stack[p.id]).length
}
