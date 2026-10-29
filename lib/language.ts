export type Language = 'en' | 'pidgin'

export const LANGUAGE_COOKIE = 'agromart_lang'

export function normalizeLanguage(value: string | null | undefined): Language {
  return value === 'pidgin' ? 'pidgin' : 'en'
}
