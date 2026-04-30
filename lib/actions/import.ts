'use server'

import { db } from '@/db'
import { transactions, accounts, importSessions, userCorrections } from '@/db/schema'
import { eq, sql, and } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { getCurrentUserId } from '@/lib/auth-helpers'
import { randomUUID } from 'crypto'

export interface ImportTransactionInput {
  merchant: string
  amount: number
  type: 'INCOME' | 'EXPENSE'
  date: string | null
  currency: string
  accountId: string
  categoryId?: string | null
  sourceId?: string | null
  sourceApp: string
  rawText: string
  confidenceScore: number
  screenshotType: string
  needsReview: boolean
  importStatus: 'completed' | 'pending' | 'refund'
}

export async function importBatch(
  items: ImportTransactionInput[],
  imageHash?: string
): Promise<{ success: boolean; batchId?: string; imported?: number; error?: string }> {
  try {
    const clerkUserId = await getCurrentUserId()
    const batchId = randomUUID()

    // Create import session record
    const [session] = await db
      .insert(importSessions)
      .values({
        clerkUserId,
        screenshotType: items[0]?.screenshotType ?? null,
        sourceApp: items[0]?.sourceApp ?? null,
        totalFound: items.length,
        totalImported: 0,
        totalSkipped: 0,
        totalDuplicates: 0,
        rawImageHash: imageHash ?? null,
      })
      .returning()

    let imported = 0
    const txIds: string[] = []

    for (const item of items) {
      // Verify account belongs to user
      const [account] = await db
        .select()
        .from(accounts)
        .where(and(eq(accounts.id, item.accountId), eq(accounts.clerkUserId, clerkUserId)))
        .limit(1)

      if (!account) continue

      const amount = item.amount.toFixed(4)
      const date = item.date ? new Date(item.date) : new Date()
      const type = item.type === 'INCOME' ? 'INCOME' : 'EXPENSE'

      const [tx] = await db
        .insert(transactions)
        .values({
          amount,
          description: item.merchant,
          date,
          accountId: item.accountId,
          categoryId: item.categoryId ?? null,
          sourceId: item.sourceId ?? null,
          type,
          currency: item.currency,
          clerkUserId,
          importBatchId: batchId,
          sourceApp: item.sourceApp,
          rawText: item.rawText,
          confidenceScore: item.confidenceScore.toFixed(2),
          screenshotType: item.screenshotType,
          needsReview: item.needsReview,
          importStatus: item.importStatus,
          isDuplicate: false,
        })
        .returning()

      txIds.push(tx.id)

      // Update account balance
      const balanceChange = type === 'INCOME' ? item.amount : -item.amount
      await db
        .update(accounts)
        .set({ balance: sql`${accounts.balance} + ${balanceChange}` })
        .where(and(eq(accounts.id, item.accountId), eq(accounts.clerkUserId, clerkUserId)))

      imported++
    }

    // Update session with final counts
    await db
      .update(importSessions)
      .set({
        totalImported: imported,
        totalSkipped: items.length - imported,
        userConfirmedAt: new Date(),
      })
      .where(eq(importSessions.id, session.id))

    revalidatePath('/dashboard')
    revalidatePath('/dashboard/transactions')
    revalidatePath('/dashboard/accounts')
    revalidatePath('/dashboard/imports')

    return { success: true, batchId, imported }
  } catch (error) {
    console.error('Import batch error:', error)
    return { success: false, error: 'Failed to import transactions' }
  }
}

export async function undoImportBatch(
  batchId: string
): Promise<{ success: boolean; undone?: number; error?: string }> {
  try {
    const clerkUserId = await getCurrentUserId()

    // Get all transactions in this batch
    const batchTxs = await db
      .select()
      .from(transactions)
      .where(and(eq(transactions.importBatchId, batchId), eq(transactions.clerkUserId, clerkUserId)))

    if (!batchTxs.length) {
      return { success: false, error: 'Batch not found or already undone' }
    }

    // Revert each transaction's balance effect
    for (const tx of batchTxs) {
      const amount = parseFloat(tx.amount)
      const revert = tx.type === 'INCOME' ? -amount : amount
      await db
        .update(accounts)
        .set({ balance: sql`${accounts.balance} + ${revert}` })
        .where(and(eq(accounts.id, tx.accountId), eq(accounts.clerkUserId, clerkUserId)))
    }

    // Delete all transactions in batch
    await db
      .delete(transactions)
      .where(and(eq(transactions.importBatchId, batchId), eq(transactions.clerkUserId, clerkUserId)))

    // Mark session as undone
    await db
      .update(importSessions)
      .set({ undoneAt: new Date() })
      .where(and(eq(importSessions.clerkUserId, clerkUserId), eq(importSessions.id, batchId as unknown as string)))

    revalidatePath('/dashboard')
    revalidatePath('/dashboard/transactions')
    revalidatePath('/dashboard/accounts')
    revalidatePath('/dashboard/imports')

    return { success: true, undone: batchTxs.length }
  } catch (error) {
    console.error('Undo batch error:', error)
    return { success: false, error: 'Failed to undo import' }
  }
}

export async function saveUserCorrection(
  rawText: string,
  correctedMerchant: string,
  correctedCategory: string,
  correctedType: string
): Promise<{ success: boolean }> {
  try {
    const clerkUserId = await getCurrentUserId()
    await db.insert(userCorrections).values({
      clerkUserId,
      rawText,
      correctedMerchant,
      correctedCategory,
      correctedType,
    })
    return { success: true }
  } catch {
    return { success: false }
  }
}

export async function getUserCorrection(
  rawText: string
): Promise<{ merchant?: string; category?: string; type?: string } | null> {
  try {
    const clerkUserId = await getCurrentUserId()
    const [correction] = await db
      .select()
      .from(userCorrections)
      .where(and(eq(userCorrections.clerkUserId, clerkUserId), eq(userCorrections.rawText, rawText)))
      .limit(1)

    if (!correction) return null
    return {
      merchant: correction.correctedMerchant ?? undefined,
      category: correction.correctedCategory ?? undefined,
      type: correction.correctedType ?? undefined,
    }
  } catch {
    return null
  }
}
