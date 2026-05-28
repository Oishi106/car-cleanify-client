import React from 'react'

import Link from 'next/link'

const DashboardPage = () => {
  const kpis = [
    { label: 'Open bookings', value: '24', note: '+6 from yesterday' },
    { label: 'Today revenue', value: '$3.8k', note: '82% collected' },
    { label: 'Services in queue', value: '11', note: '4 waiting review' },
    { label: 'Repeat customers', value: '68%', note: 'Stable this week' }
  ]

  const bookingQueue = [
    { name: 'Amina Rahman', service: 'Full wash + interior', status: 'Ready to assign', time: '09:30 AM' },
    { name: 'Rafi Chowdhury', service: 'Ceramic coat', status: 'In progress', time: '10:15 AM' },
    { name: 'Maya Khan', service: 'Engine detail', status: 'Pending approval', time: '11:00 AM' }
  ]

  const activityFeed = [
    '3 new bookings confirmed in the last 2 hours',
    '2 premium packages upgraded from the pricing page',
    '1 return customer requested priority scheduling',
    'Daily payout report synced successfully'
  ]

  return (
    <div className='min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(220,38,38,0.10),_transparent_28%),linear-gradient(180deg,_#f8fafc_0%,_#eef2f7_100%)] px-6 py-8 text-slate-900'>
      <div className='mx-auto max-w-7xl space-y-8'>
        <section className='overflow-hidden rounded-[32px] border border-white/70 bg-white/85 p-8 shadow-[0_20px_80px_rgba(15,23,42,0.08)] backdrop-blur'>
          <div className='flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between'>
            <div className='max-w-3xl space-y-5'>
              <span className='inline-flex rounded-full bg-red-50 px-4 py-2 text-xs font-bold uppercase tracking-[0.28em] text-red-600'>
                Admin dashboard
              </span>
              <div className='space-y-4'>
                <h1 className='text-4xl font-black tracking-tight sm:text-5xl'>
                  Run bookings, revenue, and service flow from one control panel.
                </h1>
                <p className='max-w-2xl text-base leading-7 text-slate-600 sm:text-lg'>
                  Keep the team moving with live queue visibility, quick actions for bookings, and a compact snapshot of today&apos;s performance.
                </p>
              </div>

              <div className='flex flex-wrap gap-3'>
                <Link href='/dashboard/my-bookings' className='rounded-full bg-red-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-600'>
                  View bookings
                </Link>
                <Link href='/services/booking' className='rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-red-300 hover:text-red-600'>
                  Create booking
                </Link>
                <Link href='/admin' className='rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-950'>
                  Open admin portal
                </Link>
              </div>
            </div>

            <div className='grid min-w-[280px] gap-3 rounded-[28px] border border-slate-200 bg-slate-950 p-5 text-white shadow-lg'>
              <p className='text-xs uppercase tracking-[0.3em] text-slate-400'>Shift status</p>
              <div className='flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3'>
                <div>
                  <p className='text-sm text-slate-300'>Current load</p>
                  <p className='text-2xl font-black'>78%</p>
                </div>
                <span className='rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300'>Online</span>
              </div>
              <div className='grid grid-cols-2 gap-3 text-sm'>
                <div className='rounded-2xl bg-white/5 p-4'>
                  <p className='text-slate-400'>Technicians</p>
                  <p className='mt-1 text-lg font-bold'>6 active</p>
                </div>
                <div className='rounded-2xl bg-white/5 p-4'>
                  <p className='text-slate-400'>Pending</p>
                  <p className='mt-1 text-lg font-bold'>4 items</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          {kpis.map((item) => (
            <div key={item.label} className='rounded-[28px] border border-white/70 bg-white p-6 shadow-sm'>
              <p className='text-sm font-semibold text-slate-500'>{item.label}</p>
              <div className='mt-3 flex items-end justify-between gap-4'>
                <h2 className='text-3xl font-black tracking-tight text-slate-950'>{item.value}</h2>
                <span className='rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600'>{item.note}</span>
              </div>
            </div>
          ))}
        </section>

        <section className='grid gap-6 xl:grid-cols-[1.5fr_1fr]'>
          <div className='rounded-[32px] border border-white/70 bg-white p-6 shadow-sm'>
            <div className='flex flex-wrap items-center justify-between gap-3'>
              <div>
                <p className='text-sm font-semibold uppercase tracking-[0.25em] text-red-500'>Live queue</p>
                <h2 className='mt-2 text-2xl font-black text-slate-950'>Bookings that need attention</h2>
              </div>
              <span className='rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white'>
                Updated now
              </span>
            </div>

            <div className='mt-6 overflow-hidden rounded-[24px] border border-slate-200'>
              <div className='grid grid-cols-[1.2fr_1.4fr_1fr_0.7fr] gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs font-bold uppercase tracking-[0.2em] text-slate-500'>
                <span>Customer</span>
                <span>Service</span>
                <span>Status</span>
                <span>Time</span>
              </div>

              <div className='divide-y divide-slate-200'>
                {bookingQueue.map((item) => (
                  <div key={item.name} className='grid grid-cols-[1.2fr_1.4fr_1fr_0.7fr] gap-4 px-5 py-4 text-sm'>
                    <div>
                      <p className='font-semibold text-slate-950'>{item.name}</p>
                      <p className='mt-1 text-slate-500'>Priority customer</p>
                    </div>
                    <p className='font-medium text-slate-700'>{item.service}</p>
                    <span className='inline-flex w-fit rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700'>
                      {item.status}
                    </span>
                    <p className='font-medium text-slate-600'>{item.time}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className='space-y-6'>
            <div className='rounded-[32px] border border-white/70 bg-slate-950 p-6 text-white shadow-sm'>
              <p className='text-sm font-semibold uppercase tracking-[0.25em] text-slate-400'>Quick actions</p>
              <div className='mt-5 grid gap-3'>
                {[
                  'Approve and assign a booking',
                  'Send a follow-up to a customer',
                  'Review today\'s payout summary',
                  'Check the service backlog'
                ].map((action) => (
                  <button key={action} type='button' className='rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left text-sm font-medium text-slate-100 transition hover:bg-white/10'>
                    {action}
                  </button>
                ))}
              </div>
            </div>

            <div className='rounded-[32px] border border-white/70 bg-white p-6 shadow-sm'>
              <p className='text-sm font-semibold uppercase tracking-[0.25em] text-red-500'>Recent activity</p>
              <div className='mt-5 space-y-4'>
                {activityFeed.map((item, index) => (
                  <div key={item} className='flex items-start gap-4'>
                    <div className='mt-1 h-3 w-3 rounded-full bg-red-500' />
                    <div>
                      <p className='font-medium text-slate-900'>{item}</p>
                      <p className='mt-1 text-sm text-slate-500'>Event {index + 1} logged a few minutes ago</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

export default DashboardPage