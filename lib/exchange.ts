import { CurrencyCode } from './currency'
import { EXCHANGE_RATE_CACHE_DURATION } from './constants'

interface ExchangeRateAPIResponse {
	result: string
	base_code: string
	target_code: string
	conversion_rate: number
}

interface ExchangeRateAPIPairResponse {
	result: string
	base_code: string
	conversion_rates: Record<string, number>
}

interface FrankfurterResponse {
	rates: Record<string, number>
	base: string
	date: string
}

const EXCHANGE_RATE_API_KEY = process.env.EXCHANGE_RATE_API_KEY
const EXCHANGE_RATE_API_BASE = 'https://v6.exchangerate-api.com/v6'

/**
 * Fetch rate via ExchangeRate-API (primary).
 * Returns null if unavailable or key is missing.
 */
async function fetchFromExchangeRateAPI(from: CurrencyCode, to: CurrencyCode): Promise<number | null> {
	if (!EXCHANGE_RATE_API_KEY) return null
	try {
		const res = await fetch(
			`${EXCHANGE_RATE_API_BASE}/${EXCHANGE_RATE_API_KEY}/pair/${from}/${to}`,
			{ next: { revalidate: EXCHANGE_RATE_CACHE_DURATION } }
		)
		if (!res.ok) return null
		const data: ExchangeRateAPIResponse = await res.json()
		if (data.result !== 'success' || typeof data.conversion_rate !== 'number') return null
		return data.conversion_rate
	} catch {
		return null
	}
}

/**
 * Fetch all rates for a base via ExchangeRate-API (primary).
 * Returns null if unavailable or key is missing.
 */
async function fetchAllFromExchangeRateAPI(base: CurrencyCode): Promise<Record<string, number> | null> {
	if (!EXCHANGE_RATE_API_KEY) return null
	try {
		const res = await fetch(
			`${EXCHANGE_RATE_API_BASE}/${EXCHANGE_RATE_API_KEY}/latest/${base}`,
			{ next: { revalidate: EXCHANGE_RATE_CACHE_DURATION } }
		)
		if (!res.ok) return null
		const data: ExchangeRateAPIPairResponse = await res.json()
		if (data.result !== 'success' || !data.conversion_rates) return null
		return data.conversion_rates
	} catch {
		return null
	}
}

/**
 * Fetch rate via Frankfurter (fallback — limited currency support).
 */
async function fetchFromFrankfurter(from: CurrencyCode, to: CurrencyCode): Promise<number | null> {
	try {
		const res = await fetch(
			`https://api.frankfurter.app/latest?from=${from}&to=${to}`,
			{ next: { revalidate: EXCHANGE_RATE_CACHE_DURATION } }
		)
		if (!res.ok) return null
		const data: FrankfurterResponse = await res.json()
		const rate = data.rates[to]
		return typeof rate === 'number' && !isNaN(rate) ? rate : null
	} catch {
		return null
	}
}

/**
 * Fetch all rates for a base via Frankfurter (fallback).
 */
async function fetchAllFromFrankfurter(base: CurrencyCode): Promise<Record<string, number> | null> {
	try {
		const res = await fetch(
			`https://api.frankfurter.app/latest?from=${base}`,
			{ next: { revalidate: EXCHANGE_RATE_CACHE_DURATION } }
		)
		if (!res.ok) return null
		const data: FrankfurterResponse = await res.json()
		return data.rates ?? null
	} catch {
		return null
	}
}

/**
 * Get exchange rate from `from` to `to`.
 * Tries ExchangeRate-API first, falls back to Frankfurter.
 */
async function fetchExchangeRate(from: CurrencyCode, to: CurrencyCode): Promise<number> {
	if (from === to) return 1

	// Primary: ExchangeRate-API
	const primary = await fetchFromExchangeRateAPI(from, to)
	if (primary !== null) return primary

	// Fallback: Frankfurter
	const fallback = await fetchFromFrankfurter(from, to)
	if (fallback !== null) return fallback

	return 1
}

export async function getExchangeRate(from: CurrencyCode, to: CurrencyCode): Promise<number> {
	return fetchExchangeRate(from, to)
}

export async function getAllRates(base: CurrencyCode): Promise<Record<string, number>> {
	const primary = await fetchAllFromExchangeRateAPI(base)
	if (primary !== null) return primary

	const fallback = await fetchAllFromFrankfurter(base)
	if (fallback !== null) return fallback

	return {}
}

export async function convertAmount(
	amount: number,
	from: CurrencyCode,
	to: CurrencyCode
): Promise<number> {
	if (from === to) return amount
	const rate = await getExchangeRate(from, to)
	return amount * rate
}

export async function convertAndSum(
	amountsByCurrency: Array<{ currency: CurrencyCode; amount: number }>,
	toCurrency: CurrencyCode
): Promise<number> {
	if (amountsByCurrency.length === 0) return 0
	const conversions = await Promise.all(
		amountsByCurrency.map(({ currency, amount }) =>
			convertAmount(amount, currency, toCurrency)
		)
	)
	return conversions.reduce((sum, v) => sum + v, 0)
}
