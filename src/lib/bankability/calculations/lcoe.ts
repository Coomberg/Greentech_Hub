// =============================================================================
// Bankability Studio — LCOE / LCOH / LCOS
// =============================================================================

import { ProjectInputs, LCOEResult } from '../types'
import { calculateWACC } from './npv'
import { getLCOEBenchmark, FINANCIAL_BENCHMARKS } from '../benchmarks'

export function calculateLCOE(inputs: ProjectInputs): LCOEResult {
  const { fundamentals, costs, financial } = inputs
  const { capacity, lifetime, type } = fundamentals
  const { capexTotal, annualOpex, capacityFactor, degradationRate, preDevCosts } = costs

  const wacc = calculateWACC(financial.debtRatio, financial.costOfDebt, financial.costOfEquity, financial.taxRate)
  const capexM = (capexTotal + preDevCosts) * 1_000_000

  let npvOpex = 0
  let npvEnergy = 0

  for (let t = 1; t <= lifetime; t++) {
    const discountFactor = Math.pow(1 + wacc, t)
    const degradedCF = capacityFactor * Math.pow(1 - degradationRate, t - 1)
    const energyMWh = capacity * degradedCF * 8760
    const opexYear = annualOpex * 1_000_000 * Math.pow(1 + FINANCIAL_BENCHMARKS.inflationEscalator, t - 1)
    npvOpex += opexYear / discountFactor
    npvEnergy += energyMWh / discountFactor
  }

  const totalNPVCosts = capexM + npvOpex
  const lcoe = npvEnergy > 0 ? totalNPVCosts / npvEnergy : 0

  const financingCost = capexM * wacc * (lifetime / 2)
  const denominator = capexM + npvOpex + financingCost
  const capexShare = denominator > 0 ? (capexM / denominator) * 100 : 0
  const opexShare = denominator > 0 ? (npvOpex / denominator) * 100 : 0
  const financingShare = denominator > 0 ? (financingCost / denominator) * 100 : 0

  const benchmark = getLCOEBenchmark(type)
  const benchmarkLow = benchmark?.low ?? 40
  const benchmarkHigh = benchmark?.high ?? 80
  const benchmarkMid = benchmark?.mid ?? 60

  let lcoh: number | undefined
  if (type === 'Green Hydrogen') {
    let npvH2 = 0
    let npvElecCost = 0
    const electricityPricePerMWh = inputs.revenue.powerPrice

    for (let t = 1; t <= lifetime; t++) {
      const discountFactor = Math.pow(1 + wacc, t)
      const degradedCF = capacityFactor * Math.pow(1 - degradationRate, t - 1)
      const h2Tonnes = (capacity * degradedCF * 8760) / (FINANCIAL_BENCHMARKS.greenHydrogen.electricityConsumption / 1000)
      const h2Kg = h2Tonnes * 1000
      npvH2 += h2Kg / discountFactor
      const elecCostYear = capacity * degradedCF * 8760 * electricityPricePerMWh
      npvElecCost += elecCostYear / discountFactor
    }
    const totalH2Costs = capexM + npvOpex + npvElecCost
    lcoh = npvH2 > 0 ? totalH2Costs / npvH2 : undefined
  }

  let lcos: number | undefined
  if (type === 'Battery Storage (BESS)') {
    const rte = FINANCIAL_BENCHMARKS.bess.roundTripEfficiency
    const cyclesPerYear = FINANCIAL_BENCHMARKS.bess.cyclesPerYear
    const mwhCapacity = capacity * 4
    let npvDischargedMWh = 0

    for (let t = 1; t <= lifetime; t++) {
      const discountFactor = Math.pow(1 + wacc, t)
      const degradedCapacity = mwhCapacity * Math.pow(1 - degradationRate, t - 1)
      const mwhDischarged = degradedCapacity * cyclesPerYear * rte
      npvDischargedMWh += mwhDischarged / discountFactor
    }
    lcos = npvDischargedMWh > 0 ? totalNPVCosts / npvDischargedMWh : undefined
  }

  return { lcoe, lcoh, lcos, capexShare, opexShare, financingShare, benchmarkLow, benchmarkHigh, benchmarkMid }
}
