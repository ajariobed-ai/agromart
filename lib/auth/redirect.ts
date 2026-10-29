/**
 * Only allow same-site absolute paths as post-auth destinations. This blocks
 * open redirects such as `//evil.example` or `https://evil.example`.
 */
export function safeNextPath(
  value: string | null | undefined,
  fallback = '/app'
): string {
  if (!value) return fallback
  if (!value.startsWith('/')) return fallback
  if (value.startsWith('//')) return fallback
  if (value.includes('\\')) return fallback

  // Reject control characters and whitespace-only paths.
  if (/[\u0000-\u001f\u007f]/.test(value)) return fallback

  return value
}

/** Used by forms and pages to read a single search param. */
export function firstParam(
  value: string | string[] | undefined
): string {
  if (Array.isArray(value)) return value[0] ?? ''
  return value ?? ''
}
