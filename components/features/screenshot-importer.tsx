'use client'

import { useState, useRef, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { importBatch, undoImportBatch, saveUserCorrection } from '@/lib/actions/import'
import type { ParsedImportTransaction } from '@/lib/import-engine'
import {
  CheckCircle2, AlertCircle, XCircle, Loader2, ImageIcon,
  Upload, Undo2, Pencil, Check, X,
} from 'lucide-react'
import { toast } from 'sonner'
import { DEFAULT_CURRENCY } from '@/lib/format'

interface AccountOption { id: string; name: string; currency?: string }
interface CategoryOption { id: string; name: string }
interface SourceOption { id: string; name: string; icon: string }

interface ScreenshotImporterProps {
  accounts: AccountOption[]
  categories: CategoryOption[]
  sources?: SourceOption[]
}

interface ReviewItem {
  id: string
  tx: ParsedImportTransaction
  selected: boolean
  editing: boolean
  editMerchant: string
  editCategory: string
  editType: 'INCOME' | 'EXPENSE'
  editAmount: string
}

type ImportState = 'idle' | 'processing' | 'review' | 'importing' | 'done'

export function ScreenshotImporter({ accounts, categories }: ScreenshotImporterProps) {
  const [state, setState] = useState<ImportState>('idle')
  const [accountId, setAccountId] = useState(accounts[0]?.id || '')
  const [items, setItems] = useState<ReviewItem[]>([])
  const [screenshotType, setScreenshotType] = useState('')
  const [imageHash, setImageHash] = useState<string | undefined>()
  const [lastBatchId, setLastBatchId] = useState<string | undefined>()
  const [importedCount, setImportedCount] = useState(0)
  const fileRef = useRef<HTMLInputElement>(null)

  const account = accounts.find(a => a.id === accountId)
  const currency = account?.currency || DEFAULT_CURRENCY

  const processFiles = useCallback(async (files: FileList) => {
    if (!accountId) { toast.error('Select an account first'); return }
    setState('processing')

    const allItems: ReviewItem[] = []

    // Fetch existing transactions for duplicate detection
    let existingTxs: Array<{ amount: string; description: string; date: string }> = []
    try {
      const res = await fetch('/api/transactions/recent')
      if (res.ok) existingTxs = await res.json()
    } catch { /* skip dedup if fetch fails */ }

    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name} is not an image — use the CSV importer for spreadsheets`)
        continue
      }

      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onloadend = () => resolve(reader.result as string)
        reader.onerror = reject
        reader.readAsDataURL(file)
      })

      try {
        const res = await fetch('/api/ocr', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageBase64: dataUrl, mimeType: file.type, existingTransactions: existingTxs }),
        })

        if (!res.ok) { toast.error(`Failed to process ${file.name}`); continue }

        const json = await res.json()
        if (!json.success || !json.transactions?.length) {
          toast.warning(`No transactions found in ${file.name}`)
          continue
        }

        if (json.imageHash) setImageHash(json.imageHash)
        if (json.screenshotType) setScreenshotType(json.screenshotType)

        const txs: ParsedImportTransaction[] = json.transactions
        txs.forEach((tx, i) => {
          allItems.push({
            id: `${file.name}-${i}`,
            tx,
            selected: tx.route !== 'MANUAL_ENTRY',
            editing: false,
            editMerchant: tx.merchant,
            editCategory: tx.category,
            editType: tx.type === 'income' ? 'INCOME' : 'EXPENSE',
            editAmount: tx.amount.toFixed(2),
          })
        })
      } catch (err) {
        toast.error(`Error processing ${file.name}`)
        console.error(err)
      }
    }

    if (allItems.length === 0) {
      setState('idle')
      return
    }

    setItems(allItems)
    setState('review')
    if (fileRef.current) fileRef.current.value = ''
  }, [accountId])

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) processFiles(e.target.files)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    if (e.dataTransfer.files?.length) processFiles(e.dataTransfer.files)
  }

  const toggleSelect = (id: string) =>
    setItems(prev => prev.map(it => it.id === id ? { ...it, selected: !it.selected } : it))

  const startEdit = (id: string) =>
    setItems(prev => prev.map(it => it.id === id ? { ...it, editing: true } : it))

  const cancelEdit = (id: string) =>
    setItems(prev => prev.map(it => it.id === id ? {
      ...it, editing: false,
      editMerchant: it.tx.merchant,
      editCategory: it.tx.category,
      editType: it.tx.type === 'income' ? 'INCOME' : 'EXPENSE',
      editAmount: it.tx.amount.toFixed(2),
    } : it))

  const saveEdit = async (id: string) => {
    const item = items.find(it => it.id === id)
    if (!item) return
    // Save correction for learning
    await saveUserCorrection(item.tx.rawText, item.editMerchant, item.editCategory, item.editType)
    setItems(prev => prev.map(it => it.id === id ? { ...it, editing: false } : it))
  }

  const updateField = (id: string, field: keyof ReviewItem, value: string | boolean) =>
    setItems(prev => prev.map(it => it.id === id ? { ...it, [field]: value } : it))

  const handleConfirm = async () => {
    const selected = items.filter(it => it.selected)
    if (!selected.length) { toast.error('Select at least one transaction'); return }

    setState('importing')

    const payload = selected.map(it => ({
      merchant: it.editing ? it.editMerchant : it.tx.merchant,
      amount: parseFloat(it.editing ? it.editAmount : it.tx.amount.toFixed(2)),
      type: it.editType,
      date: it.tx.date,
      currency,
      accountId,
      categoryId: categories.find(c => c.name === (it.editing ? it.editCategory : it.tx.category))?.id ?? null,
      sourceId: null,
      sourceApp: it.tx.sourceApp,
      rawText: it.tx.rawText,
      confidenceScore: it.tx.confidence,
      screenshotType: it.tx.screenshotType,
      needsReview: it.tx.route === 'REVIEW_REQUIRED',
      importStatus: it.tx.status === 'refund' ? 'refund' : it.tx.status === 'pending' ? 'pending' : 'completed',
    }))

    const result = await importBatch(payload as Parameters<typeof importBatch>[0], imageHash)

    if (result.success) {
      setLastBatchId(result.batchId)
      setImportedCount(result.imported ?? 0)
      setState('done')
      toast.success(`${result.imported} transaction${result.imported !== 1 ? 's' : ''} imported`)
    } else {
      toast.error(result.error || 'Import failed')
      setState('review')
    }
  }

  const handleUndo = async () => {
    if (!lastBatchId) return
    const result = await undoImportBatch(lastBatchId)
    if (result.success) {
      toast.success(`Undone — ${result.undone} transaction${result.undone !== 1 ? 's' : ''} removed`)
      setState('idle')
      setItems([])
      setLastBatchId(undefined)
    } else {
      toast.error(result.error || 'Undo failed')
    }
  }

  const reset = () => { setState('idle'); setItems([]); setLastBatchId(undefined) }

  const selectedCount = items.filter(it => it.selected).length
  const autoCount = items.filter(it => it.tx.route === 'AUTO_IMPORT').length
  const reviewCount = items.filter(it => it.tx.route === 'REVIEW_REQUIRED').length
  const manualCount = items.filter(it => it.tx.route === 'MANUAL_ENTRY').length

  // ── Done state ──────────────────────────────────────────────────────────────
  if (state === 'done') {
    return (
      <div className="space-y-4 text-center py-6">
        <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto" />
        <div>
          <p className="text-lg font-semibold">{importedCount} transaction{importedCount !== 1 ? 's' : ''} imported</p>
          <p className="text-sm text-muted-foreground mt-1">
            {items.length - selectedCount} skipped
          </p>
        </div>
        <div className="flex justify-center gap-3">
          <Button variant="outline" onClick={handleUndo} className="gap-2">
            <Undo2 className="h-4 w-4" /> Undo Import
          </Button>
          <Button onClick={reset}>Import More</Button>
        </div>
      </div>
    )
  }

  // ── Review state ────────────────────────────────────────────────────────────
  if (state === 'review' || state === 'importing') {
    return (
      <div className="space-y-4">
        {/* Summary bar */}
        <div className="flex flex-wrap gap-2 text-sm">
          {screenshotType && (
            <Badge variant="outline" className="capitalize">{screenshotType.replace(/_/g, ' ')}</Badge>
          )}
          <Badge variant="secondary" className="gap-1">
            <CheckCircle2 className="h-3 w-3 text-emerald-500" /> {autoCount} auto
          </Badge>
          <Badge variant="secondary" className="gap-1">
            <AlertCircle className="h-3 w-3 text-amber-500" /> {reviewCount} review
          </Badge>
          {manualCount > 0 && (
            <Badge variant="secondary" className="gap-1">
              <XCircle className="h-3 w-3 text-red-500" /> {manualCount} manual
            </Badge>
          )}
        </div>

        {/* Transaction list */}
        <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
          {items.map(item => (
            <div
              key={item.id}
              className={cn(
                'rounded-lg border p-3 transition-colors',
                !item.selected && 'opacity-50',
                item.tx.route === 'REVIEW_REQUIRED' && item.selected && 'border-amber-300 bg-amber-50 dark:bg-amber-950/20',
                item.tx.route === 'MANUAL_ENTRY' && 'border-red-300 bg-red-50 dark:bg-red-950/20',
                item.tx.route === 'AUTO_IMPORT' && item.selected && 'border-emerald-200',
              )}
            >
              {item.editing ? (
                /* Edit mode */
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      value={item.editMerchant}
                      onChange={e => updateField(item.id, 'editMerchant', e.target.value)}
                      placeholder="Merchant"
                      className="h-8 text-sm"
                    />
                    <Input
                      value={item.editAmount}
                      onChange={e => updateField(item.id, 'editAmount', e.target.value)}
                      placeholder="Amount"
                      className="h-8 text-sm"
                      type="number"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Select
                      value={item.editType}
                      onValueChange={v => updateField(item.id, 'editType', v)}
                    >
                      <SelectTrigger className="h-8 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="EXPENSE">Expense</SelectItem>
                        <SelectItem value="INCOME">Income</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select
                      value={item.editCategory}
                      onValueChange={v => updateField(item.id, 'editCategory', v)}
                    >
                      <SelectTrigger className="h-8 text-sm">
                        <SelectValue placeholder="Category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(c => (
                          <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex gap-2 justify-end">
                    <Button size="sm" variant="ghost" onClick={() => cancelEdit(item.id)} className="h-7 px-2">
                      <X className="h-3.5 w-3.5" />
                    </Button>
                    <Button size="sm" onClick={() => saveEdit(item.id)} className="h-7 px-2">
                      <Check className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ) : (
                /* View mode */
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={item.selected}
                    onChange={() => toggleSelect(item.id)}
                    className="h-4 w-4 rounded"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm truncate">{item.editMerchant}</span>
                      {item.tx.route === 'REVIEW_REQUIRED' && (
                        <AlertCircle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                      )}
                      {item.tx.status === 'pending' && (
                        <Badge variant="outline" className="text-xs py-0">Pending</Badge>
                      )}
                      {item.tx.status === 'refund' && (
                        <Badge variant="outline" className="text-xs py-0 text-emerald-600">Refund</Badge>
                      )}
                    </div>
                    <div className="flex gap-3 text-xs text-muted-foreground mt-0.5">
                      <span>{item.editCategory}</span>
                      {item.tx.date && <span>{item.tx.date}</span>}
                      <span className="text-xs opacity-60">{Math.round(item.tx.confidence * 100)}% conf</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={cn(
                      'text-sm font-semibold',
                      item.editType === 'INCOME' ? 'text-emerald-600' : 'text-foreground'
                    )}>
                      {item.editType === 'INCOME' ? '+' : '-'}₹{parseFloat(item.editAmount).toLocaleString('en-IN')}
                    </span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => startEdit(item.id)}
                      className="h-7 w-7 p-0"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-2 pt-2 border-t">
          <Button
            onClick={handleConfirm}
            disabled={state === 'importing' || selectedCount === 0}
            className="gap-2"
          >
            {state === 'importing' ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Importing…</>
            ) : (
              <>Confirm Import ({selectedCount})</>
            )}
          </Button>
          <Button variant="outline" onClick={reset} disabled={state === 'importing'}>
            Cancel
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="ml-auto text-xs"
            onClick={() => setItems(prev => prev.map(it => ({ ...it, selected: true })))}
          >
            Select all
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-xs"
            onClick={() => setItems(prev => prev.map(it => ({ ...it, selected: false })))}
          >
            Deselect all
          </Button>
        </div>
      </div>
    )
  }

  // ── Idle / processing state ─────────────────────────────────────────────────
  return (
    <div className="space-y-4">
      {/* Account selector */}
      <div className="space-y-1.5">
        <label className="text-sm font-medium">Account</label>
        <Select value={accountId} onValueChange={setAccountId}>
          <SelectTrigger className="h-10">
            <SelectValue placeholder="Select account" />
          </SelectTrigger>
          <SelectContent>
            {accounts.map(a => (
              <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Drop zone */}
      <div
        onDrop={handleDrop}
        onDragOver={e => e.preventDefault()}
        onClick={() => fileRef.current?.click()}
        className={cn(
          'border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors',
          'hover:border-primary/60 hover:bg-muted/40',
          state === 'processing' && 'pointer-events-none opacity-60'
        )}
      >
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFiles}
          className="hidden"
        />
        {state === 'processing' ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm font-medium">Analyzing screenshot with AI…</p>
            <p className="text-xs text-muted-foreground">Detecting transactions, filtering noise, scoring confidence</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className="rounded-full bg-muted p-3">
              <ImageIcon className="h-6 w-6 text-muted-foreground" />
            </div>
            <div>
              <p className="text-sm font-medium">Drop payment screenshots here</p>
              <p className="text-xs text-muted-foreground mt-1">
                Paytm · PhonePe · GPay · Bank SMS · Receipts · Statements
              </p>
            </div>
            <Button size="sm" variant="outline" className="gap-2 pointer-events-none">
              <Upload className="h-3.5 w-3.5" /> Browse files
            </Button>
          </div>
        )}
      </div>

      {/* Privacy notice */}
      <p className="text-xs text-muted-foreground text-center">
        Screenshots are analyzed by AI to extract transaction data. Images are never stored — only transaction details are saved.
      </p>
    </div>
  )
}
