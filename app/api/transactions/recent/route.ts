import { NextResponse } from 'next/server'
import { db } from '@/db'
import { transactions } from '@/db/schema'
import { eq, desc } from 'drizzle-orm'
import { getCurrentUserId } from '@/lib/auth-helpers'

// Returns last 200 transactions (amount, description, date) for client-side duplicate detection
export async function GET() {
  try {
    const clerkUserId = await getCurrentUserId()
    const rows = await db
      .select({
        amount: transactions.amount,
        description: transactions.description,
        date: transactions.date,
      })
      .from(transactions)
      .where(eq(transactions.clerkUserId, clerkUserId))
      .orderBy(desc(transactions.date))
      .limit(200)

    return NextResponse.json(
      rows.map(r => ({
        amount: r.amount,
        description: r.description,
        date: r.date.toISOString().split('T')[0],
      }))
    )
  } catch {
    return NextResponse.json([], { status: 200 }) // fail silently — dedup is best-effort
  }
}
