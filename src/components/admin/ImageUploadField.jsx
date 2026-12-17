'use client'

import React, { useRef, useState } from 'react'
import { ImagePlus, Loader2, Upload } from 'lucide-react'
import { resolveCatalogImage } from '@/lib/resolveImage'

const ImageUploadField = ({ value, onChange, onError, backendUrl, token, accent = 'red' }) => {
  const inputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')

  const focusClass = accent === 'amber' ? 'focus:border-amber-500' : 'focus:border-red-500'

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      const msg = 'Image must be 5MB or smaller'
      setUploadError(msg)
      if (onError) onError(msg)
      return
    }

    if (!backendUrl || !token) {
      const msg = 'Session or backend URL missing. Please refresh or sign in again.'
      setUploadError(msg)
      if (onError) onError(msg)
      return
    }

    setUploading(true)
    setUploadError('')
    const controller = new AbortController()
    const timeoutId = window.setTimeout(() => controller.abort(), 20_000)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch(`${backendUrl}/api/upload`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData,
        signal: controller.signal
      })
      const payload = await res.json().catch(() => null)
      if (!res.ok) {
        throw new Error(payload?.message || 'Could not upload image')
      }

      onChange(payload.url)
    } catch (err) {
      const isTimeout = err?.name === 'AbortError'
      const message = isTimeout
        ? 'Upload timed out. Check that the backend server is running.'
        : err instanceof Error
          ? err.message
          : 'Image upload failed'
      setUploadError(message)
      if (onError) {
        onError(message)
      }
    } finally {
      window.clearTimeout(timeoutId)
      setUploading(false)
    }
  }

  const previewUrl = value?.trim() ? resolveCatalogImage(value.trim(), '', '') : ''

  return (
    <div className='space-y-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-3'>
      <div className='flex flex-col gap-2 sm:flex-row sm:items-center'>
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder='Image URL (https://...) or upload from computer'
          className={`flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none ${focusClass}`}
        />

        <input
          ref={inputRef}
          type='file'
          accept='image/jpeg,image/png,image/webp,image/avif'
          onChange={handleFileChange}
          className='hidden'
        />

        <button
          type='button'
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className='inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800 disabled:opacity-60'
        >
          {uploading ? <Loader2 size={14} className='animate-spin' /> : <Upload size={14} />}
          {uploading ? 'Uploading...' : 'Upload File'}
        </button>
      </div>

      <div className='flex items-center gap-3'>
        {previewUrl ? (
          <img
            src={previewUrl}
            alt='Preview'
            className='h-12 w-16 shrink-0 rounded-lg border border-slate-200 bg-white object-cover'
            onError={(e) => {
              e.currentTarget.onerror = null
              e.currentTarget.src = '/car1.png'
            }}
          />
        ) : (
          <div className='flex h-12 w-16 shrink-0 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white text-slate-400'>
            <ImagePlus size={16} />
          </div>
        )}
        <p className='text-[11px] leading-snug text-slate-500'>
          Paste an image URL above, or click <strong>Upload File</strong> to pick an image from your computer (JPG, PNG, WebP, AVIF, max 5MB).
        </p>
      </div>
      {uploadError && (
        <p className='text-xs font-semibold text-rose-600'>{uploadError}</p>
      )}
    </div>
  )
}

export default ImageUploadField
