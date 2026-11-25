'use client'

import React, { Suspense, useEffect, useState } from 'react'
import PremiumAuthShell from '@/components/auth/PremiumAuthShell'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  ShieldCheck,
  CarFront,
  Sparkles,
  Users,
  Lock,
  Activity
} from 'lucide-react'

const roleContent = {
  user: {
    badge: 'Member Portal',
    title: 'Your vehicle care, elevated.',
    description:
      'Sign in to schedule studio detailing, track live wash progress, and manage your garage preferences.',
    image:
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1974&auto=format&fit=crop',
    highlights: [
      {
        icon: <CarFront size={18} />,
        title: 'Live booking status',
        description: 'Track bay assignment, wash stages, and pickup readiness.'
      },
      {
        icon: <Sparkles size={18} />,
        title: 'Saved packages',
        description: 'Quickly rebook ceramic coats and interior treatments.'
      },
      {
        icon: <ShieldCheck size={18} />,
        title: 'Encrypted sessions',
        description: 'Protected by NextAuth JWT & verified account security.'
      },
      {
        icon: <Users size={18} />,
        title: 'Priority concierge',
        description: 'Seamless rescheduling and direct specialist support.'
      }
    ]
  },
  admin: {
    badge: 'Executive Operations',
    title: 'Precision control for CarCleanify.',
    description:
      'Command bookings, oversee detailing bays, manage catalog pricing, and coordinate specialists in real time.',
    image:
      'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=1920&q=85',
    highlights: [
      {
        icon: <Activity size={18} />,
        title: 'Live bay telemetry',
        description: 'Approve incoming bookings and update wash stages instantly.'
      },
      {
        icon: <Sparkles size={18} />,
        title: 'Catalog & pricing',
        description: 'Manage services, shop inventory, and featured offers.'
      },
      {
        icon: <Users size={18} />,
        title: 'Role & staff access',
        description: 'Control member permissions and active studio accounts.'
      },
      {
        icon: <Lock size={18} />,
        title: 'Zero-trust gate',
        description: 'Restricted exclusively to verified admin credentials.'
      }
    ]
  }
}

const themeColors = {
  user: {
    badgeBorder: 'border-red-400/25 bg-red-500/10 text-red-200',
    badgeDot: 'bg-red-500',
    primaryGlow: 'bg-red-600/20',
    secondaryGlow: 'bg-orange-500/15',
    iconGradient: 'from-red-600 to-orange-500',
    activeTab: 'bg-linear-to-r from-red-600 to-orange-500 text-white shadow-lg shadow-red-950/50',
    overlayTint: 'from-[#07080c]/95 via-[#07080c]/70 to-[#07080c]/85',
    cardShell: 'border-white/15 bg-slate-950/65 shadow-[0_25px_90px_rgba(220,38,38,0.16)]'
  },
  admin: {
    badgeBorder: 'border-amber-400/30 bg-amber-500/10 text-amber-200',
    badgeDot: 'bg-amber-400',
    primaryGlow: 'bg-amber-500/20',
    secondaryGlow: 'bg-orange-500/10',
    iconGradient: 'from-amber-400 to-orange-500 text-slate-950',
    activeTab: 'bg-linear-to-r from-amber-400 to-orange-500 text-slate-950 shadow-lg shadow-amber-950/50',
    overlayTint: 'from-[#06070a]/95 via-[#090b10]/80 to-[#06070a]/90',
    cardShell: 'border-amber-400/20 bg-[#0a0c12]/80 shadow-[0_25px_90px_rgba(245,158,11,0.14)]'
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

      {/* 2026 Atmospheric Vignette + Subtle Architectural Grid */}
      <div className={`absolute inset-0 bg-linear-to-br ${theme.overlayTint} transition-all duration-700`} />
      <div className='absolute inset-0 bg-[linear-gradient(to_right,#ffffff07_1px,transparent_1px),linear-gradient(to_bottom,#ffffff07_1px,transparent_1px)] bg-[size:52px_52px]' />

      {/* Ambient Spotlights */}
      <div className={`pointer-events-none absolute -left-24 -top-24 h-112 w-112 rounded-full ${theme.primaryGlow} blur-[120px] transition-all duration-700`} />
      <div className={`pointer-events-none absolute -bottom-24 -right-24 h-112 w-112 rounded-full ${theme.secondaryGlow} blur-[120px] transition-all duration-700`} />

      <div className='relative z-10 flex min-h-screen items-center px-6 pb-16 pt-28'>
        <div className='mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]'>
          {/* Left Column: Editorial Hero & Bento Capabilities */}
          <div>
            <div className={`mb-6 inline-flex items-center gap-2.5 rounded-full border px-4 py-2 backdrop-blur-xl ${theme.badgeBorder}`}>
              <span className={`h-2 w-2 rounded-full ${theme.badgeDot} animate-pulse`} />
              <span className='text-xs font-semibold uppercase tracking-[0.22em]'>{content.badge}</span>
            </div>

            <h1 className='mb-5 text-4xl font-black tracking-tight text-white sm:text-5xl md:text-6xl'>
              {content.title}
            </h1>

            <p className='mb-8 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg'>
              {content.description}
            </p>

            {/* Sleek Role Switcher */}
            <div className='mb-10 inline-flex rounded-full border border-white/10 bg-white/5 p-1.5 backdrop-blur-xl'>
              <button
                type='button'
                onClick={() => setSelectedRole('user')}
                className={`rounded-full px-6 py-2.5 text-sm font-semibold transition-all duration-300 ${
                  selectedRole === 'user' ? theme.activeTab : 'text-slate-300 hover:text-white'
                }`}
              >
                Member Access
              </button>

              <button
                type='button'
                onClick={() => setSelectedRole('admin')}
                className={`rounded-full px-6 py-2.5 text-sm font-semibold transition-all duration-300 ${
                  selectedRole === 'admin' ? theme.activeTab : 'text-slate-300 hover:text-white'
                }`}
              >
                Admin Console
              </button>
            </div>

            {/* Bento Highlights */}
            <div className='grid gap-4 sm:grid-cols-2'>
              {content.highlights.map((item) => (
                <div
                  key={item.title}
                  className='group rounded-3xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.07]'
                >
                  <div className={`mb-3.5 flex h-10 w-10 items-center justify-center rounded-2xl bg-linear-to-br ${theme.iconGradient} shadow-md`}>
                    {item.icon}
                  </div>
                  <h3 className='mb-1.5 text-base font-bold text-white'>{item.title}</h3>
                  <p className='text-sm leading-relaxed text-slate-400'>{item.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Obsidian Glass Auth Shell */}
          <div className='flex w-full justify-center lg:justify-end'>
            <div className='w-full max-w-[540px]'>
              <div className={`rounded-[32px] border p-6 backdrop-blur-2xl transition-all duration-500 sm:p-8 ${theme.cardShell}`}>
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
