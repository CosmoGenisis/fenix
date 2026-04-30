'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Download, Share2, FileText, Table, MessageCircle, Send, Mail, Link, Check } from 'lucide-react'
import { toast } from 'sonner'
import { formatCurrency } from '@/lib/format'

interface ReportData {
  period: string
  income: number
  expenses: number
  savings: number
  savingsRate: number
  currency: string
  topCategories?: Array<{ categoryName: string; total: number }>
  transactions?: Array<{ date: string; description: string; amount: number; type: string; currency: string }>
}

interface ReportExportProps {
  data: ReportData
}

export function ReportExport({ data }: ReportExportProps) {
  const [copied, setCopied] = useState(false)

  const buildCSV = () => {
    const rows: string[][] = [
      ['Fenix Financial Report'],
      ['Period', data.period],
      ['Income', String(data.income)],
      ['Expenses', String(data.expenses)],
      ['Savings', String(data.savings)],
      ['Savings Rate', `${data.savingsRate.toFixed(1)}%`],
      [],
    ]

    if (data.topCategories?.length) {
      rows.push(['Top Categories'])
      rows.push(['Category', 'Amount'])
      data.topCategories.forEach(c => rows.push([c.categoryName, String(c.total)]))
      rows.push([])
    }

    if (data.transactions?.length) {
      rows.push(['Transactions'])
      rows.push(['Date', 'Description', 'Amount', 'Type', 'Currency'])
      data.transactions.forEach(t =>
        rows.push([t.date, t.description, String(t.amount), t.type, t.currency])
      )
    }

    return rows.map(r => r.map(cell => `"${cell}"`).join(',')).join('\n')
  }

  const downloadCSV = () => {
    const csv = buildCSV()
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `fenix-report-${data.period.replace(/\s/g, '-')}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('CSV report downloaded')
  }

  const downloadJSON = () => {
    const json = JSON.stringify(data, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `fenix-report-${data.period.replace(/\s/g, '-')}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('JSON report downloaded')
  }

  const buildShareText = () => {
    const net = data.income - data.expenses
    return `📊 Fenix Financial Report — ${data.period}

💰 Income: ${formatCurrency(data.income, data.currency)}
💸 Expenses: ${formatCurrency(data.expenses, data.currency)}
💵 Savings: ${formatCurrency(data.savings, data.currency)}
📈 Savings Rate: ${data.savingsRate.toFixed(1)}%
${net >= 0 ? '✅' : '⚠️'} Net: ${formatCurrency(Math.abs(net), data.currency)} ${net >= 0 ? 'surplus' : 'deficit'}

Tracked with Fenix 🚀`
  }

  const shareWhatsApp = () => {
    const text = encodeURIComponent(buildShareText())
    window.open(`https://wa.me/?text=${text}`, '_blank')
  }

  const shareTelegram = () => {
    const text = encodeURIComponent(buildShareText())
    window.open(`https://t.me/share/url?url=https://fenix.app&text=${text}`, '_blank')
  }

  const shareEmail = () => {
    const subject = encodeURIComponent(`Fenix Report — ${data.period}`)
    const body = encodeURIComponent(buildShareText())
    window.open(`mailto:?subject=${subject}&body=${body}`)
  }

  const shareTwitter = () => {
    const text = encodeURIComponent(buildShareText().slice(0, 280))
    window.open(`https://twitter.com/intent/tweet?text=${text}`, '_blank')
  }

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(buildShareText())
      setCopied(true)
      toast.success('Report copied to clipboard')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Failed to copy')
    }
  }

  const printReport = () => {
    const content = `
      <html><head><title>Fenix Report — ${data.period}</title>
      <style>
        body { font-family: system-ui, sans-serif; padding: 32px; color: #111; }
        h1 { font-size: 24px; margin-bottom: 4px; }
        .subtitle { color: #666; margin-bottom: 24px; }
        .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; margin-bottom: 24px; }
        .card { border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; }
        .label { font-size: 12px; color: #666; margin-bottom: 4px; }
        .value { font-size: 20px; font-weight: 700; }
        .green { color: #16a34a; } .red { color: #dc2626; } .blue { color: #2563eb; }
        table { width: 100%; border-collapse: collapse; margin-top: 16px; }
        th { text-align: left; padding: 8px; border-bottom: 2px solid #e5e7eb; font-size: 12px; color: #666; }
        td { padding: 8px; border-bottom: 1px solid #f3f4f6; font-size: 13px; }
        footer { margin-top: 32px; font-size: 11px; color: #999; text-align: center; }
      </style></head><body>
      <h1>Fenix Financial Report</h1>
      <p class="subtitle">${data.period}</p>
      <div class="grid">
        <div class="card"><div class="label">Income</div><div class="value green">${formatCurrency(data.income, data.currency)}</div></div>
        <div class="card"><div class="label">Expenses</div><div class="value red">${formatCurrency(data.expenses, data.currency)}</div></div>
        <div class="card"><div class="label">Savings</div><div class="value blue">${formatCurrency(data.savings, data.currency)}</div></div>
        <div class="card"><div class="label">Savings Rate</div><div class="value">${data.savingsRate.toFixed(1)}%</div></div>
      </div>
      ${data.topCategories?.length ? `
        <h2 style="font-size:16px;margin-bottom:8px;">Top Spending Categories</h2>
        <table>
          <tr><th>Category</th><th>Amount</th></tr>
          ${data.topCategories.map(c => `<tr><td>${c.categoryName}</td><td>${formatCurrency(c.total, data.currency)}</td></tr>`).join('')}
        </table>` : ''}
      ${data.transactions?.length ? `
        <h2 style="font-size:16px;margin-top:24px;margin-bottom:8px;">Transactions</h2>
        <table>
          <tr><th>Date</th><th>Description</th><th>Amount</th><th>Type</th></tr>
          ${data.transactions.slice(0, 50).map(t => `<tr><td>${t.date}</td><td>${t.description}</td><td>${formatCurrency(t.amount, t.currency)}</td><td>${t.type}</td></tr>`).join('')}
        </table>` : ''}
      <footer>Generated by Fenix • ${new Date().toLocaleDateString()}</footer>
      </body></html>`

    const win = window.open('', '_blank')
    if (win) {
      win.document.write(content)
      win.document.close()
      win.print()
    }
  }

  return (
    <div className="flex items-center gap-2">
      {/* Export */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            <Download className="h-4 w-4" />
            Export
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Download Report</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={downloadCSV}>
            <Table className="h-4 w-4 mr-2" />
            Export as CSV
          </DropdownMenuItem>
          <DropdownMenuItem onClick={downloadJSON}>
            <FileText className="h-4 w-4 mr-2" />
            Export as JSON
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={printReport}>
            <FileText className="h-4 w-4 mr-2" />
            Print / Save as PDF
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Share */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            <Share2 className="h-4 w-4" />
            Share
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Share Report</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={shareWhatsApp}>
            <MessageCircle className="h-4 w-4 mr-2 text-green-500" />
            WhatsApp
          </DropdownMenuItem>
          <DropdownMenuItem onClick={shareTelegram}>
            <Send className="h-4 w-4 mr-2 text-blue-500" />
            Telegram
          </DropdownMenuItem>
          <DropdownMenuItem onClick={shareTwitter}>
            <Share2 className="h-4 w-4 mr-2 text-sky-500" />
            Twitter / X
          </DropdownMenuItem>
          <DropdownMenuItem onClick={shareEmail}>
            <Mail className="h-4 w-4 mr-2" />
            Email
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={copyToClipboard}>
            {copied ? <Check className="h-4 w-4 mr-2 text-green-500" /> : <Link className="h-4 w-4 mr-2" />}
            {copied ? 'Copied!' : 'Copy to Clipboard'}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
