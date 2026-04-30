'use client'

import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { FILE_SIZE_LIMITS } from '@/lib/constants'
import { createTransaction } from '@/lib/actions/transaction'
import { parseReceiptText } from './receipt-scanner'
import { CheckCircle2, FileText, ImageIcon, Loader2, Trash2 } from 'lucide-react'
import { currencies, DEFAULT_CURRENCY } from '@/lib/format'
import { toast } from 'sonner'

interface AccountOption {
  id: string
  name: string
  currency?: string
  additionalCurrencies?: Array<{ currency: string; balance: string }>
}

interface CategoryOption {
  id: string
  name: string
  icon?: string
}

interface SourceOption {
  id: string
  name: string
  icon: string
}

interface MultiFileImporterProps {
  accounts: AccountOption[]
  categories: CategoryOption[]
  sources?: SourceOption[]
}

type ImportFileType = 'image' | 'csv'

type ParsedTransaction = {
  amount: string
  description: string
  date: Date
  accountId: string
  type: 'INCOME' | 'EXPENSE' | 'TRANSFER'
  currency: string
  categoryId?: string | null
  sourceId?: string | null
  receiptImage?: string | null
  fileName: string
  fileType: ImportFileType
}

interface ImportItem {
  id: string
  fileName: string
  fileType: ImportFileType
  status: 'ready' | 'imported' | 'error'
  parsedTransaction?: ParsedTransaction
  error?: string
}

function normalizeNumber(value: string) {
  return value
    .replace(/\s+/g, '')
    .replace(/\(/g, '-')
    .replace(/\)/g, '')
    .replace(/,/g, '.')
}

function parseDateValue(value: string): Date {
  const normalized = value.trim()
  const parsed = new Date(normalized)
  if (!Number.isNaN(parsed.getTime())) {
    return parsed
  }

  const parts = normalized.split(/[\/\-\.]/).map((part) => part.trim())
  if (parts.length === 3) {
    const [p1, p2, p3] = parts
    if (p1.length === 4) {
      return new Date(`${p1}-${p2.padStart(2, '0')}-${p3.padStart(2, '0')}`)
    }
    return new Date(`20${p3.padStart(2, '0')}-${p2.padStart(2, '0')}-${p1.padStart(2, '0')}`)
  }

  return new Date()
}

function parseCsvLine(line: string) {
  const values: string[] = []
  let current = ''
  let insideQuotes = false

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i]

    if (char === '"') {
      insideQuotes = !insideQuotes
      continue
    }

    if (char === ',' && !insideQuotes) {
      values.push(current.trim())
      current = ''
      continue
    }

    current += char
  }

  values.push(current.trim())
  return values.map((value) => value.replace(/^"|"$/g, '').trim())
}

// Bank-specific CSV format mappings
const BANK_FORMATS = {
  // Chase format
  chase: {
    date: ['Posting Date', 'Transaction Date'],
    description: ['Description', 'Memo'],
    amount: ['Amount'],
    debit: ['Debit'],
    credit: ['Credit'],
    balance: ['Balance'],
    type: ['Type'],
  },
  // Bank of America format
  boa: {
    date: ['Date'],
    description: ['Description'],
    amount: ['Amount'],
    balance: ['Running Bal.'],
  },
  // Wells Fargo format
  wellsfargo: {
    date: ['Date'],
    description: ['Description'],
    amount: ['Amount'],
    balance: ['Balance'],
  },
  // PayPal format
  paypal: {
    date: ['Date', 'Transaction Date'],
    description: ['Name', 'Description', 'Item Title'],
    amount: ['Gross', 'Amount'],
    currency: ['Currency'],
    type: ['Type', 'Transaction Type'],
  },
  // Venmo format
  venmo: {
    date: ['Datetime'],
    description: ['Description', 'Note'],
    amount: ['Amount (total)'],
    type: ['Transaction Type'],
  },
  // Generic format (fallback)
  generic: {
    date: ['date', 'transactiondate', 'posted', 'datetime'],
    description: ['description', 'merchant', 'memo', 'name', 'itemtitle', 'note'],
    amount: ['amount', 'value', 'gross'],
    debit: ['debit'],
    credit: ['credit'],
    currency: ['currency', 'currencysymbol', 'symbol'],
    category: ['category', 'categoryname'],
    account: ['account', 'accountname', 'accountid'],
    type: ['type', 'transactiontype'],
    source: ['source', 'accountsource'],
  },
}

function detectBankFormat(headers: string[]): keyof typeof BANK_FORMATS {
  const lowerHeaders = headers.map(h => h.toLowerCase().trim())

  // Check for specific bank indicators
  if (lowerHeaders.includes('posting date') && lowerHeaders.includes('memo')) {
    return 'chase'
  }
  if (lowerHeaders.includes('running bal.')) {
    return 'boa'
  }
  if (lowerHeaders.includes('datetime') && lowerHeaders.includes('amount (total)')) {
    return 'venmo'
  }
  if (lowerHeaders.includes('gross') && lowerHeaders.includes('transaction type')) {
    return 'paypal'
  }

  return 'generic'
}

function mapHeaderToField(header: string, format: keyof typeof BANK_FORMATS): string | null {
  const lowerHeader = header.toLowerCase().trim()
  const formatConfig = BANK_FORMATS[format]

  for (const [field, possibleHeaders] of Object.entries(formatConfig)) {
    if (possibleHeaders.some(h => lowerHeader.includes(h.toLowerCase()))) {
      return field
    }
  }

  return null
}

function getTransactionTypeFromRow(row: Record<string, string>, amountValue: number) {
  const typeString = (row.type || row.transactiontype || '').toLowerCase()
  if (typeString.includes('transfer')) return 'TRANSFER'
  if (typeString.includes('income') || typeString.includes('credit') || typeString.includes('deposit')) return 'INCOME'
  if (typeString.includes('expense') || typeString.includes('debit') || typeString.includes('withdrawal')) return 'EXPENSE'

  if (amountValue < 0) return 'EXPENSE'
  if (amountValue > 0) return 'INCOME'

  return 'EXPENSE'
}

function getTransactionAmountFromRow(row: Record<string, string>) {
  const rawAmount = row.amount || row.debit || row.credit || row.value || ''
  const cleaned = normalizeNumber(rawAmount)
  const parsed = parseFloat(cleaned)
  if (!Number.isFinite(parsed)) {
    return null
  }
  return parsed
}

function findCategoryId(row: Record<string, string>, categories: CategoryOption[]) {
  const categoryName = row.category || row.categoryname || ''
  if (!categoryName) return null
  const normalized = categoryName.trim().toLowerCase()
  const match = categories.find((category) => category.name.toLowerCase() === normalized)
  return match?.id ?? null
}

function findSourceId(row: Record<string, string>, sources: SourceOption[]) {
  const sourceName = row.source || row.accountsource || ''
  if (!sourceName) return null
  const normalized = sourceName.trim().toLowerCase()
  const match = sources.find((source) => source.name.toLowerCase() === normalized)
  return match?.id ?? null
}

function findAccountId(row: Record<string, string>, accounts: AccountOption[], defaultAccountId: string) {
  const accountValue = row.account || row.accountname || row.accountid || ''
  if (!accountValue) return defaultAccountId
  const normalized = accountValue.trim().toLowerCase()
  const matchById = accounts.find((account) => account.id.toLowerCase() === normalized)
  if (matchById) return matchById.id
  const matchByName = accounts.find((account) => account.name.toLowerCase() === normalized)
  return matchByName?.id ?? defaultAccountId
}

function findCurrency(row: Record<string, string>, defaultCurrency: string) {
  const currency = row.currency || row.currencysymbol || row.symbol || ''
  const cleaned = currency.trim().toUpperCase()
  if (!cleaned) return defaultCurrency
  if (currencies.some((item) => item.code === cleaned)) return cleaned
  return defaultCurrency
}

function createParsedTransactionFromCsvRow(
  row: Record<string, string>,
  accounts: AccountOption[],
  categories: CategoryOption[],
  sources: SourceOption[],
  defaultAccountId: string,
  defaultCurrency: string,
  fileName: string
): ParsedTransaction | null {
  const amountValue = getTransactionAmountFromRow(row)
  if (amountValue === null || Number.isNaN(amountValue)) {
    return null
  }

  const type = getTransactionTypeFromRow(row, amountValue)
  const absoluteAmount = Math.abs(amountValue)
  const amount = absoluteAmount.toFixed(2)
  const description = row.description || row.merchant || row.notes || `Imported from ${fileName}`
  const date = parseDateValue(row.date || row.transactiondate || row.posted || '')
  const accountId = findAccountId(row, accounts, defaultAccountId)
  const categoryId = findCategoryId(row, categories)
  const sourceId = findSourceId(row, sources)
  const currency = findCurrency(row, defaultCurrency)

  return {
    amount,
    description: description || `Imported transaction from ${fileName}`,
    date,
    accountId,
    type,
    currency,
    categoryId,
    sourceId,
    receiptImage: null,
    fileName,
    fileType: 'csv',
  }
}

export function MultiFileImporter({ accounts, categories, sources = [] }: MultiFileImporterProps) {
  const [items, setItems] = useState<ImportItem[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  const [defaultAccountId, setDefaultAccountId] = useState(accounts[0]?.id || '')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFiles = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!defaultAccountId) {
      toast.error('Please select a default account before importing.')
      return
    }
    const files = event.target.files
    if (!files?.length) return

    setIsProcessing(true)
    const newItems: ImportItem[] = []
    const accountCurrency = accounts.find(a => a.id === defaultAccountId)?.currency || DEFAULT_CURRENCY

    const imageFiles: File[] = []
    const csvFiles: File[] = []

    for (const file of Array.from(files)) {
      if (file.type.startsWith('image/')) {
        imageFiles.push(file)
      } else if (file.name.toLowerCase().endsWith('.csv')) {
        csvFiles.push(file)
      } else {
        newItems.push({ id: `${file.name}-${file.size}`, fileName: file.name, fileType: 'csv', status: 'error', error: 'Unsupported file type. Use CSV or image files.' })
      }
    }

    // Process ALL images in parallel — each image may yield MULTIPLE transactions
    if (imageFiles.length > 0) {
      const imageResults = await Promise.all(
        imageFiles.map(async (file) => {
          const id = `${file.name}-${file.size}-${file.lastModified}`
          if (file.size > FILE_SIZE_LIMITS.RECEIPT_SCANNER) {
            return [{ id, fileName: file.name, fileType: 'image' as ImportFileType, status: 'error' as const, error: 'Image file too large (max 10MB)' }]
          }
          try {
            const dataUrl = await new Promise<string>((resolve, reject) => {
              const reader = new FileReader()
              reader.onloadend = () => resolve(reader.result as string)
              reader.onerror = reject
              reader.readAsDataURL(file)
            })

            // Gemini Vision OCR — returns array of transactions
            let txList: Array<{ merchant?: string; description?: string; amount?: string; currency?: string; date?: string; type?: string }> = []
            try {
              const ocrRes = await fetch('/api/ocr', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ imageBase64: dataUrl, mimeType: file.type }),
              })
              if (ocrRes.ok) {
                const ocrJson = await ocrRes.json()
                if (ocrJson.success && ocrJson.transactions) {
                  txList = ocrJson.transactions
                }
              }
            } catch {
              // Fallback to Tesseract for single transaction
              const Tesseract = await import('tesseract.js')
              const { data } = await Tesseract.recognize(file, 'eng')
              const parsed = parseReceiptText(data.text)
              if (parsed.amount) {
                txList = [{ merchant: parsed.merchant, description: parsed.description, amount: parsed.amount, currency: parsed.currency, date: parsed.date?.toISOString().split('T')[0] }]
              }
            }

            if (!txList.length) {
              return [{ id, fileName: file.name, fileType: 'image' as ImportFileType, status: 'error' as const, error: 'No transactions detected in this image.' }]
            }

            // Convert each detected transaction to an ImportItem
            return txList.map((tx, idx) => {
              const rawAmount = String(tx.amount || '0').replace(/[^\d.,-]/g, '').replace(/,/g, '.')
              const parsedNumber = parseFloat(rawAmount)
              if (!rawAmount || Number.isNaN(parsedNumber) || parsedNumber <= 0) {
                return { id: `${id}-${idx}`, fileName: `${file.name} #${idx + 1}`, fileType: 'image' as ImportFileType, status: 'error' as const, error: 'Invalid amount detected' }
              }
              const txType = (tx.type === 'INCOME' ? 'INCOME' : 'EXPENSE') as 'INCOME' | 'EXPENSE'
              const transaction: ParsedTransaction = {
                amount: parsedNumber.toFixed(2),
                description: tx.merchant || tx.description || `Receipt from ${file.name}`,
                date: tx.date ? new Date(tx.date) : new Date(),
                accountId: defaultAccountId,
                type: txType,
                currency: tx.currency || accountCurrency,
                categoryId: null,
                sourceId: null,
                receiptImage: idx === 0 ? dataUrl : null, // attach image only to first tx
                fileName: txList.length > 1 ? `${file.name} #${idx + 1}` : file.name,
                fileType: 'image',
              }
              return { id: `${id}-${idx}`, fileName: transaction.fileName, fileType: 'image' as ImportFileType, status: 'ready' as const, parsedTransaction: transaction }
            })
          } catch (err) {
            console.error('Error parsing image file:', err)
            return [{ id, fileName: file.name, fileType: 'image' as ImportFileType, status: 'error' as const, error: 'Could not parse receipt image' }]
          }
        })
      )
      newItems.push(...imageResults.flat())
    }

    // Process CSV files
    for (const file of csvFiles) {
      const id = `${file.name}-${file.size}-${file.lastModified}`
      if (file.size > FILE_SIZE_LIMITS.RECEIPT_SCANNER) {
        newItems.push({ id, fileName: file.name, fileType: 'csv', status: 'error', error: 'CSV file too large (max 10MB)' })
        continue
      }
      try {
        const text = await file.text()
        const rows = text.split(/\r?\n/).filter(row => row.trim().length > 0)
        if (!rows.length) { newItems.push({ id, fileName: file.name, fileType: 'csv', status: 'error', error: 'CSV file is empty' }); continue }
        const headers = parseCsvLine(rows[0]).map(h => h.trim())
        const bankFormat = detectBankFormat(headers)
        const headerMapping: Record<string, string> = {}
        headers.forEach((header, index) => {
          const field = mapHeaderToField(header, bankFormat)
          if (field) headerMapping[field] = index.toString()
        })
        const parsedRows = rows.slice(1).map(row => {
          const values = parseCsvLine(row)
          const record: Record<string, string> = {}
          Object.entries(headerMapping).forEach(([field, indexStr]) => { record[field] = values[parseInt(indexStr)] ?? '' })
          return record
        })
        if (!parsedRows.length) { newItems.push({ id, fileName: file.name, fileType: 'csv', status: 'error', error: 'CSV file has no data rows' }); continue }
        parsedRows.forEach((row, index) => {
          const parsed = createParsedTransactionFromCsvRow(row, accounts, categories, sources, defaultAccountId, accountCurrency, file.name)
          if (!parsed) {
            newItems.push({ id: `${id}-${index}`, fileName: `${file.name} (row ${index + 1})`, fileType: 'csv', status: 'error', error: 'Unable to parse row.' })
          } else {
            newItems.push({ id: `${id}-${index}`, fileName: `${file.name} (row ${index + 1})`, fileType: 'csv', status: 'ready', parsedTransaction: parsed })
          }
        })
      } catch (err) {
        console.error('Error parsing CSV file:', err)
        newItems.push({ id, fileName: file.name, fileType: 'csv', status: 'error', error: 'Failed to parse CSV file' })
      }
    }

    setItems(current => [...current, ...newItems])
    setIsProcessing(false)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleImport = async () => {
    const readyItems = items.filter((item) => item.status === 'ready' && item.parsedTransaction)
    if (!readyItems.length) {
      toast.error('No ready items available to import.')
      return
    }

    setIsImporting(true)
    const updatedItems = [...items]

    for (const item of readyItems) {
      const index = updatedItems.findIndex((current) => current.id === item.id)
      if (index === -1 || !item.parsedTransaction) continue

      try {
        const result = await createTransaction(item.parsedTransaction)
        if (result.success) {
          updatedItems[index] = {
            ...item,
            status: 'imported',
          }
        } else {
          updatedItems[index] = {
            ...item,
            status: 'error',
            error: result.error || 'Failed to import transaction',
          }
        }
      } catch (error) {
        console.error('Error importing transaction:', error)
        updatedItems[index] = {
          ...item,
          status: 'error',
          error: 'Failed to import transaction',
        }
      }
    }

    setItems(updatedItems)
    setIsImporting(false)
  }

  const handleRemoveItem = (id: string) => {
    setItems((items) => items.filter((item) => item.id !== id))
  }

  const readyCount = items.filter((item) => item.status === 'ready').length
  const importedCount = items.filter((item) => item.status === 'imported').length
  const errorCount = items.filter((item) => item.status === 'error').length

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto] items-end">
        <div className="space-y-2">
          <div>
            <label className="text-sm font-medium">Default account for imports</label>
            <Select value={defaultAccountId} onValueChange={setDefaultAccountId}>
              <SelectTrigger className="h-11 w-full">
                <SelectValue placeholder="Select account" />
              </SelectTrigger>
              <SelectContent>
                {accounts.map((account) => (
                  <SelectItem key={account.id} value={account.id}>
                    {account.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <p className="text-sm text-muted-foreground">
            Choose a fallback account for imported items. CSV rows with account names will map automatically when possible.
          </p>
        </div>

        <div className="space-y-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,image/*"
            multiple
            onChange={handleFiles}
            className="hidden"
          />
          <Button onClick={() => fileInputRef.current?.click()} disabled={isProcessing} className="w-full">
            <FileText className="mr-2 h-4 w-4" />
            Select CSV / image files
          </Button>
          {isProcessing && (
            <p className="text-sm text-muted-foreground flex items-center gap-2"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Scanning all files with AI OCR…</p>
          )}
        </div>
      </div>

      <div className="rounded-lg border border-border bg-muted/50 p-4">
        <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
          <div>{readyCount} parsed</div>
          <div>{importedCount} imported</div>
          <div>{errorCount} errors</div>
        </div>
        {items.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">Select CSV files or receipt images to extract transactions automatically. Multiple screenshots are scanned in parallel using Gemini AI Vision.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {items.map((item) => (
              <div key={item.id} className={cn('rounded-lg border p-3', item.status === 'error' ? 'border-destructive/70 bg-destructive/10' : 'border-border bg-background')}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium">
                      {item.fileType === 'image' ? <ImageIcon className="h-4 w-4" /> : <FileText className="h-4 w-4" />}
                      <span>{item.fileName}</span>
                      {item.status === 'imported' && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                    </div>
                    {item.parsedTransaction ? (
                      <p className="mt-1 text-sm text-muted-foreground">
                        {item.parsedTransaction.description} • {item.parsedTransaction.amount} {item.parsedTransaction.currency}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-2">
                    {item.status === 'error' && <span className="text-xs font-medium text-destructive">Error</span>}
                    {item.error && <span className="text-xs text-muted-foreground">{item.error}</span>}
                    <Button variant="ghost" size="sm" onClick={() => handleRemoveItem(item.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button onClick={handleImport} disabled={isImporting || readyCount === 0}>
          {isImporting ? (
            <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Import selected transactions</>
          ) : (
            'Import selected transactions'
          )}
        </Button>
        <Button variant="outline" onClick={() => setItems([])} disabled={isProcessing || isImporting}>
          Clear list
        </Button>
      </div>
    </div>
  )
}
