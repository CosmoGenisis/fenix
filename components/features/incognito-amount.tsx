'use client'

import { useBalanceVisibility } from '@/contexts/balance-visibility-context'
import { formatCurrency, DEFAULT_CURRENCY } from '@/lib/format'

interface IncognitoAmountProps {
  amount: number | string
  currency?: string
  maskLength?: number
  className?: string
}

export function IncognitoAmount({ amount, currency = DEFAULT_CURRENCY, maskLength = 6, className }: IncognitoAmountProps) {
  const { isBalanceVisible } = useBalanceVisibility()
  
  if (!isBalanceVisible) {
    return <span className={className}>{"•".repeat(maskLength)}</span>
  }

  const numericAmount = typeof amount === 'string' ? parseFloat(amount) : amount
  
  return (
    <span className={className}>
      {formatCurrency(numericAmount, currency)}
    </span>
  )
}
