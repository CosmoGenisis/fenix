import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

if (!process.env.DATABASE_URL) {
	throw new Error('DATABASE_URL environment variable is not set')
}

// Create postgres client with connection pooling for Supabase
const client = postgres(process.env.DATABASE_URL, {
	max: 10, // Maximum number of connections
	idle_timeout: 20, // Close idle connections after 20 seconds
	connect_timeout: 30, // Connection timeout in seconds
	ssl: 'require', // Supabase requires SSL
	prepare: false, // Disable prepared statements for better compatibility
	// Force IPv6 if available
	...(process.platform === 'win32' && { family: 6 }),
})

// Initialize Drizzle ORM with Supabase PostgreSQL database
export const db = drizzle(client, { schema })

