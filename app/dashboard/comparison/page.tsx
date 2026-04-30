import { FinancialComparison } from '@/components/features/financial-comparison'

export default function ComparisonPage() {
    return (
        <div className="p-8 lg:p-12 w-full max-w-[1400px] mx-auto space-y-8 font-jakarta">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">Comparison Engine</h1>
                <p className="text-slate-500 mt-1">Upload CSV statements or Image receipts to compare periods, categories, and merges.</p>
            </div>
            
            <FinancialComparison />
        </div>
    )
}
