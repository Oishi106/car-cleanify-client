'use client'

import React, { Suspense, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  HeartHandshake,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  Zap
} from 'lucide-react'

const fallbackPortrait = '/car1.png'

const formatBDT = (amount) => `৳${Number(amount || 0).toLocaleString('en-US')}`

const studioValues = [
  {
    icon: ShieldCheck,
    title: 'Quality',
    desc: 'Every vehicle receives a final LED studio inspection before handover.'
  },
  {
    icon: HeartHandshake,
    title: 'Trust',
    desc: 'Transparent pricing and honest recommendations tailored to your car.'
  },
  {
    icon: Zap,
    title: 'Speed',
    desc: 'Organized studio bays keep turnaround tight without cutting corners.'
  },
  {
    icon: Sparkles,
    title: 'Care',
    desc: 'pH-neutral chemistry and plush microfiber tools safe for every finish.'
  }
]

const TeamDetailsContent = () => {
  const searchParams = useSearchParams()
  const router = useRouter()
  const requestedSlug = searchParams?.get('member') || ''

  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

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

    const loadTeam = async () => {
      setLoading(true)
      setError('')

      try {
        const res = await fetch(`${backendUrl}/api/team`, {
          signal: controller.signal
        })
        const data = await res.json().catch(() => null)

        if (!res.ok || !data?.success) {
          throw new Error(data?.message || 'Unable to load specialist profile')
        }

        if (!active) return
        setMembers(Array.isArray(data.members) ? data.members : [])
      } catch (err) {
        if (err?.name === 'AbortError' || !active) return
        setError(err instanceof Error ? err.message : 'Unable to load specialist profile')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadTeam()

    return () => {
      active = false
      controller.abort()
    }
  }, [backendUrl, reloadKey])

  const member = useMemo(() => {
    if (members.length === 0) return null
    if (!requestedSlug) return members[0]
    return members.find((item) => item.slug === requestedSlug) || members[0]
  }, [members, requestedSlug])

  if (loading) {
    return (
      <div className='min-h-screen bg-[#f4f6fa]'>
        <div className='bg-[#090c14] pt-28 pb-16'>
          <div className='mx-auto grid max-w-7xl items-center gap-10 px-6 lg:grid-cols-[1.08fr_0.92fr]'>
            <div className='space-y-4 animate-pulse'>
              <div className='h-8 w-40 rounded-full bg-white/10' />
              <div className='h-12 w-72 rounded-xl bg-white/10' />
              <div className='h-20 w-full rounded-xl bg-white/10' />
            </div>
            <div className='h-[360px] rounded-[32px] bg-white/10 animate-pulse' />
          </div>
        </div>
        <div className='mx-auto max-w-7xl px-6 py-14'>
          <div className='h-96 rounded-[32px] border border-slate-200 bg-white animate-pulse' />
        </div>
      </div>
    )
  }

  if (error || !member) {
    return (
      <div className='min-h-screen bg-slate-50'>
        <div className='bg-slate-950 pt-24 pb-8' />
        <section className='mx-auto max-w-lg px-6 py-20 text-center'>
          <div className='rounded-[32px] border border-slate-200 bg-white p-10 shadow-lg'>
            <span className='inline-flex rounded-full bg-red-50 px-4 py-1 text-xs font-bold uppercase tracking-[0.2em] text-red-600'>
              Specialist Unavailable
            </span>
            <h1 className='mt-4 text-2xl font-black text-slate-950'>
              {error || 'No specialist profiles found'}
            </h1>
            <div className='mt-6 flex justify-center gap-3'>
              <button
                type='button'
                onClick={() => setReloadKey((prev) => prev + 1)}
                className='inline-flex items-center gap-2 rounded-full bg-slate-950 px-6 py-3 text-sm font-bold text-white transition hover:bg-red-600'
              >
                <RefreshCw size={15} />
                Retry
              </button>
              <Link
                href='/team'
                className='inline-flex rounded-full border border-slate-300 px-6 py-3 text-sm font-bold text-slate-800'
              >
                Back to Team
              </Link>
            </div>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className='min-h-screen bg-[#f4f6fa] text-slate-900'>
      {/* 2026 Split Editorial Dark Hero */}
      <section className='relative overflow-hidden bg-[#090c14] pt-28 pb-16 text-white'>
        <div className='pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(239,68,68,0.18),_transparent_42%),radial-gradient(circle_at_bottom_right,_rgba(249,115,22,0.12),_transparent_40%)]' />
        <div className='pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:48px_48px]' />

        <div className='relative z-10 mx-auto grid max-w-7xl items-center gap-10 px-6 lg:grid-cols-[1.08fr_0.92fr]'>
          {/* Left: Clean Specialist Profile Header */}
          <div>
            <Link
              href='/team'
              className='mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-slate-200 backdrop-blur-md transition hover:bg-white hover:text-slate-950'
            >
              <ArrowLeft size={14} />
              All Team Members
            </Link>

            <div className='mb-4 flex flex-wrap items-center gap-3 text-xs font-bold'>
              <span className='rounded-full bg-linear-to-r from-red-600 to-orange-500 px-3.5 py-1 uppercase tracking-wider text-white'>
                {member.department}
              </span>
              <span className='inline-flex items-center gap-1.5 text-slate-300'>
                <Award size={14} className='text-red-400' />
                {member.experience} Experience
              </span>
              <span className='inline-flex items-center gap-1 text-amber-300'>
                <Star size={14} className='fill-amber-400 text-amber-400' />
                {Number(member.rating || 5).toFixed(1)} Rating
              </span>
            </div>

            <h1 className='text-4xl font-black leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl'>
              {member.name}
            </h1>
            <p className='mt-2 text-lg font-bold text-red-400'>{member.role}</p>

            <div className='my-5 h-1 w-16 rounded-full bg-linear-to-r from-red-500 to-orange-500' />

            <p className='max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base'>
              {member.bio}
            </p>

            <div className='mt-7 grid max-w-md grid-cols-3 gap-3'>
              <div className='rounded-2xl border border-white/10 bg-white/[0.05] p-3.5'>
                <p className='text-[11px] uppercase tracking-wider text-slate-400'>Experience</p>
                <p className='mt-1 text-lg font-black text-white'>{member.experience}</p>
              </div>
              <div className='rounded-2xl border border-white/10 bg-white/[0.05] p-3.5'>
                <p className='text-[11px] uppercase tracking-wider text-slate-400'>Serviced</p>
                <p className='mt-1 text-lg font-black text-white'>{member.vehiclesServiced}</p>
              </div>
              <div className='rounded-2xl border border-white/10 bg-white/[0.05] p-3.5'>
                <p className='text-[11px] uppercase tracking-wider text-slate-400'>Rating</p>
                <p className='mt-1 text-lg font-black text-amber-300'>
                  {Number(member.rating || 5).toFixed(1)} ★
                </p>
              </div>
            </div>
          </div>

          {/* Right: Clean Framed Portrait */}
          <div className='relative overflow-hidden rounded-[32px] border border-white/15 bg-white/[0.04] p-2.5 shadow-[0_25px_80px_rgba(0,0,0,0.65)] backdrop-blur-xl'>
            <div className='overflow-hidden rounded-[24px] bg-slate-900'>
              <img
                src={member.image || fallbackPortrait}
                alt={member.name}
                className='h-[320px] w-full object-cover object-top sm:h-[400px]'
                onError={(e) => {
                  e.currentTarget.src = fallbackPortrait
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Specialist Switcher Bar */}
      <section className='sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur-xl'>
        <div className='mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4'>
          <p className='text-xs font-bold uppercase tracking-[0.22em] text-slate-400'>
            Switch Specialist
          </p>
          <div className='flex flex-wrap gap-2'>
            {members.map((item) => {
              const active = item.slug === member.slug
              return (
                <button
                  key={item._id || item.slug}
                  type='button'
                  onClick={() => router.push(`/team-details?member=${item.slug}`, { scroll: false })}
                  className={`rounded-full border px-4 py-2 text-xs font-bold transition ${
                    active
                      ? 'border-slate-950 bg-slate-950 text-white shadow-sm'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-red-300 hover:text-red-600'
                  }`}
                >
                  {item.name}
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* Bento Details Body */}
      <section className='py-14'>
        <div className='mx-auto grid max-w-7xl items-start gap-8 px-6 lg:grid-cols-[1.08fr_0.92fr]'>
          {/* Left: Role Coverage & Certifications */}
          <div className='space-y-6 rounded-[32px] border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8'>
            <div>
              <span className='inline-flex rounded-full bg-red-50 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.22em] text-red-600'>
                What This Role Covers
              </span>
              <h2 className='mt-3 text-3xl font-black tracking-tight text-slate-950'>
                Studio Workflow & Expertise
              </h2>
              <p className='mt-2 text-sm leading-relaxed text-slate-600 sm:text-base'>
                {member.specialty}. Every step follows documented CarCleanify quality benchmarks from check-in to handover.
              </p>
            </div>

            {Array.isArray(member.highlights) && member.highlights.length > 0 && (
              <div className='grid gap-4'>
                {member.highlights.map((item, index) => (
                  <div
                    key={item.title}
                    className='flex items-start gap-4 rounded-3xl border border-slate-200/80 bg-slate-50/70 p-4 transition hover:-translate-y-0.5 hover:bg-white hover:shadow-md'
                  >
                    <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-red-500 to-orange-500 text-xs font-black text-white shadow-sm'>
                      {String(index + 1).padStart(2, '0')}
                    </div>
                    <div>
                      <h3 className='text-base font-bold text-slate-950'>{item.title}</h3>
                      <p className='mt-1 text-sm leading-relaxed text-slate-600'>{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {Array.isArray(member.certifications) && member.certifications.length > 0 && (
              <div className='border-t border-slate-100 pt-5'>
                <p className='mb-3 text-xs font-bold uppercase tracking-[0.2em] text-slate-400'>
                  Verified Certifications
                </p>
                <div className='flex flex-wrap gap-2'>
                  {member.certifications.map((cert) => (
                    <span
                      key={cert}
                      className='inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-800'
                    >
                      <CheckCircle2 size={14} className='text-emerald-600' />
                      {cert}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Obsidian Service Values + Book With Specialist */}
          <div className='space-y-6'>
            <div className='rounded-[32px] border border-slate-800 bg-[#090c14] p-7 text-white shadow-xl sm:p-8'>
              <span className='text-xs font-bold uppercase tracking-[0.24em] text-red-400'>
                Service Values
              </span>
              <h2 className='mt-2 text-2xl font-black text-white sm:text-3xl'>
                Standards Behind Every Handover
              </h2>

              <div className='mt-7 grid gap-4 sm:grid-cols-2'>
                {studioValues.map((val) => {
                  const Icon = val.icon
                  return (
                    <div
                      key={val.title}
                      className='rounded-3xl border border-white/10 bg-white/[0.05] p-5'
                    >
                      <div className='mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-red-500/20 text-red-400'>
                        <Icon size={18} />
                      </div>
                      <p className='text-sm font-bold text-white'>{val.title}</p>
                      <p className='mt-1.5 text-xs leading-relaxed text-slate-300'>{val.desc}</p>
                    </div>
                  )
                })}
              </div>
            </div>

            {member.recommendedService && (
              <div className='rounded-[32px] border border-slate-200/80 bg-white p-7 shadow-xs sm:p-8'>
                <span className='text-xs font-bold uppercase tracking-[0.22em] text-red-500'>
                  Direct Reservation
                </span>
                <h3 className='mt-2 text-2xl font-black text-slate-950'>
                  Book with {member.name.split(' ')[0]}&apos;s team
                </h3>
                <p className='mt-2 text-sm leading-relaxed text-slate-600'>
                  Recommended specialty package:{' '}
                  <strong className='text-slate-950'>{member.recommendedService.name}</strong> —{' '}
                  <strong className='text-red-600'>
                    {formatBDT(member.recommendedService.price)}
                  </strong>
                  {member.recommendedService.duration
                    ? ` (${member.recommendedService.duration})`
                    : ''}
                  .
                </p>

                <div className='mt-6 flex flex-wrap gap-3'>
                  <Link
                    href={`/services/booking?service=${encodeURIComponent(member.recommendedService.slug)}`}
                    className='inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-linear-to-r from-red-600 to-orange-500 px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-red-500/20 transition hover:opacity-95'
                  >
                    Book This Service
                    <ArrowRight size={15} />
                  </Link>
                  <Link
                    href='/pricing'
                    className='inline-flex items-center justify-center rounded-full border border-slate-300 px-6 py-3.5 text-sm font-semibold text-slate-800 transition hover:border-slate-950'
                  >
                    View Pricing
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

const TeamDetailsPage = () => (
  <Suspense fallback={<div className='min-h-screen bg-[#f4f6fa]' />}>
    <TeamDetailsContent />
  </Suspense>
)

export default TeamDetailsPage
