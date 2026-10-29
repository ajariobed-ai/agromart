'use client'

import { useState } from 'react'
import { inputClass } from '@/components/ui/Field'

export default function ListingPhotoField() {
  const [photoUrl, setPhotoUrl] = useState('')
  const [status, setStatus] = useState('')
  const [uploading, setUploading] = useState(false)

  async function upload(file?: File) {
    if (!file) return
    setUploading(true)
    setStatus('Uploading photo…')
    try {
      const formData = new FormData()
      formData.set('photo', file)
      const response = await fetch('/api/listings/photos', { method: 'POST', body: formData })
      const result = (await response.json()) as { url?: string; error?: string }
      if (!response.ok || !result.url) throw new Error(result.error || 'Photo upload failed.')
      setPhotoUrl(result.url)
      setStatus('Photo uploaded. Blob URLs are public to anyone who has the link.')
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Photo upload failed.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div>
      <label htmlFor="photo" className="block text-sm font-semibold text-gray-900">
        Produce photo <span className="font-normal text-gray-500">(optional)</span>
      </label>
      <input
        id="photo"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={uploading}
        onChange={(event) => void upload(event.target.files?.[0])}
        className={inputClass()}
      />
      <input type="hidden" name="photoUrl" value={photoUrl} />
      <p aria-live="polite" className="mt-2 text-xs text-gray-500">
        {status || 'JPEG, PNG or WebP, up to 2 MB.'}
      </p>
      {photoUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photoUrl} alt="Selected produce" className="mt-3 h-32 w-32 rounded-xl object-cover" />
      )}
    </div>
  )
}
