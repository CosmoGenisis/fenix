import AIAssistant from '@/components/features/ai-assistant'

export default function AIAssistantPage() {
  return (
    <div className="p-8 lg:p-12 w-full max-w-[1400px] mx-auto space-y-8 font-jakarta">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Fin AI Assistant</h1>
          <p className="text-muted-foreground">
            Get personalized financial advice and insights from Fin
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        <AIAssistant />
      </div>
    </div>
  )
}