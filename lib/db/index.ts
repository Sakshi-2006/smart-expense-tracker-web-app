import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from '@/lib/db/schema'

const globalForDb = globalThis as unknown as { pool?: Pool }

// Reused across hot reloads so development does not open a new Neon connection pool on every edit.
export const pool = globalForDb.pool ?? new Pool({ connectionString: process.env.DATABASE_URL })
globalForDb.pool = pool

export const db = drizzle(pool, { schema })
