'use client'

import React, { useEffect, useState } from 'react'
import PremiumAuthShell from '@/components/auth/PremiumAuthShell'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  ShieldCheck,
  CarFront,
  Sparkles,
  Users
} from 'lucide-react'

const roleContent = {
  user: {
    badge: 'Member Access',
    title: 'Access for car owners.',
    description:
      'Sign in to manage bookings, save vehicle details, and keep your service history in one elegant dashboard.',
    image:
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1974&auto=format&fit=crop',
    highlights: [
      {
        icon: <CarFront size={18} />,
        title: 'Track bookings',
        description: 'Manage appointments and receive instant service updates.'
      },
      {
        icon: <Sparkles size={18} />,
        title: 'Save preferences',
        description: 'Store vehicle details and favorite cleaning packages.'
      },
      {
        icon: <ShieldCheck size={18} />,
        title: 'Fast & secure',
        description: 'Enjoy secure authentication with smooth booking flow.'
      },
      {
        icon: <Users size={18} />,
        title: 'Priority support',
        description: 'Get quick help for reschedules and premium services.'
      }
    ]
  },
  admin: {
    badge: 'Admin Access',
    title: 'Secure access for the CarCleanify team.',
    description:
      'Manage bookings, monitor services, and coordinate your team with a modern admin experience.',
    image:
      'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?q=80&w=1883&auto=format&fit=crop',
    highlights: [
      {
        icon: <ShieldCheck size={18} />,
        title: 'Booking control',
        description: 'Review requests and manage schedules efficiently.'
      },
      {
        icon: <Sparkles size={18} />,
        title: 'Service oversight',
        description: 'Track packages, payments, and customer activity.'
      },
      {
        icon: <Users size={18} />,
        title: 'Team coordination',
        description: 'Assign work and monitor staff productivity.'
      },
      {
        icon: <CarFront size={18} />,
        title: 'Professional dashboard',
        description: 'Built for secure staff-only management access.'
      }
    ]
  }
}

const themeColors = {
  user: {
    badgeColor: 'bg-red-500',
    primaryGlow: 'bg-red-500/20',
    secondaryGlow: 'bg-orange-500/20',
    iconGradient: 'from-red-600 to-orange-500'
  },
  admin: {
    badgeColor: 'bg-cyan-500',
    primaryGlow: 'bg-cyan-500/20',
    secondaryGlow: 'bg-indigo-500/20',
    iconGradient: 'from-cyan-500 to-indigo-500'
  }
}

const LoginPage = () => {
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
    <div className='relative min-h-screen overflow-hidden bg-black/70'>
      <div
        className='absolute inset-0 scale-105 bg-cover bg-center transition-all duration-700'
        style={{
          backgroundImage: `url(${content.image})`
        }}
      />

      <div className='absolute inset-0 bg-black/23' />
      <div className='absolute inset-0 bg-linear-to-r from-black/70 via-black/45 to-black/50' />

      <div className={`absolute left-0 top-0 h-96 w-96 rounded-full ${theme.primaryGlow} animate-pulse blur-3xl transition-all duration-700`} />
      <div className={`absolute bottom-0 right-0 h-100 w-100 rounded-full ${theme.secondaryGlow} animate-pulse blur-3xl transition-all duration-700`} />

      <div className='relative z-10 flex min-h-screen items-center px-6 py-20'>
        <div className='mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-14 lg:grid-cols-2'>
          <div className='text-white'>
            <div className='mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-5 py-2 backdrop-blur-xl'>
              <span className={`h-2 w-2 rounded-full ${theme.badgeColor} animate-pulse`} />
              <p className='text-sm font-medium tracking-wide'>{content.badge}</p>
            </div>

            <h1 className='mb-6 text-5xl font-black leading-tight md:text-6xl'>{content.title}</h1>

            <p className='mb-10 max-w-xl text-lg leading-relaxed text-slate-300'>{content.description}</p>

            <div className='mb-12 inline-flex rounded-full border border-white/10 bg-white/5 p-1 shadow-lg backdrop-blur-xl'>
              <button
                type='button'
                onClick={() => setSelectedRole('user')}
                className={`rounded-full px-6 py-3 text-sm font-semibold transition-all duration-300 ${
                  selectedRole === 'user'
                    ? 'bg-linear-to-r from-red-600 to-orange-500 text-white shadow-lg'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                User Login
              </button>

              <button
                type='button'
                onClick={() => setSelectedRole('admin')}
                className={`rounded-full px-6 py-3 text-sm font-semibold transition-all duration-300 ${
                  selectedRole === 'admin'
                    ? 'bg-linear-to-r from-cyan-900 to-indigo-700 text-white shadow-lg'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Admin Login
              </button>
            </div>

            <div className='grid gap-5 sm:grid-cols-2'>
              {content.highlights.map((item, index) => (
                <div
                  key={index}
                  className='rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl transition-all duration-300 hover:bg-white/10'
                >
                  <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-linear-to-r ${theme.iconGradient} text-white`}>
                    {item.icon}
                  </div>

                  <h3 className='mb-2 text-lg font-bold'>{item.title}</h3>
                  <p className='text-sm leading-relaxed text-slate-400'>{item.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className='flex w-full justify-center lg:justify-end'>
            <div className='w-full max-w-135'>
              <div className='rounded-4xl border border-white/10 bg-white/10 p-6 shadow-2xl backdrop-blur-2xl md:p-8'>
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

export default LoginPage
