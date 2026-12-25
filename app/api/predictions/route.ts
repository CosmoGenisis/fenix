import { NextRequest, NextResponse } from 'next/server'
import { geminiUnavailableResponse, getGeminiModel } from '@/lib/gemini'


export async function POST(request: NextRequest) {
  try {
    const { income, expenses, categories, months } = await request.json()

    const model = getGeminiModel('gemini-2.5-flash')
    if (!model) return NextResponse.json(geminiUnavailableResponse, { status: 503 })

    const prompt = `You are a financial prediction AI. Based on the following financial data, provide predictions and insights.

Financial Data:
- Monthly Income: ${income}
- Monthly Expenses: ${expenses}
- Top Categories: ${JSON.stringify(categories)}
- Recent Monthly Data (last ${months?.length || 0} months): ${JSON.stringify(months)}

Provide a JSON response with this exact structure:
{
  "nextMonthExpense": <predicted next month total expense as number>,
  "nextMonthIncome": <predicted next month income as number>,
  "savingsRate": <predicted savings rate as percentage number>,
  "trend": "increasing" | "decreasing" | "stable",
  "riskLevel": "low" | "medium" | "high",
  "insights": [
    {"title": "insight title", "description": "brief insight", "type": "warning" | "success" | "info"}
  ],
  "recommendations": ["recommendation 1", "recommendation 2", "recommendation 3"],
  "categoryPredictions": [
    {"category": "name", "predicted": <number>, "change": <percentage change number>}
  ],
  "forecastMonths": [
    {"month": "Month Year", "income": <number>, "expense": <number>, "savings": <number>}
  ]
}

forecastMonths should contain the next 3 months predictions.
Return ONLY valid JSON, no markdown.`

    const result = await model.generateContent(prompt)
    const text = result.response.text().trim()
    const jsonStr = text.replace(/^```json\n?/, '').replace(/^```\n?/, '').replace(/\n?```$/, '')
    const predictions = JSON.parse(jsonStr)

    return NextResponse.json({ success: true, predictions })
  } catch (error) {
    console.error('Predictions Error:', error)
    return NextResponse.json({ error: 'Failed to generate predictions' }, { status: 500 })
  }
}
