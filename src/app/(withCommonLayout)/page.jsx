'use client'

import Link from 'next/link'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  Headphones,
  MessageSquarePlus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  Zap
} from 'lucide-react'
import BeforeAfterSlider from '@/components/shared/BeforeAfterSlider'
import CarHotspotInspector from '@/components/home/CarHotspotInspector'
import { resolveCatalogImage } from '@/lib/resolveImage'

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

const getInitials = (name = '') =>
  String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'CC'

const reasons = [
  {
    icon: ShieldCheck,
    title: 'Scratch-Safe Handling',
    desc: 'Plush microfiber towels and pH-balanced formulas protect delicate clear coats and trim.'
  },
  {
    icon: Zap,
    title: 'Precision Turnaround',
    desc: 'Organized studio bays keep your session right on schedule without cutting corners.'
  },
  {
    icon: Headphones,
    title: 'Transparent Concierge',
    desc: 'Real-time booking status updates and clear pricing before work begins.'
  },
  {
    icon: Sparkles,
    title: 'Showroom Results',
    desc: 'Every visit finishes with a multi-point inspection so your car looks sharper than new.'
  }
]

const faqs = [
  {
    q: 'How long does a service usually take?',
    a: 'Most services take between 30 minutes and 2 hours depending on the package and vehicle condition.'
  },
  {
    q: 'Do you offer premium protection?',
    a: 'Yes, we offer detailing and ceramic coating options for longer-lasting finish protection.'
  },
  {
    q: 'Can I book ahead?',
    a: 'You can book ahead through the booking page and choose an available bay time slot that works best for you.'
  }
]

const processSteps = [
  {
    num: '01',
    title: 'Book an appointment',
    desc: 'Pick a live service package and reserve an available studio slot online.'
  },
  {
    num: '02',
    title: 'Deliver car on schedule',
    desc: 'Bring your vehicle in at your confirmed bay time for zero-wait check-in.'
  },
  {
    num: '03',
    title: 'Receive serviced car',
    desc: 'Track status updates from your dashboard and pick up your car after final inspection.'
  }
]

const HomePage = () => {
  const [services, setServices] = useState([])
  const [reviews, setReviews] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const [isStatsVisible, setIsStatsVisible] = useState(false)
  const [displayCounts, setDisplayCounts] = useState([0, 0, 0, 0])
  const [activeVideoId, setActiveVideoId] = useState(null)
  const [openFaqIndex, setOpenFaqIndex] = useState(0)
  const statsRef = useRef(null)
  const videoId1 = 'RQ1YwgMtaGo'

  const backendUrl = useMemo(() => {
    const value = process.env.NEXT_PUBLIC_BACKEND_URL
    return value ? value.replace(/\/$/, '') : ''
  }, [])

  useEffect(() => {
    if (!backendUrl) {
      setFetchError('Backend URL is not configured.')
      setLoading(false)
      return
    }

    const controller = new AbortController()
    let active = true

    const loadHomeData = async () => {
      setLoading(true)
      setFetchError('')

      try {
        const res = await fetch(`${backendUrl}/api/products/home-summary`, {
          signal: controller.signal
        })
        const data = await res.json().catch(() => null)

        if (res.ok && data?.success) {
          if (!active) return
          setServices(Array.isArray(data.services) ? data.services : [])
          setReviews(Array.isArray(data.reviews) ? data.reviews : [])
          setStats(data.stats || null)
          return
        }

        // Graceful fallback to /api/products when backend deployment has not yet picked up /home-summary
        const fallbackRes = await fetch(`${backendUrl}/api/products?limit=50`, {
          signal: controller.signal
        })
        const fallbackData = await fallbackRes.json().catch(() => null)

        if (!fallbackRes.ok || !fallbackData?.success) {
          throw new Error(data?.message || fallbackData?.message || 'Unable to load live studio data')
        }

        const liveServices = Array.isArray(fallbackData.products) ? fallbackData.products : []
        const liveReviews = []
        let ratingSum = 0
        let ratedCount = 0

        for (const svc of liveServices) {
          if (typeof svc.rating === 'number' && svc.rating > 0) {
            ratingSum += svc.rating
            ratedCount += 1
          }
          if (Array.isArray(svc.reviews)) {
            for (const rev of svc.reviews) {
              liveReviews.push({
                _id: rev._id,
                name: rev.name,
                rating: rev.rating,
                comment: rev.comment,
                createdAt: rev.createdAt,
                serviceName: svc.name,
                serviceSlug: svc.slug
              })
            }
          }
        }

        liveReviews.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))

        if (!active) return
        setServices(liveServices)
        setReviews(liveReviews.slice(0, 6))
        setStats({
          totalServices: fallbackData.total ?? liveServices.length,
          totalBookings: 0,
          completedBookings: 0,
          totalCustomers: 0,
          totalReviews: liveReviews.length,
          averageRating: ratedCount > 0 ? Number((ratingSum / ratedCount).toFixed(1)) : 0
        })
      } catch (err) {
        if (err?.name === 'AbortError' || !active) return
        setFetchError(err instanceof Error ? err.message : 'Unable to load live studio data')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadHomeData()

    return () => {
      active = false
      controller.abort()
    }
  }, [backendUrl, reloadKey])

  const featuredServices = useMemo(() => {
    if (services.length === 0) return []
    const ranked = [...services].sort((a, b) => {
      const scoreA = (a.isFeatured ? 4 : 0) + (a.popular ? 2 : 0) + (a.rating || 0) * 0.1
      const scoreB = (b.isFeatured ? 4 : 0) + (b.popular ? 2 : 0) + (b.rating || 0) * 0.1
      return scoreB - scoreA
    })
    return ranked.slice(0, 3)
  }, [services])

  const packages = useMemo(() => {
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

  const marqueeServices = useMemo(
    () =>
      services.map((svc) => ({
        _id: svc._id,
        name: svc.name,
        slug: svc.slug,
        price: getEffectivePrice(svc)
      })),
    [services]
  )

  const statItems = useMemo(
    () => [
      { target: stats?.totalServices ?? 0, label: 'Active Studio Services' },
      { target: stats?.totalBookings ?? 0, label: 'Total Bookings' },
      { target: stats?.completedBookings ?? 0, label: 'Completed Sessions' },
      { target: stats?.totalCustomers ?? 0, label: 'Registered Drivers' }
    ],
    [stats]
  )

  // Observe stats section visibility
  useEffect(() => {
    const node = statsRef.current
    if (!node) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsStatsVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.25 }
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  // Animate real stat numbers once both visible and loaded
  useEffect(() => {
    if (!isStatsVisible || !stats) return

    const targets = statItems.map((item) => item.target)
    const durationMs = 700
    const startTime = performance.now()
    let rafId = 0

    const tick = (now) => {
      const progress = Math.min(1, (now - startTime) / durationMs)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplayCounts(targets.map((target) => Math.round(target * eased)))

      if (progress < 1) {
        rafId = requestAnimationFrame(tick)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [isStatsVisible, stats, statItems])

  const heroRatingStars = Math.max(1, Math.min(5, Math.round(stats?.averageRating || 5)))

  return (
    <>
      <style>{`
        @keyframes scroll {
          0% {
            transform: translate3d(0, 0, 0);
          }
          100% {
            transform: translate3d(-50%, 0, 0);
          }
        }
        .scrolling-container {
          display: flex;
          width: max-content;
          animation: scroll 44s linear infinite;
          will-change: transform;
        }
        .marquee-wrapper:hover .scrolling-container {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .scrolling-container {
            animation: none;
          }
        }
        @keyframes countUp {
          0% {
            transform: scale(0.8);
            opacity: 0.5;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
        .stat-number {
          animation: countUp 0.5s ease-out forwards;
        }
      `}</style>

      {/* Hero Section */}
      <section className='relative h-screen w-full overflow-hidden'>
        {/* Background Video */}
        <video
          autoPlay
          loop
          muted
          playsInline
          className='absolute inset-0 h-full w-full object-cover'
        >
          <source src='/car.mp4' type='video/mp4' />
        </video>

        {/* Overlay */}
        <div className='absolute inset-0 bg-black/30' />

        {/* Gradient Overlay */}
        <div className='absolute inset-0 bg-gradient-to-r from-black/5 via-black/20 to-transparent' />

        {/* Content */}
        <div className='relative z-10 max-w-7xl mx-auto px-6 h-full flex items-center'>
          <div className='max-w-3xl'>
            {/* Badge */}
            <div className='inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 px-5 py-2 rounded-full mb-6'>
              <span className='w-2 h-2 bg-red-500 rounded-full animate-pulse'></span>
              <p className='text-white text-sm font-medium tracking-wide'>
                Car Detailing Service
              </p>
            </div>

            {/* Heading */}
            <h1 className='text-5xl md:text-6xl lg:text-7xl font-extrabold text-white leading-tight mb-6'>
              Car Wash <br />
              <span className='text-red-500'>& Detailing Service</span>
            </h1>

            {/* Description */}
            <p className='text-gray-300 text-lg md:text-xl leading-relaxed max-w-2xl mb-10'>
              Experience high-quality car cleaning and detailing with modern
              technology, expert care, and fast service that keeps your vehicle
              shining like brand new.
            </p>

            {/* Buttons */}
            <div className='flex flex-col sm:flex-row gap-5 items-start sm:items-center mb-14'>
              <Link
                href='/services/booking'
                className='bg-red-500 hover:bg-red-600 text-white font-semibold py-4 px-8 rounded-xl transition duration-300 hover:scale-105 shadow-lg shadow-red-500/30'
              >
                Book Appointment
              </Link>

              <Link
                href='/services'
                className='border border-white/30 hover:border-white text-white py-4 px-8 rounded-xl backdrop-blur-md bg-white/10 transition duration-300 hover:bg-white hover:text-black'
              >
                Explore Services
              </Link>
            </div>

            {/* Bottom Info */}
            <div className='flex flex-col sm:flex-row gap-8 items-start sm:items-center'>
              {/* Live Studio Rating & Bookings */}
              <div className='flex items-center gap-4'>
                <div className='flex gap-1'>
                  {[...Array(5)].map((_, i) => (
                    <svg
                      key={i}
                      className={`w-5 h-5 ${i < heroRatingStars ? 'fill-yellow-400' : 'fill-white/25'}`}
                      viewBox='0 0 24 24'
                    >
                      <path d='M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z' />
                    </svg>
                  ))}
                </div>

                <div>
                  <p className='text-white font-semibold'>
                    {loading
                      ? 'Loading live studio stats...'
                      : stats
                        ? `${stats.totalBookings.toLocaleString('en-US')} Studio Bookings`
                        : 'CarCleanify Studio'}
                  </p>
                  <p className='text-gray-300 text-sm'>
                    {loading
                      ? 'Connecting to live catalog'
                      : stats
                        ? `${stats.averageRating > 0 ? `${stats.averageRating.toFixed(1)} / 5.0 Avg. Rating • ` : ''}${stats.totalServices} Active Services`
                        : 'Live studio care & booking'}
                  </p>
                </div>
              </div>

              {/* Divider */}
              <div className='hidden sm:block w-px h-12 bg-white/20' />

              {/* Contact */}
              <a href='tel:+8801812456789' className='flex items-center gap-4 group'>
                <div className='bg-red-500 p-3 rounded-full transition group-hover:scale-105'>
                  <svg
                    className='w-5 h-5 text-white'
                    fill='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path d='M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z' />
                  </svg>
                </div>

                <div>
                  <p className='text-gray-400 text-sm'>Call Anytime</p>
                  <p className='text-white text-xl font-bold group-hover:text-red-400 transition'>
                    +880 1812-456789
                  </p>
                </div>
              </a>
            </div>
          </div>
        </div>

        {/* Scroll Down */}
        <div className='absolute bottom-10 left-1/2 -translate-x-1/2 z-20'>
          <div className='w-8 h-14 border-2 border-white/40 rounded-full flex justify-center'>
            <div className='w-2 h-2 bg-white rounded-full mt-3 animate-bounce'></div>
          </div>
        </div>
      </section>

      {/* Scrolling Services Strip — Chrome Obsidian Studio Marquee */}
      {marqueeServices.length > 0 && (
        <div className='marquee-wrapper relative w-full overflow-hidden border-b border-white/10 bg-[#070a11] py-5 sm:py-6'>
          {/* Top Crimson-Amber Hairline Accent */}
          <div className='pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-red-500/75 to-transparent' />
          {/* Subtle Studio Grid & Ambient Top Glow */}
          <div className='pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(239,68,68,0.16),_transparent_65%)]' />
          <div className='pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:36px_36px]' />

          {/* Dual-Edge Smooth Fade Masks */}
          <div className='pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#070a11] via-[#070a11]/85 to-transparent sm:w-32' />
          <div className='pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#070a11] via-[#070a11]/85 to-transparent sm:w-32' />

          <div
            className='scrolling-container relative items-center'
            style={{
              animationDuration: `${Math.max(34, marqueeServices.length * 3.4)}s`
            }}
          >
            {[0, 1].map((copyIdx) => (
              <div
                key={`marquee-track-${copyIdx}`}
                aria-hidden={copyIdx === 1}
                className='flex shrink-0 items-center'
              >
                {marqueeServices.map((service, index) => (
                  <div
                    key={`marquee-${copyIdx}-${service._id || service.slug || index}`}
                    className='flex shrink-0 items-center'
                  >
                    <Link
                      href={`/services/${service.slug}`}
                      tabIndex={copyIdx === 1 ? -1 : undefined}
                      className='group inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.08] to-white/[0.02] px-4 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-red-500/50 hover:from-red-500/[0.15] hover:to-orange-500/[0.05] hover:shadow-[0_10px_28px_rgba(239,68,68,0.22)]'
                    >
                      <span className='h-2 w-2 shrink-0 rounded-full bg-gradient-to-r from-red-500 to-amber-400 shadow-[0_0_10px_rgba(239,68,68,0.9)]' />
                      <span className='whitespace-nowrap text-xs font-bold uppercase tracking-[0.07em] text-slate-100 transition-colors group-hover:text-white sm:text-[13px]'>
                        {service.name}
                      </span>
                      <span className='rounded-full bg-white/[0.08] px-2.5 py-0.5 text-[11px] font-bold text-red-300 transition-colors group-hover:bg-red-500 group-hover:text-white'>
                        {formatBDT(service.price)}
                      </span>
                      <ArrowUpRight
                        size={13}
                        className='shrink-0 text-slate-400 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white'
                      />
                    </Link>

                    <span className='mx-3 h-1.5 w-1.5 shrink-0 rotate-45 rounded-[1px] bg-gradient-to-br from-red-500/70 to-orange-400/30 sm:mx-3.5' />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* About Us Section */}
      <section className='py-20 px-6 bg-white'>
        <div className='max-w-7xl mx-auto'>
          <div className='grid grid-cols-1 lg:grid-cols-2 gap-12 items-center'>
            {/* Left Side - Smooth Before and After Comparison Slider */}
            <BeforeAfterSlider
              beforeSrc='/car2.png'
              afterSrc='/car1.png'
              beforeAlt='Before - Dirty Car'
              afterAlt='After - Clean Car'
            />

            {/* Right Side - Content */}
            <div>
              <p className='text-red-500 font-bold text-sm mb-4 tracking-widest'>[ ABOUT US ]</p>

              <h2 className='text-4xl font-bold text-gray-900 mb-6 leading-tight'>
                Professional Car Cleaning You Can Trust
              </h2>

              <p className='text-gray-600 text-lg mb-8 leading-relaxed'>
                Booking a car wash has become increasingly convenient, with various options available to suit different preferences.
              </p>

              <div className='space-y-4 mb-8'>
                <div className='flex items-start gap-3'>
                  <svg className='w-6 h-6 text-red-500 flex-shrink-0 mt-1' fill='currentColor' viewBox='0 0 24 24'>
                    <path d='M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z' />
                  </svg>
                  <p className='text-gray-700'>Specialized treatments like ceramic coatings.</p>
                </div>

                <div className='flex items-start gap-3'>
                  <svg className='w-6 h-6 text-red-500 flex-shrink-0 mt-1' fill='currentColor' viewBox='0 0 24 24'>
                    <path d='M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z' />
                  </svg>
                  <p className='text-gray-700'>Committed to delivering spotless care and lasting clear-coat protection.</p>
                </div>

                <div className='flex items-start gap-3'>
                  <svg className='w-6 h-6 text-red-500 flex-shrink-0 mt-1' fill='currentColor' viewBox='0 0 24 24'>
                    <path d='M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z' />
                  </svg>
                  <p className='text-gray-700'>Live bay scheduling and transparent status tracking from your dashboard.</p>
                </div>
              </div>

              <div className='flex flex-col sm:flex-row gap-6 items-start sm:items-center'>
                <Link
                  href='/about'
                  className='inline-flex items-center justify-center bg-black hover:bg-red-500 text-white font-bold py-3 px-8 rounded-full transition'
                >
                  READ MORE
                </Link>

                <a href='tel:+8801812456789' className='flex items-center gap-3 ml-0 sm:ml-4 group'>
                  <div className='w-12 h-12 bg-red-500 rounded-full flex items-center justify-center flex-shrink-0'>
                    <svg className='w-6 h-6 text-white' fill='currentColor' viewBox='0 0 24 24'>
                      <path d='M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z' />
                    </svg>
                  </div>
                  <div>
                    <p className='text-gray-500 text-sm font-semibold'>CALL FOR INQUIRY</p>
                    <p className='text-gray-900 text-xl font-bold group-hover:text-red-500 transition'>+880 1812-456789</p>
                  </div>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section — Live Studio Metrics */}
      <section ref={statsRef} className='py-20 px-6 bg-gradient-to-r from-gray-900 to-gray-800'>
        <div className='max-w-7xl mx-auto'>
          <h2 className='text-4xl font-bold text-white text-center mb-16'>Our Studio in Numbers</h2>
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8'>
            {statItems.map((stat, index) => (
              <div key={stat.label} className='text-center'>
                <div className='stat-number text-5xl lg:text-6xl font-bold text-red-500 mb-2'>
                  {loading
                    ? '—'
                    : (displayCounts[index] ?? stat.target).toLocaleString('en-US')}
                </div>
                <p className='text-xl text-gray-300'>{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Process Section */}
      <section
        className='py-20 px-6 relative'
        style={{
          backgroundImage: 'url(/pro.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed'
        }}
      >
        <div className='absolute inset-0 bg-black/55' />

        <div className='max-w-7xl mx-auto relative z-10'>
          <div className='grid grid-cols-1 lg:grid-cols-2 gap-16 items-center'>
            {/* Left - Content */}
            <div>
              <p className='text-red-500 font-bold text-lg mb-4'>OUR PROCESS</p>
              <h2 className='text-4xl lg:text-5xl font-bold text-white mb-8 leading-tight'>
                Easy and sure process towards clean cars
              </h2>
              <p className='text-gray-200 text-lg mb-12 leading-relaxed'>
                Reserve your preferred detailing package online, pick an available studio bay slot, and track live progress from arrival to final inspection.
              </p>

              {/* Process Steps */}
              <div className='space-y-8'>
                {processSteps.map((step) => (
                  <div key={step.num} className='flex gap-6'>
                    <div className='w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center flex-shrink-0 border-2 border-red-500'>
                      <span className='text-2xl font-bold text-red-500'>{step.num}</span>
                    </div>
                    <div>
                      <h3 className='text-xl font-bold text-white mb-2'>{step.title}</h3>
                      <p className='text-gray-300'>{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right - Image */}
            <div className='relative'>
              <img
                src='https://images.unsplash.com/photo-1607860108855-64acf2078ed9?w=900&auto=format&fit=crop&q=80'
                alt='Car Washing Process'
                className='rounded-xl shadow-2xl w-full h-[500px] object-cover'
              />
              <div className='absolute inset-0 flex items-center justify-center'>
                <button
                  type='button'
                  aria-label='Play studio process video'
                  onClick={() => setActiveVideoId(videoId1)}
                  className='w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition transform'
                >
                  <svg className='w-8 h-8 text-red-500 ml-1' fill='currentColor' viewBox='0 0 24 24'>
                    <path d='M8 5v14l11-7z' />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Services Section — Live Database Services */}
      <section className='bg-white py-24 px-6'>
        <div className='mx-auto max-w-7xl'>
          <div className='mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between'>
            <div className='max-w-2xl'>
              <span className='inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.22em] text-red-600'>
                <Sparkles size={13} />
                Featured Services
              </span>
              <h2 className='mt-4 text-3xl font-black leading-tight tracking-tight text-slate-950 sm:text-5xl'>
                Choose the right studio care for your vehicle
              </h2>
            </div>
            <Link
              href='/services'
              className='inline-flex w-fit items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-800 transition hover:border-slate-950 hover:bg-slate-950 hover:text-white'
            >
              View all services
              <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <div className='grid gap-7 md:grid-cols-2 lg:grid-cols-3'>
              {[0, 1, 2].map((skeleton) => (
                <div
                  key={skeleton}
                  className='overflow-hidden rounded-[30px] border border-slate-200 bg-slate-50 animate-pulse'
                >
                  <div className='h-56 bg-slate-200' />
                  <div className='space-y-4 p-6'>
                    <div className='h-7 w-2/3 rounded-lg bg-slate-200' />
                    <div className='h-12 w-full rounded-lg bg-slate-200' />
                    <div className='flex gap-3 pt-2'>
                      <div className='h-10 flex-1 rounded-full bg-slate-200' />
                      <div className='h-10 w-24 rounded-full bg-slate-200' />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : fetchError || featuredServices.length === 0 ? (
            <div className='rounded-[28px] border border-slate-200 bg-slate-50 p-10 text-center'>
              <p className='text-lg font-bold text-slate-900'>
                {fetchError || 'No active services found right now.'}
              </p>
              <p className='mt-2 text-sm text-slate-600'>
                Ensure the backend server is running to load live CarCleanify studio services.
              </p>
              <button
                type='button'
                onClick={() => setReloadKey((prev) => prev + 1)}
                className='mt-5 inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-red-600'
              >
                <RefreshCw size={14} />
                Retry
              </button>
            </div>
          ) : (
            <div className='grid gap-7 md:grid-cols-2 lg:grid-cols-3'>
              {featuredServices.map((service) => {
                const effectivePrice = getEffectivePrice(service)
                const hasDiscount = effectivePrice < service.price
                const badgeLabel = service.isFeatured
                  ? 'Featured Studio'
                  : service.popular
                    ? 'Most Requested'
                    : service.category?.name || 'Studio Care'

                return (
                  <article
                    key={service._id}
                    className='group flex flex-col overflow-hidden rounded-[30px] border border-slate-200/90 bg-slate-50 shadow-xs transition-all duration-300 hover:-translate-y-1.5 hover:border-red-200 hover:bg-white hover:shadow-2xl'
                  >
                    <Link
                      href={`/services/${service.slug}`}
                      className='relative h-56 overflow-hidden bg-slate-200'
                    >
                      <img
                        src={resolveCatalogImage(service.image, service.name, '/car1.png')}
                        alt={service.name}
                        className='h-full w-full object-cover transition duration-700 group-hover:scale-105'
                        onError={(e) => {
                          e.currentTarget.src = '/car1.png'
                        }}
                      />
                      <div className='absolute inset-0 bg-linear-to-t from-black/65 via-black/15 to-transparent' />
                      <span className='absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-900 shadow'>
                        {badgeLabel}
                      </span>
                      <div className='absolute bottom-4 left-4 right-4 flex items-center justify-between text-white'>
                        <span className='inline-flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1 text-xs font-semibold backdrop-blur-md'>
                          <Clock size={12} className='text-red-400' />
                          {service.duration}
                        </span>
                        <span className='inline-flex items-baseline gap-1.5 rounded-xl bg-white px-3 py-1 text-sm font-black text-slate-950 shadow'>
                          {formatBDT(effectivePrice)}
                          {hasDiscount && (
                            <span className='text-[11px] font-medium text-slate-400 line-through'>
                              {formatBDT(service.price)}
                            </span>
                          )}
                        </span>
                      </div>
                    </Link>

                    <div className='flex flex-1 flex-col p-6'>
                      <h3 className='text-2xl font-black text-slate-950 transition group-hover:text-red-600'>
                        {service.name}
                      </h3>
                      <p className='mt-2.5 flex-1 text-sm leading-relaxed text-slate-600'>
                        {service.description}
                      </p>
                      <div className='mt-6 flex items-center gap-3 border-t border-slate-200/70 pt-5'>
                        <Link
                          href={`/services/${service.slug}`}
                          className='inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-slate-950 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-red-600'
                        >
                          Details
                          <ArrowRight size={14} />
                        </Link>
                        <Link
                          href={`/services/booking?service=${service.slug}`}
                          className='inline-flex items-center justify-center rounded-full border border-slate-300 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-800 transition hover:border-red-500 hover:text-red-600'
                        >
                          Book
                        </Link>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* Interactive 360° Vehicle Zone Inspector */}
      <CarHotspotInspector services={services} loading={loading} />

      {/* Why Choose Us Section — 2026 Bento Grid */}
      <section className='border-y border-slate-200/80 bg-[#f4f6fa] py-24 px-6'>
        <div className='mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]'>
          <div>
            <span className='inline-flex rounded-full bg-red-50 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.22em] text-red-600'>
              Why Choose Us
            </span>
            <h2 className='mt-4 text-3xl font-black leading-tight tracking-tight text-slate-950 sm:text-5xl'>
              Built for drivers who value spotless craft
            </h2>
            <p className='mt-5 text-base leading-relaxed text-slate-600 sm:text-lg'>
              Our studio combines trained technicians, real-time digital booking, and swirl-free detailing products so every visit feels effortless.
            </p>
            <div className='mt-8 flex flex-wrap gap-3'>
              <Link
                href='/services/booking'
                className='inline-flex items-center gap-2 rounded-full bg-linear-to-r from-red-600 to-orange-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-500/20 transition hover:opacity-95'
              >
                Book Appointment
                <ArrowRight size={15} />
              </Link>
              <Link
                href='/contact'
                className='inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-7 py-3.5 text-sm font-semibold text-slate-800 transition hover:border-slate-950'
              >
                Talk to the team
              </Link>
            </div>
          </div>

          <div className='grid gap-5 sm:grid-cols-2'>
            {reasons.map((reason, index) => {
              const Icon = reason.icon
              return (
                <div
                  key={reason.title}
                  className='rounded-[28px] border border-slate-200/90 bg-white p-6 shadow-xs transition hover:-translate-y-1 hover:shadow-lg'
                >
                  <div className='mb-4 flex items-center justify-between'>
                    <div className='flex h-11 w-11 items-center justify-center rounded-2xl bg-linear-to-br from-red-500 to-orange-500 text-white shadow-md shadow-red-500/20'>
                      <Icon size={20} />
                    </div>
                    <span className='text-xs font-black tracking-widest text-slate-300'>0{index + 1}</span>
                  </div>
                  <h3 className='text-lg font-black text-slate-950'>{reason.title}</h3>
                  <p className='mt-2 text-sm leading-relaxed text-slate-600'>{reason.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Packages Section — Live Studio Pricing */}
      <section className='relative overflow-hidden bg-[#090c14] py-24 px-6 text-white'>
        <div className='pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_center,_rgba(239,68,68,0.18),_transparent_45%)]' />
        <div className='pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:48px_48px]' />

        <div className='relative mx-auto max-w-7xl'>
          <div className='mx-auto mb-14 max-w-2xl text-center'>
            <span className='inline-flex items-center gap-1.5 rounded-full border border-red-400/25 bg-red-500/10 px-4 py-1 text-xs font-bold uppercase tracking-[0.25em] text-red-300'>
              Packages
            </span>
            <h2 className='mt-4 text-3xl font-black tracking-tight sm:text-5xl'>
              Transparent pricing for every level of care
            </h2>
            <p className='mt-4 text-base text-slate-300 sm:text-lg'>
              Select a live studio package and reserve your bay slot in seconds.
            </p>
          </div>

          {loading ? (
            <div className='grid gap-6 lg:grid-cols-3'>
              {[0, 1, 2].map((skeleton) => (
                <div
                  key={skeleton}
                  className='h-96 rounded-[32px] border border-white/10 bg-white/[0.04] p-8 animate-pulse'
                />
              ))}
            </div>
          ) : packages.length === 0 ? (
            <div className='rounded-[32px] border border-white/10 bg-white/[0.04] p-10 text-center'>
              <p className='text-lg font-bold text-white'>
                {fetchError || 'No packages are currently available.'}
              </p>
              <Link
                href='/services'
                className='mt-5 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-slate-200'
              >
                Browse Services
                <ArrowRight size={15} />
              </Link>
            </div>
          ) : (
            <div className='grid gap-6 lg:grid-cols-3'>
              {packages.map((pkg, idx) => {
                const effectivePrice = getEffectivePrice(pkg)
                const hasDiscount = effectivePrice < pkg.price
                const badgeText = pkg.featured
                  ? 'Most Popular'
                  : idx === 0
                    ? 'Quick Reset'
                    : 'Studio Flagship'

                return (
                  <div
                    key={pkg._id || pkg.slug}
                    className={`relative flex flex-col rounded-[32px] border p-8 backdrop-blur-xl transition duration-300 hover:-translate-y-1.5 ${
                      pkg.featured
                        ? 'border-red-500/60 bg-linear-to-b from-white/[0.10] to-red-500/[0.06] shadow-[0_25px_70px_rgba(239,68,68,0.18)]'
                        : 'border-white/10 bg-white/[0.04]'
                    }`}
                  >
                    <div className='flex items-center justify-between gap-2'>
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
                          pkg.featured ? 'bg-red-500 text-white' : 'bg-white/10 text-slate-300'
                        }`}
                      >
                        {badgeText}
                      </span>
                      <span className='inline-flex items-center gap-1 text-xs text-slate-400'>
                        <Clock size={12} /> {pkg.duration}
                      </span>
                    </div>

                    <h3 className='mt-5 text-2xl font-black text-white'>{pkg.name}</h3>
                    <div className='mt-3 flex items-baseline gap-3'>
                      <span className='text-4xl font-black text-white sm:text-5xl'>
                        {formatBDT(effectivePrice)}
                      </span>
                      {hasDiscount && (
                        <span className='text-lg text-slate-400 line-through'>
                          {formatBDT(pkg.price)}
                        </span>
                      )}
                    </div>

                    <div className='my-7 flex-1 space-y-3 border-t border-white/10 pt-6'>
                      {(pkg.features || []).map((feature) => (
                        <div key={feature} className='flex items-center gap-3 text-sm text-slate-200'>
                          <CheckCircle2 size={16} className='shrink-0 text-emerald-400' />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>

                    <Link
                      href={`/services/booking?service=${pkg.slug}`}
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold transition ${
                        pkg.featured
                          ? 'bg-linear-to-r from-red-600 to-orange-500 text-white shadow-lg shadow-red-950/50 hover:opacity-95'
                          : 'bg-white text-slate-950 hover:bg-slate-200'
                      }`}
                    >
                      Book this package
                      <ArrowRight size={15} />
                    </Link>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* Testimonials Section — Verified Customer Reviews */}
      <section className='bg-white py-24 px-6'>
        <div className='mx-auto max-w-7xl'>
          <div className='mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between'>
            <div className='max-w-2xl'>
              <span className='inline-flex rounded-full bg-amber-50 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.22em] text-amber-700'>
                Verified Customer Reviews
              </span>
              <h2 className='mt-4 text-3xl font-black leading-tight tracking-tight text-slate-950 sm:text-5xl'>
                Trusted by daily drivers and fleet owners
              </h2>
            </div>
            <p className='max-w-md text-base leading-relaxed text-slate-600'>
              Real feedback submitted by registered CarCleanify customers on our studio services.
            </p>
          </div>

          {loading ? (
            <div className='grid gap-6 lg:grid-cols-3'>
              {[0, 1, 2].map((skeleton) => (
                <div
                  key={skeleton}
                  className='h-56 rounded-[30px] border border-slate-200 bg-slate-50 p-7 animate-pulse'
                />
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <div className='flex flex-col items-center justify-between gap-6 rounded-[30px] border border-slate-200 bg-slate-50 p-8 text-center sm:flex-row sm:text-left'>
              <div>
                <p className='text-xl font-black text-slate-950'>
                  No customer reviews submitted yet
                </p>
                <p className='mt-1.5 text-sm text-slate-600'>
                  Book a studio session and leave the first verified review on any service detail page.
                </p>
              </div>
              <Link
                href='/services'
                className='inline-flex shrink-0 items-center gap-2 rounded-full bg-slate-950 px-6 py-3 text-sm font-bold text-white transition hover:bg-red-600'
              >
                <MessageSquarePlus size={16} />
                Explore Services
              </Link>
            </div>
          ) : (
            <div className='grid gap-6 lg:grid-cols-3'>
              {reviews.slice(0, 6).map((review, idx) => (
                <div
                  key={review._id || `${review.name}-${idx}`}
                  className='flex flex-col justify-between rounded-[30px] border border-slate-200/90 bg-slate-50 p-7 shadow-xs transition hover:-translate-y-1 hover:bg-white hover:shadow-lg'
                >
                  <div>
                    <div className='mb-4 flex items-center justify-between gap-2'>
                      <div className='flex gap-1 text-amber-400'>
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={16}
                            className={
                              i < Math.round(review.rating || 5)
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-300'
                            }
                          />
                        ))}
                      </div>
                      {review.createdAt && (
                        <span className='text-xs text-slate-400'>
                          {new Date(review.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </span>
                      )}
                    </div>
                    <p className='text-base leading-relaxed text-slate-700'>“{review.comment}”</p>
                  </div>

                  <div className='mt-7 flex items-center justify-between gap-3 border-t border-slate-200/70 pt-5'>
                    <div className='flex items-center gap-3'>
                      <div className='flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 text-xs font-black text-white'>
                        {getInitials(review.name)}
                      </div>
                      <div>
                        <p className='text-sm font-bold text-slate-950'>{review.name}</p>
                        <Link
                          href={`/services/${review.serviceSlug}`}
                          className='text-xs font-medium text-red-600 hover:underline'
                        >
                          {review.serviceName}
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Interactive FAQ + Split Booking Studio CTA */}
      <section className='border-t border-slate-200 bg-[#f4f6fa] py-24 px-6'>
        <div className='mx-auto grid max-w-7xl items-start gap-8 lg:grid-cols-[1.05fr_0.95fr]'>
          <div className='rounded-[32px] border border-slate-200/90 bg-white p-7 shadow-xs sm:p-9'>
            <span className='inline-flex rounded-full bg-red-50 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.22em] text-red-600'>
              Quick Answers
            </span>
            <h2 className='mt-3 text-3xl font-black tracking-tight text-slate-950'>
              Common questions before booking
            </h2>

            <div className='mt-6 space-y-3'>
              {faqs.map((item, idx) => {
                const isOpen = openFaqIndex === idx
                return (
                  <div
                    key={item.q}
                    className='overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/70 transition'
                  >
                    <button
                      type='button'
                      onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                      className='flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-base font-bold text-slate-950'
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        size={18}
                        className={`shrink-0 text-slate-500 transition-transform duration-300 ${
                          isOpen ? 'rotate-180 text-red-500' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className='border-t border-slate-200/70 bg-white px-5 py-4 text-sm leading-relaxed text-slate-600'>
                        {item.a}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          <div className='relative overflow-hidden rounded-[32px] border border-slate-800 bg-[#090c14] p-8 text-white shadow-2xl sm:p-10'>
            <div className='pointer-events-none absolute -right-12 -top-12 h-60 w-60 rounded-full bg-red-600/20 blur-[80px]' />
            <div className='relative z-10'>
              <span className='inline-flex items-center gap-1.5 rounded-full border border-red-400/25 bg-red-500/15 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.22em] text-red-200'>
                <Sparkles size={12} /> Ready to Book
              </span>
              <h2 className='mt-5 text-3xl font-black leading-tight sm:text-4xl'>
                Schedule your next clean in a few clicks
              </h2>
              <p className='mt-4 text-base leading-relaxed text-slate-300'>
                Choose your detailing package, lock in an arrival slot, and track live progress from your dashboard.
              </p>

              <div className='mt-7 grid gap-3 sm:grid-cols-2'>
                <div className='rounded-2xl border border-white/10 bg-white/[0.05] p-4'>
                  <p className='text-xs font-bold uppercase tracking-[0.2em] text-red-300'>Support</p>
                  <p className='mt-1 text-sm font-semibold text-white'>Fast response team</p>
                </div>
                <div className='rounded-2xl border border-white/10 bg-white/[0.05] p-4'>
                  <p className='text-xs font-bold uppercase tracking-[0.2em] text-red-300'>Timing</p>
                  <p className='mt-1 text-sm font-semibold text-white'>Flexible 9 AM – 5 PM slots</p>
                </div>
              </div>

              <div className='mt-8 flex flex-col gap-3 sm:flex-row'>
                <Link
                  href='/services/booking'
                  className='inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-linear-to-r from-red-600 to-orange-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-950/40 transition hover:opacity-95'
                >
                  Book Now
                  <ArrowRight size={15} />
                </Link>
                <Link
                  href='/ai-advisor'
                  className='inline-flex items-center justify-center rounded-full border border-amber-400/35 bg-amber-400/15 px-6 py-3.5 text-sm font-bold text-amber-200 transition hover:bg-amber-400 hover:text-slate-950'
                >
                  AI Detailing Advisor
                </Link>
                <Link
                  href='/contact'
                  className='inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10'
                >
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* YouTube Video Modal */}
      {activeVideoId && (
        <div className='fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4'>
          <div className='relative w-full max-w-4xl'>
            <button
              type='button'
              aria-label='Close video'
              onClick={() => setActiveVideoId(null)}
              className='absolute -top-10 right-0 text-white text-3xl font-bold hover:text-red-500 transition'
            >
              ✕
            </button>

            <div className='w-full aspect-video bg-black rounded-lg overflow-hidden'>
              <iframe
                width='100%'
                height='100%'
                src={`https://www.youtube.com/embed/${activeVideoId}?autoplay=1`}
                title='Car Washing Video'
                frameBorder='0'
                allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture'
                allowFullScreen
              ></iframe>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default HomePage
