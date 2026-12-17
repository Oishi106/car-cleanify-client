'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, CheckCircle2, Clock, Crosshair, ShieldCheck, Sparkles } from 'lucide-react'

const ZONES = [
  {
    id: 'paint',
    label: 'Paint & Clear Coat',
    shortLabel: 'Ceramic Shield',
    serviceName: 'Ceramic Coating',
    slug: 'ceramic-coating',
    price: '৳7,999',
    duration: '5 hours',
    left: '78%',
    top: '42%',
    summary:
      'Protect glossy clear coat against UV fading, monsoon water spots, and fine swirl marks with bonded 9H ceramic layers.',
    steps: [
      'Two-stage iron decontamination and clay bar surface prep',
      'Single-step machine gloss enhancement polish',
      'Hydrophobic 9H SiO2 ceramic coat & infrared cure'
    ]
  },
  {
    id: 'hood',
    label: 'Hood & Engine Bay',
    shortLabel: 'Engine Bay',
    serviceName: 'Engine Bay Cleaning',
    slug: 'engine-bay-cleaning',
    price: '৳899',
    duration: '40 mins',
    left: '40%',
    top: '44%',
    summary:
      'Safely lift baked-on oil film, road dust, and grime from engine covers and hoses using dielectric-safe degreasers.',
    steps: [
      'Sensitive electronics and alternator moisture masking',
      'Foam degreasing and soft-bristle agitation across shrouds',
      'Anti-static satin trim dressing for a factory-fresh bay'
    ]
  },
  {
    id: 'headlights',
    label: 'Headlight Lenses',
    shortLabel: 'Headlights',
    serviceName: 'Headlight Restoration',
    slug: 'headlight-restoration',
    price: '৳999',
    duration: '35 mins',
    left: '49%',
    top: '59%',
    summary:
      'Eliminate yellowing haze and nighttime glare by restoring crystal-clear optical polycarbonate lenses with UV protection.',
    steps: [
      'Multi-grit wet sanding to strip oxidized clear layer',
      'Rotary optical compounding for sharp beam clarity',
      'UV-blocking ceramic lens seal to stop re-yellowing'
    ]
  },
  {
    id: 'cabin',
    label: 'Cabin & Leather Seats',
    shortLabel: 'Interior Care',
    serviceName: 'Leather Seat Care',
    slug: 'leather-seat-care',
    price: '৳1,599',
    duration: '70 mins',
    left: '58%',
    top: '27%',
    summary:
      'Deep-clean perforated leather, dash trim, and AC vents while restoring supple matte conditioning without sticky gloss.',
    steps: [
      'Crevice HEPA vacuuming across bolsters, tracks, and mats',
      'pH-neutral leather foam scrub and microfiber extraction',
      'Cracking-defense conditioning balm & fresh cabin finish'
    ]
  },
  {
    id: 'wheels',
    label: 'Alloys & Undercarriage',
    shortLabel: 'Wheels & Chassis',
    serviceName: 'Undercarriage Wash',
    slug: 'undercarriage-wash',
    price: '৳799',
    duration: '30 mins',
    left: '69%',
    top: '69%',
    summary:
      'Blast away corrosive monsoon mud, brake dust, and road tar trapped around wheel wells, calipers, and underbody rails.',
    steps: [
      'High-pressure angled undercarriage lance rinse',
      'Non-acidic iron-dissolving alloy wheel & barrel wash',
      'Rich satin rubber dressing for clean tire sidewalls'
    ]
  }
]

const CarHotspotInspector = () => {
  const [activeId, setActiveId] = useState(ZONES[0].id)
  const activeZone = ZONES.find((zone) => zone.id === activeId) || ZONES[0]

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
          <div className='flex flex-wrap gap-2'>
            {ZONES.map((zone) => {
              const selected = zone.id === activeZone.id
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
              {ZONES.map((zone, idx) => {
                const isActive = zone.id === activeZone.id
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
                Zone {ZONES.findIndex((z) => z.id === activeZone.id) + 1} of {ZONES.length} selected
              </span>
            </div>
          </div>

          {/* Right: Active Zone Treatment Card */}
          <div className='rounded-[32px] border border-white/12 bg-white/[0.04] p-7 backdrop-blur-2xl sm:p-8'>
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

            <p className='mt-2 text-2xl font-black text-red-400'>{activeZone.price}</p>

            <p className='mt-3 text-sm leading-relaxed text-slate-300'>{activeZone.summary}</p>

            <div className='mt-6 space-y-2.5 border-t border-white/10 pt-5'>
              <p className='text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400'>
                Studio Protocol
              </p>
              {activeZone.steps.map((step) => (
                <div key={step} className='flex items-start gap-2.5 text-sm text-slate-200'>
                  <CheckCircle2 size={16} className='mt-0.5 shrink-0 text-emerald-400' />
                  <span>{step}</span>
                </div>
              ))}
            </div>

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
              Performed by certified CarCleanify specialists with safe pH-balanced formulas.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default CarHotspotInspector
