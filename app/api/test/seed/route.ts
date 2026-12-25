import { NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/db'
import {
  accounts, categories, sources, transactions, goals, holdings, investmentTransactions
} from '@/db/schema'
import { eq } from 'drizzle-orm'

export async function POST() {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Seed data is disabled in production' }, { status: 404 })
  }
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    // ── Clean existing data ─────────────────────────────────────────────────
    await db.delete(transactions).where(eq(transactions.clerkUserId, userId))
    await db.delete(goals).where(eq(goals.clerkUserId, userId))
    await db.delete(holdings).where(eq(holdings.clerkUserId, userId))
    await db.delete(investmentTransactions).where(eq(investmentTransactions.clerkUserId, userId))
    await db.delete(accounts).where(eq(accounts.clerkUserId, userId))
    await db.delete(categories).where(eq(categories.clerkUserId, userId))
    await db.delete(sources).where(eq(sources.clerkUserId, userId))

    // ── Categories ──────────────────────────────────────────────────────────
    // Shared across both companies
    const cats = await db.insert(categories).values([
      // API-First Co categories
      { name: 'Cloud APIs',         icon: 'Cloud',        clerkUserId: userId },
      { name: 'SaaS Tools',         icon: 'AppWindow',    clerkUserId: userId },
      { name: 'AI / ML Services',   icon: 'Bot',          clerkUserId: userId },
      { name: 'CDN & Storage',      icon: 'HardDrive',    clerkUserId: userId },
      { name: 'Monitoring & Logs',  icon: 'Activity',     clerkUserId: userId },
      // Self-Hosted Co categories
      { name: 'Server Hardware',    icon: 'Server',       clerkUserId: userId },
      { name: 'Data Center / Colo', icon: 'Building2',    clerkUserId: userId },
      { name: 'Network & Bandwidth',icon: 'Network',      clerkUserId: userId },
      { name: 'IT Staff & Ops',     icon: 'Users',        clerkUserId: userId },
      { name: 'Licenses & OS',      icon: 'FileCode',     clerkUserId: userId },
      // Shared
      { name: 'Security',           icon: 'ShieldCheck',  clerkUserId: userId },
      { name: 'R&D',                icon: 'FlaskConical', clerkUserId: userId },
    ]).returning()

    const catMap = Object.fromEntries(cats.map(c => [c.name, c.id]))

    // ── Sources ─────────────────────────────────────────────────────────────
    const srcs = await db.insert(sources).values([
      { name: 'Product Revenue',  icon: 'DollarSign',  clerkUserId: userId },
      { name: 'Enterprise Deals', icon: 'Briefcase',   clerkUserId: userId },
      { name: 'Investor Funding', icon: 'TrendingUp',  clerkUserId: userId },
      { name: 'Consulting',       icon: 'Code2',       clerkUserId: userId },
    ]).returning()

    const srcMap = Object.fromEntries(srcs.map(s => [s.name, s.id]))

    // ── Accounts ────────────────────────────────────────────────────────────
    const accs = await db.insert(accounts).values([
      // API-First Co
      { name: 'API-First: Operations',  type: 'CURRENT',  balance: '48000.00', color: '#3B82F6', currency: 'USD', clerkUserId: userId },
      { name: 'API-First: Reserve',     type: 'SAVINGS',  balance: '120000.00',color: '#06B6D4', currency: 'USD', clerkUserId: userId },
      // Self-Hosted Co
      { name: 'SelfHost: Operations',   type: 'CURRENT',  balance: '62000.00', color: '#F59E0B', currency: 'USD', clerkUserId: userId },
      { name: 'SelfHost: Reserve',      type: 'SAVINGS',  balance: '95000.00', color: '#EF4444', currency: 'USD', clerkUserId: userId },
    ]).returning()

    const accMap = Object.fromEntries(accs.map(a => [a.name, a.id]))

    // ── Goals ───────────────────────────────────────────────────────────────
    await db.insert(goals).values([
      {
        title: 'API-First: Reduce API Spend 20%',
        description: 'Optimize third-party API usage to cut costs',
        targetAmount: '15000.00', currentAmount: '4200.00',
        currency: 'USD', targetDate: new Date('2025-12-31'),
        accountId: accMap['API-First: Reserve'],
        icon: 'TrendingDown', color: '#3B82F6', clerkUserId: userId,
      },
      {
        title: 'SelfHost: New Server Cluster',
        description: 'Expand capacity with 4 new rack servers',
        targetAmount: '80000.00', currentAmount: '32000.00',
        currency: 'USD', targetDate: new Date('2025-09-30'),
        accountId: accMap['SelfHost: Reserve'],
        icon: 'Server', color: '#F59E0B', clerkUserId: userId,
      },
    ])

    // ── Transactions ─────────────────────────────────────────────────────────
    const now = new Date()

    type TxRow = {
      amount: string; description: string; date: Date
      accountId: string; type: 'INCOME' | 'EXPENSE' | 'TRANSFER'
      currency: string; categoryId?: string; sourceId?: string
      isRecurrent: boolean; recurrenceFrequency?: 'MONTHLY' | 'WEEKLY' | 'DAILY' | 'YEARLY'
    }

    const txData: TxRow[] = []

    for (let m = 5; m >= 0; m--) {
      const year = now.getFullYear()
      const month = now.getMonth() - m
      const d = (day: number) => new Date(year, month, day)

      // ════════════════════════════════════════════════════════════════
      // COMPANY A — API-First Co
      // Relies heavily on third-party APIs, SaaS, managed cloud services
      // Low capex, high opex, costs scale with usage
      // ════════════════════════════════════════════════════════════════

      // Revenue
      txData.push({ amount: '38000.00', description: 'API-First: Product Revenue', date: d(1), accountId: accMap['API-First: Operations'], type: 'INCOME', currency: 'USD', sourceId: srcMap['Product Revenue'], isRecurrent: true, recurrenceFrequency: 'MONTHLY' })
      txData.push({ amount: '12000.00', description: 'API-First: Enterprise Deal', date: d(3), accountId: accMap['API-First: Operations'], type: 'INCOME', currency: 'USD', sourceId: srcMap['Enterprise Deals'], isRecurrent: false })

      // Cloud API costs (OpenAI, Stripe, Twilio, etc.)
      txData.push({ amount: '4200.00', description: 'OpenAI API Usage',       date: d(2),  accountId: accMap['API-First: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['AI / ML Services'],  isRecurrent: true,  recurrenceFrequency: 'MONTHLY' })
      txData.push({ amount: '1800.00', description: 'AWS Lambda & API GW',    date: d(3),  accountId: accMap['API-First: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['Cloud APIs'],        isRecurrent: true,  recurrenceFrequency: 'MONTHLY' })
      txData.push({ amount: '950.00',  description: 'Stripe Payment API',     date: d(4),  accountId: accMap['API-First: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['Cloud APIs'],        isRecurrent: true,  recurrenceFrequency: 'MONTHLY' })
      txData.push({ amount: '620.00',  description: 'Twilio SMS/Voice API',   date: d(5),  accountId: accMap['API-First: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['Cloud APIs'],        isRecurrent: true,  recurrenceFrequency: 'MONTHLY' })
      txData.push({ amount: '480.00',  description: 'Google Maps API',        date: d(6),  accountId: accMap['API-First: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['Cloud APIs'],        isRecurrent: true,  recurrenceFrequency: 'MONTHLY' })
      txData.push({ amount: '390.00',  description: 'SendGrid Email API',     date: d(7),  accountId: accMap['API-First: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['Cloud APIs'],        isRecurrent: true,  recurrenceFrequency: 'MONTHLY' })

      // SaaS tools
      txData.push({ amount: '799.00',  description: 'Vercel Pro Plan',        date: d(8),  accountId: accMap['API-First: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['SaaS Tools'],        isRecurrent: true,  recurrenceFrequency: 'MONTHLY' })
      txData.push({ amount: '450.00',  description: 'GitHub Enterprise',      date: d(9),  accountId: accMap['API-First: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['SaaS Tools'],        isRecurrent: true,  recurrenceFrequency: 'MONTHLY' })
      txData.push({ amount: '320.00',  description: 'Linear / Jira',          date: d(10), accountId: accMap['API-First: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['SaaS Tools'],        isRecurrent: true,  recurrenceFrequency: 'MONTHLY' })
      txData.push({ amount: '280.00',  description: 'Notion Team Plan',       date: d(11), accountId: accMap['API-First: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['SaaS Tools'],        isRecurrent: true,  recurrenceFrequency: 'MONTHLY' })
      txData.push({ amount: '210.00',  description: 'Figma Organization',     date: d(12), accountId: accMap['API-First: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['SaaS Tools'],        isRecurrent: true,  recurrenceFrequency: 'MONTHLY' })

      // CDN & Storage
      txData.push({ amount: '680.00',  description: 'Cloudflare R2 Storage',  date: d(13), accountId: accMap['API-First: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['CDN & Storage'],     isRecurrent: true,  recurrenceFrequency: 'MONTHLY' })
      txData.push({ amount: '420.00',  description: 'AWS S3 + CloudFront',    date: d(14), accountId: accMap['API-First: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['CDN & Storage'],     isRecurrent: true,  recurrenceFrequency: 'MONTHLY' })

      // Monitoring
      txData.push({ amount: '560.00',  description: 'Datadog APM',            date: d(15), accountId: accMap['API-First: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['Monitoring & Logs'], isRecurrent: true,  recurrenceFrequency: 'MONTHLY' })
      txData.push({ amount: '180.00',  description: 'Sentry Error Tracking',  date: d(16), accountId: accMap['API-First: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['Monitoring & Logs'], isRecurrent: true,  recurrenceFrequency: 'MONTHLY' })

      // Security
      txData.push({ amount: '340.00',  description: 'Auth0 / Clerk Auth',     date: d(17), accountId: accMap['API-First: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['Security'],          isRecurrent: true,  recurrenceFrequency: 'MONTHLY' })

      // R&D (variable)
      txData.push({ amount: '2200.00', description: 'API-First: R&D Sprint',  date: d(20), accountId: accMap['API-First: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['R&D'],               isRecurrent: false })

      // Spike months — usage-based costs go up
      if (m === 2 || m === 0) {
        txData.push({ amount: '2800.00', description: 'OpenAI API Spike (high traffic)', date: d(22), accountId: accMap['API-First: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['AI / ML Services'], isRecurrent: false })
        txData.push({ amount: '1100.00', description: 'AWS Lambda Overage',              date: d(23), accountId: accMap['API-First: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['Cloud APIs'],        isRecurrent: false })
      }

      // ════════════════════════════════════════════════════════════════
      // COMPANY B — Self-Hosted Co
      // Owns its own servers, data center, network infra
      // High capex, predictable opex, costs don't scale with usage
      // ════════════════════════════════════════════════════════════════

      // Revenue
      txData.push({ amount: '52000.00', description: 'SelfHost: Product Revenue',  date: d(1), accountId: accMap['SelfHost: Operations'], type: 'INCOME', currency: 'USD', sourceId: srcMap['Product Revenue'],  isRecurrent: true,  recurrenceFrequency: 'MONTHLY' })
      txData.push({ amount: '8000.00',  description: 'SelfHost: Consulting',       date: d(5), accountId: accMap['SelfHost: Operations'], type: 'INCOME', currency: 'USD', sourceId: srcMap['Consulting'],       isRecurrent: false })

      // Data center / colo
      txData.push({ amount: '6500.00',  description: 'Data Center Colocation',     date: d(2),  accountId: accMap['SelfHost: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['Data Center / Colo'],   isRecurrent: true,  recurrenceFrequency: 'MONTHLY' })
      txData.push({ amount: '1800.00',  description: 'Power & Cooling (DC)',        date: d(3),  accountId: accMap['SelfHost: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['Data Center / Colo'],   isRecurrent: true,  recurrenceFrequency: 'MONTHLY' })

      // Network
      txData.push({ amount: '2400.00',  description: 'Dedicated Bandwidth (10G)',  date: d(4),  accountId: accMap['SelfHost: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['Network & Bandwidth'],  isRecurrent: true,  recurrenceFrequency: 'MONTHLY' })
      txData.push({ amount: '680.00',   description: 'BGP Transit & Peering',      date: d(5),  accountId: accMap['SelfHost: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['Network & Bandwidth'],  isRecurrent: true,  recurrenceFrequency: 'MONTHLY' })
      txData.push({ amount: '320.00',   description: 'DDoS Protection (on-prem)',  date: d(6),  accountId: accMap['SelfHost: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['Network & Bandwidth'],  isRecurrent: true,  recurrenceFrequency: 'MONTHLY' })

      // IT Staff
      txData.push({ amount: '7200.00',  description: 'SysAdmin Salary',            date: d(1),  accountId: accMap['SelfHost: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['IT Staff & Ops'],       isRecurrent: true,  recurrenceFrequency: 'MONTHLY' })
      txData.push({ amount: '5800.00',  description: 'DevOps Engineer Salary',     date: d(1),  accountId: accMap['SelfHost: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['IT Staff & Ops'],       isRecurrent: true,  recurrenceFrequency: 'MONTHLY' })
      txData.push({ amount: '1200.00',  description: 'On-call Support Contract',   date: d(7),  accountId: accMap['SelfHost: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['IT Staff & Ops'],       isRecurrent: true,  recurrenceFrequency: 'MONTHLY' })

      // Licenses & OS
      txData.push({ amount: '980.00',   description: 'RHEL Enterprise License',    date: d(8),  accountId: accMap['SelfHost: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['Licenses & OS'],        isRecurrent: true,  recurrenceFrequency: 'MONTHLY' })
      txData.push({ amount: '540.00',   description: 'VMware vSphere License',     date: d(9),  accountId: accMap['SelfHost: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['Licenses & OS'],        isRecurrent: true,  recurrenceFrequency: 'MONTHLY' })
      txData.push({ amount: '290.00',   description: 'Backup Software License',    date: d(10), accountId: accMap['SelfHost: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['Licenses & OS'],        isRecurrent: true,  recurrenceFrequency: 'MONTHLY' })

      // Security
      txData.push({ amount: '850.00',   description: 'Firewall Maintenance',       date: d(11), accountId: accMap['SelfHost: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['Security'],             isRecurrent: true,  recurrenceFrequency: 'MONTHLY' })
      txData.push({ amount: '420.00',   description: 'SSL Cert & PKI Mgmt',        date: d(12), accountId: accMap['SelfHost: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['Security'],             isRecurrent: true,  recurrenceFrequency: 'MONTHLY' })

      // R&D
      txData.push({ amount: '3100.00',  description: 'SelfHost: R&D Sprint',       date: d(20), accountId: accMap['SelfHost: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['R&D'],                  isRecurrent: false })

      // One-time hardware purchases (every other month)
      if (m % 2 === 1) {
        txData.push({ amount: '12000.00', description: 'New Rack Server (Dell R750)',  date: d(15), accountId: accMap['SelfHost: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['Server Hardware'], isRecurrent: false })
      }
      if (m === 4) {
        txData.push({ amount: '4500.00',  description: 'Network Switch Upgrade',      date: d(18), accountId: accMap['SelfHost: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['Network & Bandwidth'], isRecurrent: false })
        txData.push({ amount: '3200.00',  description: 'UPS Battery Replacement',     date: d(19), accountId: accMap['SelfHost: Operations'], type: 'EXPENSE', currency: 'USD', categoryId: catMap['Data Center / Colo'],  isRecurrent: false })
      }
    }

    // Insert all transactions
    for (const tx of txData) {
      await db.insert(transactions).values({ ...tx, clerkUserId: userId })
    }

    return NextResponse.json({
      success: true,
      summary: {
        accounts: accs.length,
        categories: cats.length,
        sources: srcs.length,
        transactions: txData.length,
        goals: 2,
      }
    })
  } catch (error) {
    console.error('Seed error:', error)
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}
