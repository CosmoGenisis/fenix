'use client'

import { useState } from 'react'
import { Zap, BellRing, Mail, CheckCircle2 } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { createReminder } from '@/lib/actions/reminders'
import { toast } from 'sonner'
import { motion, AnimatePresence } from 'framer-motion'

export function ReminderDialog() {
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setLoading(true)
        
        const form = new FormData(e.currentTarget)
        const email = form.get('email') as string
        
        // Target launch date approx July 25th 2026
        const notifyAt = new Date('2026-07-25T10:00:00Z')

        const res = await createReminder({
            title: 'Fenix 2.0 Launch Launch',
            description: 'Reminder to tune in live for the massive Fenix 2.0 overhaul presentation.',
            email,
            notifyAt
        })

        if (res.success) {
            setSuccess(true)
            toast.success('Awesome! Your reminder is set.')
            setTimeout(() => {
                setOpen(false)
                setSuccess(false)
            }, 3000)
        } else {
            toast.error(res.error || 'Failed to set reminder.')
        }

        setLoading(false)
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <button className="absolute right-8 top-1/2 -translate-y-1/2 bg-white/60 backdrop-blur-sm border border-white px-4 py-2 rounded-full shadow-sm text-xs font-semibold text-slate-800 flex items-center gap-1.5 hover:bg-white hover:scale-105 transition-all">
                    <Zap className="w-3.5 h-3.5 text-amber-500" /> Set a reminder
                </button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] rounded-[2rem] border-slate-100 p-8 shadow-2xl">
                <AnimatePresence mode="wait">
                    {success ? (
                        <motion.div 
                            key="success"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="flex flex-col items-center justify-center py-8 text-center space-y-4"
                        >
                            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center">
                                <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                            </div>
                            <h2 className="text-xl font-bold text-slate-900 tracking-tight">Notification Set!</h2>
                            <p className="text-sm font-medium text-slate-500">We will email you as soon as the launch stream goes live.</p>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="form"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <DialogHeader className="mb-6">
                                <DialogTitle className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                                    <BellRing className="w-5 h-5 text-amber-500" /> Schedule Reminder
                                </DialogTitle>
                                <DialogDescription className="text-slate-500 font-medium">
                                    Fenix 2.0 is going live on July 25th. Drop your email below and we&apos;ll buzz you right before it starts.
                                </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="space-y-2">
                                    <Label htmlFor="email" className="text-xs font-bold text-slate-700 tracking-tight">Email Address</Label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <Input 
                                            id="email" 
                                            name="email" 
                                            type="email" 
                                            placeholder="you@awesome.com" 
                                            required 
                                            className="pl-10 rounded-xl h-12 bg-slate-50 border-slate-200 focus-visible:ring-amber-500"
                                        />
                                    </div>
                                </div>
                                <Button 
                                    type="submit" 
                                    disabled={loading} 
                                    className="w-full rounded-xl h-12 bg-slate-900 hover:bg-slate-800 text-white font-medium"
                                >
                                    {loading ? 'Confirming...' : 'Yes, notify me!'}
                                </Button>
                            </form>
                        </motion.div>
                    )}
                </AnimatePresence>
            </DialogContent>
        </Dialog>
    )
}
