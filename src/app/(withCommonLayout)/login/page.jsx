'use client'

import React, { Suspense, useEffect, useState } from 'react'
import PremiumAuthShell from '@/components/auth/PremiumAuthShell'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ShieldCheck, Sparkles, CarFront, Activity, Lock } from 'lucide-react'

const roleContent = {
  user: {
    badge: 'Member Portal',
    title: 'Your vehicle care, elevated.',
    description:
      'Sign in to schedule studio detailing, follow wash progress live, and manage your garage.',
    image:
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1974&auto=format&fit=crop',
    chips: [
      { icon: <CarFront size={14} />, label: 'Live Wash Tracking' },
      { icon: <Sparkles size={14} />, label: 'Saved Packages' },
      { icon: <ShieldCheck size={14} />, label: 'Verified Account' }
    ]
  },
  admin: {
    badge: 'Executive Console',
    title: 'Precision control for CarCleanify.',
    description:
      'Manage detailing bookings, catalog inventory, and customer operations from one unified workspace.',
    image:
      'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=1920&q=85',
    chips: [
      { icon: <Activity size={14} />, label: 'Live Operations' },
      { icon: <Sparkles size={14} />, label: 'Catalog Control' },
      { icon: <Lock size={14} />, label: 'Role-Verified JWT' }
    ]
  }
}

const themeColors = {
  user: {
    badgeBorder: 'border-red-400/25 bg-red-500/10 text-red-200',
    badgeDot: 'bg-red-500',
    primaryGlow: 'bg-red-600/20',
    secondaryGlow: 'bg-orange-500/12',
    chipIcon: 'text-red-400',
    activeTab: 'bg-linear-to-r from-red-600 to-orange-500 text-white shadow-md shadow-red-950/50',
    overlayTint: 'from-[#06070b]/92 via-[#070910]/72 to-[#06070b]/90',
    cardShell: 'border-white/15 bg-[#0a0d14]/75 shadow-[0_24px_80px_rgba(220,38,38,0.14)]'
  },
  admin: {
    badgeBorder: 'border-amber-400/30 bg-amber-500/10 text-amber-200',
    badgeDot: 'bg-amber-400',
    primaryGlow: 'bg-amber-500/18',
    secondaryGlow: 'bg-orange-500/10',
    chipIcon: 'text-amber-400',
    activeTab: 'bg-linear-to-r from-amber-400 to-orange-500 text-slate-950 shadow-md shadow-amber-950/50',
    overlayTint: 'from-[#06070a]/94 via-[#090b10]/78 to-[#06070a]/92',
    cardShell: 'border-amber-400/20 bg-[#0a0c12]/80 shadow-[0_24px_80px_rgba(245,158,11,0.12)]'
  }
}

const LoginContent = () => {
  const searchParams = useSearchParams()
  const initialRole = searchParams?.get('role') === 'admin' ? 'admin' : 'user'
  const [selectedRole, setSelectedRole] = useState(initialRole)
  const router = useRouter()
  const { status, data: session } = useSession()

  useEffect(() => {
    if (status === 'authenticated') {
      router.replace(session?.user?.role === 'admin' ? '/admin' : '/dashboard')
    }
  }, [router, session?.user?.role, status])

  if (status === 'authenticated') {
    return null
  }

  const content = roleContent[selectedRole]
  const theme = themeColors[selectedRole]

  return (
    <div className='relative min-h-screen overflow-hidden bg-[#06070a] text-white'>
      {/* Background Photography */}
      <div
        className='absolute inset-0 scale-105 bg-cover bg-center transition-all duration-700'
        style={{ backgroundImage: `url(${content.image})` }}
      />

      {/* Atmospheric Vignette */}
      <div className={`absolute inset-0 bg-linear-to-br ${theme.overlayTint} transition-all duration-700`} />

      {/* Ambient Spotlights */}
      <div className={`pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full ${theme.primaryGlow} blur-[120px] transition-all duration-700`} />
      <div className={`pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full ${theme.secondaryGlow} blur-[120px] transition-all duration-700`} />

      <div className='relative z-10 flex min-h-screen items-center px-6 pb-10 pt-24'>
        <div className='mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]'>
          {/* Left Column: Clean Editorial Hero */}
          <div className='max-w-xl'>
            <div className={`mb-5 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 backdrop-blur-xl ${theme.badgeBorder}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${theme.badgeDot} animate-pulse`} />
              <span className='text-[11px] font-semibold uppercase tracking-[0.22em]'>{content.badge}</span>
            </div>

            <h1 className='mb-4 text-4xl font-black leading-[1.08] tracking-tight text-white sm:text-5xl'>
              {content.title}
            </h1>

            <p className='mb-7 max-w-md text-base leading-relaxed text-slate-300/90'>
              {content.description}
            </p>

            {/* Sleek Role Switcher */}
            <div className='mb-8 inline-flex rounded-full border border-white/10 bg-white/[0.06] p-1 backdrop-blur-xl'>
              <button
                type='button'
                onClick={() => setSelectedRole('user')}
                className={`rounded-full px-5 py-2 text-sm font-semibold transition-all duration-300 ${
                  selectedRole === 'user' ? theme.activeTab : 'text-slate-300 hover:text-white'
                }`}
              >
                Member Access
              </button>

              <button
                type='button'
                onClick={() => setSelectedRole('admin')}
                className={`rounded-full px-5 py-2 text-sm font-semibold transition-all duration-300 ${
                  selectedRole === 'admin' ? theme.activeTab : 'text-slate-300 hover:text-white'
                }`}
              >
                Admin Console
              </button>
            </div>

            {/* Minimal Single-Row Trust Chips */}
            <div className='flex flex-wrap items-center gap-2.5'>
              {content.chips.map((chip) => (
                <div
                  key={chip.label}
                  className='inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-slate-200 backdrop-blur-md'
                >
                  <span className={theme.chipIcon}>{chip.icon}</span>
                  <span>{chip.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Compact Glass Auth Card */}
          <div className='flex w-full justify-center lg:justify-end'>
            <div className='w-full max-w-[465px]'>
              <div className={`rounded-[28px] border p-6 ring-1 ring-white/5 backdrop-blur-2xl transition-all duration-500 sm:p-7 ${theme.cardShell}`}>
                <PremiumAuthShell
                  key={selectedRole}
                  role={selectedRole}
                  allowSignup
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const LoginPage = () => (
  <Suspense fallback={<div className='min-h-screen bg-[#06070a]' />}>
    <LoginContent />
  </Suspense>
)

export default LoginPage
