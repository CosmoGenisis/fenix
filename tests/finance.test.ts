import assert from 'node:assert/strict'
import test from 'node:test'
import {
  budgetProgress,
  categoryTotals,
  forecastNextMonth,
  goalProgress,
  summarizeTransactions,
} from '../lib/finance'
import { formatCurrency, getCurrencyByCode } from '../lib/currency'
import {
  autoCategory,
  computeConfidence,
  isDuplicate,
  normalizeMerchant,
  redactPII,
  routeByConfidence,
} from '../lib/import-engine'

test('summarizeTransactions separates income, expenses and transfers', () => {
  const summary = summarizeTransactions([
    { amount: 100000, type: 'INCOME', category: 'Income' },
    { amount: -25000, type: 'EXPENSE', category: 'Housing' },
    { amount: 5000, type: 'TRANSFER', category: 'Transfer' },
  ])

  assert.deepEqual(summary, {
    income: 100000,
    expenses: 25000,
    net: 75000,
    savingsRate: 75,
    transactionCount: 3,
  })
})

test('categoryTotals groups expenses and sorts largest first', () => {
  assert.deepEqual(
    categoryTotals([
      { amount: 500, type: 'EXPENSE', category: 'Food & Dining' },
      { amount: 1200, type: 'EXPENSE', category: 'Transport' },
      { amount: 700, type: 'EXPENSE', category: 'Food & Dining' },
      { amount: 9000, type: 'INCOME', category: 'Income' },
    ]),
    [
      { category: 'Food & Dining', total: 1200 },
      { category: 'Transport', total: 1200 },
    ],
  )
})

test('progress helpers clamp invalid and over-complete values', () => {
  assert.equal(budgetProgress(150, 100), 100)
  assert.equal(budgetProgress(50, 0), 0)
  assert.equal(goalProgress(25, 100), 25)
  assert.equal(goalProgress(Number.NaN, 100), 0)
})

test('forecastNextMonth weights recent months more heavily', () => {
  assert.equal(forecastNextMonth([]), 0)
  assert.equal(forecastNextMonth([100, 200, 300]), 233.33333333333334)
})

test('currency helpers format known currencies and fall back safely', () => {
  assert.equal(formatCurrency(1234.5, 'INR'), '₹1,234.50')
  assert.equal(getCurrencyByCode('NOT-A-CURRENCY').code, 'USD')
})

test('import engine normalizes and categorizes known merchants', () => {
  assert.equal(normalizeMerchant('SWIGGY*ORDER'), 'Swiggy')
  assert.equal(autoCategory('Swiggy'), 'Food & Dining')
  assert.equal(autoCategory('Airtel'), 'Bills & Utilities')
})

test('confidence routing protects low-confidence imports', () => {
  const confidence = computeConfidence({
    hasAmount: true,
    hasMerchant: true,
    hasDate: true,
    appRecognized: true,
    statusConfirmed: true,
    ocrConfidenceHigh: true,
  })

  assert.equal(confidence, 1)
  assert.equal(routeByConfidence(confidence), 'AUTO_IMPORT')
  assert.equal(routeByConfidence(0.7), 'REVIEW_REQUIRED')
  assert.equal(routeByConfidence(0.4), 'MANUAL_ENTRY')
})

test('duplicate detection requires amount, merchant and nearby date', () => {
  const existing = [{ amount: '499.00', description: 'Swiggy order', date: '2026-12-20' }]

  assert.equal(isDuplicate({ amount: 499, merchant: 'Swiggy', date: '2026-12-21' }, existing), true)
  assert.equal(isDuplicate({ amount: 499, merchant: 'Zomato', date: '2026-12-21' }, existing), false)
  assert.equal(isDuplicate({ amount: 499, merchant: 'Swiggy', date: '2026-12-25' }, existing), false)
})

test('redactPII masks phone numbers and UPI handles', () => {
  assert.equal(
    redactPII('Call 9876543210 or pay abdul@paytm'),
    'Call ****3210 or pay ***@paytm',
  )
})
