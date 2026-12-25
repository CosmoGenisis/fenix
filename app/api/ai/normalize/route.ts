import { NextRequest, NextResponse } from 'next/server'
import { geminiUnavailableResponse, getGeminiModel } from '@/lib/gemini'

type ImagePart = {
  inlineData: {
    data: string
    mimeType: string
  }
}


export async function POST(request: NextRequest) {
  try {
    const data = await request.formData()
    const file = data.get('file') as File | null
    const rawText = data.get('rawText') as string | null

    if (!file && !rawText) {
      return NextResponse.json({ error: 'No file or text provided' }, { status: 400 })
    }

    let imageParts: Array<{ inlineData: { data: string; mimeType: string } }> = []
    let textToProcess = rawText || ""

    if (file) {
      if (file.type.startsWith('image/')) {
        const bytes = await file.arrayBuffer()
        const base64Data = Buffer.from(bytes).toString('base64')
        imageParts = [{ 
          inlineData: {
            data: base64Data,
            mimeType: file.type
          }
        }]
      } else {
        // Read CSV or text content
        textToProcess = await file.text()
      }
    }

    return await processWithAI(textToProcess, imageParts)

  } catch (error) {
    console.error('AI Normalization Error:', error)
    return NextResponse.json({ error: 'Failed to process AI request' }, { status: 500 })
  }
}

async function processWithAI(rawText: string, imageParts: ImagePart[]) {
    const model = getGeminiModel('gemini-2.0-flash')
    if (!model) return NextResponse.json(geminiUnavailableResponse, { status: 503 })

    const systemPrompt = `
You are a strict financial data normalization assistant.
Your task is to take unstructured text (from OCR) or a messy CSV and output a STRICT JSON array of transaction objects.
If an image is provided, extract the table rows. 

JSON Schema for EACH item in the array:
{
  "date": "YYYY-MM-DD",
  "amount": numeric (positive float),
  "category": "string (e.g. Groceries, Software, Salary)",
  "type": "EXPENSE" or "INCOME",
  "company": "string (name of the merchant or sender)"
}

Rules:
1. Try your best to guess the category.
2. If Date is missing, use "Unknown".
3. Return ONLY a valid JSON array. No markdown blocks like \`\`\`json. Just the raw array.

Here is the raw text to parse (if any):
${rawText || 'No raw text. Please examine the attached image.'}
`

    const response = await model.generateContent([
      systemPrompt, 
      ...imageParts
    ])
    
    let text = response.response.text().trim()
    
    // Clean up if the model wrapped it in markdown
    if (text.startsWith('```json')) text = text.slice(7)
    if (text.startsWith('```')) text = text.slice(3)
    if (text.endsWith('```')) text = text.slice(0, -3)
    text = text.trim()
    
    try {
        const parsedJson = JSON.parse(text)
        return NextResponse.json(parsedJson)
    } catch {
        console.error("Gemini JSON Parsing failed:", text)
        return NextResponse.json({ error: 'AI failed to generate valid JSON schema.' }, { status: 500 })
    }
}
