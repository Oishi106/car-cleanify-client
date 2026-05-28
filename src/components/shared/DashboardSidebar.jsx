 'use client'

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { signOut, useSession } from 'next-auth/react'

const DashboardSidebar = () => {
    const { data: session } = useSession()

    return ( 
            <div className='fixed top-0 left-0 flex h-screen w-70 flex-col border-r border-white/10 bg-slate-950 px-4 py-5 text-white'>
            <div className='flex gap-3'>
              <Link href={'/'}><Image className='h-[35px] w-[35px]' src='/logo.png' width={35} height={35} alt='Car Cleanify logo' /></Link>
                <h2 className='font-semibold'>Car Cleanify</h2>
            </div>

            <div className='mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300'>
              <p className='text-xs uppercase tracking-[0.25em] text-slate-500'>Signed in as</p>
              <p className='mt-2 font-semibold text-white'>{session?.user?.name || session?.user?.email || 'Member'}</p>
              <p className='mt-1 text-xs text-slate-400'>{session?.user?.role || 'user'}</p>
            </div>

            <div className='mt-7 flex flex-col gap-2'>
                <Link href={'/dashboard'} className='rounded-xl px-3 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/5 hover:text-white'>Overview</Link>
                <Link href={'/dashboard/profile'} className='rounded-xl px-3 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/5 hover:text-white'>Profile</Link>
                <Link href={'/dashboard/my-bookings'} className='rounded-xl px-3 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/5 hover:text-white'>My Bookings</Link>
              <Link href={'/admin'} className='rounded-xl px-3 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/5 hover:text-white'>Admin portal</Link>
            </div>

            <div className='mt-auto pt-6'>
              <button
                type='button'
                onClick={() => signOut({ callbackUrl: '/login' })}
                className='w-full rounded-full border border-white/15 px-4 py-3 text-sm font-semibold text-white transition hover:border-red-400/50 hover:bg-red-500/10 hover:text-red-200'
              >
                Logout
              </button>
            </div>
        </div>
    )
}

export default DashboardSidebar