import { NextRequest, NextResponse } from 'next/server'
import { geminiUnavailableResponse, getGeminiModel } from '@/lib/gemini'


export async function POST(request: NextRequest) {
  try {
    const { message, context } = await request.json()

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      )
    }

    // Get the Gemini model
    const model = getGeminiModel('gemini-2.5-flash')
    if (!model) return NextResponse.json(geminiUnavailableResponse, { status: 503 })

    // Create a financial advisor persona with context
    const systemPrompt = `You are Fin, a helpful financial advisor AI assistant for a personal finance management app called Fenix.

Your role is to help users with:
- Budgeting and expense tracking advice
- Investment recommendations
- Financial goal setting
- Understanding financial data and trends
- General financial literacy questions
- Analyzing spending patterns
- Tax planning basics
- Savings strategies

Guidelines:
- Be friendly, professional, and encouraging
- Provide actionable advice based on sound financial principles
- Always recommend consulting professionals for complex financial decisions
- Use the provided context about the user's financial data when relevant
- Keep responses concise but informative
- Ask clarifying questions when needed

${context ? `User's current financial context: ${context}` : ''}`

    // Generate response
    const result = await model.generateContent([
      systemPrompt,
      `User: ${message}`
    ])

    const response = await result.response
    const aiMessage = response.text()

    return NextResponse.json({
      message: aiMessage,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('AI Chat API Error:', error)

    // Handle specific Gemini API errors
    if (error instanceof Error) {
      if (error.message.includes('API_KEY')) {
        return NextResponse.json(
          { error: 'AI service is not properly configured. Please check API key.' },
          { status: 503 }
        )
      }
    }

    return NextResponse.json(
      { error: 'Failed to process AI request' },
      { status: 500 }
    )
  }
}