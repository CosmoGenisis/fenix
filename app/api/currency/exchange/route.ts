import { NextRequest, NextResponse } from 'next/server'
import { getExchangeRate, getAllRates } from '@/lib/exchange'
import { CurrencyCode } from '@/lib/currency'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const from = (searchParams.get('from') || 'USD') as CurrencyCode
  const to = (searchParams.get('to') || 'EUR') as CurrencyCode
  const amount = parseFloat(searchParams.get('amount') || '1')

  try {
    const rate = await getExchangeRate(from, to)
    return NextResponse.json({
      from,
      to,
      rate,
      amount,
      converted: parseFloat((amount * rate).toFixed(4)),
    })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch exchange rate' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { from, to, amount } = await request.json()
    const base = (from || 'USD') as CurrencyCode

    if (!to) {
      const rates = await getAllRates(base)
      return NextResponse.json({ from: base, rates })
    }

    const rate = await getExchangeRate(base, to as CurrencyCode)
    return NextResponse.json({
      from: base,
      to,
      rate,
      amount: amount || 1,
      converted: parseFloat(((amount || 1) * rate).toFixed(4)),
    })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch exchange rate' }, { status: 500 })
  }
}
