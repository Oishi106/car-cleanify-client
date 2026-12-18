'use client'

import React, { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, CheckCircle2, Clock, Crosshair, ShieldCheck, Sparkles } from 'lucide-react'

const ZONE_SLOTS = [
  {
    id: 'paint',
    label: 'Paint & Clear Coat',
    shortLabel: 'Ceramic Shield',
    slug: 'ceramic-coating',
    keywords: ['ceramic', 'paint', 'wax'],
    left: '78%',
    top: '42%'
  },
  {
    id: 'hood',
    label: 'Hood & Engine Bay',
    shortLabel: 'Engine Bay',
    slug: 'engine-bay-cleaning',
    keywords: ['engine'],
    left: '40%',
    top: '44%'
  },
  {
    id: 'headlights',
    label: 'Headlight Lenses',
    shortLabel: 'Headlights',
    slug: 'headlight-restoration',
    keywords: ['headlight'],
    left: '49%',
    top: '59%'
  },
  {
    id: 'cabin',
    label: 'Cabin & Leather Seats',
    shortLabel: 'Interior Care',
    slug: 'leather-seat-care',
    keywords: ['leather', 'interior', 'seat'],
    left: '58%',
    top: '27%'
  },
  {
    id: 'wheels',
    label: 'Alloys & Undercarriage',
    shortLabel: 'Wheels & Chassis',
    slug: 'undercarriage-wash',
    keywords: ['undercarriage', 'wheel', 'wash'],
    left: '69%',
    top: '69%'
  }
]

const formatBDT = (amount) => `৳${Number(amount || 0).toLocaleString('en-US')}`

const CarHotspotInspector = ({ services = [], loading = false }) => {
  const zones = useMemo(() => {
    if (!Array.isArray(services) || services.length === 0) return []

    const usedIds = new Set()

    return ZONE_SLOTS.map((slot) => {
      let matched = services.find((svc) => svc.slug === slot.slug && !usedIds.has(svc._id))

      if (!matched) {
        matched = services.find((svc) => {
          if (usedIds.has(svc._id)) return false
          const haystack = `${svc.name || ''} ${svc.slug || ''}`.toLowerCase()
          return slot.keywords.some((kw) => haystack.includes(kw))
        })
      }

      if (!matched) return null
      usedIds.add(matched._id)

      const hasDiscount =
        typeof matched.discountPrice === 'number' &&
        matched.discountPrice > 0 &&
        matched.discountPrice < matched.price

      return {
        id: slot.id,
        label: slot.label,
        shortLabel: slot.shortLabel,
        left: slot.left,
        top: slot.top,
        serviceName: matched.name,
        slug: matched.slug,
        price: formatBDT(hasDiscount ? matched.discountPrice : matched.price),
        originalPrice: hasDiscount ? formatBDT(matched.price) : null,
        duration: matched.duration,
        summary: matched.description,
        steps: Array.isArray(matched.features) ? matched.features : []
      }
    }).filter(Boolean)
  }, [services])

  const [activeId, setActiveId] = useState(ZONE_SLOTS[0].id)
  const activeZone = zones.find((zone) => zone.id === activeId) || zones[0] || null
  const activeIndex = activeZone ? zones.findIndex((z) => z.id === activeZone.id) : -1

  return (
    <section className='relative overflow-hidden bg-[#090c14] px-6 py-24 text-white'>
      {/* Subtle Studio Grid & Spotlight */}
      <div className='pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_32%_55%,_rgba(239,68,68,0.16),_transparent_52%)]' />
      <div className='pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:48px_48px]' />

      <div className='relative mx-auto max-w-7xl'>
        {/* Section Heading */}
        <div className='mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between'>
          <div className='max-w-2xl'>
            <span className='inline-flex items-center gap-2 rounded-full border border-red-400/30 bg-red-500/15 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.22em] text-red-300'>
              <Crosshair size={13} />
              Interactive Detailing Map
            </span>
            <h2 className='mt-4 text-3xl font-black leading-tight tracking-tight text-white sm:text-5xl'>
              Inspect every zone before you book
            </h2>
          </div>

          {/* Quick Zone Pills */}
          {zones.length > 0 && (
            <div className='flex flex-wrap gap-2'>
              {zones.map((zone) => {
                const selected = activeZone && zone.id === activeZone.id
                return (
                  <button
                    key={zone.id}
                    type='button'
                    onClick={() => setActiveId(zone.id)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                      selected
                        ? 'border-red-500 bg-linear-to-r from-red-600 to-orange-500 text-white shadow-md shadow-red-950/40'
                        : 'border-white/15 bg-white/[0.05] text-slate-300 hover:border-white/30 hover:text-white'
                    }`}
                  >
                    {zone.shortLabel}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Main Interactive Stage */}
        <div className='grid items-center gap-8 lg:grid-cols-[1.25fr_0.75fr]'>
          {/* Left: Car Showroom Stage with Interactive Radar Hotspots */}
          <div className='relative overflow-hidden rounded-[32px] border border-white/10 bg-linear-to-b from-white/[0.05] to-white/[0.02] p-5 sm:p-8'>
            <div className='pointer-events-none absolute bottom-6 left-1/2 h-16 w-4/5 -translate-x-1/2 rounded-full bg-red-500/20 blur-2xl' />

            <div className='relative mx-auto w-full max-w-2xl'>
              <img
                src='/car1.png'
                alt='CarCleanify interactive vehicle zone map'
                className='relative z-0 block h-auto w-full select-none object-contain drop-shadow-[0_24px_38px_rgba(0,0,0,0.85)]'
                draggable={false}
              />

              {/* Interactive Hotspot Pins */}
              {zones.map((zone, idx) => {
                const isActive = activeZone && zone.id === activeZone.id
                return (
                  <button
                    key={zone.id}
                    type='button'
                    onClick={() => setActiveId(zone.id)}
                    onMouseEnter={() => setActiveId(zone.id)}
                    style={{ left: zone.left, top: zone.top }}
                    aria-label={`Inspect ${zone.label}`}
                    className='group absolute z-10 -translate-x-1/2 -translate-y-1/2 focus:outline-none'
                  >
                    {isActive && (
                      <span className='absolute inset-0 -m-2 rounded-full bg-red-500/45 animate-ping' />
                    )}
                    <span
                      className={`relative flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-black transition-all duration-300 sm:h-9 sm:w-9 ${
                        isActive
                          ? 'scale-110 border-white bg-linear-to-r from-red-600 to-orange-500 text-white shadow-lg shadow-red-600/50'
                          : 'border-white/70 bg-slate-950/90 text-slate-200 hover:scale-110 hover:border-red-400'
                      }`}
                    >
                      {idx + 1}
                    </span>

                    <span
                      className={`pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-bold shadow-lg transition-all duration-200 ${
                        isActive
                          ? 'border-red-400/50 bg-slate-950/95 text-white opacity-100'
                          : 'border-white/15 bg-slate-950/90 text-slate-200 opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      {zone.shortLabel}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className='mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 text-xs text-slate-400'>
              <span>Click or hover any numbered point on the vehicle</span>
              <span className='inline-flex items-center gap-1.5 font-semibold text-amber-300'>
                <Sparkles size={13} />
                {zones.length > 0 && activeIndex >= 0
                  ? `Zone ${activeIndex + 1} of ${zones.length} selected`
                  : loading
                    ? 'Syncing live studio zones...'
                    : 'No active zone services available'}
              </span>
            </div>
          </div>

          {/* Right: Active Zone Treatment Card */}
          <div className='rounded-[32px] border border-white/12 bg-white/[0.04] p-7 backdrop-blur-2xl sm:p-8'>
            {loading ? (
              <div className='space-y-4 animate-pulse'>
                <div className='h-6 w-36 rounded-full bg-white/10' />
                <div className='h-8 w-56 rounded-lg bg-white/10' />
                <div className='h-7 w-24 rounded-lg bg-white/10' />
                <div className='h-16 w-full rounded-xl bg-white/10' />
                <div className='space-y-2 border-t border-white/10 pt-4'>
                  <div className='h-4 w-full rounded bg-white/10' />
                  <div className='h-4 w-5/6 rounded bg-white/10' />
                  <div className='h-4 w-4/6 rounded bg-white/10' />
                </div>
              </div>
            ) : activeZone ? (
              <>
                <div className='flex flex-wrap items-center justify-between gap-2'>
                  <span className='rounded-full border border-amber-400/30 bg-amber-400/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300'>
                    {activeZone.label}
                  </span>
                  <span className='inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300'>
                    <Clock size={14} className='text-red-400' />
                    {activeZone.duration}
                  </span>
                </div>

                <h3 className='mt-4 text-2xl font-black text-white sm:text-3xl'>
                  {activeZone.serviceName}
                </h3>

                <div className='mt-2 flex items-baseline gap-2.5'>
                  <p className='text-2xl font-black text-red-400'>{activeZone.price}</p>
                  {activeZone.originalPrice && (
                    <span className='text-sm text-slate-400 line-through'>
                      {activeZone.originalPrice}
                    </span>
                  )}
                </div>

                <p className='mt-3 text-sm leading-relaxed text-slate-300'>{activeZone.summary}</p>

                {activeZone.steps.length > 0 && (
                  <div className='mt-6 space-y-2.5 border-t border-white/10 pt-5'>
                    <p className='text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400'>
                      Included Protocol
                    </p>
                    {activeZone.steps.map((step) => (
                      <div key={step} className='flex items-start gap-2.5 text-sm text-slate-200'>
                        <CheckCircle2 size={16} className='mt-0.5 shrink-0 text-emerald-400' />
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className='mt-7 flex flex-col gap-3 sm:flex-row'>
                  <Link
                    href={`/services/booking?service=${activeZone.slug}`}
                    className='inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-linear-to-r from-red-600 to-orange-500 px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-red-950/40 transition hover:opacity-95'
                  >
                    Book This Zone
                    <ArrowRight size={14} />
                  </Link>
                  <Link
                    href={`/services/${activeZone.slug}`}
                    className='inline-flex items-center justify-center rounded-full border border-white/15 bg-white/[0.05] px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-white/10'
                  >
                    Details
                  </Link>
                </div>

                <p className='mt-5 flex items-center gap-2 text-[11px] text-slate-400'>
                  <ShieldCheck size={14} className='shrink-0 text-emerald-400' />
                  Live pricing and duration synced directly from CarCleanify studio catalog.
                </p>
              </>
            ) : (
              <div className='space-y-4'>
                <h3 className='text-xl font-black text-white'>Live Zone Services Unavailable</h3>
                <p className='text-sm leading-relaxed text-slate-300'>
                  We could not load active zone treatments right now. Browse the full studio service directory to book directly.
                </p>
                <Link
                  href='/services'
                  className='inline-flex items-center justify-center gap-2 rounded-full bg-linear-to-r from-red-600 to-orange-500 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white'
                >
                  Explore All Services
                  <ArrowRight size={14} />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default CarHotspotInspector
