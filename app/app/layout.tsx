import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import AppShell from '@/components/app/AppShell'
import RoleRecovery from '@/components/app/RoleRecovery'
import SetupNotice from '@/components/app/SetupNotice'
import { getCurrentProfile, getCurrentUser, isUserRole } from '@/lib/auth/session'
import { isNeonAuthConfigured } from '@/src/server/auth'

export const metadata: Metadata = {
  title: 'Dashboard — Argomart',
}

// Every page in this segment depends on the signed-in session.
export const dynamic = 'force-dynamic'

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  if (!isNeonAuthConfigured() || !process.env.DATABASE_URL) {
    return <SetupNotice compact />
  }

  const user = await getCurrentUser()

  if (!user) {
    redirect('/login?next=/app')
  }

  const profile = await getCurrentProfile()

  if (!profile || !profile.full_name.trim()) {
    redirect('/complete-profile')
  }

  if (!isUserRole(profile.role)) {
    return <RoleRecovery />
  }

  return (
    <AppShell
      fullName={profile.full_name}
      email={profile.email ?? user.email ?? null}
      role={profile.role}
    >
      {children}
    </AppShell>
  )
}
