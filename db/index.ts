import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

type Database = PostgresJsDatabase<typeof schema>

let database: Database | undefined

function createDatabase(): Database {
  const databaseUrl = process.env.DATABASE_URL
  if (!databaseUrl) {
    throw new Error(
      'DATABASE_URL is not configured. Add it to .env.local to use account-backed Fenix features, or open /demo for the sample-data demo.',
    )
  }

  const client = postgres(databaseUrl, {
    max: 10,
    idle_timeout: 20,
    connect_timeout: 30,
    ssl: 'require',
    prepare: false,
    ...(process.platform === 'win32' && { family: 6 }),
  })

  return drizzle(client, { schema })
}

function getDatabase(): Database {
  database ??= createDatabase()
  return database
}

/**
 * Lazily create the database client so importing server modules during a
 * build, or opening the public sample-data demo, does not require credentials.
 * The first real database operation still fails clearly if DATABASE_URL is absent.
 */
export const db = new Proxy({} as Database, {
  get(_target, property, receiver) {
    const instance = getDatabase()
    const value = Reflect.get(instance, property, receiver)
    return typeof value === 'function' ? value.bind(instance) : value
  },
})
