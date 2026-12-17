'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'
import {
  CalendarCheck,
  ExternalLink,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  UserCircle,
  X
} from 'lucide-react'
import { useCart } from '@/context/CartContext'

const DashboardSidebar = () => {
  const { data: session } = useSession()
  const { cartCount, setDrawerOpen } = useCart()
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  const navItems = [
    { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
    { label: 'My Bookings', href: '/dashboard/my-bookings', icon: CalendarCheck },
    { label: 'Support Chat', href: '/dashboard/chat', icon: MessageSquare },
    { label: 'Profile & Security', href: '/dashboard/profile', icon: UserCircle },
    ...(session?.user?.role === 'admin'
      ? [{ label: 'Admin Console', href: '/admin', icon: ShieldCheck }]
      : [])
  ]

  const initials = (session?.user?.name || session?.user?.email || 'MB').slice(0, 2).toUpperCase()

  const sidebarContent = (
    <div className='flex h-full flex-col border-r border-white/10 bg-[#090c14] px-5 py-6 text-white'>
      {/* Brand */}
      <div className='flex items-center justify-between gap-3'>
        <Link href='/' className='flex items-center gap-3'>
          <Image className='h-9 w-9 object-contain' src='/logo.png' width={36} height={36} alt='Car Cleanify logo' />
          <div>
            <p className='text-base font-black tracking-tight text-white'>CarCleanify</p>
            <span className='inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.22em] text-red-400'>
              <Sparkles size={10} />
              Member Studio
            </span>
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

      {/* Member Card */}
      <div className='mt-6 rounded-2xl border border-red-400/20 bg-linear-to-br from-white/[0.06] to-red-500/[0.05] p-4'>
        <div className='flex items-center gap-3'>
          <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-red-600 to-orange-500 text-xs font-black text-white'>
            {initials}
          </div>
          <div className='min-w-0'>
            <p className='truncate text-sm font-bold text-white'>{session?.user?.name || 'Member'}</p>
            <p className='truncate text-xs text-slate-400'>{session?.user?.email}</p>
          </div>
        </div>
        <div className='mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px]'>
          <span className='inline-flex items-center gap-1 font-semibold text-emerald-400'>
            <span className='h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse' />
            Synced
          </span>
          <span className='rounded-full bg-red-500/15 px-2.5 py-0.5 font-bold uppercase tracking-wider text-red-300'>
            {session?.user?.role || 'user'}
          </span>
        </div>
      </div>

      {/* Primary Navigation */}
      <div className='mt-7'>
        <p className='mb-2.5 px-3 text-[10px] font-bold uppercase tracking-[0.25em] text-slate-500'>
          Dashboard
        </p>
        <nav className='flex flex-col gap-1.5'>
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
                    ? 'bg-linear-to-r from-red-600 to-orange-500 text-white shadow-lg shadow-red-950/40'
                    : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>
      </div>

      {/* Bottom Links */}
      <div className='mt-auto space-y-2 border-t border-white/10 pt-5'>
        <button
          type='button'
          onClick={() => {
            setMobileOpen(false)
            setDrawerOpen(true)
          }}
          className='flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10'
        >
          <span className='flex items-center gap-2'>
            <ShoppingBag size={15} className='text-red-400' />
            Saved Cart
          </span>
          <span className='rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold text-white'>
            {cartCount}
          </span>
        </button>

        <Link
          href='/'
          onClick={() => setMobileOpen(false)}
          className='flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10'
        >
          <span className='flex items-center gap-2'>
            <Layers size={15} className='text-slate-400' />
            Back to Website
          </span>
          <ExternalLink size={13} className='text-slate-400' />
        </Link>

        <button
          type='button'
          onClick={() => signOut({ callbackUrl: '/login' })}
          className='flex w-full items-center justify-center gap-2 rounded-full border border-rose-500/25 bg-rose-500/10 px-4 py-2.5 text-xs font-bold text-rose-200 transition hover:bg-rose-500/20'
        >
          <LogOut size={15} />
          Sign Out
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
          <span className='font-black text-slate-950'>CarCleanify</span>
        </Link>
        <button
          type='button'
          onClick={() => setMobileOpen(true)}
          className='inline-flex items-center gap-2 rounded-full border border-slate-300 px-3.5 py-1.5 text-xs font-bold text-slate-800'
        >
          <Menu size={16} />
          Menu
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className='fixed inset-0 z-50 lg:hidden'>
          <div className='absolute inset-0 bg-black/55 backdrop-blur-xs' onClick={() => setMobileOpen(false)} />
          <aside className='relative h-full w-72 max-w-[85vw]'>{sidebarContent}</aside>
        </div>
      )}

      {/* Desktop Fixed Sidebar */}
      <aside className='fixed left-0 top-0 hidden h-screen w-72 lg:block'>{sidebarContent}</aside>
    </>
  )
}

export default DashboardSidebar
