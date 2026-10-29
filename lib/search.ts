/**
 * Search input is passed to PostgREST's ilike filter. Stripping LIKE wildcards
 * keeps a user from turning a literal search into a broad pattern, and the
 * length cap keeps the query small.
 */
export function sanitiseSearch(value: string): string {
  return value.replace(/[%_\\]/g, '').trim().slice(0, 80)
}
