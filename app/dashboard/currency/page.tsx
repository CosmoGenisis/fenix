import { CurrencyExchanger } from '@/components/features/currency-exchanger'

export default function CurrencyPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Currency Exchanger</h1>
        <p className="text-muted-foreground">Real-time global currency conversion and live exchange rates</p>
      </div>
      <div className="max-w-3xl">
        <CurrencyExchanger />
      </div>
    </div>
  )
}
