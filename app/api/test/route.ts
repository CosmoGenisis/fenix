import { NextRequest, NextResponse } from 'next/server'

export async function GET() {
  if (process.env.NODE_ENV === 'production') return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ message: 'API routes are working!' })
}

export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV === 'production') return NextResponse.json({ error: 'Not found' }, { status: 404 })
  try {
    const body = await request.json()
    return NextResponse.json({
      message: 'Test API working',
      received: body,
      timestamp: new Date().toISOString()
    })
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }
}