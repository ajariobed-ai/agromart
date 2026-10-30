import { cookies } from 'next/headers'
import { LANGUAGE_COOKIE, normalizeLanguage } from '@/lib/language'
import { isNeonAuthConfigured } from '@/src/server/auth'
import PolicyDocument from './PolicyDocument'
import PolicySite from './PolicySite'
import type { PolicyId } from './policy-copy'

export default async function PolicyRoute({ policy }: { policy: PolicyId }) {
  const cookieStore = await cookies()
  const initialLanguage = normalizeLanguage(cookieStore.get(LANGUAGE_COOKIE)?.value)

  return (
    <PolicySite initialLanguage={initialLanguage} authConfigured={isNeonAuthConfigured()}>
      <PolicyDocument policy={policy} />
    </PolicySite>
  )
}
