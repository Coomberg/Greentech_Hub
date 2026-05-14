// =============================================================================
// Bankability Studio — NPV, DSCR, and Cash Flow Projections
// =============================================================================

import { ProjectInputs, CashFlowYear, FinancialModelResult } from '../types'
import { calculateIRR, calculatePostTaxIRR } from './irr'
import { calculateLCOE } from './lcoe'

export function calculateWACC(
  debtRatio: number,
  costOfDebt: number,
  costOfEquity: number,
  taxRate: number
): number {
  const equityRatio = 1 - debtRatio
  return equityRatio * costOfEquity + debtRatio * costOfDebt * (1 - taxRate)
}

function annualEnergyOutput(capacityMW: number, capacityFactor: number, degradationRate: number, year: number): number {
  const degradedCF = capacityFactor * Math.pow(1 - degradationRate, year - 1)
  return capacityMW * degradedCF * 8760
}

function annualDebtService(debtAmount: number, costOfDebt: number, debtTerm: number, year: number): number {
  if (year > debtTerm) return 0
  const annualPrincipal = debtAmount / debtTerm
  const outstandingBalance = debtAmount - annualPrincipal * (year - 1)
  const interestPayment = outstandingBalance * costOfDebt
  return annualPrincipal + interestPayment
}

export function buildCashFlows(inputs: ProjectInputs): CashFlowYear[] {
  const { fundamentals, costs, revenue, financial } = inputs
  const { lifetime, capacity } = fundamentals
  const { capexTotal, annualOpex, degradationRate, capacityFactor, preDevCosts } = costs
  const { powerPrice, annualEscalation, policyStack } = revenue
  const { debtRatio, costOfDebt } = financial

  const totalCapex = capexTotal + preDevCosts
  const debtAmount = totalCapex * debtRatio
  const debtTerm = Math.min(18, Math.floor(lifetime * 0.7))

  let policyRevenueMult = 1.0
  if (policyStack.ukCfD) policyRevenueMult += 0.03
  if (policyStack.euGreenDeal) policyRevenueMult += 0.015
  if (policyStack.usIRA) policyRevenueMult += 0.035

  const cashFlows: CashFlowYear[] = []
  let cumulative = -totalCapex

  for (let year = 1; year <= lifetime; year++) {
    const energyMWh = annualEnergyOutput(capacity, capacityFactor, degradationRate, year)
    const escalatedPrice = powerPrice * Math.pow(1 + annualEscalation, year - 1) * policyRevenueMult
    const revenueM = (energyMWh * escalatedPrice) / 1_000_000
    const escalatedOpex = annualOpex * Math.pow(1 + annualEscalation, year - 1)
    const ebitda = revenueM - escalatedOpex
    const debtSvc = annualDebtService(debtAmount, costOfDebt, debtTerm, year)
    const netCF = ebitda - debtSvc
    cumulative += netCF
    const dscr = debtSvc > 0 ? ebitda / debtSvc : 99

    cashFlows.push({
      year, revenue: revenueM, opex: escalatedOpex, ebitda,
      debtService: debtSvc, netCashFlow: netCF, cumulativeCashFlow: cumulative, dscr,
    })
  }
  return cashFlows
}

function calculatePayback(cashFlows: CashFlowYear[]): number {
  for (const row of cashFlows) {
    if (row.cumulativeCashFlow >= 0) return row.year
  }
  return cashFlows.length
}

export function runFinancialModel(inputs: ProjectInputs): FinancialModelResult {
  const { costs, financial } = inputs
  const { capexTotal, preDevCosts } = costs

  const wacc = calculateWACC(financial.debtRatio, financial.costOfDebt, financial.costOfEquity, financial.taxRate)
  const cashFlows = buildCashFlows(inputs)

  const irrCashFlows = [-(capexTotal + preDevCosts), ...cashFlows.map((r) => r.netCashFlow)]
  const irr = calculateIRR(irrCashFlows)
  const irrPostTax = calculatePostTaxIRR(irrCashFlows, financial.taxRate)

  const npv =
    cashFlows.reduce((sum, r, i) => sum + r.netCashFlow / Math.pow(1 + wacc, i + 1), 0) -
    (capexTotal + preDevCosts)

  const debtYears = cashFlows.filter((r) => r.debtService > 0)
  const minDSCR = debtYears.length > 0 ? Math.min(...debtYears.map((r) => r.dscr)) : 99
  const avgDSCR = debtYears.length > 0
    ? debtYears.reduce((sum, r) => sum + r.dscr, 0) / debtYears.length
    : 99

  const paybackPeriod = calculatePayback(cashFlows)

  const initialEquity = (capexTotal + preDevCosts) * (1 - financial.debtRatio)
  const totalEquityCashReturn = cashFlows.reduce((sum, r) => sum + Math.max(0, r.netCashFlow), 0)
  const equityMultiple = initialEquity > 0 ? totalEquityCashReturn / initialEquity : 0

  const annualRevenue = cashFlows[0]?.revenue ?? 0
  const lcoe = calculateLCOE(inputs)

  return {
    irr, irrPostTax, npv, minDSCR, avgDSCR,
    paybackPeriod, equityMultiple, annualRevenue, wacc, cashFlows, lcoe,
  }
}
