'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { FileText, ImageIcon, Calendar, CheckCircle, XCircle, AlertCircle } from 'lucide-react'
import { formatDateFull } from '@/lib/format'

interface ImportRecord {
	id: string
	fileName: string
	fileType: 'CSV' | 'IMAGE'
	totalTransactions: number
	successfulTransactions: number
	failedTransactions: number
	importedAt: Date
}

export default function ImportsPage() {
	const imports: ImportRecord[] = []
	const isLoading = false

	const getFileTypeIcon = (fileType: string) => {
		switch (fileType) {
			case 'CSV':
				return <FileText className="h-4 w-4" />
			case 'IMAGE':
				return <ImageIcon className="h-4 w-4" />
			default:
				return <FileText className="h-4 w-4" />
		}
	}

	const getStatusBadge = (successful: number, failed: number) => {
		if (failed === 0) {
			return <Badge variant="default" className="bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />Complete</Badge>
		} else if (successful === 0) {
			return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Failed</Badge>
		} else {
			return <Badge variant="secondary"><AlertCircle className="h-3 w-3 mr-1" />Partial</Badge>
		}
	}

	if (isLoading) {
		return (
			<div className="flex items-center justify-center h-64">
				<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
			</div>
		)
	}

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold tracking-tight">Import History</h1>
					<p className="text-muted-foreground">
						View and manage your transaction import history
					</p>
				</div>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Import Records</CardTitle>
					<CardDescription>
						Track all your CSV and image imports with their success rates
					</CardDescription>
				</CardHeader>
				<CardContent>
					{imports.length === 0 ? (
						<div className="text-center py-12">
							<FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
							<h3 className="text-lg font-medium mb-2">No imports yet</h3>
							<p className="text-muted-foreground mb-4">
								Your import history will appear here once you start importing transactions.
							</p>
							<Button variant="outline">
								<FileText className="mr-2 h-4 w-4" />
								Start Importing
							</Button>
						</div>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>File</TableHead>
									<TableHead>Type</TableHead>
									<TableHead>Transactions</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>Imported</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{imports.map((importRecord) => (
									<TableRow key={importRecord.id}>
										<TableCell>
											<div className="flex items-center gap-2">
												{getFileTypeIcon(importRecord.fileType)}
												<span className="font-medium">{importRecord.fileName}</span>
											</div>
										</TableCell>
										<TableCell>
											<Badge variant="outline">{importRecord.fileType}</Badge>
										</TableCell>
										<TableCell>
											<div className="text-sm">
												<div className="flex gap-4">
													<span className="text-green-600">{importRecord.successfulTransactions} successful</span>
													{importRecord.failedTransactions > 0 && (
														<span className="text-red-600">{importRecord.failedTransactions} failed</span>
													)}
												</div>
												<div className="text-muted-foreground">
													{importRecord.totalTransactions} total
												</div>
											</div>
										</TableCell>
										<TableCell>
											{getStatusBadge(importRecord.successfulTransactions, importRecord.failedTransactions)}
										</TableCell>
										<TableCell>
											<div className="flex items-center gap-2 text-sm text-muted-foreground">
												<Calendar className="h-4 w-4" />
												{formatDateFull(importRecord.importedAt)}
											</div>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					)}
				</CardContent>
			</Card>
		</div>
	)
}