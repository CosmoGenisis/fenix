import { GoogleGenerativeAI } from '@google/generative-ai'

export function getGeminiModel(model = 'gemini-2.5-flash') {
  const apiKey = process.env.GOOGLE_GEMINI_API_KEY
  if (!apiKey) return null
  return new GoogleGenerativeAI(apiKey).getGenerativeModel({ model })
}

export const geminiUnavailableResponse = {
  error:
    'AI features are not configured in this environment. Add GOOGLE_GEMINI_API_KEY to enable them.',
} as const
