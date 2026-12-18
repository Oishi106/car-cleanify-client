'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  Award,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  Users
} from 'lucide-react'

const fallbackPortrait = '/car1.png'

const TeamPage = () => {
  const [members, setMembers] = useState([])
  const [stats, setStats] = useState(null)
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
          throw new Error(data?.message || 'Unable to load studio specialists')
        }

        if (!active) return
        setMembers(Array.isArray(data.members) ? data.members : [])
        setStats(data.stats || null)
      } catch (err) {
        if (err?.name === 'AbortError' || !active) return
        setError(err instanceof Error ? err.message : 'Unable to load studio specialists')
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

  const bentoStats = useMemo(
    () => [
      {
        icon: Award,
        label: 'Certified Leads',
        value: loading ? '—' : `${stats?.totalSpecialists ?? members.length} Specialists`
      },
      {
        icon: Sparkles,
        label: 'Studio Bookings',
        value: loading ? '—' : (stats?.totalBookings ?? 0).toLocaleString('en-US')
      },
      {
        icon: Star,
        label: 'Average Rating',
        value: loading
          ? '—'
          : stats?.averageRating > 0
            ? `${Number(stats.averageRating).toFixed(2)} / 5.0`
            : '—'
      },
      {
        icon: ShieldCheck,
        label: 'Active Services',
        value: loading ? '—' : `${stats?.activeServices ?? 0} Packages`
      }
    ],
    [loading, stats, members.length]
  )

  return (
    <>
      {/* Signature Full-Bleed Hero Section */}
      <div
        className='relative flex min-h-[64vh] w-full items-center pt-24 pb-14'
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
              <Users size={13} />
              Studio Specialists
            </span>
            <h1 className='mb-5 text-5xl font-bold leading-tight text-white lg:text-7xl'>
              Our Team
            </h1>
            <div className='mb-5 h-1 w-20 bg-red-500' />
            <p className='text-lg leading-relaxed text-gray-200 sm:text-xl'>
              Meet the certified detailers, ceramic coating engineers, and concierge leads behind every CarCleanify transformation.
            </p>
          </div>
        </div>
      </div>

      {/* Live Studio Metrics Bento Strip */}
      <section className='border-b border-slate-200 bg-white py-8'>
        <div className='mx-auto grid max-w-7xl gap-4 px-6 sm:grid-cols-2 lg:grid-cols-4'>
          {bentoStats.map((stat) => {
            const Icon = stat.icon
            return (
              <div
                key={stat.label}
                className='flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-slate-50 px-5 py-4'
              >
                <div className='flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-red-500 to-orange-500 text-white shadow-sm'>
                  <Icon size={19} />
                </div>
                <div>
                  <p className='text-xs font-bold uppercase tracking-wider text-slate-400'>
                    {stat.label}
                  </p>
                  <p className='text-lg font-black text-slate-950'>{stat.value}</p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Team Grid */}
      <section className='bg-[#f4f6fa] py-20'>
        <div className='mx-auto max-w-7xl px-6'>
          <div className='mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between'>
            <div>
              <span className='inline-flex rounded-full bg-red-50 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.22em] text-red-600'>
                Leadership
              </span>
              <h2 className='mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl'>
                Dedicated experts for every stage of care
              </h2>
            </div>
            <Link
              href='/team-details'
              className='inline-flex w-fit items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-800 transition hover:border-slate-950 hover:bg-slate-950 hover:text-white'
            >
              Explore Role Standards
              <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <div className='grid gap-7 sm:grid-cols-2 xl:grid-cols-4'>
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className='h-[460px] rounded-[30px] border border-slate-200 bg-white animate-pulse'
                />
              ))}
            </div>
          ) : error || members.length === 0 ? (
            <div className='rounded-[30px] border border-slate-200 bg-white p-12 text-center'>
              <h3 className='text-xl font-black text-slate-950'>
                {error || 'No studio specialists found right now.'}
              </h3>
              <p className='mt-2 text-sm text-slate-500'>
                Ensure the backend server is running to load live CarCleanify team profiles.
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
            <div className='grid gap-7 sm:grid-cols-2 xl:grid-cols-4'>
              {members.map((member) => (
                <article
                  key={member._id || member.slug}
                  className='group flex flex-col overflow-hidden rounded-[30px] border border-slate-200/90 bg-white shadow-xs transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl'
                >
                  {/* Portrait Frame */}
                  <Link
                    href={`/team-details?member=${member.slug}`}
                    className='relative h-72 overflow-hidden bg-slate-100'
                  >
                    <img
                      src={member.image || fallbackPortrait}
                      alt={member.name}
                      className='h-full w-full object-cover object-top transition duration-700 group-hover:scale-105'
                      onError={(e) => {
                        e.currentTarget.src = fallbackPortrait
                      }}
                    />
                    <div className='absolute inset-0 bg-linear-to-t from-black/70 via-black/15 to-transparent' />

                    <span className='absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-900 shadow'>
                      {member.department}
                    </span>

                    <div className='absolute bottom-4 left-4 right-4 flex items-center justify-between text-white'>
                      <span className='rounded-full bg-black/55 px-3 py-1 text-xs font-semibold backdrop-blur-md'>
                        {member.experience} exp
                      </span>
                      <span className='inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-xs font-black text-slate-950'>
                        <Star size={11} className='fill-slate-950' />{' '}
                        {Number(member.rating || 5).toFixed(1)}
                      </span>
                    </div>
                  </Link>

                  {/* Info */}
                  <div className='flex flex-1 flex-col p-6'>
                    <p className='text-xs font-bold uppercase tracking-[0.2em] text-red-500'>
                      {member.role}
                    </p>
                    <Link href={`/team-details?member=${member.slug}`}>
                      <h3 className='mt-1.5 text-2xl font-black text-slate-950 transition group-hover:text-red-600'>
                        {member.name}
                      </h3>
                    </Link>
                    <p className='mt-2.5 flex-1 text-sm leading-relaxed text-slate-600'>
                      {member.specialty}
                    </p>

                    <div className='mt-4 flex flex-wrap gap-1.5'>
                      {(member.certifications || []).slice(0, 2).map((cert) => (
                        <span
                          key={cert}
                          className='inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700'
                        >
                          <CheckCircle2 size={11} className='text-emerald-500' />
                          {cert}
                        </span>
                      ))}
                    </div>

                    <div className='mt-6 border-t border-slate-100 pt-4'>
                      <Link
                        href={`/team-details?member=${member.slug}`}
                        className='inline-flex w-full items-center justify-center gap-2 rounded-full bg-slate-950 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-red-600'
                      >
                        View Specialist Profile
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Sleek Light 2026 Support Banner */}
      <section className='border-t border-slate-200 bg-white py-14'>
        <div className='mx-auto max-w-7xl px-6'>
          <div className='rounded-[32px] border border-slate-200 bg-linear-to-br from-slate-50 via-white to-red-50/60 p-8 shadow-xs md:p-10'>
            <div className='flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center'>
              <div className='max-w-xl space-y-2.5'>
                <span className='inline-flex rounded-full bg-red-50 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-red-600'>
                  Book With Experts
                </span>
                <h2 className='text-2xl font-black tracking-tight text-slate-950 sm:text-3xl'>
                  Need help choosing the right service for your car?
                </h2>
                <p className='text-sm leading-relaxed text-slate-600 sm:text-base'>
                  Reserve your bay slot online or talk to our concierge team for a personalized recommendation.
                </p>
              </div>

              <div className='flex flex-wrap gap-3'>
                <Link
                  href='/services/booking'
                  className='inline-flex items-center justify-center rounded-full bg-linear-to-r from-red-600 to-orange-500 px-7 py-3.5 text-sm font-bold text-white shadow-md shadow-red-500/20 transition hover:opacity-95'
                >
                  Book Appointment
                </Link>
                <Link
                  href='/contact'
                  className='inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-7 py-3.5 text-sm font-semibold text-slate-800 transition hover:border-slate-950'
                >
                  Talk to Us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default TeamPage
