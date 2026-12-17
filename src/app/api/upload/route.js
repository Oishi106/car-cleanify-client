import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { mkdir, writeFile } from 'fs/promises'
import path from 'path'
import { authOptions } from '@/lib/auth'

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB

const MIME_TO_EXT = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/avif': '.avif'
}

const ALLOWED_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif'])

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ message: 'Authentication required' }, { status: 401 })
    }
    if (session.user.role !== 'admin') {
      return NextResponse.json({ message: 'Admin access required' }, { status: 403 })
    }

    const formData = await request.formData()
    const file = formData.get('file')

    if (!file || typeof file === 'string') {
      return NextResponse.json({ message: 'Please select an image file to upload' }, { status: 400 })
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ message: 'Image must be 5MB or smaller' }, { status: 400 })
    }

    const rawName = typeof file.name === 'string' ? file.name : 'upload.png'
    const extFromName = path.extname(rawName).toLowerCase()
    const ext = ALLOWED_EXTS.has(extFromName)
      ? extFromName
      : MIME_TO_EXT[file.type] || ''

    if (!ext || (file.type && !MIME_TO_EXT[file.type])) {
      return NextResponse.json(
        { message: 'Unsupported image format. Use JPG, PNG, WebP, or AVIF.' },
        { status: 400 }
      )
    }

    const baseName = path
      .basename(rawName, extFromName)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 48) || 'image'

    const filename = `${Date.now()}-${baseName}${ext}`
    const uploadDir = path.join(process.cwd(), '.uploads')
    await mkdir(uploadDir, { recursive: true })

    const buffer = Buffer.from(await file.arrayBuffer())
    await writeFile(path.join(uploadDir, filename), buffer)

    return NextResponse.json({
      url: `/api/uploads/${filename}`
    })
  } catch (err) {
    console.error('Upload error:', err)
    return NextResponse.json({ message: 'Image upload failed' }, { status: 500 })
  }
}
