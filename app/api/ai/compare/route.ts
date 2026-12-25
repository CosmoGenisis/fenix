import { NextRequest, NextResponse } from 'next/server'
import { geminiUnavailableResponse, getGeminiModel } from '@/lib/gemini'


export async function POST(request: NextRequest) {
  try {
    const { datasetA, datasetB } = await request.json()

    if (!datasetA || !datasetB) {
      return NextResponse.json({ error: 'Missing datasets' }, { status: 400 })
    }

    const model = getGeminiModel('gemini-2.5-flash')
    if (!model) return NextResponse.json(geminiUnavailableResponse, { status: 503 })

    const systemPrompt = `
You are Fin, an expert financial analyst. 
Compare Dataset A and Dataset B.

Dataset A Summary:
${JSON.stringify(datasetA).substring(0, 5000)}

Dataset B Summary:
${JSON.stringify(datasetB).substring(0, 5000)}

Look for:
1. Spending changes
2. Income changes
3. Merchant differences

IMPORTANT: Keep your response EXTREMELY short, concise, and direct (maximum 4-5 sentences). 
DO NOT use markdown symbols like #, *, or **. Use clean plain text with standard line breaks. Do not create tables.
`

    const response = await model.generateContent(systemPrompt)
    return NextResponse.json({ markdown: response.response.text() })

  } catch (error) {
    console.error('AI Compare Error:', error)
    return NextResponse.json({ error: 'Failed to generate comparison report.' }, { status: 500 })
  }
}
