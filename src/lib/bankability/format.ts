// =============================================================================
// Bankability Studio — Number & currency formatting helpers
// =============================================================================

import { Currency } from './types'

const CURRENCY_SYMBOL: Record<Currency, string> = { GBP: '\u00a3', USD: '$', EUR: '\u20ac' }

export function fmtCurrency(value: number | null | undefined, currency: Currency = 'GBP', decimals = 1): string {
  if (value === null || value === undefined || !isFinite(value)) return '—'
  const symbol = CURRENCY_SYMBOL[currency]
  const abs = Math.abs(value)
  if (abs >= 1000) return `${value < 0 ? '-' : ''}${symbol}${(abs / 1000).toFixed(decimals)}bn`
  return `${value < 0 ? '-' : ''}${symbol}${abs.toFixed(decimals)}m`
}

export function fmtPercent(value: number | null | undefined, decimals = 1): string {
  if (value === null || value === undefined || !isFinite(value)) return '—'
  return `${(value * 100).toFixed(decimals)}%`
}

export function fmtNumber(value: number | null | undefined, decimals = 1): string {
  if (value === null || value === undefined || !isFinite(value)) return '—'
  return value.toFixed(decimals)
}

export function fmtLCOEUnit(type: string): string {
  if (type === 'Green Hydrogen') return '£/kg H2'
  return '£/MWh'
}

export function scoreStatus(score: number): 'green' | 'amber' | 'red' {
  if (score >= 75) return 'green'
  if (score >= 50) return 'amber'
  return 'red'
}

export function statusBorder(s: 'green' | 'amber' | 'red'): string {
  if (s === 'green') return 'border-green-500'
  if (s === 'amber') return 'border-yellow-500'
  return 'border-red-500'
}

export function statusText(s: 'green' | 'amber' | 'red'): string {
  if (s === 'green') return 'text-green-400'
  if (s === 'amber') return 'text-yellow-400'
  return 'text-red-400'
}
