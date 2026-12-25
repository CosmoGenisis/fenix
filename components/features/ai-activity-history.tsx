import Link from 'next/link'
import { Bot } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function AIActivityHistory() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>AI Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center px-6 py-14 text-center">
          <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <Bot className="h-7 w-7" />
          </span>
          <h3 className="text-lg font-bold text-slate-900">No saved AI activity yet</h3>
          <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
            Fenix does not currently persist AI chat, categorisation or insight history, so this page
            intentionally shows an empty state instead of sample activity.
          </p>
          <Link
            href="/dashboard/ai-assistant"
            className="mt-6 rounded-full bg-slate-950 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800"
          >
            Open AI assistant
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
