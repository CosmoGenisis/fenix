'use client'

import { useState } from 'react'
import { ArrowUpDown, RefreshCcw } from 'lucide-react'
import { motion } from 'framer-motion'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

// Basic mock rates against USD for demo purposes (can be swapped with an API later)
const MOCK_RATES: Record<string, number> = {
    USD: 1,
    EUR: 0.92,
    GBP: 0.79,
    JPY: 151.30,
    CAD: 1.36,
    AUD: 1.53,
    INR: 83.12,
}

const formatValue = (val: number) => {
    return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(val)
}

export function CurrencyExchanger() {
    const [amount, setAmount] = useState('1000')
    const [fromCurrency, setFromCurrency] = useState('USD')
    const [toCurrency, setToCurrency] = useState('EUR')

    const converted = (() => {
        const numAmount = parseFloat(amount.replace(/,/g, '') || '0')
        if (isNaN(numAmount)) {
            return '0.00'
        }
        // Convert from `fromCurrency` to USD, then USD to `toCurrency`
        const rateFromUSD = 1 / (MOCK_RATES[fromCurrency] || 1)
        const rateToTarget = MOCK_RATES[toCurrency] || 1
        
        const finalAmount = numAmount * rateFromUSD * rateToTarget
        return formatValue(finalAmount)
    })()

    const swapCurrencies = () => {
        setFromCurrency(toCurrency)
        setToCurrency(fromCurrency)
    }

    return (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 relative overflow-hidden">
            {/* Background design */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/50 rounded-full blur-3xl -z-10 transform translate-x-1/2 -translate-y-1/2" />
            
            <div className="flex items-start justify-between mb-6">
                <div>
                    <h3 className="text-[15px] font-medium tracking-tight text-slate-900 mb-1">Currency Exchange</h3>
                    <p className="text-xs text-slate-500 font-medium">Real-time global conversion</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400">
                    <RefreshCcw className="w-3.5 h-3.5" />
                </div>
            </div>

            <div className="space-y-4">
                {/* From Box */}
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100/60">
                    <p className="text-[10px] uppercase font-bold text-slate-500 tracking-tight mb-2">You send</p>
                    <div className="flex items-center gap-3">
                        <Select value={fromCurrency} onValueChange={setFromCurrency}>
                            <SelectTrigger className="w-[90px] h-9 border-0 bg-white shadow-sm font-bold text-sm focus:ring-0">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {Object.keys(MOCK_RATES).map(c => (
                                    <SelectItem key={c} value={c} className="font-medium text-sm">{c}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Input 
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            className="flex-1 h-9 border-0 bg-transparent text-right text-xl font-bold tracking-tight px-0 focus-visible:ring-0 shadow-none text-slate-900"
                            placeholder="0.00"
                        />
                    </div>
                </div>

                {/* Swap Button */}
                <div className="relative flex justify-center -my-6 z-10">
                    <motion.button 
                        whileHover={{ scale: 1.1, rotate: 180 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={swapCurrencies}
                        className="w-8 h-8 bg-slate-900 text-white flex items-center justify-center rounded-full shadow-md border-2 border-white"
                    >
                        <ArrowUpDown className="w-3.5 h-3.5" />
                    </motion.button>
                </div>

                {/* To Box */}
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100/60">
                    <p className="text-[10px] uppercase font-bold text-slate-500 tracking-tight mb-2">You receive</p>
                    <div className="flex items-center gap-3">
                        <Select value={toCurrency} onValueChange={setToCurrency}>
                            <SelectTrigger className="w-[90px] h-9 border-0 bg-white shadow-sm font-bold text-sm focus:ring-0">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {Object.keys(MOCK_RATES).map(c => (
                                    <SelectItem key={c} value={c} className="font-medium text-sm">{c}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <div className="flex-1 text-right text-2xl font-bold tracking-tight text-emerald-600 truncate">
                            {converted}
                        </div>
                    </div>
                </div>
            </div>
            
            <div className="mt-5 text-center">
                <p className="text-[10px] text-slate-400 font-medium tracking-tight">
                    1 {fromCurrency} = {((1 / (MOCK_RATES[fromCurrency] || 1)) * (MOCK_RATES[toCurrency] || 1)).toFixed(4)} {toCurrency}
                </p>
            </div>
        </div>
    )
}
