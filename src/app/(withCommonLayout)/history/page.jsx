'use client'

import React, { useEffect } from 'react'
import Link from 'next/link'
import { ArrowRight, History, Sparkles } from 'lucide-react'

const fallbackHistoryImage = '/car1.png'

const timelineEvents = [
  {
    year: '2021',
    phase: 'Milestone 01 • Touchless Tech',
    title: 'Contactless Washing',
    description:
      'We launched with touchless high-pressure pre-rinse and pH-neutral snow foam jets—lifting stubborn road grit without physical brush contact that causes clear-coat swirl marks.',
    imageUrl:
      'https://images.unsplash.com/photo-1507136566006-cfc505b114fc?auto=format&fit=crop&w=600&q=85',
    side: 'left'
  },
  {
    year: '2022',
    phase: 'Milestone 02 • Eco Chemistry',
    title: 'Safety Materials',
    description:
      'Every wash bay transitioned to biodegradable, ammonia-free formulas and ultra-plush microfiber towels—keeping paint finishes, tinted glass, and delicate cabin leather safe.',
    imageUrl:
      'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=600&q=85',
    side: 'right'
  },
  {
    year: '2023',
    phase: 'Milestone 03 • Precision Gear',
    title: 'Modern Equipment',
    description:
      'We upgraded our facility with dual-action polishers, hot-water upholstery extractors, and filtered deionized spot-free water systems for faster, streak-free turnarounds.',
    imageUrl:
      'https://images.unsplash.com/photo-1493238792000-8113da705763?auto=format&fit=crop&w=600&q=85',
    side: 'left'
  },
  {
    year: '2024',
    phase: 'Milestone 04 • Deep Care',
    title: 'Extensive Cleaning',
    description:
      'Expanding beyond express washes, we introduced full-cabin sanitization, engine bay degreasing, headlight restoration, and multi-stage decontamination packages.',
    imageUrl:
      'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=600&q=85',
    side: 'right'
  },
  {
    year: '2025',
    phase: 'Milestone 05 • Ceramic Armor',
    title: 'Premium Finish',
    description:
      'We introduced bonded 9H SiO2 ceramic coatings, paint protection film, and LED inspection bay checks—delivering mirror-deep gloss and year-round monsoon and UV defense.',
    imageUrl:
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=600&q=85',
    side: 'left'
  },
  {
    year: '2026',
    phase: 'Milestone 06 • Smart Studio',
    title: 'Digital Booking & AI Care',
    description:
      'CarCleanify evolved into a connected studio—featuring live bay capacity booking, real-time order tracking, specialist profiles, and our AI Detailing Advisor.',
    imageUrl:
      'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=600&q=85',
    side: 'right'
  }
]

const HistoryPage = () => {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-in')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.15 }
    )
    document.querySelectorAll('.scroll-animate').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  const handleImageError = (e) => {
    e.currentTarget.onerror = null
    e.currentTarget.src = fallbackHistoryImage
  }

  return (
    <>
      <style>{`
        .timeline-line {
          position: absolute;
          left: 50%;
          top: 0;
          bottom: 0;
          width: 2px;
          transform: translateX(-50%);
          background: linear-gradient(to bottom, rgba(239, 68, 68, 0.25), #ef4444 12%, #ef4444 88%, rgba(239, 68, 68, 0.25));
        }

        .timeline-diamond {
          width: 15px;
          height: 15px;
          background: #ffffff;
          border: 3px solid #ef4444;
          transform: rotate(45deg);
          box-shadow: 0 0 0 5px rgba(239, 68, 68, 0.12);
        }

        .timeline-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 24px;
          box-shadow: 0 18px 42px rgba(15, 23, 42, 0.06);
        }

        .timeline-hr {
          height: 2px;
          background: linear-gradient(to right, rgba(239, 68, 68, 0.9), rgba(239, 68, 68, 0.25));
        }

        .timeline-hr-left {
          height: 2px;
          background: linear-gradient(to left, rgba(239, 68, 68, 0.9), rgba(239, 68, 68, 0.25));
        }

        @media (max-width: 768px) {
          .timeline-line {
            left: 18px;
            transform: none;
          }
        }

        @keyframes heroFadeDown {
          from { opacity: 0; transform: translateY(-24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .hero-title {
          animation: heroFadeDown 0.8s ease both;
        }
        .hero-bar {
          animation: heroFadeDown 0.8s ease 0.2s both;
        }
        .hero-subtitle {
          animation: heroFadeDown 0.8s ease 0.35s both;
        }

        .scroll-animate {
          opacity: 0;
          transition: opacity 0.65s ease, transform 0.65s ease;
        }
        .scroll-animate.from-left  { transform: translateX(-45px); }
        .scroll-animate.from-right { transform: translateX(45px); }
        .scroll-animate.from-bottom { transform: translateY(32px); }
        .scroll-animate.scale-in   { transform: scale(0.75); }
        .scroll-animate.animate-in {
          opacity: 1;
          transform: translate(0) scale(1);
        }
      `}</style>

      {/* Hero Section */}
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
              <History size={13} />
              Studio Journey
            </span>
            <h1 className='hero-title mb-6 text-5xl font-bold text-white lg:text-7xl'>
              Our History
            </h1>
            <div className='hero-bar mb-6 h-1 w-20 bg-red-500' />
            <p className='hero-subtitle text-xl text-gray-200'>
              From a single touchless wash bay in 2021 to an AI-assisted smart detailing studio in 2026.
            </p>
          </div>                      
        </div>              
      </div>           

      {/* Alternating Timeline */}
      <section className='bg-[#f4f6fa] py-20 px-6'>
        <div className='mx-auto max-w-7xl'>                  
          <div className='mx-auto mb-16 max-w-2xl text-center'>
            <span className='inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.22em] text-red-600'>
              <Sparkles size={12} />     
              2021 — 2026
            </span>
            <h2 className='mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl'>
              Milestones that shaped CarCleanify
            </h2>
          </div>

          <div className='relative'>
            <div className='timeline-line' />

            <div className='space-y-16 md:space-y-20'>
              {timelineEvents.map((event, index) => {
                const isLeft = event.side === 'left'
                const delay = `${index * 0.08}s`
                return (
                  <div key={event.year} className='relative'>
                    {/* Desktop layout */}
                    <div className='hidden md:block'>
                      <div className='relative flex items-center'>
                        {/* Center diamond above connector */}
                        <div className='absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2'>
                          <div className='timeline-diamond' />
                        </div>

                        {/* Center connector line to year */}
                        <div
                          className={`absolute left-1/2 top-1/2 z-0 -translate-y-1/2 ${
                            isLeft ? 'translate-x-0' : '-translate-x-full'
                          }`}
                        >
                          <div className={`${isLeft ? 'timeline-hr' : 'timeline-hr-left'} w-20`} />
                        </div>

                        {isLeft ? (
                          <>
                            {/* Card (left) */}
                            <div className='w-1/2 pr-16'>
                              <div
                                className='timeline-card group scroll-animate from-left px-9 py-10 text-center transition-all duration-300 hover:-translate-y-1 hover:border-red-300 hover:shadow-2xl'
                                style={{ transitionDelay: delay }}
                              >
                                <div className='mb-6 flex justify-center'>
                                  <div className='h-36 w-36 overflow-hidden rounded-full border-2 border-red-500/80 p-1 shadow-md'>
                                    <img
                                      src={event.imageUrl}
                                      alt={event.title}
                                      onError={handleImageError}
                                      className='h-full w-full rounded-full object-cover transition duration-500 group-hover:scale-105'
                                    />
                                  </div>
                                </div>
                                <span className='inline-flex rounded-full bg-red-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-red-600'>
                                  {event.phase}
                                </span>
                                <h3 className='mt-3 mb-3 text-2xl font-black text-slate-950'>
                                  {event.title}
                                </h3>
                                <p className='mx-auto max-w-md text-sm leading-relaxed text-slate-600'>
                                  {event.description}
                                </p>
                              </div>
                            </div>

                            {/* Year (right) */}
                            <div className='flex w-1/2 items-center pl-24'>
                              <div
                                className='scroll-animate scale-in'
                                style={{ transitionDelay: `calc(${delay} + 0.12s)` }}
                              >
                                <p className='text-xs font-bold uppercase tracking-[0.24em] text-red-500'>
                                  Studio Year
                                </p>
                                <div className='text-5xl font-black tracking-tight text-slate-950 lg:text-6xl'>
                                  {event.year}
                                </div>
                              </div>
                            </div>
                          </>
                        ) : (
                          <>
                            {/* Year (left) */}
                            <div className='flex w-1/2 items-center justify-end pr-24 text-right'>
                              <div
                                className='scroll-animate scale-in'
                                style={{ transitionDelay: `calc(${delay} + 0.12s)` }}
                              >
                                <p className='text-xs font-bold uppercase tracking-[0.24em] text-red-500'>
                                  Studio Year
                                </p>
                                <div className='text-5xl font-black tracking-tight text-slate-950 lg:text-6xl'>
                                  {event.year}
                                </div>
                              </div>
                            </div>

                            {/* Card (right) */}
                            <div className='w-1/2 pl-16'>
                              <div
                                className='timeline-card group scroll-animate from-right px-9 py-10 text-center transition-all duration-300 hover:-translate-y-1 hover:border-red-300 hover:shadow-2xl'
                                style={{ transitionDelay: delay }}
                              >
                                <div className='mb-6 flex justify-center'>
                                  <div className='h-36 w-36 overflow-hidden rounded-full border-2 border-red-500/80 p-1 shadow-md'>
                                    <img
                                      src={event.imageUrl}
                                      alt={event.title}
                                      onError={handleImageError}
                                      className='h-full w-full rounded-full object-cover transition duration-500 group-hover:scale-105'
                                    />
                                  </div>
                                </div>
                                <span className='inline-flex rounded-full bg-red-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-red-600'>
                                  {event.phase}
                                </span>
                                <h3 className='mt-3 mb-3 text-2xl font-black text-slate-950'>
                                  {event.title}
                                </h3>
                                <p className='mx-auto max-w-md text-sm leading-relaxed text-slate-600'>
                                  {event.description}
                                </p>
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Mobile layout */}
                    <div className='relative pl-12 md:hidden'>
                      <div className='absolute left-3 top-8 z-10'>
                        <div className='timeline-diamond' />
                      </div>
                      <div
                        className='scroll-animate scale-in mb-4'
                        style={{ transitionDelay: delay }}
                      >
                        <p className='text-[10px] font-bold uppercase tracking-[0.22em] text-red-500'>
                          Studio Year
                        </p>
                        <div className='text-3xl font-black text-slate-950'>{event.year}</div>
                      </div>
                      <div
                        className='timeline-card group scroll-animate from-bottom px-6 py-8 text-center transition hover:border-red-300'
                        style={{ transitionDelay: `calc(${delay} + 0.12s)` }}
                      >
                        <div className='mb-5 flex justify-center'>
                          <div className='h-28 w-28 overflow-hidden rounded-full border-2 border-red-500/80 p-1 shadow'>
                            <img
                              src={event.imageUrl}
                              alt={event.title}
                              onError={handleImageError}
                              className='h-full w-full rounded-full object-cover'
                            />
                          </div>
                        </div>
                        <span className='inline-flex rounded-full bg-red-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-red-600'>
                          {event.phase}
                        </span>
                        <h3 className='mt-3 mb-2.5 text-xl font-black text-slate-950'>
                          {event.title}
                        </h3>
                        <p className='text-sm leading-relaxed text-slate-600'>
                          {event.description}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Studio CTA */}
      <section className='border-t border-slate-200 bg-white py-14'>
        <div className='mx-auto max-w-7xl px-6'>
          <div className='rounded-[32px] border border-slate-200 bg-linear-to-br from-slate-50 via-white to-red-50/60 p-8 shadow-xs md:p-10'>
            <div className='flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center'>
              <div className='max-w-xl space-y-2.5'>
                <span className='inline-flex rounded-full bg-red-50 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-red-600'>
                  2026 Studio Experience
                </span>
                <h2 className='text-2xl font-black tracking-tight text-slate-950 sm:text-3xl'>
                  Ready to experience our latest detailing standards?
                </h2>
                <p className='text-sm leading-relaxed text-slate-600 sm:text-base'>
                  Browse our live packages or reserve a bay slot online in seconds.
                </p>
              </div>
              <div className='flex flex-wrap gap-3'>
                <Link
                  href='/services/booking'
                  className='inline-flex items-center justify-center gap-2 rounded-full bg-linear-to-r from-red-600 to-orange-500 px-7 py-3.5 text-sm font-bold text-white shadow-md shadow-red-500/20 transition hover:opacity-95'
                >
                  Book Appointment
                  <ArrowRight size={15} />
                </Link>
                <Link
                  href='/services'
                  className='inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-7 py-3.5 text-sm font-semibold text-slate-800 transition hover:border-slate-950'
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

export default HistoryPage
