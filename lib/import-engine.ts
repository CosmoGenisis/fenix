/**
 * Fenix Import Engine — Core Logic (Stages 2, 5, 8, 9, 10, 11)
 * Runs entirely client-side / in the API route — no external deps beyond Gemini.
 */

// ─── Types ────────────────────────────────────────────────────────────────────

export type ScreenshotType =
  | 'paytm_history'
  | 'phonepe_history'
  | 'googlepay_history'
  | 'single_confirmation'
  | 'bank_statement'
  | 'receipt'
  | 'chat_payment'
  | 'sms'
  | 'unknown'

export type ImportStatus = 'completed' | 'pending' | 'failed' | 'refund'
export type ConfidenceRoute = 'AUTO_IMPORT' | 'REVIEW_REQUIRED' | 'MANUAL_ENTRY'

export interface ParsedImportTransaction {
  merchant: string
  amount: number
  type: 'expense' | 'income'
  date: string | null          // ISO YYYY-MM-DD or null
  status: ImportStatus
  sourceApp: string
  confidence: number
  rawText: string
  screenshotType: ScreenshotType
  category: string
  route: ConfidenceRoute
}

// ─── Stage 2 — Screenshot Type Classifier ────────────────────────────────────

const TYPE_KEYWORDS: Array<{ keywords: string[]; type: ScreenshotType }> = [
  { keywords: ['upi ref', 'paid to', 'payment successful', 'payment done'], type: 'single_confirmation' },
  { keywords: ['transaction history', 'all transactions', 'recent transactions'], type: 'paytm_history' },
  { keywords: ['debit', 'credit', 'balance', 'a/c no', 'account no', 'ifsc'], type: 'bank_statement' },
  { keywords: ['total amount', 'bill no', 'gstin', 'mrp', 'invoice'], type: 'receipt' },
  { keywords: ['debited from a/c', 'credited to a/c', 'debited from your'], type: 'sms' },
  { keywords: ['sent you', 'paid you', 'received from'], type: 'chat_payment' },
  { keywords: ['phonepe', 'sent to', 'debited'], type: 'phonepe_history' },
  { keywords: ['google pay', 'gpay', 'tez'], type: 'googlepay_history' },
  { keywords: ['paytm', 'wallet', 'cashback'], type: 'paytm_history' },
]

export function classifyScreenshot(ocrText: string): ScreenshotType {
  const lower = ocrText.toLowerCase()
  for (const { keywords, type } of TYPE_KEYWORDS) {
    if (keywords.some(k => lower.includes(k))) return type
  }
  return 'unknown'
}

// ─── Stage 5 — Noise Filter ───────────────────────────────────────────────────

const NOISE_KEYWORDS = [
  'scratch card', 'cashback won', 'invite friends', 'reward points',
  'limited offer', 'shop now', 'add money', 'recharge now',
  'mutual fund', 'gold', 'fastag', 'insurance',
  'home', 'profile', 'settings', 'help', 'support',
  'earn', 'refer', 'get ₹', 'win ₹',
]

const STATUS_MAP: Record<string, ImportStatus> = {
  failed: 'failed',
  'payment failed': 'failed',
  declined: 'failed',
  pending: 'pending',
  processing: 'pending',
  'in progress': 'pending',
  refund: 'refund',
  refunded: 'refund',
  reversed: 'refund',
}

export function isNoise(text: string): boolean {
  const lower = text.toLowerCase()
  return NOISE_KEYWORDS.some(k => lower.includes(k))
}

export function detectStatus(text: string): ImportStatus {
  const lower = text.toLowerCase()
  for (const [keyword, status] of Object.entries(STATUS_MAP)) {
    if (lower.includes(keyword)) return status
  }
  return 'completed'
}

// ─── Stage 8 — Duplicate Detection ───────────────────────────────────────────

export function normalizeName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '').trim()
}

export function isDuplicate(
  newTx: { amount: number; merchant: string; date: string | null },
  existing: Array<{ amount: string; description: string; date: string }>
): boolean {
  return existing.some(tx => {
    const amountMatch = Math.abs(parseFloat(tx.amount) - newTx.amount) < 0.01
    const merchantMatch = normalizeName(tx.description).includes(normalizeName(newTx.merchant)) ||
      normalizeName(newTx.merchant).includes(normalizeName(tx.description))
    const dateMatch = newTx.date
      ? Math.abs(new Date(tx.date).getTime() - new Date(newTx.date).getTime()) <= 86400000
      : true
    return amountMatch && merchantMatch && dateMatch
  })
}

// ─── Stage 9 — Merchant Normalization ────────────────────────────────────────

const MERCHANT_MAP: Record<string, string> = {
  // Food
  'SWIGGY': 'Swiggy', 'SWIGGY*': 'Swiggy', 'SWIGGYINSTAMART': 'Swiggy Instamart',
  'ZOMATO': 'Zomato', 'ZOMATO*': 'Zomato', 'BLINKIT': 'Blinkit',
  'ZEPTO': 'Zepto', 'DUNZO': 'Dunzo', 'BIGBASKET': 'BigBasket',
  'DOMINOS': "Domino's", 'PIZZAHUT': 'Pizza Hut', 'KFC': 'KFC',
  'MCDONALDS': "McDonald's", 'STARBUCKS': 'Starbucks', 'SUBWAY': 'Subway',
  // Transport
  'UBER': 'Uber', 'UBER*': 'Uber', 'OLA': 'Ola', 'OLA*': 'Ola',
  'RAPIDO': 'Rapido', 'NAMMAMETRO': 'Metro', 'IRCTC': 'IRCTC (Train)',
  'INDIGO': 'IndiGo', 'SPICEJET': 'SpiceJet', 'MAKEMYTRIP': 'MakeMyTrip',
  // Shopping
  'AMAZON': 'Amazon', 'AMAZON*': 'Amazon', 'AMZNPRIME': 'Amazon Prime',
  'FLIPKART': 'Flipkart', 'MYNTRA': 'Myntra', 'AJIO': 'Ajio',
  'MEESHO': 'Meesho', 'NYKAA': 'Nykaa', 'SNAPDEAL': 'Snapdeal',
  // Bills
  'BESCOM': 'Electricity Bill', 'BSES': 'Electricity Bill',
  'AIRTEL': 'Airtel', 'JIONET': 'Jio', 'JIO': 'Jio',
  'BSNL': 'BSNL', 'VI': 'Vi (Vodafone Idea)',
  'LIC': 'LIC Insurance',
  // Entertainment
  'NETFLIX': 'Netflix', 'SPOTIFY': 'Spotify', 'HOTSTAR': 'Disney+ Hotstar',
  'PRIMEVIDEO': 'Amazon Prime Video', 'YOUTUBE': 'YouTube Premium',
  // Finance
  'HDFC': 'HDFC Bank', 'ICICI': 'ICICI Bank', 'SBI': 'SBI',
  'AXIS': 'Axis Bank', 'KOTAK': 'Kotak Bank',
}

export function normalizeMerchant(raw: string): string {
  const cleaned = raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '')

  // Exact map lookup
  if (MERCHANT_MAP[cleaned]) return MERCHANT_MAP[cleaned]

  // Prefix match
  for (const [key, val] of Object.entries(MERCHANT_MAP)) {
    if (cleaned.startsWith(key.replace('*', ''))) return val
  }

  // UPI pattern: "UPI/MerchantName/ref"
  const upiMatch = raw.match(/UPI\/([^/]+)\//i)
  if (upiMatch) return toTitleCase(upiMatch[1])

  // Phone number pattern: "Rahul Kumar 9876543210" → "Rahul Kumar"
  const phoneStripped = raw.replace(/\b[6-9]\d{9}\b/, '').trim()
  if (phoneStripped !== raw) return toTitleCase(phoneStripped)

  return toTitleCase(raw)
}

function toTitleCase(s: string): string {
  return s.toLowerCase().replace(/\b\w/g, c => c.toUpperCase()).trim()
}

// ─── Stage 10 — Smart Categorization ─────────────────────────────────────────

const CATEGORY_RULES: Array<{
  merchants?: string[]
  keywords?: string[]
  pattern?: RegExp
  category: string
}> = [
  { merchants: ['Swiggy', 'Zomato', 'Blinkit', 'Zepto', 'Dunzo', 'BigBasket', "Domino's", 'Pizza Hut', 'KFC', "McDonald's", 'Starbucks', 'Subway'], category: 'Food & Dining' },
  { merchants: ['Uber', 'Ola', 'Rapido', 'Metro', 'IRCTC (Train)', 'IndiGo', 'SpiceJet', 'MakeMyTrip'], category: 'Transport' },
  { merchants: ['Amazon', 'Flipkart', 'Myntra', 'Ajio', 'Meesho', 'Nykaa', 'Snapdeal'], category: 'Shopping' },
  { merchants: ['Amazon Prime', 'Amazon Prime Video', 'Netflix', 'Spotify', 'Disney+ Hotstar', 'YouTube Premium'], category: 'Entertainment' },
  { keywords: ['Electricity', 'Water Bill', 'Gas Bill', 'Internet', 'Broadband', 'Recharge', 'DTH'], category: 'Bills & Utilities' },
  { merchants: ['Airtel', 'Jio', 'BSNL', 'Vi (Vodafone Idea)'], category: 'Bills & Utilities' },
  { keywords: ['Pharmacy', 'Apollo', 'MedPlus', 'Hospital', 'Clinic', 'Doctor', 'Diagnostic', 'Lab'], category: 'Healthcare' },
  { keywords: ['EMI', 'Loan', 'Insurance', 'LIC', 'Mutual Fund', 'SIP', 'Premium'], category: 'Finance' },
  { merchants: ['HDFC Bank', 'ICICI Bank', 'SBI', 'Axis Bank', 'Kotak Bank'], category: 'Finance' },
  { keywords: ['Salary', 'Payroll', 'Stipend', 'Freelance'], category: 'Income' },
  { pattern: /^[A-Z][a-z]+ [A-Z][a-z]+$/, category: 'Transfer' }, // Person name pattern
]

export function autoCategory(merchant: string): string {
  for (const rule of CATEGORY_RULES) {
    if (rule.merchants?.includes(merchant)) return rule.category
    if (rule.keywords?.some(k => merchant.toLowerCase().includes(k.toLowerCase()))) return rule.category
    if (rule.pattern?.test(merchant)) return rule.category
  }
  return 'Uncategorized'
}

// ─── Stage 11 — Confidence Scoring ───────────────────────────────────────────

export interface ConfidenceFactors {
  hasAmount: boolean
  hasMerchant: boolean
  hasDate: boolean
  appRecognized: boolean
  statusConfirmed: boolean
  ocrConfidenceHigh: boolean
}

export function computeConfidence(factors: ConfidenceFactors): number {
  let score = 0
  if (factors.hasAmount) score += 0.30
  if (factors.hasMerchant) score += 0.20
  if (factors.hasDate) score += 0.15
  if (factors.appRecognized) score += 0.15
  if (factors.statusConfirmed) score += 0.10
  if (factors.ocrConfidenceHigh) score += 0.10
  return Math.min(Math.round(score * 100) / 100, 1.0)
}

export function routeByConfidence(confidence: number): ConfidenceRoute {
  if (confidence >= 0.85) return 'AUTO_IMPORT'
  if (confidence >= 0.60) return 'REVIEW_REQUIRED'
  return 'MANUAL_ENTRY'
}

// ─── Privacy — Redact PII before sending to AI ───────────────────────────────

export function redactPII(text: string): string {
  // Mask Indian phone numbers: 9876543210 → ****3210
  text = text.replace(/\b[6-9]\d{9}\b/g, m => '****' + m.slice(-4))
  // Mask UPI IDs: user@paytm → ***@paytm
  text = text.replace(/[\w.]+(@\w+)/g, '***$1')
  return text
}

// ─── Image hash (for dedup / cache) ──────────────────────────────────────────

export async function hashImage(base64: string): Promise<string> {
  const data = base64.replace(/^data:[^;]+;base64,/, '')
  const bytes = Uint8Array.from(atob(data), c => c.charCodeAt(0))
  const hashBuffer = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('')
}
