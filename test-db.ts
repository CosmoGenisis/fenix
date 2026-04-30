import { db } from './db'
import { transactions } from './db/schema'
import { eq, and, sum } from 'drizzle-orm'

async function test() {
    try {
        const groupedResults = await db
            .select({
                currency: transactions.currency,
                total: sum(transactions.amount),
            })
            .from(transactions)
            .where(
                and(
                    eq(transactions.clerkUserId, 'user_test'),
                    eq(transactions.type, 'INCOME')
                )
            )
            .groupBy(transactions.currency)
        console.log(groupedResults)
    } catch (error: unknown) {
        console.error("DB ERROR =>", (error as Error).message)
    }
}
test()
