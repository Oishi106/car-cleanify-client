'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  RefreshCw,
  Sparkles,
  Star,
  Tag
} from 'lucide-react'

const formatBDT = (amount) => `৳${Number(amount || 0).toLocaleString('en-US')}`

const getEffectivePrice = (service) => {
  if (
    typeof service?.discountPrice === 'number' &&
    service.discountPrice > 0 &&
    service.discountPrice < service.price
  ) {
    return service.discountPrice
  }
  return service?.price || 0
}

const durationToMinutes = (duration = '') => {
  const str = String(duration).toLowerCase()
  if (str.includes('month')) return 9999
  if (str.includes('hour')) return (parseFloat(str) || 1) * 60
  return parseFloat(str) || 0
}

const filterTabs = [
  { id: 'all', label: 'All Services' },
  { id: 'popular', label: 'Popular' },
  { id: 'quick', label: 'Under 60 mins' },
  { id: 'premium', label: 'Protection & Deep Care' }
]

const PricingPage = () => {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [activeFilter, setActiveFilter] = useState('all')
  const [sortOrder, setSortOrder] = useState('asc')

  const backendUrl = useMemo(() => {
    const value = process.env.NEXT_PUBLIC_BACKEND_URL
    return value ? value.replace(/\/$/, '') : ''
  }, [])

  useEffect(() => {
    if (!backendUrl) {
      setError('Backend URL is not configured.')
      setLoading(false)
      return
    }

    const controller = new AbortController()
    let active = true

    const loadServices = async () => {
      setLoading(true)
      setError('')

      try {
        const res = await fetch(`${backendUrl}/api/products?limit=50`, {
          signal: controller.signal
        })
        const data = await res.json().catch(() => null)

        if (!res.ok || !data?.success) {
          throw new Error(data?.message || 'Unable to load pricing plans')
        }

        if (!active) return
        setServices(Array.isArray(data.products) ? data.products : [])
      } catch (err) {
        if (err?.name === 'AbortError' || !active) return
        setError(err instanceof Error ? err.message : 'Unable to load pricing plans')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadServices()

    return () => {
      active = false
      controller.abort()
    }
  }, [backendUrl, reloadKey])

  // Top 3 core studio tiers derived from real DB services
  const corePlans = useMemo(() => {
    if (services.length === 0) return []

    const preferredSlugs = ['basic-exterior-wash', 'premium-full-wash', 'ceramic-coating']
    const selected = []
    const usedIds = new Set()

    for (const slug of preferredSlugs) {
      const match = services.find((svc) => svc.slug === slug)
      if (match && !usedIds.has(match._id)) {
        selected.push(match)
        usedIds.add(match._id)
      }
    }

    if (selected.length < 3) {
      const byPrice = [...services]
        .filter((svc) => !usedIds.has(svc._id))
        .sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b))

      for (const svc of byPrice) {
        if (selected.length >= 3) break
        selected.push(svc)
        usedIds.add(svc._id)
      }
    }

    return selected.map((svc, idx) => ({
      ...svc,
      featured:
        svc.slug === 'premium-full-wash' ||
        (selected.length === 3 && idx === 1 && !selected.some((item) => item.slug === 'premium-full-wash'))
    }))
  }, [services])

  // Full live directory filtered & sorted
  const directoryServices = useMemo(() => {
    const filtered = services.filter((svc) => {
      if (activeFilter === 'popular') return Boolean(svc.popular)
      if (activeFilter === 'quick') return durationToMinutes(svc.duration) <= 60
      if (activeFilter === 'premium') return getEffectivePrice(svc) >= 1500
      return true
    })

    return [...filtered].sort((a, b) => {
      const diff = getEffectivePrice(a) - getEffectivePrice(b)
      return sortOrder === 'asc' ? diff : -diff
    })
  }, [services, activeFilter, sortOrder])

  return (
    <>
      {/* Hero Section */}
      <div
        className='relative flex min-h-[64vh] w-full items-center pt-20'
        style={{
          backgroundImage: 'url(/abouthero.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >   
        <div className='absolute inset-0 bg-black/50' />           

        <div className='relative z-10 mx-auto w-full max-w-7xl px-6'>
          <div className='max-w-2xl'>          
            <span className='mb-4 inline-flex items-center gap-1.5 rounded-full bg-red-500 px-4 py-1 text-xs font-bold uppercase tracking-[0.2em] text-white'>
              <Tag size={13} />         
              Transparent Studio Rates
            </span>
            <h1 className='mb-6 text-5xl font-bold text-white lg:text-7xl'>
              Pricing
            </h1>
            <div className='mb-6 h-1 w-20 bg-red-500' />
            <p className='text-xl text-gray-200'>
              Live studio packages synced directly from our catalog—pick a plan that fits your vehicle, or contact us for a custom fleet quote.
            </p>
          </div>
        </div>
      </div>

      {/* Top 3 Core Studio Packages */}
      <section className='bg-white py-20'>
        <div className='mx-auto max-w-7xl px-6'>
          <div className='mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between'>
            <div>
              <span className='inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.22em] text-red-600'>
                <Sparkles size={13} />
                Featured Studio Tiers
              </span>
              <h2 className='mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl'>
                Popular care plans for every vehicle
              </h2>
            </div>
            {!loading && services.length > 0 && (
              <p className='text-sm font-medium text-slate-500'>
                Showing live rates across {services.length} active studio services
              </p>
            )}
          </div>

          {loading ? (
            <div className='grid gap-8 lg:grid-cols-3'>
              {[0, 1, 2].map((skeleton) => (
                <div
                  key={skeleton}
                  className='h-[440px] rounded-4xl border border-slate-200 bg-slate-50 p-8 animate-pulse'
                />
              ))}
            </div>
          ) : error || corePlans.length === 0 ? (
            <div className='rounded-4xl border border-slate-200 bg-slate-50 p-10 text-center'>
              <p className='text-lg font-bold text-slate-900'>
                {error || 'No active pricing plans found right now.'}
              </p>
              <p className='mt-2 text-sm text-slate-600'>
                Please make sure the backend server is running to load live studio rates.
              </p>
              <button
                type='button'
                onClick={() => setReloadKey((prev) => prev + 1)}
                className='mt-5 inline-flex items-center gap-2 rounded-full bg-slate-950 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-red-600'
              >
                <RefreshCw size={14} />
                Retry
              </button>
            </div>
          ) : (
            <div className='grid gap-8 lg:grid-cols-3'>
              {corePlans.map((plan, idx) => {
                const effectivePrice = getEffectivePrice(plan)
                const hasDiscount = effectivePrice < plan.price
                const tierLabel = plan.featured
                  ? 'Most Popular'
                  : idx === 0
                    ? 'Essential Care'
                    : 'Studio Flagship'

                return (
                  <article
                    key={plan._id || plan.slug}
                    className={`flex flex-col rounded-4xl border p-8 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl ${
                      plan.featured
                        ? 'border-red-500 bg-[#090c14] text-white shadow-2xl shadow-slate-900/20'
                        : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <div className='mb-5 flex items-center justify-between gap-2'>
                      <span
                        className={`inline-flex rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider ${
                          plan.featured
                            ? 'bg-red-500 text-white'
                            : 'bg-slate-200/80 text-slate-700'
                        }`}
                      >
                        {tierLabel}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                          plan.featured ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        <Clock size={13} className='text-red-500' />
                        {plan.duration}
                      </span>
                    </div>

                    <h3
                      className={`text-2xl font-black sm:text-3xl ${
                        plan.featured ? 'text-white' : 'text-slate-900'
                      }`}
                    >
                      {plan.name}
                    </h3>

                    <p
                      className={`mt-2 text-sm leading-relaxed ${
                        plan.featured ? 'text-slate-300' : 'text-slate-600'
                      }`}
                    >
                      {plan.description}
                    </p>

                    <div className='mt-6 flex items-baseline gap-3'>
                      <p
                        className={`text-4xl font-black sm:text-5xl ${
                          plan.featured ? 'text-white' : 'text-slate-900'
                        }`}
                      >
                        {formatBDT(effectivePrice)}
                      </p>
                      {hasDiscount && (
                        <span
                          className={`text-lg line-through ${
                            plan.featured ? 'text-slate-400' : 'text-slate-400'
                          }`}
                        >
                          {formatBDT(plan.price)}
                        </span>
                      )}
                    </div>

                    <ul className='my-8 flex-1 space-y-3.5 border-t border-current/10 pt-6'>
                      {(plan.features || []).map((feature) => (
                        <li
                          key={feature}
                          className={`flex items-center gap-3 text-sm ${
                            plan.featured ? 'text-slate-200' : 'text-slate-700'
                          }`}
                        >
                          <CheckCircle2
                            size={17}
                            className={`shrink-0 ${
                              plan.featured ? 'text-emerald-400' : 'text-red-500'
                            }`}
                          />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <div className='flex flex-col gap-2.5 sm:flex-row'>
                      <Link
                        href={`/services/booking?service=${plan.slug}`}
                        className={`inline-flex flex-1 items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold transition ${
                          plan.featured
                            ? 'bg-linear-to-r from-red-600 to-orange-500 text-white hover:opacity-95'
                            : 'bg-slate-950 text-white hover:bg-red-600'
                        }`}
                      >
                        Book now
                        <ArrowRight size={15} />
                      </Link>
                      <Link
                        href={`/services/${plan.slug}`}
                        className={`inline-flex items-center justify-center rounded-full border px-5 py-3.5 text-sm font-semibold transition ${
                          plan.featured
                            ? 'border-white/20 text-white hover:bg-white/10'
                            : 'border-slate-300 text-slate-800 hover:border-slate-950'
                        }`}
                      >
                        Details
                      </Link>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* Complete Live Studio Rate Directory */}
      {!loading && !error && services.length > 0 && (
        <section className='border-t border-slate-200 bg-[#f4f6fa] py-20'>
          <div className='mx-auto max-w-7xl px-6'>
            <div className='mb-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between'>
              <div>
                <span className='inline-flex rounded-full bg-red-50 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.22em] text-red-600'>
                  Full Rate Card
                </span>
                <h2 className='mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl'>
                  All studio services & transparent pricing
                </h2>
              </div>

              <div className='flex flex-wrap items-center gap-2.5'>
                {filterTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type='button'
                    onClick={() => setActiveFilter(tab.id)}
                    className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                      activeFilter === tab.id
                        ? 'bg-slate-950 text-white'
                        : 'border border-slate-300 bg-white text-slate-700 hover:border-slate-950'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}

                <select
                  aria-label='Sort services by price'
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  className='rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 outline-none focus:border-slate-950'
                >
                  <option value='asc'>Price: Low to High</option>
                  <option value='desc'>Price: High to Low</option>
                </select>
              </div>
            </div>

            {directoryServices.length === 0 ? (
              <div className='rounded-3xl border border-slate-200 bg-white p-10 text-center text-slate-600'>
                No services match this filter. Try switching to All Services.
              </div>
            ) : (
              <div className='grid gap-4 md:grid-cols-2'>
                {directoryServices.map((svc) => {
                  const effectivePrice = getEffectivePrice(svc)
                  const hasDiscount = effectivePrice < svc.price

                  return (
                    <div
                      key={svc._id}
                      className='flex flex-col justify-between gap-4 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs transition hover:border-red-200 hover:shadow-md sm:flex-row sm:items-center'
                    >
                      <div className='min-w-0 flex-1'>
                        <div className='flex flex-wrap items-center gap-2'>
                          <h3 className='text-lg font-black text-slate-950'>{svc.name}</h3>
                          {svc.popular && (
                            <span className='rounded-full bg-red-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-red-600'>
                              Popular
                            </span>
                          )}
                          {hasDiscount && (
                            <span className='rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700'>
                              Offer
                            </span>
                          )}
                        </div>

                        <p className='mt-1.5 line-clamp-2 text-sm text-slate-600'>
                          {svc.description}
                        </p>

                        <div className='mt-3 flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-500'>
                          <span className='inline-flex items-center gap-1'>
                            <Clock size={13} className='text-red-500' />
                            {svc.duration}
                          </span>
                          {svc.rating > 0 && (
                            <span className='inline-flex items-center gap-1 text-amber-600'>
                              <Star size={13} className='fill-amber-400 text-amber-400' />
                              {Number(svc.rating).toFixed(1)}
                            </span>
                          )}
                          {Array.isArray(svc.features) && svc.features.length > 0 && (
                            <span className='truncate text-slate-400'>
                              {svc.features.slice(0, 3).join(' • ')}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className='flex shrink-0 items-center justify-between gap-4 border-t border-slate-100 pt-4 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0'>
                        <div className='text-left sm:text-right'>
                          <p className='text-2xl font-black text-slate-950'>
                            {formatBDT(effectivePrice)}
                          </p>
                          {hasDiscount && (
                            <p className='text-xs text-slate-400 line-through'>
                              {formatBDT(svc.price)}
                            </p>
                          )}
                        </div>

                        <div className='flex items-center gap-2'>
                          <Link
                            href={`/services/${svc.slug}`}
                            className='rounded-full border border-slate-300 px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:border-slate-950 hover:text-slate-950'
                          >
                            Details
                          </Link>
                          <Link
                            href={`/services/booking?service=${svc.slug}`}
                            className='rounded-full bg-slate-950 px-4 py-2 text-xs font-bold text-white transition hover:bg-red-600'
                          >
                            Book
                          </Link>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Custom Quote CTA */}
      <section className='bg-white py-20'>
        <div className='mx-auto max-w-5xl px-6 text-center'>
          <h2 className='mb-4 text-3xl font-bold text-slate-900 md:text-4xl'>
            Need a custom quote?
          </h2>
          <p className='mb-8 text-lg text-slate-600'>
            We handle fleets, specialty vehicles, and recurring maintenance plans. Not sure which tier fits? Ask our AI Detailing Advisor.
          </p>
          <div className='flex flex-wrap items-center justify-center gap-4'>
            <Link
              href='/contact'
              className='inline-flex rounded-full bg-red-500 px-8 py-4 font-semibold text-white transition hover:bg-red-600'
            >
              Contact Sales
            </Link>
            <Link
              href='/ai-advisor'
              className='inline-flex rounded-full border border-slate-300 bg-slate-50 px-8 py-4 font-semibold text-slate-900 transition hover:border-slate-950'
            >
              AI Detailing Advisor
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}

export default PricingPage
