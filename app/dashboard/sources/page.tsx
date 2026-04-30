import { Suspense } from 'react'
export const dynamic = 'force-dynamic'
import { Card, CardContent } from '@/components/ui/card'
import { getSourcesWithTransactions } from '@/lib/data/sources'
import { SourceForm } from '@/components/features/source-form'
import { SourceTransactionList } from '@/components/features/source-transaction-list'
import { Briefcase } from 'lucide-react'
import { getUserBaseCurrency } from '@/lib/actions/user'

async function SourcesList() {
	const [sources, baseCurrency] = await Promise.all([
		getSourcesWithTransactions(),
		getUserBaseCurrency(),
	])

	if (sources.length === 0) {
		return (
			<Card className="border-dashed">
				<CardContent className="py-16 text-center">
					<div className="mx-auto h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-4">
						<Briefcase className="h-6 w-6 text-muted-foreground" />
					</div>
					<h3 className="text-lg font-semibold mb-2">No sources yet</h3>
					<p className="text-sm text-muted-foreground">Create your first income source to get started!</p>
				</CardContent>
			</Card>
		)
	}

	return (
		<div className="space-y-4">
			{sources.map(source => (
				<SourceTransactionList
					key={source.id}
					source={source}
					baseCurrency={baseCurrency}
				/>
			))}
		</div>
	)
}

export default async function SourcesPage() {
	return (
		<div className="p-4 sm:p-6 lg:p-8 pt-16 sm:pt-6 lg:pt-8 space-y-6">
			<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
				<div>
					<h1 className="text-3xl font-bold mb-2">Sources</h1>
					<p className="text-muted-foreground">All transactions grouped by income source</p>
				</div>
				<SourceForm />
			</div>

			<Suspense
				fallback={
					<div className="space-y-4">
						{[1, 2, 3].map(i => (
							<Card key={i} className="animate-pulse">
								<CardContent className="p-4 h-24" />
							</Card>
						))}
					</div>
				}
			>
				<SourcesList />
			</Suspense>
		</div>
	)
}
