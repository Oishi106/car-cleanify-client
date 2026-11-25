'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'
import {
  CalendarCheck,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  UserCircle,
  X
} from 'lucide-react'

const DashboardSidebar = () => {
  const { data: session } = useSession()
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  const navItems = [
    { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
    { label: 'My Bookings', href: '/dashboard/my-bookings', icon: CalendarCheck },
    { label: 'Profile & Security', href: '/dashboard/profile', icon: UserCircle },
    ...(session?.user?.role === 'admin'
      ? [{ label: 'Admin Portal', href: '/admin', icon: ShieldCheck }]
      : [])
  ]

  const sidebarContent = (
    <div className='flex h-full flex-col border-r border-slate-800/80 bg-slate-950 px-5 py-6 text-white'>
      <div className='flex items-center justify-between gap-3'>
        <Link href='/' className='flex items-center gap-3'>
          <Image className='h-9 w-9 object-contain' src='/logo.png' width={36} height={36} alt='Car Cleanify logo' />
          <div>
            <h2 className='text-base font-bold tracking-tight text-white'>CarCleanify</h2>
            <p className='text-[11px] uppercase tracking-[0.2em] text-slate-400'>Member Studio</p>
          </div>
        </Link>
        <button
          type='button'
          onClick={() => setMobileOpen(false)}
          className='rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden'
          aria-label='Close sidebar'
        >
          <X size={20} />
        </button>
      </div>

      <div className='mt-6 rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-sm text-slate-300'>
        <p className='text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-400'>Signed in as</p>
        <p className='mt-2 truncate font-bold text-white'>{session?.user?.name || session?.user?.email || 'Member'}</p>
        <span className='mt-2 inline-flex rounded-full bg-red-500/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-red-300'>
          {session?.user?.role || 'user'}
        </span>
      </div>

      <nav className='mt-7 flex flex-col gap-1.5'>
        {navItems.map((item) => {
          const Icon = item.icon
          const active = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-semibold transition ${
                active
                  ? 'bg-linear-to-r from-red-600 to-orange-500 text-white shadow-md shadow-red-950/40'
                  : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      <div className='mt-auto space-y-2.5 pt-6'>
        <Link
          href='/'
          onClick={() => setMobileOpen(false)}
          className='flex w-full items-center justify-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10'
        >
          <Home size={16} />
          Back to Site
        </Link>
        <button
          type='button'
          onClick={() => signOut({ callbackUrl: '/login' })}
          className='flex w-full items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-red-400/50 hover:bg-red-500/10 hover:text-red-200'
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile Header Bar */}
      <div className='sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur-md lg:hidden'>
        <Link href='/' className='flex items-center gap-2.5'>
          <Image className='h-8 w-8 object-contain' src='/logo.png' width={32} height={32} alt='Car Cleanify logo' />
          <span className='font-bold text-slate-950'>CarCleanify</span>
        </Link>
        <button
          type='button'
          onClick={() => setMobileOpen(true)}
          className='inline-flex items-center gap-2 rounded-full border border-slate-300 px-3.5 py-1.5 text-xs font-semibold text-slate-800'
        >
          <Menu size={16} />
          Menu
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className='fixed inset-0 z-40 lg:hidden'>
          <div className='absolute inset-0 bg-black/50' onClick={() => setMobileOpen(false)} />
          <aside className='relative h-full w-72 max-w-[85vw]'>{sidebarContent}</aside>
        </div>
      )}

      {/* Desktop Fixed Sidebar */}
      <aside className='fixed left-0 top-0 hidden h-screen w-70 lg:block'>{sidebarContent}</aside>
    </>
  )
}

export default DashboardSidebar
