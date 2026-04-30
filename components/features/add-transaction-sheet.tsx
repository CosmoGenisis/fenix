'use client'

import { TransactionForm } from './transaction-form'
import { MultiFileImporter } from './multi-file-importer'
import { ScreenshotImporter } from './screenshot-importer'
import { FormDialog } from './form-dialog'
import { Button } from '@/components/ui/button'
import { Plus, FileText, ImageIcon } from 'lucide-react'

interface AddTransactionSheetProps {
	accounts: Array<{
		id: string
		name: string
		currency?: string
		additionalCurrencies?: Array<{ currency: string; balance: string }>
	}>
	categories: Array<{ id: string; name: string }>
	sources?: Array<{ id: string; name: string; icon: string }>
}

export function AddTransactionSheet({
	accounts,
	categories,
	sources = [],
}: AddTransactionSheetProps) {
	return (
		<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
			<FormDialog
				title="Import from Screenshots"
				description="Upload payment screenshots from Paytm, PhonePe, GPay, bank SMS, or receipts. AI extracts all transactions automatically."
				triggerLabel="Import Screenshots"
				trigger={
					<Button variant="outline" className="shadow-sm hover:shadow-md transition-all duration-200">
						<ImageIcon className="mr-2 h-4 w-4" />
						Import Screenshots
					</Button>
				}
				maxWidth="xl"
			>
				{() => (
					<ScreenshotImporter
						accounts={accounts}
						categories={categories}
						sources={sources}
					/>
				)}
			</FormDialog>

			<FormDialog
				title="Import CSV Files"
				description="Upload multiple CSV files to automatically parse transaction data."
				triggerLabel="Import CSV"
				trigger={
					<Button className="bg-secondary hover:bg-secondary/90 text-secondary-foreground shadow-sm hover:shadow-md transition-all duration-200">
						<FileText className="mr-2 h-4 w-4" />
						Import CSV
					</Button>
				}
				maxWidth="xl"
			>
				{() => (
					<MultiFileImporter
						accounts={accounts}
						categories={categories}
						sources={sources}
					/>
				)}
			</FormDialog>

			<FormDialog
				title="Add Transaction"
				description="Create a new income or expense transaction"
				triggerLabel="Add Transaction"
				trigger={
					<Button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm hover:shadow-md transition-all duration-200">
						<Plus className="mr-2 h-4 w-4" />
						Add Transaction
					</Button>
				}
				maxWidth="lg"
			>
				{(onSuccess) => (
					<div className="mt-6">
						<TransactionForm
							accounts={accounts}
							categories={categories}
							sources={sources}
							onSuccess={onSuccess}
						/>
					</div>
				)}
			</FormDialog>
		</div>
	)
}
