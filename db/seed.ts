import { db } from './index'
import { accounts, categories, transactions, users } from './schema'
import { eq } from 'drizzle-orm'
import { subMonths, startOfMonth, addDays } from 'date-fns'

async function seed() {
    console.log('🌱 Starting clean database seeding for 2026 Presentation...')

    // 1. Find active users
    const allUsers = await db.select().from(users)
    if (allUsers.length === 0) {
        console.error('❌ No users found in database. Please log in first.')
        process.exit(1)
    }

    const categoryTemplates = [
        { name: 'Salary', icon: 'Wallet' },
        { name: 'Food & Dining', icon: 'Utensils' },
        { name: 'Shopping', icon: 'ShoppingBag' },
        { name: 'Transportation', icon: 'Car' },
        { name: 'Housing', icon: 'Home' },
        { name: 'Utilities', icon: 'Zap' },
        { name: 'Entertainment', icon: 'Play' },
        { name: 'Health', icon: 'Activity' },
        { name: 'Travel', icon: 'Plane' }
    ]

    for (const user of allUsers) {
        console.log(`👤 Processing user: ${user.name} (${user.clerkUserId})`)

        // 🟢 CLEANUP: Delete existing transactions, accounts, and categories for this user 
        // to ensure the dashboard and analytics match exactly (no duplicates from previous seeds).
        console.log('🧹 Cleaning up old presentation data...')
        await db.delete(transactions).where(eq(transactions.clerkUserId, user.clerkUserId))
        await db.delete(accounts).where(eq(accounts.clerkUserId, user.clerkUserId))
        await db.delete(categories).where(eq(categories.clerkUserId, user.clerkUserId))

        // 2. Create Categories
        const createdCategories = []
        for (const cat of categoryTemplates) {
            const [newCat] = await db.insert(categories).values({
                name: cat.name,
                icon: cat.icon,
                clerkUserId: user.clerkUserId
            }).returning()
            createdCategories.push(newCat)
        }

        // 3. Create 3 Accounts
        const [savings] = await db.insert(accounts).values({
            name: 'Primary Savings',
            type: 'SAVINGS',
            balance: '350000.00',
            color: '#3B82F6',
            currency: 'INR',
            clerkUserId: user.clerkUserId
        }).returning()

        const [credit] = await db.insert(accounts).values({
            name: 'Elite Credit Card',
            type: 'CURRENT',
            balance: '-15000.00',
            color: '#EF4444',
            currency: 'INR',
            clerkUserId: user.clerkUserId
        }).returning()

        await db.insert(accounts).values({
            name: 'Crypto Portfolio',
            type: 'INVESTMENT',
            balance: '120500.00',
            color: '#10B981',
            currency: 'INR',
            clerkUserId: user.clerkUserId
        }).returning()

        const [company] = await db.insert(accounts).values({
            name: 'Company Account',
            type: 'CURRENT',
            balance: '1500000.00',
            color: '#F59E0B',
            currency: 'INR',
            clerkUserId: user.clerkUserId
        }).returning()

        // 4. Generate 6 Months of Transactions (up to April 2026)
        const transactionList = []
        const now = new Date() // Current system date (2026)
        const absoluteMaxDate = new Date('2026-04-20T23:59:59Z')
        const getSafeDate = (d: Date) => d > absoluteMaxDate ? absoluteMaxDate : d

        for (let i = 0; i < 6; i++) {
            const monthStart = startOfMonth(subMonths(now, i))
            
            // Add Salary
            transactionList.push({
                amount: '500000.00',
                description: 'Tech Corp Salary Credit',
                date: getSafeDate(addDays(monthStart, 2)), // 2nd of the month to avoid UTC bounds
                accountId: savings.id,
                categoryId: createdCategories.find(c => c.name === 'Salary')?.id || null,
                type: 'INCOME' as const,
                currency: 'INR',
                clerkUserId: user.clerkUserId
            })

            // Add Side Income
            transactionList.push({
                amount: '35000.00',
                description: 'Freelance Design Work',
                date: getSafeDate(addDays(monthStart, 15)), // 15th of the month
                accountId: savings.id,
                categoryId: createdCategories.find(c => c.name === 'Salary')?.id || null, // Best fallback
                type: 'INCOME' as const,
                currency: 'INR',
                clerkUserId: user.clerkUserId
            })

            // Add Rent/Housing
            transactionList.push({
                amount: '40000.00',
                description: 'Skyline Apartments Rent',
                date: getSafeDate(addDays(monthStart, 5)),
                accountId: savings.id,
                categoryId: createdCategories.find(c => c.name === 'Housing')?.id || null,
                type: 'EXPENSE' as const,
                currency: 'INR',
                clerkUserId: user.clerkUserId
            })

            // Add Workers Salary (30% of savings starting balance = 105000.00)
            transactionList.push({
                amount: '105000.00',
                description: 'Workers Salaries',
                date: getSafeDate(addDays(monthStart, 1)), // 1st of the month
                accountId: company.id,
                categoryId: null, // Depending on if we have a business expense category, otherwise null
                type: 'EXPENSE' as const,
                currency: 'INR',
                clerkUserId: user.clerkUserId
            })

            // Generate some random side income variations
            if (i % 2 === 0) {
                 transactionList.push({
                     amount: ((Math.random() * 80000 + 10000)).toFixed(2),
                     description: 'Project Bonus / Dividend',
                     date: getSafeDate(addDays(monthStart, 20)),
                     accountId: savings.id,
                     categoryId: null,
                     type: 'INCOME' as const,
                     currency: 'INR',
                     clerkUserId: user.clerkUserId
                 })
            }

            // Generate Dynamic Expenses based on Month Index to simulate real-world volatility
            const categoriesToSeed = createdCategories.filter(c => c.name !== 'Salary')
            const merchantsByCat: Record<string, string[]> = {
                'Food & Dining': ['Zomato', 'FreshMenu', 'Starbucks', 'Swiggy', 'Burger King'],
                'Shopping': ['Amazon India', 'Myntra', 'Ajio', 'Decathlon', 'Samsung Store'],
                'Transportation': ['Uber India', 'Ola Cab', 'HP Petrol Pump'],
                'Utilities': ['Bescom Bill', 'Airtel Broadband', 'Mobile Recharge'],
                'Entertainment': ['Netflix', 'Spotify', 'Amazon Prime Video', 'BookMyShow'],
                'Health': ['Apollo Pharmacy', 'Cult.fit Gym', 'HealthKart'],
                'Travel': ['MakeMyTrip', 'Goibibo', 'IRCTC']
            }

            let txCount = 30 + Math.floor(Math.random() * 15);
            let amountMultiplier = 1;

            if (i === 1) { 
                // High Expense Month
                txCount = 65;
                amountMultiplier = 4.5; 
            } else if (i === 4) {
                // Another High Expense Month
                txCount = 55;
                amountMultiplier = 3.2;
            } else if (i === 2 || i === 5) { 
                // High Savings Months
                txCount = 15;
                amountMultiplier = 0.4; 
            } else {
                txCount = 35;
                amountMultiplier = 1.2;
            }

            for (let j = 0; j < txCount; j++) {
                const day = Math.floor(Math.random() * 27) + 1
                const randomCat = categoriesToSeed[Math.floor(Math.random() * categoriesToSeed.length)]
                const possibleMerchants = merchantsByCat[randomCat.name] || ['Local Merchant']
                const merchant = possibleMerchants[Math.floor(Math.random() * possibleMerchants.length)]
                
                const amount = ((Math.random() * 2500 + 150) * amountMultiplier).toFixed(2)
                const acc = Math.random() > 0.4 ? savings : (Math.random() > 0.5 ? credit : company)
                
                transactionList.push({
                    amount,
                    description: `${merchant}`,
                    date: getSafeDate(addDays(monthStart, day)),
                    accountId: acc.id,
                    categoryId: randomCat.id,
                    type: 'EXPENSE' as const,
                    currency: 'INR',
                    clerkUserId: user.clerkUserId
                })
            }
        }

        // Batch insert transactions
        await db.insert(transactions).values(transactionList)
        console.log(`✅ Success: ${transactionList.length} transactions inserted for ${user.name}`)
    }

    console.log('✨ Cleanup & Seeding Complete! The Dashboard, Analytics, and AI are now perfectly synced for 2026.')
    process.exit(0)
}

seed().catch(err => {
    console.error('❌ Seeding failed:', err)
    process.exit(1)
})
