'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Edit2, Plus, CreditCard, ChevronLeft, ChevronRight, Check } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { createAccount, updateAccount } from '@/lib/actions/account'

// Realistic Premium Card Themes mapped to Networks
const CARD_THEMES: Record<string, string> = {
    VISA_SIGNATURE: 'bg-gradient-to-tr from-slate-900 via-blue-900 to-indigo-900', // Deep blue premium
    MASTERCARD_BLACK: 'bg-gradient-to-r from-[#1a1a1a] via-[#2a2a2a] to-[#121212]', // Elite black
    AMEX_PLATINUM: 'bg-gradient-to-br from-slate-300 via-gray-400 to-slate-200 text-slate-800', // Metallic Platinum
    AMEX_GOLD: 'bg-gradient-to-br from-amber-200 via-yellow-400 to-amber-600 text-slate-900', // Metallic Gold
    DISCOVER: 'bg-gradient-to-tr from-orange-600 via-orange-500 to-[#2A1a0a]',
    DEFAULT: 'bg-gradient-to-br from-slate-900 via-slate-800 to-[#2A1a0a]'
}

type CardAccount = {
    id: string
    name: string
    color: string
    cardImage?: string | null
    balance: string
    currency: string
}

export function CardWidget({ initialAccounts }: { initialAccounts: CardAccount[] }) {
    const [accounts, setAccounts] = useState<CardAccount[]>(
        initialAccounts.length > 0 ? initialAccounts : [{
            id: 'mock-1111',
            name: 'Main Checking',
            color: CARD_THEMES.VISA_SIGNATURE,
            cardImage: 'VISA_SIGNATURE',
            balance: '0',
            currency: 'USD'
        }]
    )
    
    const [currentIndex, setCurrentIndex] = useState(0)
    const [isEditing, setIsEditing] = useState(false)
    const [isAdding, setIsAdding] = useState(false)
    const [loading, setLoading] = useState(false)
    
    // For live analyzer preview
    const [analyzerInput, setAnalyzerInput] = useState('')

    const activeCard = accounts[currentIndex] || accounts[0]

    const nextCard = () => setCurrentIndex((prev) => (prev + 1) % accounts.length)
    const prevCard = () => setCurrentIndex((prev) => (prev - 1 + accounts.length) % accounts.length)

    // The Magic Analyzer
    const analyzeCardTheme = (number: string) => {
        const clean = number.replace(/\D/g, '')
        if (!clean) return 'DEFAULT'
        if (clean.startsWith('4')) return 'VISA_SIGNATURE'
        if (clean.startsWith('5')) return 'MASTERCARD_BLACK'
        if (clean.startsWith('34') || clean.startsWith('37')) return clean.length > 13 ? 'AMEX_PLATINUM' : 'AMEX_GOLD'
        if (clean.startsWith('6')) return 'DISCOVER'
        return 'DEFAULT'
    }

    const handleEditSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setLoading(true)
        const form = new FormData(e.currentTarget)
        const newName = form.get('name') as string
        const network = form.get('network') as string

        const parsedTheme = activeCard.color

        if (activeCard.id.startsWith('mock')) {
            const updated = [...accounts]
            updated[currentIndex] = { ...activeCard, name: newName, cardImage: network }
            setAccounts(updated)
            toast.success('Card updated!')
            setIsEditing(false)
            setLoading(false)
            return
        }

        const res = await updateAccount(activeCard.id, {
            name: newName,
            type: 'CURRENT',
            color: parsedTheme,
            currency: activeCard.currency,
            cardImage: network
        })

        if (res.success && res.account) {
            const updated = [...accounts]
            updated[currentIndex] = res.account as CardAccount
            setAccounts(updated)
            toast.success('Card details updated.')
            setIsEditing(false)
        } else {
            toast.error(res.error || 'Failed to update card.')
        }
        setLoading(false)
    }

    const handleAddSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setLoading(true)
        const form = new FormData(e.currentTarget)
        const newName = form.get('name') as string
        const cardNumber = form.get('cardNumber') as string
        const balance = form.get('balance') as string

        const analyzedThemeKey = analyzeCardTheme(cardNumber)
        const resultingColorClass = CARD_THEMES[analyzedThemeKey]

        const res = await createAccount({
            name: newName,
            type: 'CURRENT',
            balance,
            color: resultingColorClass,
            currency: 'USD',
            cardImage: analyzedThemeKey // Store the network ID in cardImage
        })

        if (res.success && res.account) {
            setAccounts([...accounts, res.account as CardAccount])
            setCurrentIndex(accounts.length)
            toast.success(`${analyzedThemeKey.split('_').join(' ')} added to your wallet!`)
            setIsAdding(false)
            setAnalyzerInput('')
        } else {
            toast.error(res.error || 'Failed to add card.')
        }
        setLoading(false)
    }

    // Dynamic styling based on the Theme extracted from DB/Color
    const isLightText = activeCard.color?.includes('AMEX_PLATINUM') || activeCard.color?.includes('AMEX_GOLD') || activeCard.color?.startsWith('#e') || activeCard.color?.startsWith('#f')
    const textColor = isLightText ? 'text-slate-900' : 'text-white'
    const mutedTextColor = isLightText ? 'text-slate-900/60' : 'text-white/60'

    const renderNetworkLogo = (themeKey?: string | null) => {
        if (!themeKey) return null
        if (themeKey.includes('VISA')) return <div className="font-bold italic text-lg tracking-wider">VISA</div>
        if (themeKey.includes('MASTERCARD')) return (
            <div className="flex gap-[-8px]">
                <div className="w-8 h-8 rounded-full bg-red-500/90 mix-blend-multiply" />
                <div className="w-8 h-8 rounded-full bg-amber-500/90 mix-blend-multiply -ml-4" />
            </div>
        )
        if (themeKey.includes('AMEX')) return (
            <div className={`p-1.5 border-2 ${isLightText ? 'border-slate-800 text-slate-800' : 'border-white text-white'} text-center font-bold text-[10px] leading-none uppercase`}>
                American<br/>Express
            </div>
        )
        return null
    }

    return (
        <div className="relative group w-full">
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentIndex}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                    className={`h-[220px] rounded-3xl p-6 shadow-2xl relative overflow-hidden flex flex-col justify-between hover:scale-[1.02] transition-all cursor-default ${activeCard.color?.startsWith('bg-') ? activeCard.color : ''} ${textColor}`}
                    style={{
                        backgroundColor: activeCard.color?.startsWith('#') ? activeCard.color : undefined
                    }}
                >
                    {/* Realistic Background Gloss/Mesh Elements based on Network */}
                    {activeCard.cardImage?.includes('VISA') && (
                        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20 pointer-events-none mix-blend-overlay" />
                    )}
                    {activeCard.cardImage?.includes('MASTERCARD') && (
                        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none" />
                    )}
                    {(activeCard.cardImage?.includes('AMEX')) && (
                        <>
                            <div className="absolute overflow-hidden inset-0 pointer-events-none opacity-40 mix-blend-overlay">
                                <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-[conic-gradient(from_0deg_at_50%_50%,#fff_0deg,transparent_60deg,#fff_120deg,transparent_180deg,#fff_240deg,transparent_300deg,#fff_360deg)] rotate-45" />
                            </div>
                            <div className="absolute inset-0 ring-1 ring-inset ring-white/40 rounded-3xl pointer-events-none" />
                        </>
                    )}
                    {(!activeCard.cardImage) && (
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
                    )}
                    
                    {/* Top Row: Chip and Nav Buttons */}
                    <div className="flex justify-between items-start z-10 w-full relative">
                        {/* Realistic Chip Graphic */}
                        <div className={`w-12 h-9 rounded-md border flex flex-col justify-evenly p-1 overflow-hidden pointer-events-none shadow-sm ${isLightText ? 'border-slate-400 bg-slate-200/50' : 'border-white/30 bg-white/10'}`}>
                            <div className={`w-full h-[1px] ${isLightText ? 'bg-slate-400' : 'bg-white/30'}`} />
                            <div className={`w-full h-[1px] ${isLightText ? 'bg-slate-400' : 'bg-white/30'}`} />
                        </div>

                        {/* Network Logo Extracted from Analyzer */}
                        <div className="opacity-90">
                            {renderNetworkLogo(activeCard.cardImage)}
                        </div>

                        {/* Navigation Arrows for Swiping */}
                        {accounts.length > 1 && (
                            <div className={`flex gap-1 backdrop-blur-md rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity absolute right-12 top-0 ${isLightText ? 'bg-black/5' : 'bg-white/20'}`}>
                                <button onClick={prevCard} className="p-1 hover:bg-black/10 rounded-full transition-colors"><ChevronLeft className="w-4 h-4" /></button>
                                <button onClick={nextCard} className="p-1 hover:bg-black/10 rounded-full transition-colors"><ChevronRight className="w-4 h-4" /></button>
                            </div>
                        )}
                    </div>

                    {/* Bottom Row: Name, Number and Actions */}
                    <div className="z-10 relative flex justify-between items-end">
                        <div 
                            className="cursor-pointer hover:opacity-80 transition-opacity"
                            onClick={() => setIsEditing(true)}
                        >
                            <p className="text-2xl font-semibold tracking-wide mb-2 flex items-center gap-2 drop-shadow-sm uppercase">
                                {activeCard.name}
                                <Edit2 className={`w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity ${mutedTextColor}`} />
                            </p>
                            <p className={`tracking-[0.2em] text-[13px] font-mono pointer-events-none drop-shadow-sm ${mutedTextColor}`}>
                                •••• •••• •••• {activeCard.id.slice(-4).replace(/\D/g, '').padEnd(4, '0')}
                            </p>
                        </div>
                        
                        {/* Interactive Toolbar (Visible on Hover) */}
                        <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity relative z-20">
                            <Dialog open={isAdding} onOpenChange={setIsAdding}>
                                <DialogTrigger asChild>
                                    <button className={`w-8 h-8 rounded-full backdrop-blur-md flex items-center justify-center transition-colors shadow-sm ${isLightText ? 'bg-slate-900/10 hover:bg-slate-900/20' : 'bg-white/20 hover:bg-white/30'}`}>
                                        <Plus className="w-4 h-4" />
                                    </button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-[400px]">
                                    <DialogHeader>
                                        <DialogTitle className="flex items-center gap-2"><CreditCard className="w-5 h-5 text-amber-500"/> Connect New Card</DialogTitle>
                                    </DialogHeader>
                                    <form onSubmit={handleAddSubmit} className="space-y-6 pt-4">
                                        <div className="space-y-2">
                                            <Label>Full Card Number <span className="text-xs text-slate-400 font-normal">(Triggers Analyzer)</span></Label>
                                            <Input 
                                                name="cardNumber" 
                                                required 
                                                type="text"
                                                maxLength={16}
                                                placeholder="e.g. 4000 1234 5678 9010" 
                                                value={analyzerInput}
                                                onChange={(e) => setAnalyzerInput(e.target.value)}
                                            />
                                            {analyzerInput.length > 0 && (
                                                <p className="text-xs font-semibold text-emerald-600 flex items-center gap-1 mt-1">
                                                    <Check className="w-3 h-3" /> Analyzer Detected: {analyzeCardTheme(analyzerInput).split('_').join(' ')}
                                                </p>
                                            )}
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Card Nickname</Label>
                                            <Input name="name" required placeholder="e.g. CSR Travel" />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Initial Balance</Label>
                                            <Input name="balance" required type="number" step="0.01" placeholder="0.00" />
                                        </div>
                                        <Button type="submit" disabled={loading} className="w-full">
                                            {loading ? 'Validating...' : 'Add to Wallet'}
                                        </Button>
                                    </form>
                                </DialogContent>
                            </Dialog>

                            <Dialog open={isEditing} onOpenChange={(val) => !val && setIsEditing(false)}>
                                <DialogContent className="sm:max-w-[400px]">
                                    <DialogHeader>
                                        <DialogTitle>Edit Profile: {activeCard.name}</DialogTitle>
                                    </DialogHeader>
                                    <form onSubmit={handleEditSubmit} className="space-y-6 pt-4">
                                        <div className="space-y-2">
                                            <Label>Card Nickname</Label>
                                            <Input name="name" required defaultValue={activeCard.name} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Override Network Logo</Label>
                                            <select name="network" defaultValue={activeCard.cardImage || 'DEFAULT'} className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-md text-sm">
                                                <option value="DEFAULT">Generic</option>
                                                <option value="VISA_SIGNATURE">Visa Signature</option>
                                                <option value="MASTERCARD_BLACK">Mastercard Black</option>
                                                <option value="AMEX_PLATINUM">Amex Platinum</option>
                                                <option value="AMEX_GOLD">Amex Gold</option>
                                                <option value="DISCOVER">Discover</option>
                                            </select>
                                        </div>
                                        <Button type="submit" disabled={loading} className="w-full">
                                            {loading ? 'Saving...' : 'Save Capabilities'}
                                        </Button>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        </div>
                    </div>
                </motion.div>
            </AnimatePresence>
        </div>
    )
}
