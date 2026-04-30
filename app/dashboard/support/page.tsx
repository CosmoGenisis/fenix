import { LifeBuoy, Ticket, MessageSquare, Send } from 'lucide-react'

export default function SupportPage() {
    return (
        <div className="p-8 lg:p-12 w-full max-w-[800px] mx-auto space-y-8 font-jakarta">
            <header className="mb-10">
                <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-6 shadow-sm border border-indigo-100">
                    <LifeBuoy className="w-6 h-6" />
                </div>
                <h1 className="text-3xl font-medium tracking-tight text-slate-900 mb-2">Help & Support</h1>
                <p className="text-slate-500 font-medium">Create a new support ticket to get help with your account or report an issue.</p>
            </header>

            <form className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100 space-y-6">
                <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-700 uppercase tracking-tight">Category</label>
                        <select className="w-full h-12 px-4 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-slate-900 outline-none text-sm font-medium transition-all">
                            <option>Account Assistance</option>
                            <option>Transaction Dispute</option>
                            <option>Technical Bug</option>
                            <option>Feature Request</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-700 uppercase tracking-tight">Priority</label>
                        <select className="w-full h-12 px-4 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-slate-900 outline-none text-sm font-medium transition-all">
                            <option>Low</option>
                            <option>Medium</option>
                            <option>High</option>
                            <option>Urgent</option>
                        </select>
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-tight">Subject</label>
                    <input 
                        type="text" 
                        placeholder="Briefly describe the issue..."
                        className="w-full h-12 px-4 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-slate-900 outline-none text-sm font-medium transition-all focus:bg-white placeholder:text-slate-400"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-tight">Detailed Description</label>
                    <textarea 
                        rows={6}
                        placeholder="Please provide as much context as possible..."
                        className="w-full p-4 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-slate-900 outline-none text-sm font-medium transition-all focus:bg-white placeholder:text-slate-400 resize-none"
                    />
                </div>

                <div className="pt-4 flex justify-end gap-3">
                    <button type="button" className="px-6 py-3 rounded-xl font-bold text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                        Cancel
                    </button>
                    <button type="button" className="px-6 py-3 rounded-xl font-bold text-sm bg-slate-900 text-white hover:bg-slate-800 shadow-lg shadow-slate-900/20 flex items-center gap-2 transition-all hover:scale-105 active:scale-95">
                        <Send className="w-4 h-4" /> Submit Ticket
                    </button>
                </div>
            </form>

            <div className="grid grid-cols-2 gap-4 mt-8">
                <div className="bg-white rounded-3xl p-6 border border-slate-100 flex items-start gap-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
                    <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center shrink-0">
                        <MessageSquare className="w-5 h-5" />
                    </div>
                    <div>
                        <h4 className="text-sm font-bold text-slate-900 mb-1">Live Chat</h4>
                        <p className="text-xs text-slate-500 font-medium">Chat with an agent instantly.</p>
                    </div>
                </div>
                <div className="bg-white rounded-3xl p-6 border border-slate-100 flex items-start gap-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
                    <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center shrink-0">
                        <Ticket className="w-5 h-5" />
                    </div>
                    <div>
                        <h4 className="text-sm font-bold text-slate-900 mb-1">Past Tickets</h4>
                        <p className="text-xs text-slate-500 font-medium">View your previous requests.</p>
                    </div>
                </div>
            </div>
        </div>
    )
}
