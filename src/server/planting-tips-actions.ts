'use server'

import { randomUUID } from 'node:crypto'
import { cookies } from 'next/headers'
import { requireProfile } from '@/lib/auth/session'
import {
  PLANTING_TIPS_DISMISSED_COOKIE,
  PLANTING_TIPS_LOGIN_COOKIE,
} from '@/lib/planting-tips-session'

const cookieOptions = {
  path: '/',
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  httpOnly: true,
}

export async function dismissPlantingTips(): Promise<void> {
  const { profile } = await requireProfile('/app')
  if (profile.role !== 'farmer') return

  const cookieStore = await cookies()
  const marker = cookieStore.get(PLANTING_TIPS_LOGIN_COOKIE)?.value ?? randomUUID()
  if (!cookieStore.get(PLANTING_TIPS_LOGIN_COOKIE)) {
    cookieStore.set(PLANTING_TIPS_LOGIN_COOKIE, marker, cookieOptions)
  }
  cookieStore.set(PLANTING_TIPS_DISMISSED_COOKIE, marker, cookieOptions)
}
