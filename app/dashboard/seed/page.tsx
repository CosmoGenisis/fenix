'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { CheckCircle, Database, Loader2, AlertTriangle } from 'lucide-react'

export default function SeedPage() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [result, setResult] = useState<Record<string, number> | null>(null)
  const [error, setError] = useState<string | null>(null)

  if (process.env.NODE_ENV === 'production') {
    return (
      <div className="p-6 max-w-lg mx-auto">
        <h1 className="text-3xl font-bold">Seed data disabled</h1>
        <p className="text-muted-foreground mt-2">This destructive development tool is unavailable in production.</p>
      </div>
    )
  }

  const runSeed = async () => {
    setStatus('loading')
    setError(null)
    try {
      const res = await fetch('/api/test/seed', { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Seed failed')
      setResult(data.summary)
      setStatus('success')
    } catch (e) {
      setError(String(e))
      setStatus('error')
    }
  }

  return (
    <div className="p-6 max-w-lg mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Seed Test Data</h1>
        <p className="text-muted-foreground mt-1">Two company datasets for cost analysis: API-First vs Self-Hosted infrastructure</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5 text-primary" />
            What gets created
          </CardTitle>
          <CardDescription>All existing data for your account will be replaced</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p className="font-medium text-foreground">🔵 Company A — API-First Co</p>
          <p>• High opex: OpenAI, AWS Lambda, Stripe, Twilio, Vercel, Datadog…</p>
          <p>• Costs spike with traffic (usage-based billing)</p>
          <p className="font-medium text-foreground mt-2">🟡 Company B — Self-Hosted Co</p>
          <p>• High capex: rack servers, data center colo, IT staff salaries</p>
          <p>• Predictable fixed costs, occasional hardware purchases</p>
          <p className="mt-2">• 4 accounts, 12 categories, 4 income sources</p>
          <p>• ~6 months of transactions per company</p>
          <p>• 2 financial goals for analysis</p>
        </CardContent>
      </Card>

      <Button onClick={runSeed} disabled={status === 'loading'} className="w-full" size="lg">
        {status === 'loading' ? (
          <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Seeding data...</>
        ) : (
          <><Database className="mr-2 h-4 w-4" />Run Seed</>
        )}
      </Button>

      {status === 'success' && result && (
        <Card className="border-green-500/30 bg-green-500/5">
          <CardContent className="pt-4 space-y-1">
            <div className="flex items-center gap-2 text-green-600 font-medium mb-2">
              <CheckCircle className="h-4 w-4" />
              Seed completed successfully
            </div>
            {Object.entries(result).map(([k, v]) => (
              <p key={k} className="text-sm text-muted-foreground">• {v} {k}</p>
            ))}
            <div className="pt-3">
              <a href="/dashboard" className="text-sm text-primary underline">Go to Dashboard →</a>
            </div>
          </CardContent>
        </Card>
      )}

      {status === 'error' && (
        <Card className="border-destructive/30 bg-destructive/5">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-destructive font-medium mb-1">
              <AlertTriangle className="h-4 w-4" />
              Seed failed
            </div>
            <p className="text-sm text-muted-foreground">{error}</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
