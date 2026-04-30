export const currencies = [
	// Major / Most Used
	{ code: 'USD', name: 'US Dollar', symbol: '$' },
	{ code: 'EUR', name: 'Euro', symbol: '€' },
	{ code: 'GBP', name: 'British Pound', symbol: '£' },
	{ code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
	{ code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
	{ code: 'INR', name: 'Indian Rupee', symbol: '₹' },
	{ code: 'CAD', name: 'Canadian Dollar', symbol: 'CA$' },
	{ code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
	{ code: 'CHF', name: 'Swiss Franc', symbol: 'Fr' },
	{ code: 'HKD', name: 'Hong Kong Dollar', symbol: 'HK$' },
	{ code: 'SGD', name: 'Singapore Dollar', symbol: 'S$' },
	{ code: 'NZD', name: 'New Zealand Dollar', symbol: 'NZ$' },
	// Europe
	{ code: 'SEK', name: 'Swedish Krona', symbol: 'kr' },
	{ code: 'NOK', name: 'Norwegian Krone', symbol: 'kr' },
	{ code: 'DKK', name: 'Danish Krone', symbol: 'kr' },
	{ code: 'PLN', name: 'Polish Zloty', symbol: 'zł' },
	{ code: 'CZK', name: 'Czech Koruna', symbol: 'Kč' },
	{ code: 'HUF', name: 'Hungarian Forint', symbol: 'Ft' },
	{ code: 'RON', name: 'Romanian Leu', symbol: 'lei' },
	{ code: 'BGN', name: 'Bulgarian Lev', symbol: 'лв' },
	{ code: 'HRK', name: 'Croatian Kuna', symbol: 'kn' },
	{ code: 'ISK', name: 'Icelandic Króna', symbol: 'kr' },
	{ code: 'TRY', name: 'Turkish Lira', symbol: '₺' },
	{ code: 'RUB', name: 'Russian Ruble', symbol: '₽' },
	{ code: 'UAH', name: 'Ukrainian Hryvnia', symbol: '₴' },
	// Asia
	{ code: 'KRW', name: 'South Korean Won', symbol: '₩' },
	{ code: 'TWD', name: 'Taiwan Dollar', symbol: 'NT$' },
	{ code: 'THB', name: 'Thai Baht', symbol: '฿' },
	{ code: 'MYR', name: 'Malaysian Ringgit', symbol: 'RM' },
	{ code: 'IDR', name: 'Indonesian Rupiah', symbol: 'Rp' },
	{ code: 'PHP', name: 'Philippine Peso', symbol: '₱' },
	{ code: 'VND', name: 'Vietnamese Dong', symbol: '₫' },
	{ code: 'BDT', name: 'Bangladeshi Taka', symbol: '৳' },
	{ code: 'PKR', name: 'Pakistani Rupee', symbol: '₨' },
	{ code: 'LKR', name: 'Sri Lankan Rupee', symbol: 'Rs' },
	{ code: 'NPR', name: 'Nepalese Rupee', symbol: 'Rs' },
	{ code: 'MMK', name: 'Myanmar Kyat', symbol: 'K' },
	{ code: 'KHR', name: 'Cambodian Riel', symbol: '៛' },
	// Middle East & Africa
	{ code: 'AED', name: 'UAE Dirham', symbol: 'د.إ' },
	{ code: 'SAR', name: 'Saudi Riyal', symbol: '﷼' },
	{ code: 'QAR', name: 'Qatari Riyal', symbol: '﷼' },
	{ code: 'KWD', name: 'Kuwaiti Dinar', symbol: 'د.ك' },
	{ code: 'BHD', name: 'Bahraini Dinar', symbol: '.د.ب' },
	{ code: 'OMR', name: 'Omani Rial', symbol: '﷼' },
	{ code: 'ILS', name: 'Israeli Shekel', symbol: '₪' },
	{ code: 'EGP', name: 'Egyptian Pound', symbol: '£' },
	{ code: 'ZAR', name: 'South African Rand', symbol: 'R' },
	{ code: 'NGN', name: 'Nigerian Naira', symbol: '₦' },
	{ code: 'KES', name: 'Kenyan Shilling', symbol: 'KSh' },
	{ code: 'GHS', name: 'Ghanaian Cedi', symbol: '₵' },
	{ code: 'MAD', name: 'Moroccan Dirham', symbol: 'د.م.' },
	{ code: 'TZS', name: 'Tanzanian Shilling', symbol: 'TSh' },
	// Americas
	{ code: 'MXN', name: 'Mexican Peso', symbol: 'MX$' },
	{ code: 'BRL', name: 'Brazilian Real', symbol: 'R$' },
	{ code: 'ARS', name: 'Argentine Peso', symbol: '$' },
	{ code: 'CLP', name: 'Chilean Peso', symbol: '$' },
	{ code: 'COP', name: 'Colombian Peso', symbol: '$' },
	{ code: 'PEN', name: 'Peruvian Sol', symbol: 'S/' },
	{ code: 'UYU', name: 'Uruguayan Peso', symbol: '$U' },
	{ code: 'BOB', name: 'Bolivian Boliviano', symbol: 'Bs.' },
] as const

export type CurrencyCode = typeof currencies[number]['code']

export const DEFAULT_CURRENCY: CurrencyCode = 'USD'

// Currencies that use postfix symbols (symbol comes after the number)
const postfixCurrencies = ['SEK', 'NOK', 'DKK', 'PLN', 'CZK', 'HUF', 'RON', 'BGN', 'HRK', 'ISK']

export function getDefaultCurrency(): CurrencyCode {
	return DEFAULT_CURRENCY
}

export function getCurrencySymbol(currencyCode: string): string {
	const currency = currencies.find((c) => c.code === currencyCode)
	return currency?.symbol || currencyCode
}

export function formatCurrency(
	amount: number | string,
	currencyCode: string = DEFAULT_CURRENCY,
	options?: {
		minimumFractionDigits?: number
		maximumFractionDigits?: number
	}
): string {
	const amountNum = typeof amount === 'string' ? parseFloat(amount) : amount
	const symbol = getCurrencySymbol(currencyCode)
	const isPostfix = postfixCurrencies.includes(currencyCode)

	const formattedAmount = amountNum.toLocaleString('en-US', {
		minimumFractionDigits: options?.minimumFractionDigits ?? 2,
		maximumFractionDigits: options?.maximumFractionDigits ?? 2,
	})

	return isPostfix ? `${formattedAmount} ${symbol}` : `${symbol}${formattedAmount}`
}

export function getCurrencyByCode(code: string) {
	const found = currencies.find((c) => c.code === code)
	return found || currencies.find((c) => c.code === DEFAULT_CURRENCY) || currencies[0]
}
