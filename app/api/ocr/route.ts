import { NextRequest, NextResponse } from 'next/server'
import { geminiUnavailableResponse, getGeminiModel } from '@/lib/gemini'
import {
  classifyScreenshot,
  isNoise,
  detectStatus,
  normalizeMerchant,
  autoCategory,
  computeConfidence,
  routeByConfidence,
  redactPII,
  hashImage,
  type ParsedImportTransaction,
} from '@/lib/import-engine'


// ─── Gemini Vision prompt (Stage 7) ──────────────────────────────────────────

const GEMINI_PROMPT = `You are a financial transaction extractor for Indian payment apps and bank screenshots.

Extract ALL COMPLETED financial transactions from this screenshot.

Rules:
- IGNORE: ads, cashback banners, rewards, invite friends, scratch cards, navigation items (Home/Profile/Settings), app headers, status bars
- IGNORE: FAILED and DECLINED transactions entirely
- INCLUDE: PENDING as status=pending
- INCLUDE: REFUND/REVERSED as type=income, status=refund
- For each transaction return a JSON object with:
  {
    "merchant": "clean payee/payer name",
    "amount": <number, no currency symbol>,
    "type": "expense" or "income",
    "date": "YYYY-MM-DD or null",
    "status": "completed" | "pending" | "failed" | "refund",
    "source_app": "PhonePe" | "Paytm" | "GPay" | "Bank" | "Unknown",
    "confidence": <0.0 to 1.0>,
    "raw_text": "original text for this row"
  }

Return ONLY a valid JSON array. No explanation. No markdown fences.`

// ─── App-specific rule parsers (Stage 6) ─────────────────────────────────────







// ─── Main POST handler ────────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { imageBase64, mimeType, existingTransactions = [] } = body

    if (!imageBase64) {
      return NextResponse.json({ error: 'Image data required' }, { status: 400 })
    }

    // Compute image hash for dedup / cache key
    const imageHash = await hashImage(imageBase64)

    // Stage 1 — quick text extraction via Gemini (also handles dark mode, rotated, Hindi)
    const model = getGeminiModel('gemini-2.5-flash')
    if (!model) return NextResponse.json(geminiUnavailableResponse, { status: 503 })
    const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '')

    // Stage 3 / 7 — Single Gemini call does OCR + parsing + classification
    const result = await model.generateContent([
      GEMINI_PROMPT,
      {
        inlineData: {
          mimeType: mimeType || 'image/jpeg',
          data: cleanBase64,
        },
      },
    ])

    const rawText = result.response.text().trim()
    const jsonStr = rawText
      .replace(/^```json\n?/, '')
      .replace(/^```\n?/, '')
      .replace(/\n?```$/, '')
      .trim()

    let rawTransactions: Array<{
      merchant?: string
      amount?: number | string
      type?: string
      date?: string | null
      status?: string
      source_app?: string
      confidence?: number
      raw_text?: string
    }> = []

    try {
      const parsed = JSON.parse(jsonStr)
      rawTransactions = Array.isArray(parsed) ? parsed : [parsed]
    } catch {
      return NextResponse.json({ error: 'AI returned unparseable response', raw: rawText }, { status: 422 })
    }

    // Stage 2 — classify screenshot type from combined raw text
    const combinedText = rawTransactions.map(t => t.raw_text || '').join(' ')
    const screenshotType = classifyScreenshot(combinedText)

    // Stage 5 + 8 + 9 + 10 + 11 — filter, dedup, normalize, categorize, score
    const transactions: ParsedImportTransaction[] = []

    for (const raw of rawTransactions) {
      // Stage 5 — noise + status filter
      const rawTxt = raw.raw_text || ''
      if (isNoise(rawTxt)) continue

      const status = (raw.status as ParsedImportTransaction['status']) || detectStatus(rawTxt)
      if (status === 'failed') continue

      const amount = typeof raw.amount === 'string' ? parseFloat(raw.amount) : (raw.amount ?? 0)
      if (!amount || isNaN(amount) || amount <= 0) continue

      // Stage 9 — merchant normalization
      const merchant = normalizeMerchant(raw.merchant || 'Unknown')

      // Stage 8 — duplicate detection
      const date = raw.date || null
      if (existingTransactions.length > 0) {
        const dup = existingTransactions.some((ex: { amount: string; description: string; date: string }) => {
          const amountMatch = Math.abs(parseFloat(ex.amount) - amount) < 0.01
          const merchantMatch = ex.description.toLowerCase().includes(merchant.toLowerCase()) ||
            merchant.toLowerCase().includes(ex.description.toLowerCase())
          const dateMatch = date
            ? Math.abs(new Date(ex.date).getTime() - new Date(date).getTime()) <= 86400000
            : true
          return amountMatch && merchantMatch && dateMatch
        })
        if (dup) continue
      }

      // Stage 10 — auto categorize
      const category = autoCategory(merchant)

      // Stage 11 — confidence scoring
      const sourceApp = raw.source_app || 'Unknown'
      const aiConfidence = typeof raw.confidence === 'number' ? raw.confidence : 0.7
      const confidence = computeConfidence({
        hasAmount: amount > 0,
        hasMerchant: merchant !== 'Unknown',
        hasDate: !!date,
        appRecognized: sourceApp !== 'Unknown',
        statusConfirmed: status === 'completed',
        ocrConfidenceHigh: aiConfidence >= 0.85,
      })

      const type = (raw.type === 'income' ? 'income' : 'expense') as 'expense' | 'income'
      const route = routeByConfidence(confidence)

      transactions.push({
        merchant,
        amount,
        type,
        date,
        status,
        sourceApp,
        confidence,
        rawText: redactPII(rawTxt),
        screenshotType,
        category,
        route,
      })
    }

    return NextResponse.json({
      success: true,
      transactions,
      screenshotType,
      imageHash,
      totalFound: transactions.length,
      autoImport: transactions.filter(t => t.route === 'AUTO_IMPORT').length,
      needsReview: transactions.filter(t => t.route === 'REVIEW_REQUIRED').length,
      manualEntry: transactions.filter(t => t.route === 'MANUAL_ENTRY').length,
    })
  } catch (error) {
    console.error('OCR Error:', error)
    return NextResponse.json({ error: 'OCR processing failed', details: String(error) }, { status: 500 })
  }
}
