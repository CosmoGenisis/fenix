'use client'

import { useState } from 'react'
import { Loader2, UploadCloud, FileText, Bot, GitCompare, ArrowUpRight, ArrowDownRight, Activity } from 'lucide-react'
import { 
    CategoryHeatmapChart, 
    TransactionScatterChart, 
    VarianceBarChart,
    CategoryCompareChart,
    CategoryPieChart
} from '@/frontend/components/Charts'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export function FinancialComparison() {
    type Transaction = { date?: string; amount?: number; category?: string; type?: string; merchant?: string; [key: string]: string | number | undefined }
    const [fileA, setFileA] = useState<File | null>(null)
    const [fileB, setFileB] = useState<File | null>(null)
    
    const [datasetA, setDatasetA] = useState<Transaction[] | null>(null)
    const [datasetB, setDatasetB] = useState<Transaction[] | null>(null)
    
    const [isNormalizing, setIsNormalizing] = useState(false)
    const [normalizationError, setNormalizationError] = useState('')
    
    const [report, setReport] = useState<string | null>(null)
    const [isGeneratingReport, setIsGeneratingReport] = useState(false)

    // Fallback normalizer using our Next.js / Gemini endpoint
    const normalizeWithFallback = async (file: File) => {
        const formData = new FormData()
        formData.append('file', file)
        const res = await fetch('/api/ai/normalize', { method: 'POST', body: formData })
        if (!res.ok) throw new Error('AI Normalization failed')
        return await res.json()
    }

    const normalizeKeys = (data: Transaction[]) => data.map(item => {
        const normalized: Transaction = {}
        for (const key in item) {
            normalized[key.toLowerCase()] = item[key]
        }
        return normalized
    })

    const processFiles = async () => {
        if (!fileA || !fileB) return
        setIsNormalizing(true)
        setNormalizationError('')
        setDatasetA(null)
        setDatasetB(null)

        try {
            // Processing File A
            let dataA, dataB;
            
            try {
                // Try Python Backend First (Option B primary)
                const formA = new FormData(); formA.append('file', fileA)
                const resA = await fetch('http://localhost:8000/extract', { method: 'POST', body: formA })
                if (resA.ok) {
                    const result = await resA.json()
                    if(result.records && result.records.length > 0) {
                        dataA = normalizeKeys(result.records)
                    } else {
                        const llmForm = new FormData()
                        llmForm.append('rawText', result.raw_text)
                        const llmRes = await fetch('/api/ai/normalize', { method: 'POST', body: llmForm })
                        dataA = normalizeKeys(await llmRes.json())
                    }
                } else {
                    throw new Error('Python backend unavailable')
                }
            } catch {
                console.log("Falling back to Option A pipeline for File A")
                dataA = normalizeKeys(await normalizeWithFallback(fileA))
            }

            // Processing File B
            try {
                const formB = new FormData(); formB.append('file', fileB)
                const resB = await fetch('http://localhost:8000/extract', { method: 'POST', body: formB })
                if (resB.ok) {
                    const result = await resB.json()
                    if(result.records && result.records.length > 0) {
                        dataB = normalizeKeys(result.records)
                    } else {
                        const llmForm = new FormData()
                        llmForm.append('rawText', result.raw_text)
                        const llmRes = await fetch('/api/ai/normalize', { method: 'POST', body: llmForm })
                        dataB = normalizeKeys(await llmRes.json())
                    }
                } else {
                    throw new Error('Python backend unavailable')
                }
            } catch {
                console.log("Falling back to Option A pipeline for File B")
                dataB = normalizeKeys(await normalizeWithFallback(fileB))
            }

            setDatasetA(dataA)
            setDatasetB(dataB)

        } catch (error: unknown) {
            if (error instanceof Error) {
                setNormalizationError(error.message)
            } else {
                setNormalizationError('Failed to process files')
            }
        } finally {
            setIsNormalizing(false)
        }
    }

    const generateAIReport = async () => {
        if (!datasetA || !datasetB) return
        setIsGeneratingReport(true)
        try {
            const res = await fetch('/api/ai/compare', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ datasetA, datasetB })
            })
            const data = await res.json()
            if (data.error) throw new Error(data.error)
            setReport(data.markdown)
        } catch(error) {
            console.error(error)
        } finally {
            setIsGeneratingReport(false)
        }
    }

    // --- Advanced Aggregations ---

    const getDaysOverview = (ds: Transaction[]) => {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const cats = Array.from(new Set(ds.map(d => d.category || 'Other'))).slice(0, 8);
        const data: Array<{ x: number; y: number; value: number; day: string; category: string }> = [];

        ds.forEach(d => {
            if (!d.date || !d.category || !cats.includes(d.category)) return;
            const date = new Date(d.date);
            const dayIdx = date.getDay();
            const catIdx = cats.indexOf(d.category);
            const existing = data.find(item => item.x === dayIdx && item.y === catIdx);
            if (existing) {
                existing.value += Number(d.amount) || 0;
            } else {
                data.push({ x: dayIdx, y: catIdx, value: Number(d.amount) || 0, day: days[dayIdx], category: d.category });
            }
        });

        return { data, days, categories: cats };
    };

    const getScatterData = (ds: Transaction[]) => {
        return ds.filter(d => d.date && d.type === 'EXPENSE').map(d => ({
            day: new Date(d.date!).getDate(),
            amount: Number(d.amount) || 0,
            merchant: (d.merchant || d.company || 'Unknown') as string,
            category: (d.category || 'Other') as string
        }));
    };

    const getCategoryCompareData = (dsA: Transaction[], dsB: Transaction[]) => {
        const cats = Array.from(new Set([...dsA.map(d => d.category), ...dsB.map(d => d.category)])).filter(Boolean) as string[];
        return cats.map(cat => {
            const valA = dsA.filter(d => d.category === cat && d.type === 'EXPENSE').reduce((sum, d) => sum + (Number(d.amount) || 0), 0);
            const valB = dsB.filter(d => d.category === cat && d.type === 'EXPENSE').reduce((sum, d) => sum + (Number(d.amount) || 0), 0);
            const variance = valA === 0 ? 0 : ((valB - valA) / valA) * 100;
            return { category: cat, base_amount: valA, comp_amount: valB, variance_pct: variance };
        }).filter(d => d.base_amount > 0 || d.comp_amount > 0).sort((a, b) => b.comp_amount - a.comp_amount).slice(0, 8);
    };

    const getPieData = (ds: Transaction[]) => {
        const totals: Record<string, number> = {};
        let totalAll = 0;
        ds.filter(d => d.type === 'EXPENSE').forEach(d => {
            const cat = d.category || 'Other';
            const amt = Number(d.amount) || 0;
            totals[cat] = (totals[cat] || 0) + amt;
            totalAll += amt;
        });
        return Object.entries(totals).map(([name, value]) => ({
            category: name,
            amount: value,
            share_pct: Math.round((value / totalAll) * 100)
        })).sort((a, b) => b.amount - a.amount).slice(0, 6);
    };

    const calculateTotals = (ds: Transaction[]) => ds.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0)
    const expenseA = datasetA ? calculateTotals(datasetA.filter(d => d.type === 'EXPENSE')) : 0
    const expenseB = datasetB ? calculateTotals(datasetB.filter(d => d.type === 'EXPENSE')) : 0
    const varianceTotal = expenseA === 0 ? 0 : ((expenseB - expenseA) / expenseA) * 100;
    
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="shadow-sm border-slate-100">
                    <CardHeader>
                        <CardTitle className="text-lg">Dataset A</CardTitle>
                        <CardDescription>Upload CSV or Image (Receipt/Statement)</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-200 border-dashed rounded-xl cursor-pointer bg-slate-50 hover:bg-slate-100 transition-colors">
                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                {fileA ? <FileText className="w-8 h-8 text-amber-500 mb-2" /> : <UploadCloud className="w-8 h-8 text-slate-400 mb-2" />}
                                <p className="text-sm font-semibold text-slate-600">{fileA ? fileA.name : 'Click to Upload'}</p>
                            </div>
                            <input type="file" className="hidden" accept=".csv, .png, .jpg, .jpeg" onChange={(e) => setFileA(e.target.files?.[0] || null)} />
                        </label>
                    </CardContent>
                </Card>

                <Card className="shadow-sm border-slate-100">
                    <CardHeader>
                        <CardTitle className="text-lg">Dataset B</CardTitle>
                        <CardDescription>Upload CSV or Image to compare against</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-200 border-dashed rounded-xl cursor-pointer bg-slate-50 hover:bg-slate-100 transition-colors">
                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                {fileB ? <FileText className="w-8 h-8 text-amber-500 mb-2" /> : <UploadCloud className="w-8 h-8 text-slate-400 mb-2" />}
                                <p className="text-sm font-semibold text-slate-600">{fileB ? fileB.name : 'Click to Upload'}</p>
                            </div>
                            <input type="file" className="hidden" accept=".csv, .png, .jpg, .jpeg" onChange={(e) => setFileB(e.target.files?.[0] || null)} />
                        </label>
                    </CardContent>
                </Card>
            </div>

            <div className="flex justify-center">
                <Button 
                    onClick={processFiles} 
                    disabled={!fileA || !fileB || isNormalizing} 
                    className="w-full md:w-1/3 bg-slate-900 text-white rounded-full py-6"
                >
                    {isNormalizing ? (
                        <><Loader2 className="w-5 h-5 animate-spin mr-2" /> Extracting & Normalizing...</>
                    ) : (
                        <><GitCompare className="w-5 h-5 mr-2" /> Compute Comparison</>
                    )}
                </Button>
            </div>

            {normalizationError && (
                <div className="p-4 bg-red-50 text-red-600 rounded-xl text-center text-sm font-medium">{normalizationError}</div>
            )}

            {datasetA && datasetB && (
                <div className="mt-12 space-y-10 animate-in fade-in zoom-in duration-700">
                    <div className="flex items-center justify-between">
                        <h3 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-3">
                            <Activity className="w-6 h-6 text-amber-500" />
                            Comparative Intelligence
                        </h3>
                        <div className="flex gap-2">
                             <div className={`px-4 py-1.5 rounded-full text-xs font-bold border flex items-center gap-1.5 ${varianceTotal > 0 ? 'bg-red-50 text-red-600 border-red-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100'}`}>
                                {varianceTotal > 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                                {Math.abs(varianceTotal).toFixed(1)}% {varianceTotal > 0 ? 'Increase' : 'Decrease'}
                             </div>
                        </div>
                    </div>

                    {/* KPI Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        <Card className="shadow-sm border-slate-100 bg-white/50">
                            <CardHeader className="pb-2">
                                <CardDescription className="text-[10px] font-bold uppercase tracking-wider">Dataset A Total</CardDescription>
                                <CardTitle className="text-2xl font-bold text-slate-600">₹{expenseA.toLocaleString('en-IN')}</CardTitle>
                            </CardHeader>
                        </Card>
                        <Card className="shadow-sm border-slate-100 bg-white/50">
                            <CardHeader className="pb-2">
                                <CardDescription className="text-[10px] font-bold uppercase tracking-wider">Dataset B Total</CardDescription>
                                <CardTitle className="text-2xl font-bold text-slate-900">₹{expenseB.toLocaleString('en-IN')}</CardTitle>
                            </CardHeader>
                        </Card>
                        <Card className="shadow-sm border-slate-100 bg-slate-900 text-white">
                            <CardHeader className="pb-2">
                                <CardDescription className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Net Variance</CardDescription>
                                <CardTitle className="text-2xl font-bold">₹{Math.abs(expenseB - expenseA).toLocaleString('en-IN')}</CardTitle>
                            </CardHeader>
                        </Card>
                    </div>
                    
                    {/* Main Charts Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* 1. Category Spend Comparison */}
                        <Card className="shadow-sm border-slate-100">
                            <CardHeader>
                                <CardTitle className="text-sm font-bold">Category Comparison</CardTitle>
                                <CardDescription className="text-xs">Direct spend variance between Phase A and B</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <CategoryCompareChart data={getCategoryCompareData(datasetA, datasetB)} />
                            </CardContent>
                        </Card>

                        {/* 2. Variance Analysis (Vertical Bar) */}
                        <Card className="shadow-sm border-slate-100">
                            <CardHeader>
                                <CardTitle className="text-sm font-bold">Variance Analysis (%)</CardTitle>
                                <CardDescription className="text-xs">Relative change per category</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <VarianceBarChart data={getCategoryCompareData(datasetA, datasetB)} />
                            </CardContent>
                        </Card>

                        {/* 3. Heatmap of Intensity */}
                        <Card className="shadow-sm border-slate-100 lg:col-span-2">
                            <CardHeader>
                                <CardTitle className="text-sm font-bold">Spending Intensity Heatmap (Dataset B)</CardTitle>
                                <CardDescription className="text-xs">Correlation between Day of Week and Spend Category</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {(() => {
                                    const { data, days, categories } = getDaysOverview(datasetB);
                                    return <CategoryHeatmapChart data={data} days={days} categories={categories} />;
                                })()}
                            </CardContent>
                        </Card>

                        {/* 4. Pie Distribution (Side-by-Side Concept) */}
                        <Card className="shadow-sm border-slate-100">
                            <CardHeader>
                                <CardTitle className="text-sm font-bold">Dataset B Distribution</CardTitle>
                                <CardDescription className="text-xs">Share of wallet by category</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <CategoryPieChart data={getPieData(datasetB)} />
                            </CardContent>
                        </Card>

                        {/* 5. Transaction Outliers (Scatter) */}
                        <Card className="shadow-sm border-slate-100">
                            <CardHeader>
                                <CardTitle className="text-sm font-bold">Transaction Outliers</CardTitle>
                                <CardDescription className="text-xs">Identifying high-value spikes across the period</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <TransactionScatterChart data={getScatterData(datasetB)} />
                            </CardContent>
                        </Card>
                    </div>
                    
                    {/* AI Insights Section */}
                    <div className="pt-6 border-t border-slate-100">
                        <div className="flex flex-col md:flex-row gap-8 items-start">
                            <div className="flex-1 space-y-4">
                                <h4 className="text-lg font-bold flex items-center gap-2">
                                    <Bot className="w-5 h-5 text-amber-500" />
                                    Cognitive Analysis
                                </h4>
                                <p className="text-sm text-slate-500 max-w-lg">
                                    Fin performs a deep multi-dimensional analysis of your spending behavior. Use the button to generate a detailed report on merchants, seasonal trends, and potential savings.
                                </p>
                                <Button 
                                    onClick={generateAIReport} 
                                    disabled={isGeneratingReport} 
                                    className="bg-amber-400 hover:bg-amber-500 text-slate-900 rounded-full shadow-sm font-bold"
                                >
                                    {isGeneratingReport ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Bot className="w-4 h-4 mr-2" />}
                                    Generate AI Synthesis
                                </Button>
                            </div>

                            {report && (
                                <Card className="flex-[2] shadow-sm border-slate-100 bg-amber-50/30 overflow-hidden relative">
                                    <div className="absolute top-0 right-0 p-4 opacity-5">
                                        <Bot className="w-24 h-24" />
                                    </div>
                                    <CardContent className="p-8 prose prose-slate max-w-none relative z-10">
                                        <div className="text-sm whitespace-pre-wrap font-medium leading-relaxed text-slate-700">{report}</div>
                                    </CardContent>
                                </Card>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

