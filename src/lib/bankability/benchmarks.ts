// =============================================================================
// Bankability Studio — Kevin O'Brien Calibration Layer
// Benchmark values calibrated by Dr. Kevin O'Brien, March 2026
// DO NOT UPDATE without explicit instruction and a comment explaining why.
// =============================================================================

import { ProjectType } from './types'

export interface TechBenchmark {
  capexPerKw?: { low: number; high: number }
  capexPerKwp?: { low: number; high: number }
  capexPerKwh?: { low: number; high: number }
  capacityFactor: { p50: number; p90: number }
  lcoe?: { low: number; high: number }
  lcoh?: { low: number; high: number }
  lcos?: { low: number; high: number }
  degradation: number
  defaultOpexPerKw?: number
}

export const TECHNOLOGY_BENCHMARKS: Record<string, TechBenchmark> = {
  'Solar PV': {
    capexPerKwp: { low: 650, high: 850 },
    capacityFactor: { p50: 0.115, p90: 0.095 },
    lcoe: { low: 42, high: 58 },
    degradation: 0.005,
    defaultOpexPerKw: 14,
  },
  'Onshore Wind': {
    capexPerKw: { low: 1100, high: 1400 },
    capacityFactor: { p50: 0.28, p90: 0.24 },
    lcoe: { low: 45, high: 65 },
    degradation: 0.003,
    defaultOpexPerKw: 38,
  },
  'Offshore Wind': {
    capexPerKw: { low: 2200, high: 3200 },
    capacityFactor: { p50: 0.40, p90: 0.35 },
    lcoe: { low: 60, high: 90 },
    degradation: 0.003,
    defaultOpexPerKw: 75,
  },
  'Battery Storage (BESS)': {
    capexPerKwh: { low: 88, high: 120 },
    capacityFactor: { p50: 0.25, p90: 0.20 },
    lcos: { low: 95, high: 140 },
    degradation: 0.02,
    defaultOpexPerKw: 8,
  },
  'Green Hydrogen': {
    capexPerKw: { low: 1200, high: 2000 },
    capacityFactor: { p50: 0.40, p90: 0.35 },
    lcoh: { low: 4.5, high: 8.0 },
    degradation: 0.01,
    defaultOpexPerKw: 45,
  },
  'Hybrid Solar+BESS': {
    capexPerKwp: { low: 750, high: 1050 },
    capacityFactor: { p50: 0.135, p90: 0.11 },
    lcoe: { low: 50, high: 72 },
    degradation: 0.006,
    defaultOpexPerKw: 18,
  },
  'Industrial Decarbonisation': {
    capexPerKw: { low: 800, high: 2500 },
    capacityFactor: { p50: 0.70, p90: 0.60 },
    lcoe: { low: 60, high: 120 },
    degradation: 0.005,
    defaultOpexPerKw: 30,
  },
  'CCUS': {
    capexPerKw: { low: 1800, high: 3600 },
    capacityFactor: { p50: 0.80, p90: 0.70 },
    lcoe: { low: 70, high: 140 },
    degradation: 0.004,
    defaultOpexPerKw: 55,
  },
  Other: {
    capexPerKw: { low: 800, high: 2000 },
    capacityFactor: { p50: 0.30, p90: 0.25 },
    lcoe: { low: 50, high: 100 },
    degradation: 0.005,
    defaultOpexPerKw: 25,
  },
}

export const FINANCIAL_BENCHMARKS = {
  wacc: { low: 0.06, high: 0.09 },
  ukCfdStrikeSolar: { low: 52, high: 65 },
  ukCfdStrikeWind: { low: 44, high: 56 },
  corporateTaxRate: 0.25,
  inflationEscalator: 0.02,
  dscrCovenant: 1.25,
  bess: {
    roundTripEfficiency: 0.88,
    cyclesPerYear: 250,
    turnkeyPerKwh: { low: 88, high: 120 },
  },
  greenHydrogen: {
    electricityConsumption: 55,
    stackLifetime: 80000,
  },
}

export function getBenchmark(type: ProjectType): TechBenchmark {
  return TECHNOLOGY_BENCHMARKS[type] ?? TECHNOLOGY_BENCHMARKS['Other']
}

export function getLCOEBenchmark(type: ProjectType): { low: number; high: number; mid: number } | null {
  const b = getBenchmark(type)
  if (b.lcoe) return { ...b.lcoe, mid: (b.lcoe.low + b.lcoe.high) / 2 }
  if (b.lcoh) return { ...b.lcoh, mid: (b.lcoh.low + b.lcoh.high) / 2 }
  if (b.lcos) return { ...b.lcos, mid: (b.lcos.low + b.lcos.high) / 2 }
  return null
}
