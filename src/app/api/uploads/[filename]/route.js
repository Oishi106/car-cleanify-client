import { NextResponse } from 'next/server'
import { readFile } from 'fs/promises'
import path from 'path'

const CONTENT_TYPES = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif'
}

const readUploadBuffer = async (filename) => {
  const candidates = [
    path.join(process.cwd(), '.uploads', filename),
    path.join(process.cwd(), 'public', 'uploads', filename)
  ]

  for (const filePath of candidates) {
    try {
      return await readFile(filePath)
    } catch {
      // Try next storage location
    }
  }

  return null
}

export async function GET(_request, context) {
  try {
    const params = await context.params
    const rawFilename = params?.filename || ''

    if (!/^[a-zA-Z0-9._-]+$/.test(rawFilename)) {
      return NextResponse.json({ message: 'Invalid filename' }, { status: 400 })
    }

    const ext = path.extname(rawFilename).toLowerCase()
    const contentType = CONTENT_TYPES[ext]
    if (!contentType) {
      return NextResponse.json({ message: 'Unsupported file type' }, { status: 400 })
    }

    const data = await readUploadBuffer(rawFilename)
    if (!data) {
      return NextResponse.json({ message: 'Image not found' }, { status: 404 })
    }

    return new NextResponse(data, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable'
      }
    })
  } catch {
    return NextResponse.json({ message: 'Image not found' }, { status: 404 })
  }
}
