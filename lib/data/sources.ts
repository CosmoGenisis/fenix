import { db } from '@/db'
import { sources, transactions, accounts } from '@/db/schema'
import { eq, and, desc } from 'drizzle-orm'
import { getCurrentUserId } from '@/lib/auth-helpers'

export async function getSources() {
	const clerkUserId = await getCurrentUserId()
	const results = await db
		.select()
		.from(sources)
		.where(eq(sources.clerkUserId, clerkUserId))
		.orderBy(sources.name)

	return results
}

export async function getSourcesWithTransactions() {
	const clerkUserId = await getCurrentUserId()

	const srcs = await db
		.select()
		.from(sources)
		.where(eq(sources.clerkUserId, clerkUserId))
		.orderBy(sources.name)

	if (srcs.length === 0) return []

	const txRows = await db
		.select({
			id: transactions.id,
			amount: transactions.amount,
			description: transactions.description,
			date: transactions.date,
			type: transactions.type,
			currency: transactions.currency,
			sourceId: transactions.sourceId,
			accountName: accounts.name,
		})
		.from(transactions)
		.leftJoin(accounts, and(
			eq(transactions.accountId, accounts.id),
			eq(accounts.clerkUserId, clerkUserId),
		))
		.where(eq(transactions.clerkUserId, clerkUserId))
		.orderBy(desc(transactions.date))

	const txBySource = new Map<string, typeof txRows>()
	for (const tx of txRows) {
		if (!tx.sourceId) continue
		if (!txBySource.has(tx.sourceId)) txBySource.set(tx.sourceId, [])
		txBySource.get(tx.sourceId)!.push(tx)
	}

	return srcs.map(src => ({
		...src,
		transactions: txBySource.get(src.id) || [],
		totalIncome: (txBySource.get(src.id) || [])
			.filter(t => t.type === 'INCOME')
			.reduce((s, t) => s + parseFloat(t.amount || '0'), 0),
		totalExpense: (txBySource.get(src.id) || [])
			.filter(t => t.type === 'EXPENSE')
			.reduce((s, t) => s + parseFloat(t.amount || '0'), 0),
	}))
}

