'use client'

import { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Bot, MessageSquare, TrendingUp, Sparkles, Clock, Filter, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface AIActivity {
	id: string
	type: 'chat' | 'analysis' | 'categorization' | 'insight' | 'comparison'
	title: string
	description: string
	timestamp: Date
	status: 'success' | 'processing' | 'error'
	metadata?: {
		transactionsProcessed?: number
		categoriesAssigned?: number
		insightsGenerated?: number
	}
}

// Mock data - in production, this would come from your database
const mockActivities: AIActivity[] = [
	{
		id: '1',
		type: 'chat',
		title: 'Financial Advice Query',
		description: 'User asked about budgeting strategies for reducing monthly expenses',
		timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 mins ago
		status: 'success',
	},
	{
		id: '2',
		type: 'categorization',
		title: 'Auto-Categorized Transactions',
		description: 'Automatically categorized 15 new transactions using AI',
		timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
		status: 'success',
		metadata: {
			transactionsProcessed: 15,
			categoriesAssigned: 8,
		},
	},
	{
		id: '3',
		type: 'analysis',
		title: 'Spending Pattern Analysis',
		description: 'Analyzed spending patterns across all categories for the past month',
		timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5), // 5 hours ago
		status: 'success',
		metadata: {
			insightsGenerated: 3,
		},
	},
	{
		id: '4',
		type: 'comparison',
		title: 'Period Comparison',
		description: 'Compared current month spending vs previous month',
		timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
		status: 'success',
	},
	{
		id: '5',
		type: 'insight',
		title: 'Savings Opportunity Detected',
		description: 'AI identified potential savings in subscription expenses',
		timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2), // 2 days ago
		status: 'success',
		metadata: {
			insightsGenerated: 1,
		},
	},
	{
		id: '6',
		type: 'chat',
		title: 'Investment Advice Query',
		description: 'User asked about portfolio diversification strategies',
		timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3), // 3 days ago
		status: 'success',
	},
]

const activityTypeConfig = {
	chat: {
		icon: MessageSquare,
		color: 'text-blue-500',
		bgColor: 'bg-blue-50',
		label: 'Chat',
	},
	analysis: {
		icon: TrendingUp,
		color: 'text-purple-500',
		bgColor: 'bg-purple-50',
		label: 'Analysis',
	},
	categorization: {
		icon: Sparkles,
		color: 'text-amber-500',
		bgColor: 'bg-amber-50',
		label: 'Categorization',
	},
	insight: {
		icon: Bot,
		color: 'text-emerald-500',
		bgColor: 'bg-emerald-50',
		label: 'Insight',
	},
	comparison: {
		icon: TrendingUp,
		color: 'text-indigo-500',
		bgColor: 'bg-indigo-50',
		label: 'Comparison',
	},
}

export function AIActivityHistory() {
	const [activities] = useState<AIActivity[]>(mockActivities)
	const [searchQuery, setSearchQuery] = useState('')
	const [filterType, setFilterType] = useState<string>('all')

	const filteredActivities = useMemo(() => {
		let filtered = activities

		if (filterType !== 'all') {
			filtered = filtered.filter((activity) => activity.type === filterType)
		}

		if (searchQuery) {
			filtered = filtered.filter(
				(activity) =>
					activity.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
					activity.description.toLowerCase().includes(searchQuery.toLowerCase())
			)
		}

		return filtered
	}, [searchQuery, filterType, activities])

	const formatTimestamp = (date: Date) => {
		const now = new Date()
		const diffMs = now.getTime() - date.getTime()
		const diffMins = Math.floor(diffMs / 60000)
		const diffHours = Math.floor(diffMs / 3600000)
		const diffDays = Math.floor(diffMs / 86400000)

		if (diffMins < 60) {
			return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`
		} else if (diffHours < 24) {
			return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`
		} else if (diffDays < 7) {
			return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`
		} else {
			return date.toLocaleDateString()
		}
	}

	return (
		<div className="space-y-6">
			{/* Filters */}
			<Card>
				<CardContent className="pt-6">
					<div className="flex flex-col sm:flex-row gap-4">
						<div className="flex-1 relative">
							<Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
							<Input
								placeholder="Search activities..."
								value={searchQuery}
								onChange={(e) => setSearchQuery(e.target.value)}
								className="pl-9"
							/>
						</div>
						<div className="flex items-center gap-2">
							<Filter className="h-4 w-4 text-muted-foreground" />
							<Select value={filterType} onValueChange={setFilterType}>
								<SelectTrigger className="w-[180px]">
									<SelectValue placeholder="Filter by type" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="all">All Activities</SelectItem>
									<SelectItem value="chat">Chat</SelectItem>
									<SelectItem value="analysis">Analysis</SelectItem>
									<SelectItem value="categorization">Categorization</SelectItem>
									<SelectItem value="insight">Insights</SelectItem>
									<SelectItem value="comparison">Comparison</SelectItem>
								</SelectContent>
							</Select>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Activity Stats */}
			<div className="grid gap-4 md:grid-cols-3">
				<Card>
					<CardHeader className="pb-3">
						<CardTitle className="text-sm font-medium text-muted-foreground">
							Total Activities
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{activities.length}</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="pb-3">
						<CardTitle className="text-sm font-medium text-muted-foreground">
							Transactions Processed
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">
							{activities.reduce(
								(sum, a) => sum + (a.metadata?.transactionsProcessed || 0),
								0
							)}
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="pb-3">
						<CardTitle className="text-sm font-medium text-muted-foreground">
							Insights Generated
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">
							{activities.reduce((sum, a) => sum + (a.metadata?.insightsGenerated || 0), 0)}
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Activity Timeline */}
			<Card>
				<CardHeader>
					<CardTitle>Activity Timeline</CardTitle>
				</CardHeader>
				<CardContent>
					{filteredActivities.length === 0 ? (
						<div className="text-center py-12">
							<Bot className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
							<h3 className="text-lg font-semibold mb-2">No activities found</h3>
							<p className="text-sm text-muted-foreground">
								Try adjusting your filters or search query
							</p>
						</div>
					) : (
						<div className="space-y-4">
							{filteredActivities.map((activity) => {
								const config = activityTypeConfig[activity.type]
								const Icon = config.icon

								return (
									<div
										key={activity.id}
										className="flex gap-4 p-4 rounded-lg border hover:bg-accent/50 transition-colors"
									>
										<div
											className={`flex-shrink-0 h-12 w-12 rounded-full ${config.bgColor} flex items-center justify-center`}
										>
											<Icon className={`h-6 w-6 ${config.color}`} />
										</div>

										<div className="flex-1 min-w-0">
											<div className="flex items-start justify-between gap-2 mb-1">
												<h3 className="font-semibold text-sm">{activity.title}</h3>
												<Badge
													variant={
														activity.status === 'success'
															? 'default'
															: activity.status === 'processing'
															? 'secondary'
															: 'destructive'
													}
													className="flex-shrink-0"
												>
													{config.label}
												</Badge>
											</div>

											<p className="text-sm text-muted-foreground mb-2">
												{activity.description}
											</p>

											<div className="flex items-center gap-4 text-xs text-muted-foreground">
												<div className="flex items-center gap-1">
													<Clock className="h-3 w-3" />
													{formatTimestamp(activity.timestamp)}
												</div>

												{activity.metadata && (
													<>
														{activity.metadata.transactionsProcessed && (
															<div>
																{activity.metadata.transactionsProcessed} transactions
															</div>
														)}
														{activity.metadata.categoriesAssigned && (
															<div>
																{activity.metadata.categoriesAssigned} categories
															</div>
														)}
														{activity.metadata.insightsGenerated && (
															<div>
																{activity.metadata.insightsGenerated} insights
															</div>
														)}
													</>
												)}
											</div>
										</div>
									</div>
								)
							})}
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	)
}
