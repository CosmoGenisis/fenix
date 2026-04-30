'use server'

import { db } from '@/db'
import { reminders } from '@/db/schema'
import { getCurrentUserId } from '@/lib/auth-helpers'
import { revalidatePath } from 'next/cache'

export async function createReminder(data: {
    title: string
    description?: string
    email?: string
    notifyAt: Date
}) {
    try {
        const clerkUserId = await getCurrentUserId()

        await db.insert(reminders).values({
            title: data.title,
            description: data.description,
            email: data.email,
            notifyAt: data.notifyAt,
            clerkUserId,
        })

        revalidatePath('/dashboard')
        return { success: true }
    } catch (error) {
        console.error('Error creating reminder:', error)
        return { success: false, error: 'Failed to set reminder' }
    }
}
