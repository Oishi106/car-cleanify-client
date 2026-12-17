'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, CheckCircle2, Mail, MapPin, Phone, Sparkles } from 'lucide-react'

const exploreLinks = [
  { label: 'About Us', href: '/about' },
  { label: 'All Services', href: '/services' },
  { label: 'Book Appointment', href: '/services/booking' },
  { label: 'CarCare Shop', href: '/shop' },
  { label: 'Detailing Blog', href: '/blog' }
]

const quickLinks = [
  { label: 'Pricing Plans', href: '/pricing' },
  { label: 'Our Specialists', href: '/team' },
  { label: 'Our Story', href: '/history' },
  { label: 'General FAQ', href: '/faq' },
  { label: 'Contact Support', href: '/contact' }
]

const Footer = () => {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const handleSubscribe = (event) => {
    event.preventDefault()
    if (!email.trim()) return
    setSubscribed(true)
    setEmail('')
    window.setTimeout(() => setSubscribed(false), 3500)
  }

  const renderAnimatedLink = (item) => (
    <li key={item.href}>
      <Link
        href={item.href}
        className='group inline-flex items-center gap-2 text-slate-400 transition-all duration-300 hover:translate-x-1.5 hover:text-white'
      >
        <span className='h-0.5 w-0 rounded-full bg-linear-to-r from-red-500 to-orange-400 transition-all duration-300 group-hover:w-3.5' />
        <span className='relative'>
          {item.label}
          <span className='absolute -bottom-0.5 left-0 h-px w-0 bg-linear-to-r from-red-500/80 to-orange-400/80 transition-all duration-300 group-hover:w-full' />
        </span>
      </Link>
    </li>
  )

  return (
    <footer className='relative overflow-hidden border-t border-white/10 bg-[#090c14] text-slate-300'>
      <div className='pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-red-600/10 blur-[110px]' />
      <div className='pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-orange-500/10 blur-[110px]' />

      <div className='relative mx-auto max-w-7xl px-6 pb-10 pt-16'>
        <div className='grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr_0.8fr_1.1fr]'>
          {/* Brand & Contact Info */}
          <div>
            <Link href='/' className='group mb-6 inline-flex items-center gap-3'>
              <img
                src='/logo.png'
                alt='CarCleanify Logo'
                className='h-11 w-11 object-contain transition-transform duration-300 group-hover:scale-105'
              />
              <div>
                <span className='block text-xl font-black tracking-tight text-white'>CarCleanify</span>
                <span className='inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.22em] text-red-400'>
                  <Sparkles size={10} /> Detailing Studio
                </span>
              </div>
            </Link>

            <p className='mb-6 max-w-xs text-sm leading-relaxed text-slate-400'>
              Studio-grade car washing, ceramic paint protection, and interior sanitization across Dhaka.
            </p>

            <div className='space-y-3 text-sm'>
              <div className='flex items-start gap-3 text-slate-300'>
                <MapPin size={17} className='mt-0.5 shrink-0 text-red-400' />
                <span>Level 3, House 12, Road 7, Uttara, Dhaka</span>
              </div>
              <div className='flex items-center gap-3 text-slate-300'>
                <Mail size={17} className='shrink-0 text-red-400' />
                <a href='mailto:support@carcleanify.com' className='transition-colors duration-300 hover:text-white'>
                  support@carcleanify.com
                </a>
              </div>
              <div className='flex items-center gap-3 text-slate-300'>
                <Phone size={17} className='shrink-0 text-red-400' />
                <a href='tel:+8801812456789' className='transition-colors duration-300 hover:text-white'>
                  +880 1812-456789
                </a>
              </div>
            </div>
          </div>

          {/* Company Links */}
          <div>
            <h3 className='mb-5 text-xs font-bold uppercase tracking-[0.24em] text-white'>Explore</h3>
            <ul className='space-y-3 text-sm'>{exploreLinks.map(renderAnimatedLink)}</ul>
          </div>

          {/* Support & Pages */}
          <div>
            <h3 className='mb-5 text-xs font-bold uppercase tracking-[0.24em] text-white'>Quick Links</h3>
            <ul className='space-y-3 text-sm'>{quickLinks.map(renderAnimatedLink)}</ul>
          </div>

          {/* Newsletter & Socials */}
          <div>
            <h3 className='mb-5 text-xs font-bold uppercase tracking-[0.24em] text-white'>Stay Updated</h3>
            <p className='mb-4 text-sm leading-relaxed text-slate-400'>
              Get seasonal car care checklists, ceramic coat offers, and studio updates.
            </p>

            <form onSubmit={handleSubscribe} className='flex overflow-hidden rounded-full border border-white/15 bg-white/[0.05] p-1 transition focus-within:border-red-500/60'>
              <input
                type='email'
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder='Enter your email'
                className='w-full bg-transparent px-4 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none'
              />
              <button
                type='submit'
                aria-label='Subscribe'
                className='inline-flex shrink-0 items-center justify-center rounded-full bg-linear-to-r from-red-600 to-orange-500 px-4 py-2 text-white transition-transform duration-300 hover:scale-105'
              >
                <ArrowRight size={17} />
              </button>
            </form>

            {subscribed && (
              <p className='mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-emerald-400'>
                <CheckCircle2 size={14} /> Subscribed! Watch your inbox for detailing tips.
              </p>
            )}

            <div className='mt-6 flex items-center gap-2.5'>
              {[
                { label: 'Facebook', href: '/contact', path: 'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z' },
                { label: 'Instagram', href: '/contact', path: 'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zM5.838 12a6.162 6.162 0 1 1 12.324 0 6.162 6.162 0 0 1-12.324 0zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm4.965-10.322a1.44 1.44 0 1 1 2.881.001 1.44 1.44 0 0 1-2.881-.001z' },
                { label: 'YouTube', href: '/contact', path: 'M12 0c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm4.441 16.892c-2.102.144-6.784.144-8.883 0-2.276-.156-2.541-1.27-2.558-4.892.017-3.629.285-4.736 2.558-4.892 2.099-.144 6.782-.144 8.883 0 2.277.156 2.541 1.27 2.559 4.892-.018 3.629-.285 4.736-2.559 4.892zm-6.441-7.234l4.917 2.925-4.917 2.925v-5.85z' }
              ].map((social) => (
                <Link
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className='flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-slate-300 transition-all duration-300 hover:-translate-y-1 hover:border-red-500/50 hover:bg-red-500 hover:text-white'
                >
                  <svg className='h-4 w-4' fill='currentColor' viewBox='0 0 24 24'>
                    <path d={social.path} />
                  </svg>
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className='mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-slate-500 sm:flex-row'>
          <p>© 2026 CarCleanify. All rights reserved.</p>
          <div className='flex items-center gap-6'>
            {[
              { label: 'Services', href: '/services' },
              { label: 'Pricing', href: '/pricing' },
              { label: 'Support', href: '/contact' }
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className='group relative text-slate-400 transition-colors duration-300 hover:text-white'
              >
                {item.label}
                <span className='absolute -bottom-1 left-0 h-px w-0 bg-red-500 transition-all duration-300 group-hover:w-full' />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
