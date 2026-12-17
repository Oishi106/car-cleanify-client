'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { Search, ShoppingBag } from 'lucide-react'
import { useCart } from '@/context/CartContext'
import { resolveCatalogImage } from '@/lib/resolveImage'

const fallbackImage = '/car1.png'

const formatPrice = (value) => {
  if (value === null || value === undefined || value === '') {
    return 'Contact for price'
  }
  if (typeof value === 'number') {
    return `৳${value.toLocaleString()}`
  }
  const numericValue = Number(value)
  return Number.isFinite(numericValue)
    ? `৳${numericValue.toLocaleString()}`
    : String(value)
}

const toNumericPrice = (value) => {
  if (typeof value === 'number') return value
  if (typeof value === 'string') {
    const numericValue = Number(value)
    return Number.isFinite(numericValue) ? numericValue : null
  }
  return null
}

const normalizeCategory = (category) => {
  if (!category) return 'All Products'
  if (typeof category === 'string') return category
  return category.name || category.title || 'All Products'
}

const normalizeProduct = (item) => {
  const rawEffective = item.discountPrice > 0 ? item.discountPrice : item.price
  return {
    id: item._id || item.id || item.slug || item.name,
    mongoId: item._id || item.id,
    name: item.name || item.title || 'Untitled product',
    priceLabel: formatPrice(rawEffective),
    originalPriceLabel: item.discountPrice > 0 && item.discountPrice < item.price ? formatPrice(item.price) : '',
    priceValue: toNumericPrice(rawEffective),
    category: normalizeCategory(item.category),
    description: item.description || 'Product details are available from our team.',
    image: resolveCatalogImage(item.image, item.name, fallbackImage),
    badge: item.badge || (item.isFeatured ? 'Featured' : ''),
    rating: item.rating,
    reviews: item.numReviews,
    isFeatured: Boolean(item.isFeatured),
  }
}

const extractProducts = (data) => {
  const candidates = [
    data?.products,
    data?.shopProducts,
    data?.items,
    data?.data,
    Array.isArray(data) ? data : null,
  ]
  return candidates.find((value) => Array.isArray(value)) || []
}

const ShopPage = () => {
  const {
    cartCount,
    cartTotal,
    setDrawerOpen,
    recentlyAddedId,
    addToCart
  } = useCart()

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeCategory, setActiveCategory] = useState('All Products')
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState('featured')

  const backendUrl = useMemo(() => {
    const value = process.env.NEXT_PUBLIC_BACKEND_URL
    return value ? value.replace(/\/$/, '') : ''
  }, [])

  useEffect(() => {
    const fetchShopProducts = async () => {
      try {
        if (!backendUrl) {
          throw new Error('NEXT_PUBLIC_BACKEND_URL is not configured')
        }

        const response = await fetch(`${backendUrl}/api/shop?limit=50`)
        if (!response.ok) {
          throw new Error('Failed to load shop products')
        }

        const payload = await response.json()
        const rawProducts = extractProducts(payload)
        setProducts(rawProducts.map(normalizeProduct))
        setError('')
      } catch (err) {
        console.error('Failed to fetch shop products:', err)
        setError('We could not load the shop items right now. Please try again later.')
      } finally {
        setLoading(false)
      }
    }

    fetchShopProducts()
  }, [backendUrl])

  const categories = useMemo(() => {
    const uniqueCategories = Array.from(
      new Set(products.map((product) => product.category).filter(Boolean))
    )
    return ['All Products', ...uniqueCategories]
  }, [products])

  const filteredProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()
    const base = products.filter((product) => {
      const matchesCat = activeCategory === 'All Products' || product.category === activeCategory
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query)
      return matchesCat && matchesSearch
    })

    if (sortBy === 'price-asc') {
      return [...base].sort((a, b) => (a.priceValue || 0) - (b.priceValue || 0))
    }
    if (sortBy === 'price-desc') {
      return [...base].sort((a, b) => (b.priceValue || 0) - (a.priceValue || 0))
    }
    if (sortBy === 'rating') {
      return [...base].sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0))
    }
    return [...base].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured))
  }, [products, activeCategory, searchTerm, sortBy])

  return (
    <>
      {/* ── Hero Section ───────────────────────────── */}
      <div
        className='relative flex min-h-[62vh] w-full items-center pt-24 pb-14'
        style={{
          backgroundImage: 'url(/hero.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div className='absolute inset-0 bg-black/55' />
        <div className='relative z-10 mx-auto w-full max-w-7xl px-6'>
          <div className='max-w-2xl'>
            <span className='mb-4 inline-flex rounded-full bg-red-500 px-4 py-1 text-xs font-bold uppercase tracking-[0.2em] text-white'>
              CarCare Store
            </span>

            <h1 className='mb-5 text-5xl font-bold leading-tight text-white lg:text-6xl'>
              Car Care Shop
            </h1>

            <div className='mb-5 h-1 w-20 bg-red-500' />

            <p className='mb-8 text-lg leading-relaxed text-gray-200'>
              Studio-grade detailing shampoos, microfiber towels, ceramic kits, and accessories saved directly to your account cart.
            </p>

            <div className='flex flex-wrap gap-3'>
              <a
                href='#shop-catalog'
                className='inline-flex items-center justify-center rounded-full bg-red-500 px-7 py-3 text-sm font-semibold text-white transition hover:bg-red-600'
              >
                Browse Products
              </a>
              <Link
                href='/services'
                className='inline-flex items-center justify-center rounded-full border border-white/25 bg-black/35 px-7 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-slate-900'
              >
                Explore Services
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ── Categories + Cart Bar ───────────────────── */}
      <section id='shop-catalog' className='border-b border-slate-200 bg-white/90 backdrop-blur-xl'>
        <div className='max-w-7xl mx-auto px-6 py-6'>
          <div className='flex items-center justify-between flex-wrap gap-4 mb-5'>
            <div>
              <p className='text-sm font-semibold uppercase tracking-[0.25em] text-red-500 mb-1'>
                Product Categories
              </p>
              <h2 className='text-2xl font-bold text-slate-900'>
                Explore Our Collection
              </h2>
            </div>

            <div className='flex flex-wrap items-center gap-3'>
              <div className='relative'>
                <Search size={16} className='absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400' />
                <input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder='Search products...'
                  className='rounded-full border border-slate-200 bg-slate-50 py-2 pl-9 pr-4 text-sm text-slate-900 outline-none focus:border-red-500 focus:bg-white'
                />
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className='rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 outline-none focus:border-red-500'
              >
                <option value='featured'>Sort: Featured</option>
                <option value='price-asc'>Price: Low to High</option>
                <option value='price-desc'>Price: High to Low</option>
                <option value='rating'>Top Rated</option>
              </select>
            </div>
          </div>

          <div className='mb-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3'>
            <div className='rounded-3xl border border-slate-200 bg-white px-5 py-4 shadow-sm'>
              <p className='text-sm font-semibold uppercase tracking-[0.2em] text-red-500'>
                Cart Status
              </p>
              <div className='mt-2 flex items-end justify-between gap-4'>
                <div>
                  <p className='text-3xl font-black text-slate-900'>{cartCount}</p>
                  <p className='text-sm text-slate-500'>items saved in account</p>
                </div>
                <div className='text-right'>
                  <p className='text-sm text-slate-500'>Estimated total</p>
                  <p className='text-xl font-bold text-slate-900'>
                    {cartTotal > 0 ? `৳${cartTotal.toLocaleString()}` : '৳0'}
                  </p>
                </div>
              </div>
            </div>

            <div className='rounded-3xl border border-slate-200 bg-white px-5 py-4 shadow-sm md:col-span-1 xl:col-span-2 flex flex-col justify-between'>
              <p className='text-sm font-semibold uppercase tracking-[0.2em] text-red-500'>
                Checkout & Bag
              </p>
              <div className='mt-2 flex flex-wrap items-center justify-between gap-3'>
                <p className='text-sm text-slate-600'>
                  Items added to your cart are synced to MongoDB so they stay saved across sessions.
                </p>
                <button
                  type='button'
                  onClick={() => setDrawerOpen(true)}
                  className='inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-500'
                >
                  <ShoppingBag size={16} />
                  Open Cart ({cartCount})
                </button>
              </div>
            </div>
          </div>

          <div className='overflow-x-auto scrollbar-hide'>
            <div className='flex gap-3 min-w-max pb-1'>
              {categories.map((category) => (
                <button
                  key={category}
                  type='button'
                  onClick={() => setActiveCategory(category)}
                  className={`group relative overflow-hidden rounded-2xl px-5 py-2.5 text-sm font-semibold transition-all duration-300 ${
                    activeCategory === category
                      ? 'bg-slate-950 text-white shadow-lg shadow-slate-900/20'
                      : 'bg-slate-100 text-slate-700 hover:bg-red-50 hover:text-red-500'
                  }`}
                >
                  <span className='relative z-10'>{category}</span>
                  {activeCategory === category && (
                    <span className='absolute inset-0 bg-gradient-to-r from-red-500 to-orange-500 opacity-90' />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Products Section (4-Column Desktop Grid) ─────────────────────── */}
      <section className='py-20 bg-gradient-to-b from-slate-50 via-white to-slate-100'>
        <div className='max-w-7xl mx-auto px-6'>
          {loading ? (
            <div className='grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
              {[...Array(8)].map((_, index) => (
                <div
                  key={index}
                  className='overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm'
                >
                  <div className='h-56 w-full animate-pulse bg-slate-200' />
                  <div className='p-5 space-y-4'>
                    <div className='h-4 w-20 rounded-full bg-slate-200' />
                    <div className='h-6 w-3/4 rounded-xl bg-slate-200' />
                    <div className='space-y-2'>
                      <div className='h-3.5 w-full rounded bg-slate-200' />
                      <div className='h-3.5 w-5/6 rounded bg-slate-200' />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className='rounded-[32px] border border-rose-200 bg-rose-50 p-10 text-center'>
              <h3 className='text-2xl font-bold text-rose-600 mb-3'>Something went wrong</h3>
              <p className='text-rose-500'>{error}</p>
            </div>
          ) : (
            <div className='grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
              {filteredProducts.map((product) => (
                <article
                  key={product.id}
                  className='group relative flex flex-col overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl'
                >
                  <div className='relative h-56 overflow-hidden bg-slate-100'>
                    <img
                      src={product.image || fallbackImage}
                      alt={product.name}
                      className='h-full w-full object-cover transition duration-700 group-hover:scale-105'
                      onError={(e) => {
                        e.currentTarget.src = fallbackImage
                      }}
                    />
                    <div className='absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent' />

                    <div className='absolute left-3.5 top-3.5'>
                      <span className='rounded-full bg-white/95 backdrop-blur-md px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-900 shadow'>
                        {product.badge || product.category}
                      </span>
                    </div>

                    <div className='absolute bottom-3.5 right-3.5 rounded-xl bg-white/95 backdrop-blur-md px-3 py-1.5 shadow text-right'>
                      <p className='text-lg font-black text-slate-900'>{product.priceLabel}</p>
                      {product.originalPriceLabel && (
                        <p className='text-[11px] text-slate-400 line-through'>{product.originalPriceLabel}</p>
                      )}
                    </div>
                  </div>

                  <div className='flex flex-1 flex-col p-5'>
                    <div className='mb-2 flex items-center justify-between gap-2'>
                      <span className='truncate text-[11px] font-bold uppercase tracking-[0.15em] text-red-500'>
                        {product.category}
                      </span>
                      {product.rating ? (
                        <div className='flex items-center gap-1 text-xs font-semibold text-amber-500'>
                          <span>★</span>
                          <span>{Number(product.rating).toFixed(1)}</span>
                        </div>
                      ) : null}
                    </div>

                    <h2 className='mb-2 text-lg font-black leading-snug text-slate-900 transition group-hover:text-red-500'>
                      {product.name}
                    </h2>

                    <p className='mb-5 line-clamp-2 text-xs text-slate-600 leading-relaxed'>
                      {product.description}
                    </p>

                    <div className='mt-auto flex gap-2'>
                      <button
                        type='button'
                        onClick={() => addToCart(product, false)}
                        className='inline-flex flex-1 items-center justify-center rounded-full bg-slate-950 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-red-500'
                      >
                        {recentlyAddedId === String(product.mongoId || product.id) ? 'Added ✓' : 'Add to Cart'}
                      </button>

                      <button
                        type='button'
                        onClick={() => addToCart(product, true)}
                        className='inline-flex items-center justify-center rounded-full border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-red-500 hover:text-red-500'
                      >
                        Buy Now
                      </button>
                    </div>
                  </div>
                </article>
              ))}

              {filteredProducts.length === 0 && (
                <div className='col-span-full rounded-[32px] border border-dashed border-slate-300 bg-white p-16 text-center'>
                  <h3 className='text-2xl font-bold text-slate-800 mb-3'>No Products Found</h3>
                  <p className='text-slate-500'>Try clearing your search or selecting another category.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ── Sleek Light 2026 Support Banner ──────────────────────────── */}
      <section className='border-t border-slate-200 bg-slate-50 py-14'>
        <div className='mx-auto max-w-7xl px-6'>
          <div className='relative overflow-hidden rounded-[32px] border border-slate-200 bg-linear-to-br from-white via-slate-50 to-red-50/70 p-8 shadow-sm md:p-10'>
            <div className='flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center'>
              <div className='max-w-xl space-y-3'>
                <span className='inline-flex items-center rounded-full bg-red-50 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-red-600'>
                  Expert Support
                </span>
                <h2 className='text-2xl font-black tracking-tight text-slate-950 sm:text-3xl'>
                  Need help choosing the right car care product?
                </h2>
                <p className='text-sm leading-relaxed text-slate-600 sm:text-base'>
                  Our detailing specialists can recommend the ideal shampoo, wax, or protection kit for your vehicle finish.
                </p>
              </div>

              <div className='flex flex-wrap items-center gap-3'>
                <Link
                  href='/contact'
                  className='inline-flex items-center justify-center rounded-full bg-linear-to-r from-red-600 to-orange-500 px-7 py-3.5 text-sm font-bold text-white shadow-md shadow-red-500/20 transition hover:opacity-95'
                >
                  Contact Experts
                </Link>
                <Link
                  href='/services'
                  className='inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-7 py-3.5 text-sm font-semibold text-slate-800 transition hover:border-slate-900'
                >
                  Explore Services
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default ShopPage
