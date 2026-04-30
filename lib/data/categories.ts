import { db } from '@/db'
import { categories, transactions, accounts } from '@/db/schema'
import { eq, desc, and } from 'drizzle-orm'
import { getCurrentUserId } from '@/lib/auth-helpers'

export async function getCategories() {
	const clerkUserId = await getCurrentUserId()
	const results = await db
		.select()
		.from(categories)
		.where(eq(categories.clerkUserId, clerkUserId))

	return results
}

export async function getCategoriesWithTransactions() {
	const clerkUserId = await getCurrentUserId()

	const cats = await db
		.select()
		.from(categories)
		.where(eq(categories.clerkUserId, clerkUserId))

	if (cats.length === 0) return []

	// Fetch all transactions with category + account info for this user
	const txRows = await db
		.select({
			id: transactions.id,
			amount: transactions.amount,
			description: transactions.description,
			date: transactions.date,
			type: transactions.type,
			currency: transactions.currency,
			categoryId: transactions.categoryId,
			accountName: accounts.name,
		})
		.from(transactions)
		.leftJoin(accounts, and(
			eq(transactions.accountId, accounts.id),
			eq(accounts.clerkUserId, clerkUserId),
		))
		.where(eq(transactions.clerkUserId, clerkUserId))
		.orderBy(desc(transactions.date))

	// Group transactions by categoryId
	const txByCategory = new Map<string, typeof txRows>()
	for (const tx of txRows) {
		if (!tx.categoryId) continue
		if (!txByCategory.has(tx.categoryId)) txByCategory.set(tx.categoryId, [])
		txByCategory.get(tx.categoryId)!.push(tx)
	}

	return cats.map(cat => ({
		...cat,
		transactions: txByCategory.get(cat.id) || [],
		totalExpense: (txByCategory.get(cat.id) || [])
			.filter(t => t.type === 'EXPENSE')
			.reduce((s, t) => s + parseFloat(t.amount || '0'), 0),
		totalIncome: (txByCategory.get(cat.id) || [])
			.filter(t => t.type === 'INCOME')
			.reduce((s, t) => s + parseFloat(t.amount || '0'), 0),
	}))
}

