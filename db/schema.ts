import { pgTable, uuid, text, decimal, timestamp, pgEnum, boolean, integer } from 'drizzle-orm/pg-core'

export const accountTypeEnum = pgEnum('account_type', ['CURRENT', 'SAVINGS', 'CASH', 'INVESTMENT'])
export const transactionTypeEnum = pgEnum('transaction_type', ['INCOME', 'EXPENSE', 'TRANSFER'])
export const recurrenceFrequencyEnum = pgEnum('recurrence_frequency', ['MONTHLY', 'YEARLY', 'WEEKLY', 'DAILY'])
export const assetTypeEnum = pgEnum('asset_type', ['STOCK', 'CRYPTO'])
export const investmentTransactionTypeEnum = pgEnum('investment_transaction_type', ['BUY', 'SELL'])

export const accounts = pgTable('accounts', {
	id: uuid('id').defaultRandom().primaryKey(),
	name: text('name').notNull(),
	type: accountTypeEnum('type').notNull(),
	balance: decimal('balance', { precision: 19, scale: 4 }).notNull().default('0'),
	color: text('color').notNull(),
	currency: text('currency').notNull().default('USD'), // Primary/default currency - matches DEFAULT_CURRENCY in lib/currency.ts
	cardImage: text('card_image'), // Optional card background image
	clerkUserId: text('clerk_user_id').notNull(), // Clerk user ID
})

export const accountCurrencies = pgTable('account_currencies', {
	id: uuid('id').defaultRandom().primaryKey(),
	accountId: uuid('account_id').notNull().references(() => accounts.id, { onDelete: 'cascade' }),
	currency: text('currency').notNull(),
	balance: decimal('balance', { precision: 19, scale: 4 }).notNull().default('0'),
	clerkUserId: text('clerk_user_id').notNull(), // Clerk user ID
})

export const categories = pgTable('categories', {
	id: uuid('id').defaultRandom().primaryKey(),
	name: text('name').notNull(),
	icon: text('icon').notNull(),
	clerkUserId: text('clerk_user_id').notNull(), // Clerk user ID
})

export const sources = pgTable('sources', {
	id: uuid('id').defaultRandom().primaryKey(),
	name: text('name').notNull(),
	icon: text('icon').notNull(),
	clerkUserId: text('clerk_user_id').notNull(), // Clerk user ID
})

export const transactionStatusEnum = pgEnum('transaction_status', ['completed', 'pending', 'failed', 'refund'])

export const transactions = pgTable('transactions', {
	id: uuid('id').defaultRandom().primaryKey(),
	amount: decimal('amount', { precision: 19, scale: 4 }).notNull(),
	description: text('description').notNull(),
	date: timestamp('date').notNull().defaultNow(),
	accountId: uuid('account_id').notNull().references(() => accounts.id, { onDelete: 'cascade' }),
	toAccountId: uuid('to_account_id').references(() => accounts.id, { onDelete: 'set null' }),
	categoryId: uuid('category_id').references(() => categories.id, { onDelete: 'set null' }),
	type: transactionTypeEnum('type').notNull(),
	currency: text('currency').notNull().default('USD'),
	sourceId: uuid('source_id').references(() => sources.id, { onDelete: 'set null' }),
	isRecurrent: boolean('is_recurrent').notNull().default(false),
	recurrenceFrequency: recurrenceFrequencyEnum('recurrence_frequency'),
	parentRecurringTransactionId: uuid('parent_recurring_transaction_id'),
	receiptImage: text('receipt_image'),
	clerkUserId: text('clerk_user_id').notNull(),
	// Import engine fields
	sourceApp: text('source_app'),
	importBatchId: uuid('import_batch_id'),
	rawText: text('raw_text'),
	confidenceScore: decimal('confidence_score', { precision: 3, scale: 2 }),
	screenshotType: text('screenshot_type'),
	needsReview: boolean('needs_review').default(false),
	importStatus: transactionStatusEnum('import_status').default('completed'),
	isDuplicate: boolean('is_duplicate').default(false),
})

export const goals = pgTable('goals', {
	id: uuid('id').defaultRandom().primaryKey(),
	title: text('title').notNull(),
	description: text('description'),
	targetAmount: decimal('target_amount', { precision: 19, scale: 4 }).notNull(),
	currentAmount: decimal('current_amount', { precision: 19, scale: 4 }).notNull().default('0'),
	currency: text('currency').notNull().default('USD'), // Matches DEFAULT_CURRENCY in lib/currency.ts
	targetDate: timestamp('target_date'),
	accountId: uuid('account_id').references(() => accounts.id, { onDelete: 'set null' }),
	icon: text('icon').notNull().default('Target'),
	color: text('color').notNull().default('#8B5CF6'), // Default purple color
	clerkUserId: text('clerk_user_id').notNull(), // Clerk user ID
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

export const holdings = pgTable('holdings', {
	id: uuid('id').defaultRandom().primaryKey(),
	accountId: uuid('account_id').notNull().references(() => accounts.id, { onDelete: 'cascade' }),
	symbol: text('symbol').notNull(),
	assetType: assetTypeEnum('asset_type').notNull(),
	quantity: decimal('quantity', { precision: 19, scale: 8 }).notNull().default('0'),
	averagePurchasePrice: decimal('average_purchase_price', { precision: 19, scale: 4 }).notNull().default('0'),
	currentPrice: decimal('current_price', { precision: 19, scale: 4 }).notNull().default('0'),
	currency: text('currency').notNull().default('USD'),
	clerkUserId: text('clerk_user_id').notNull(), // Clerk user ID
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

export const users = pgTable('users', {
	id: uuid('id').defaultRandom().primaryKey(),
	clerkUserId: text('clerk_user_id').notNull().unique(), // Clerk's user ID (primary identifier)
	email: text('email').notNull().unique(), // Synced from Clerk
	name: text('name'), // Synced from Clerk, optional
	avatar: text('avatar'), // Synced from Clerk, optional
	baseCurrency: text('base_currency').notNull().default('USD'), // Custom app preference
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

export const importTypeEnum = pgEnum('import_type', ['CSV', 'IMAGE'])

export const imports = pgTable('imports', {
	id: uuid('id').defaultRandom().primaryKey(),
	fileName: text('file_name').notNull(),
	fileType: importTypeEnum('file_type').notNull(),
	totalTransactions: decimal('total_transactions', { precision: 10, scale: 0 }).notNull().default('0'),
	successfulTransactions: decimal('successful_transactions', { precision: 10, scale: 0 }).notNull().default('0'),
	failedTransactions: decimal('failed_transactions', { precision: 10, scale: 0 }).notNull().default('0'),
	importedAt: timestamp('imported_at').notNull().defaultNow(),
	clerkUserId: text('clerk_user_id').notNull(), // Clerk user ID
})

export const investmentTransactions = pgTable('investment_transactions', {
	id: uuid('id').defaultRandom().primaryKey(),
	accountId: uuid('account_id').notNull().references(() => accounts.id, { onDelete: 'cascade' }),
	holdingId: uuid('holding_id').references(() => holdings.id, { onDelete: 'set null' }),
	type: investmentTransactionTypeEnum('type').notNull(), // BUY or SELL
	symbol: text('symbol').notNull(),
	quantity: decimal('quantity', { precision: 19, scale: 8 }).notNull(),
	price: decimal('price', { precision: 19, scale: 4 }).notNull(),
	date: timestamp('date').notNull().defaultNow(),
	currency: text('currency').notNull().default('USD'),
	clerkUserId: text('clerk_user_id').notNull(), // Clerk user ID
	createdAt: timestamp('created_at').notNull().defaultNow(),
})

export const reminders = pgTable('reminders', {
	id: uuid('id').defaultRandom().primaryKey(),
	title: text('title').notNull(),
	description: text('description'),
    email: text('email'),
	notifyAt: timestamp('notify_at').notNull(),
	clerkUserId: text('clerk_user_id').notNull(), // Clerk user ID
	createdAt: timestamp('created_at').notNull().defaultNow(),
})

export const importSessions = pgTable('import_sessions', {
	id: uuid('id').defaultRandom().primaryKey(),
	clerkUserId: text('clerk_user_id').notNull(),
	uploadedAt: timestamp('uploaded_at').notNull().defaultNow(),
	screenshotType: text('screenshot_type'),
	sourceApp: text('source_app'),
	totalFound: integer('total_found').notNull().default(0),
	totalImported: integer('total_imported').notNull().default(0),
	totalSkipped: integer('total_skipped').notNull().default(0),
	totalDuplicates: integer('total_duplicates').notNull().default(0),
	userConfirmedAt: timestamp('user_confirmed_at'),
	undoneAt: timestamp('undone_at'),
	rawImageHash: text('raw_image_hash'),
})

export const userCorrections = pgTable('user_corrections', {
	id: uuid('id').defaultRandom().primaryKey(),
	clerkUserId: text('clerk_user_id').notNull(),
	rawText: text('raw_text'),
	correctedMerchant: text('corrected_merchant'),
	correctedCategory: text('corrected_category'),
	correctedType: text('corrected_type'),
	createdAt: timestamp('created_at').notNull().defaultNow(),
})
