import { randomUUID } from 'node:crypto'
import { put } from '@vercel/blob'
import { NextResponse } from 'next/server'
import { requireRole } from '@/src/server/auth'

const MAX_PHOTO_BYTES = 2 * 1024 * 1024
const EXTENSION_BY_TYPE: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

export async function POST(request: Request) {
  let user: Awaited<ReturnType<typeof requireRole>>
  try {
    user = await requireRole('farmer', 'staff', 'owner')
  } catch {
    return NextResponse.json({ error: 'Sign in to upload a photo.' }, { status: 401 })
  }

  try {
    const formData = await request.formData()
    const candidate = formData.get('photo')

    if (!(candidate instanceof File)) {
      return NextResponse.json({ error: 'Choose a photo to upload.' }, { status: 400 })
    }
    const extension = EXTENSION_BY_TYPE[candidate.type]
    if (!extension) {
      return NextResponse.json(
        { error: 'Photos must be JPEG, PNG, or WebP.' },
        { status: 415 }
      )
    }
    if (candidate.size === 0 || candidate.size > MAX_PHOTO_BYTES) {
      return NextResponse.json({ error: 'Photos must be 2 MB or smaller.' }, { status: 413 })
    }

    const blob = await put(
      `produce/${user.storeId}/${user.user.id}/${randomUUID()}.${extension}`,
      candidate,
      { access: 'public', addRandomSuffix: true }
    )

    // Blob URLs are public: anyone who knows the URL can view the produce photo.
    return NextResponse.json({ url: blob.url }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Photo upload failed.' }, { status: 500 })
  }
}
