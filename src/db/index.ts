import 'server-only'

import { drizzle } from 'drizzle-orm/neon-http'
import { neon } from '@neondatabase/serverless'
import * as schema from './schema'

type Database = ReturnType<typeof drizzle>

let database: Database | undefined

function getDatabase(): Database {
  if (database) return database

  const databaseUrl = process.env.DATABASE_URL
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is required for server-side database access. Add it to the deployment environment.')
  }

  database = drizzle({ client: neon(databaseUrl), schema })
  return database
}

// Defer database setup until a query runs. Next.js inspects route modules during
// builds, when runtime-only secrets and database URLs may not be configured.
export const db = new Proxy({} as Database, {
  get(_target, property) {
    const value = Reflect.get(getDatabase(), property)
    return typeof value === 'function' ? value.bind(getDatabase()) : value
  },
})

const MAX_ATTEMPTS = 3
const INITIAL_RETRY_DELAY_MS = 500

function isTransientDatabaseError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false

  const candidate = error as { code?: unknown; message?: unknown; cause?: unknown }
  const code = typeof candidate.code === 'string' ? candidate.code : ''
  const message = typeof candidate.message === 'string' ? candidate.message : ''
  const causeCode =
    candidate.cause && typeof candidate.cause === 'object' &&
    'code' in candidate.cause && typeof candidate.cause.code === 'string'
      ? candidate.cause.code
      : ''

  return (
    [
      '08000',
      '08003',
      '08006',
      '57P01',
      '57P03',
      'ECONNRESET',
      'ECONNREFUSED',
      'ETIMEDOUT',
      'EPIPE',
    ].includes(code) ||
    [
      '08000',
      '08003',
      '08006',
      '57P01',
      '57P03',
      'ECONNRESET',
      'ECONNREFUSED',
      'ETIMEDOUT',
      'EPIPE',
    ].includes(causeCode) ||
    /fetch failed|timed? ?out|compute.{0,20}(start|wake)|connection.{0,20}(closed|reset)|temporarily unavailable/i.test(
      message
    )
  )
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds))
}

/** Retries only transient connectivity failures; constraint and validation errors pass through. */
export async function withDatabaseRetry<T>(operation: () => Promise<T>): Promise<T> {
  let lastError: unknown

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    try {
      return await operation()
    } catch (error) {
      lastError = error
      if (attempt === MAX_ATTEMPTS || !isTransientDatabaseError(error)) throw error
      await delay(INITIAL_RETRY_DELAY_MS * 2 ** (attempt - 1))
    }
  }

  throw lastError
}
