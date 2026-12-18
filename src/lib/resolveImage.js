const verifiedAutomotivePool = [
  'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1507136566006-cfc505b114fc?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1489824904134-891ab64532f1?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1493238792000-8113da705763?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1517524206127-48bbd363f3d7?auto=format&fit=crop&w=1200&q=85'
]

const namedImageOverrides = {
  'premium car shampoo': verifiedAutomotivePool[0],
  'microfiber cleaning towel': verifiedAutomotivePool[5],
  'tire shine spray': verifiedAutomotivePool[5],
  'interior dashboard polish': verifiedAutomotivePool[2],
  'portable vacuum cleaner': verifiedAutomotivePool[7],
  'foam wash gun': verifiedAutomotivePool[1],
  'leather seat cleaner': verifiedAutomotivePool[2],
  'car glass cleaner': verifiedAutomotivePool[8],
  'premium car wax': verifiedAutomotivePool[4],
  'basic exterior wash': verifiedAutomotivePool[1],
  'interior vacuum cleaning': verifiedAutomotivePool[2],
  'premium full wash': verifiedAutomotivePool[0],
  'engine bay cleaning': verifiedAutomotivePool[7],
  'ceramic coating': verifiedAutomotivePool[3],
  'wax polish service': verifiedAutomotivePool[4],
  'seat shampoo cleaning': verifiedAutomotivePool[2],
  'leather seat care': verifiedAutomotivePool[2],
  'headlight restoration': verifiedAutomotivePool[4],
  'undercarriage wash': verifiedAutomotivePool[5],
  'express car wash': verifiedAutomotivePool[1],
  'suv deep cleaning': verifiedAutomotivePool[9],
  'truck wash service': verifiedAutomotivePool[6],
  'motorbike detailing': verifiedAutomotivePool[8],
  'interior sanitization': verifiedAutomotivePool[2],
  'waterless car wash': verifiedAutomotivePool[1],
  'paint protection film': verifiedAutomotivePool[3],
  'convertible roof cleaning': verifiedAutomotivePool[6],
  'luxury car detailing': verifiedAutomotivePool[3],
  'monthly cleaning subscription': verifiedAutomotivePool[0]
}

const hashName = (name = '') => {
  let hash = 0
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) % verifiedAutomotivePool.length
  }
  return Math.abs(hash)
}

export const resolveCatalogImage = (imageUrl, itemName = '', fallback = '/car1.png') => {
  const trimmed = typeof imageUrl === 'string' ? imageUrl.trim() : ''
  const backendUrl = (process.env.NEXT_PUBLIC_BACKEND_URL || '').trim().replace(/\/+$/, '')
  const isLocalBackend = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(backendUrl)
  const localUploadMatch = trimmed.match(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/uploads\/.+)$/i)

  if (localUploadMatch) {
    if (backendUrl) {
      return `${backendUrl}${localUploadMatch[3]}`
    }
    if (isLocalBackend) {
      return trimmed
    }
  }

  if (trimmed.startsWith('/uploads/') && backendUrl) {
    return `${backendUrl}${trimmed}`
  }

  const isLocalImageUrl = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//i.test(trimmed)
  const isBrokenOrLocal = !trimmed || trimmed.includes('i.ibb.co') || (isLocalImageUrl && !isLocalBackend)

  if (!isBrokenOrLocal) {
    return trimmed
  }

  const key = String(itemName || '').trim().toLowerCase()
  if (key && namedImageOverrides[key]) {
    return namedImageOverrides[key]
  }

  if (key) {
    return verifiedAutomotivePool[hashName(key)]
  }

  return fallback
}
