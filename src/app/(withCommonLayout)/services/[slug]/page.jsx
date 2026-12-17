'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Clock,
  Lock,
  ShieldCheck,
  Sparkles,
  Star
} from 'lucide-react'
import { resolveCatalogImage } from '@/lib/resolveImage'

const fallbackServiceImage =
  'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=1400&q=85'

const ServiceDetailsPage = () => {
  const params = useParams()
  const slug = Array.isArray(params?.slug) ? params.slug[0] : params?.slug
  const { data: session, status: sessionStatus } = useSession()

  const [service, setService] = useState(null)
  const [relatedServices, setRelatedServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [reviewLoading, setReviewLoading] = useState(false)
  const [reviewMessage, setReviewMessage] = useState('')
  const [reviewError, setReviewError] = useState('')

  const backendUrl = useMemo(() => {
    const value = process.env.NEXT_PUBLIC_BACKEND_URL
    return value ? value.replace(/\/$/, '') : ''
  }, [])

  const fetchServiceData = useCallback(async () => {
    if (!slug) return

    setLoading(true)
    setError('')

    try {
      if (!backendUrl) {
        throw new Error('Backend URL is not configured')
      }

      const [detailRes, listRes] = await Promise.all([
        fetch(`${backendUrl}/api/products/${encodeURIComponent(slug)}`),
        fetch(`${backendUrl}/api/products?limit=4`)
      ])

      if (!detailRes.ok) {
        const errPayload = await detailRes.json().catch(() => null)
        throw new Error(errPayload?.message || 'Service not found')
      }

      const detailData = await detailRes.json()
      const currentService = detailData?.product || detailData
      setService(currentService)

      if (listRes.ok) {
        const listData = await listRes.json()
        const others = (listData?.products || []).filter(
          (item) => item._id !== currentService?._id
        )
        setRelatedServices(others.slice(0, 3))
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load service')
    } finally {
      setLoading(false)
    }
  }, [backendUrl, slug])

  useEffect(() => {
    fetchServiceData()
  }, [fetchServiceData])

  const handleReviewSubmit = async (event) => {
    event.preventDefault()
    if (!service?._id || !session?.user?.accessToken) return

    setReviewLoading(true)
    setReviewError('')
    setReviewMessage('')

    try {
      const response = await fetch(`${backendUrl}/api/products/${service._id}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.user.accessToken}`
        },
        body: JSON.stringify({ rating: Number(rating), comment: comment.trim() })
      })

      const payload = await response.json().catch(() => null)
      if (!response.ok) {
        throw new Error(payload?.message || 'Could not submit review')
      }

      setReviewMessage('Thank you! Your verified review has been published.')
      setComment('')
      setRating(5)
      await fetchServiceData()
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Failed to post review')
    } finally {
      setReviewLoading(false)
    }
  }

  if (loading) {
    return (
      <div className='min-h-screen bg-slate-50'>
        <div className='bg-slate-950 pb-16 pt-32'>
          <div className='mx-auto max-w-7xl px-6'>
            <div className='h-8 w-40 animate-pulse rounded-full bg-white/10' />
            <div className='mt-5 h-12 w-2/3 animate-pulse rounded-2xl bg-white/10' />
          </div>
        </div>
        <div className='mx-auto grid max-w-7xl gap-8 px-6 py-14 lg:grid-cols-2'>
          <div className='h-[420px] animate-pulse rounded-[32px] bg-slate-200' />
          <div className='space-y-4'>
            <div className='h-10 w-1/2 animate-pulse rounded-2xl bg-slate-200' />
            <div className='h-28 w-full animate-pulse rounded-2xl bg-slate-200' />
            <div className='h-14 w-52 animate-pulse rounded-full bg-slate-200' />
          </div>
        </div>
      </div>
    )
  }

  if (error || !service) {
    return (
      <div className='min-h-screen bg-slate-50'>
        <div className='bg-slate-950 pb-16 pt-28' />
        <section className='flex items-center justify-center px-6 py-20'>
          <div className='max-w-lg rounded-[32px] border border-slate-200 bg-white p-10 text-center shadow-xl shadow-slate-200/60'>
            <span className='inline-flex rounded-full bg-red-50 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.25em] text-red-600'>
              Service Unavailable
            </span>
            <h1 className='mt-5 text-3xl font-black text-slate-950'>We couldn&apos;t find that service</h1>
            <p className='mt-3 text-sm leading-relaxed text-slate-600'>
              {error || 'This detailing package may have been updated or moved.'}
            </p>
            <div className='mt-8 flex flex-wrap justify-center gap-3'>
              <Link
                href='/services'
                className='rounded-full bg-red-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-600'
              >
                Browse All Services
              </Link>
              <Link
                href='/services/booking'
                className='rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-800 transition hover:border-slate-900'
              >
                Book Custom Wash
              </Link>
            </div>
          </div>
        </section>
      </div>
    )
  }

  const effectivePrice = service.discountPrice > 0 ? service.discountPrice : service.price
  const hasDiscount = service.discountPrice > 0 && service.discountPrice < service.price
  const servicePath = service.slug || service._id
  const reviews = Array.isArray(service.reviews) ? service.reviews : []

  return (
    <div className='min-h-screen bg-slate-50 text-slate-900'>
      {/* Signature Full-Bleed Hero Section */}
      <div
        className='relative flex min-h-[70vh] w-full items-center pt-24 pb-16'
        style={{
          backgroundImage: `url(${resolveCatalogImage(service.image, service.name, '/servicehero.png')})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div className='absolute inset-0 bg-black/50' />
        <div className='relative z-10 mx-auto w-full max-w-7xl px-6'>
          <Link
            href='/services'
            className='mb-6 inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/35 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white backdrop-blur-md transition hover:bg-white hover:text-slate-950'
          >
            <ArrowLeft size={15} />
            Back to Services
          </Link>

          <div className='max-w-2xl'>
            <div className='mb-4 flex flex-wrap items-center gap-2.5'>
              {service.popular && (
                <span className='inline-flex items-center gap-1.5 rounded-full bg-red-500 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white'>
                  <Sparkles size={13} />
                  Most Popular
                </span>
              )}
              {service.category?.name && (
                <span className='rounded-full border border-white/25 bg-black/35 px-3.5 py-1 text-xs font-semibold text-white backdrop-blur-md'>
                  {service.category.name}
                </span>
              )}
            </div>

            <h1 className='mb-6 text-5xl font-bold leading-tight text-white lg:text-7xl'>
              {service.name}
            </h1>
            <div className='mb-6 h-1 w-20 bg-red-500' />
            <p className='text-xl leading-relaxed text-gray-200'>
              {service.description}
            </p>
          </div>
        </div>
      </div>

      {/* Main Bright 2026 Bento Showcase */}
      <section className='py-14'>
        <div className='mx-auto grid max-w-7xl items-start gap-10 px-6 lg:grid-cols-[1.05fr_0.95fr]'>
          {/* Image Card */}
          <div className='overflow-hidden rounded-[32px] border border-slate-200 bg-white p-3 shadow-xl shadow-slate-200/70'>
            <div className='relative h-[360px] w-full overflow-hidden rounded-[24px] sm:h-[440px]'>
              <img
                src={resolveCatalogImage(service.image, service.name, fallbackServiceImage)}
                alt={service.name}
                className='h-full w-full object-cover'
                onError={(e) => {
                  e.currentTarget.onerror = null
                  e.currentTarget.src = fallbackServiceImage
                }}
              />
              <div className='absolute inset-0 bg-linear-to-t from-slate-950/75 via-transparent to-transparent' />

              <div className='absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-white/25 bg-white/90 p-4 text-slate-950 shadow-lg backdrop-blur-xl'>
                <div>
                  <p className='text-[11px] font-bold uppercase tracking-[0.22em] text-slate-500'>Package Rate</p>
                  <div className='mt-1 flex items-baseline gap-2.5'>
                    <span className='text-3xl font-black text-slate-950'>
                      ৳{Number(effectivePrice || 0).toLocaleString()}
                    </span>
                    {hasDiscount && (
                      <span className='text-sm text-slate-400 line-through'>
                        ৳{Number(service.price).toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>
                <div className='flex items-center gap-4 text-sm font-semibold text-slate-700'>
                  <span className='inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5'>
                    <Clock size={15} className='text-red-500' />
                    {service.duration || '45 mins'}
                  </span>
                  <span className='inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-amber-800'>
                    <Star size={15} className='fill-amber-400 text-amber-400' />
                    {service.rating || '5.0'} ({service.numReviews || reviews.length})
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Features + Booking Card */}
          <div className='space-y-6'>
            <div className='rounded-[32px] border border-slate-200 bg-white p-7 shadow-sm'>
              <p className='text-xs font-bold uppercase tracking-[0.25em] text-red-500'>
                What&apos;s Included
              </p>
              <h2 className='mt-2 text-2xl font-black text-slate-950'>Service Checklist</h2>

              {Array.isArray(service.features) && service.features.length > 0 ? (
                <div className='mt-5 grid gap-3 sm:grid-cols-2'>
                  {service.features.map((feature) => (
                    <div
                      key={feature}
                      className='flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800'
                    >
                      <CheckCircle2 size={18} className='shrink-0 text-emerald-500' />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className='mt-3 text-sm text-slate-600'>
                  Complete multi-stage cleaning and inspection handled by certified CarCleanify specialists.
                </p>
              )}

              <div className='mt-7 flex flex-wrap items-center gap-3'>
                <Link
                  href={`/services/booking?service=${encodeURIComponent(servicePath)}`}
                  className='inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-linear-to-r from-red-600 to-orange-500 px-7 py-4 text-sm font-bold text-white shadow-lg shadow-red-500/25 transition hover:-translate-y-0.5 hover:from-red-500 hover:to-orange-400'
                >
                  <CalendarClock size={18} />
                  Book This Service
                </Link>
                <Link
                  href='/pricing'
                  className='inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-6 py-4 text-sm font-semibold text-slate-800 transition hover:border-slate-900'
                >
                  Compare Plans
                </Link>
              </div>

              <div className='mt-5 flex items-center gap-2.5 rounded-2xl bg-emerald-50/80 px-4 py-3 text-xs font-medium text-emerald-900'>
                <ShieldCheck size={17} className='shrink-0 text-emerald-600' />
                <span>Free rescheduling or cancellation before wash begins via your Member Dashboard.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <section className='border-t border-slate-200 bg-white py-16'>
        <div className='mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-[1.1fr_0.9fr]'>
          <div className='space-y-6'>
            <div>
              <p className='text-xs font-bold uppercase tracking-[0.28em] text-red-500'>Verified Feedback</p>
              <h2 className='mt-2 text-3xl font-black text-slate-950'>Customer Reviews ({reviews.length})</h2>
            </div>

            {reviews.length === 0 ? (
              <div className='rounded-3xl border border-slate-200 bg-slate-50 p-8 text-sm text-slate-600'>
                No reviews yet for this package. Be the first member to share your experience!
              </div>
            ) : (
              <div className='space-y-4'>
                {reviews.map((rev, idx) => (
                  <article
                    key={rev._id || idx}
                    className='rounded-3xl border border-slate-200 bg-slate-50/70 p-6 transition hover:bg-white hover:shadow-md'
                  >
                    <div className='mb-3 flex items-center justify-between gap-4'>
                      <div>
                        <p className='font-bold text-slate-950'>{rev.name || 'CarCleanify Member'}</p>
                        {rev.createdAt && (
                          <p className='text-xs text-slate-500'>
                            {new Date(rev.createdAt).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                      <div className='inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800'>
                        <Star size={13} className='fill-amber-500 text-amber-500' />
                        {rev.rating}.0
                      </div>
                    </div>
                    <p className='text-sm leading-relaxed text-slate-600'>{rev.comment}</p>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Auth-Gated Review Form */}
          <div className='rounded-[32px] border border-slate-200 bg-slate-50 p-8 shadow-sm'>
            <h3 className='text-2xl font-black text-slate-950'>Leave a Review</h3>
            <p className='mt-2 text-sm text-slate-600'>
              Only signed-in members can submit verified service ratings.
            </p>

            {sessionStatus === 'authenticated' ? (
              <form onSubmit={handleReviewSubmit} className='mt-6 space-y-5'>
                {reviewMessage && (
                  <div className='rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800'>
                    {reviewMessage}
                  </div>
                )}
                {reviewError && (
                  <div className='rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700'>
                    {reviewError}
                  </div>
                )}

                <div>
                  <label className='mb-2 block text-xs font-bold uppercase tracking-wider text-slate-600'>
                    Rating
                  </label>
                  <div className='flex flex-wrap gap-2'>
                    {[5, 4, 3, 2, 1].map((value) => (
                      <button
                        key={value}
                        type='button'
                        onClick={() => setRating(value)}
                        className={`flex items-center gap-1 rounded-full border px-4 py-2 text-xs font-bold transition ${
                          rating === value
                            ? 'border-amber-400 bg-amber-100 text-amber-900'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        <Star size={13} className={rating === value ? 'fill-amber-500 text-amber-500' : ''} />
                        {value}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor='review-comment' className='mb-2 block text-xs font-bold uppercase tracking-wider text-slate-600'>
                    Your Experience
                  </label>
                  <textarea
                    id='review-comment'
                    rows={4}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    required
                    placeholder='Share how your vehicle looked and felt after the service...'
                    className='w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-red-500'
                  />
                </div>

                <button
                  type='submit'
                  disabled={reviewLoading}
                  className='w-full rounded-full bg-slate-950 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-red-600 disabled:opacity-60'
                >
                  {reviewLoading ? 'Publishing...' : 'Publish Review'}
                </button>
              </form>
            ) : (
              <div className='mt-6 rounded-2xl border border-slate-200 bg-white p-6'>
                <div className='mb-3 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-red-50 text-red-500'>
                  <Lock size={18} />
                </div>
                <p className='text-sm leading-relaxed text-slate-600'>
                  Sign in to your member account to submit a verified rating and review for <strong className='text-slate-950'>{service.name}</strong>.
                </p>
                <Link
                  href={`/login?callbackUrl=${encodeURIComponent(`/services/${servicePath}`)}`}
                  className='mt-5 inline-flex rounded-full bg-slate-950 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-red-600'
                >
                  Sign in to Review
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Related Services */}
      {relatedServices.length > 0 && (
        <section className='border-t border-slate-200 bg-slate-50 py-16'>
          <div className='mx-auto max-w-7xl px-6'>
            <div className='mb-8 flex items-center justify-between gap-4'>
              <h2 className='text-2xl font-black text-slate-950 sm:text-3xl'>More Detailing Packages</h2>
              <Link href='/services' className='text-sm font-semibold text-red-600 hover:text-red-700'>
                View all →
              </Link>
            </div>
            <div className='grid gap-6 md:grid-cols-3'>
              {relatedServices.map((item) => (
                <Link
                  key={item._id}
                  href={`/services/${item.slug || item._id}`}
                  className='group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-red-300 hover:shadow-lg'
                >
                  <div className='h-44 overflow-hidden bg-slate-100'>
                    <img
                      src={resolveCatalogImage(item.image, item.name, fallbackServiceImage)}
                      alt={item.name}
                      className='h-full w-full object-cover transition duration-500 group-hover:scale-105'
                    />
                  </div>
                  <div className='p-5'>
                    <div className='flex items-center justify-between text-xs text-slate-500'>
                      <span>{item.duration}</span>
                      <span className='font-bold text-red-600'>৳{Number(item.price || 0).toLocaleString()}</span>
                    </div>
                    <h3 className='mt-2 text-lg font-bold text-slate-950'>{item.name}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}

export default ServiceDetailsPage
