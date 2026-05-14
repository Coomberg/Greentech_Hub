// =============================================================================
// Bankability Studio — IRR (Newton-Raphson)
// =============================================================================

export function calculateNPVFromCashFlows(cashFlows: number[], rate: number): number {
  return cashFlows.reduce((npv, cf, t) => npv + cf / Math.pow(1 + rate, t), 0)
}

function npvDerivative(cashFlows: number[], rate: number): number {
  return cashFlows.reduce((sum, cf, t) => {
    if (t === 0) return sum
    return sum - (t * cf) / Math.pow(1 + rate, t + 1)
  }, 0)
}

export function calculateIRR(cashFlows: number[]): number | null {
  if (cashFlows.length < 2) return null
  const hasNegative = cashFlows.some((cf) => cf < 0)
  const hasPositive = cashFlows.some((cf) => cf > 0)
  if (!hasNegative || !hasPositive) return null

  const MAX_ITERATIONS = 1000
  const TOLERANCE = 1e-8
  let rate = 0.10

  for (let i = 0; i < MAX_ITERATIONS; i++) {
    const npv = calculateNPVFromCashFlows(cashFlows, rate)
    const derivative = npvDerivative(cashFlows, rate)

    if (Math.abs(derivative) < 1e-14) {
      rate = rate + 0.05
      continue
    }

    const nextRate = rate - npv / derivative
    if (Math.abs(nextRate - rate) < TOLERANCE) return nextRate
    rate = nextRate

    if (rate < -0.999 || rate > 10 || isNaN(rate)) return null
  }
  return null
}

export function calculatePostTaxIRR(cashFlows: number[], taxRate: number): number | null {
  const postTaxFlows = cashFlows.map((cf, t) => {
    if (t === 0) return cf
    return cf > 0 ? cf * (1 - taxRate) : cf
  })
  return calculateIRR(postTaxFlows)
}
