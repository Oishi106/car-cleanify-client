'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'

const DashboardPage = () => {
  const { data: session, status: sessionStatus } = useSession()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  const backendUrl = useMemo(() => {
    const value = process.env.NEXT_PUBLIC_BACKEND_URL
    return value ? value.replace(/\/$/, '') : ''
  }, [])

  const isAdmin = session?.user?.role === 'admin'

  useEffect(() => {
    const fetchOrders = async () => {
      if (!session?.user?.accessToken || !backendUrl) {
        setLoading(false)
        return
      }

      try {
        const endpoint = isAdmin ? `${backendUrl}/api/orders?limit=10` : `${backendUrl}/api/orders/my?limit=10`
        const res = await fetch(endpoint, {
          headers: { Authorization: `Bearer ${session.user.accessToken}` }
        })
        const data = await res.json().catch(() => null)
        if (res.ok) {
          setOrders(data?.orders || [])
        }
      } catch (err) {
        console.error('Failed to load dashboard orders:', err)
      } finally {
        setLoading(false)
      }
    }

    if (sessionStatus === 'authenticated') {
      fetchOrders()
    } else if (sessionStatus === 'unauthenticated') {
      setLoading(false)
    }
  }, [backendUrl, isAdmin, session?.user?.accessToken, sessionStatus])

  const activeCount = orders.filter((o) => !['completed', 'cancelled'].includes(o.status)).length
  const completedCount = orders.filter((o) => o.status === 'completed').length
  const totalSpent = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + Number(o.totalPrice || 0), 0)

  const kpis = [
    { label: 'Total bookings', value: String(orders.length), note: 'Synced with DB' },
    { label: 'Active queue', value: String(activeCount), note: 'In progress / pending' },
    { label: 'Completed', value: String(completedCount), note: 'Finished washes' },
    { label: isAdmin ? 'Recent revenue' : 'Total spent', value: `৳${totalSpent.toLocaleString()}`, note: 'Excl. cancelled' }
  ]

  return (
    <div className='min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(220,38,38,0.10),_transparent_28%),linear-gradient(180deg,_#f8fafc_0%,_#eef2f7_100%)] px-6 py-8 text-slate-900'>
      <div className='mx-auto max-w-7xl space-y-8'>
        <section className='overflow-hidden rounded-[32px] border border-white/70 bg-white/85 p-8 shadow-[0_20px_80px_rgba(15,23,42,0.08)] backdrop-blur'>
          <div className='flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between'>
            <div className='max-w-3xl space-y-5'>
              <span className='inline-flex rounded-full bg-red-50 px-4 py-2 text-xs font-bold uppercase tracking-[0.28em] text-red-600'>
                {isAdmin ? 'Staff Overview' : 'Member Dashboard'}
              </span>
              <div className='space-y-3'>
                <h1 className='text-4xl font-black tracking-tight sm:text-5xl'>
                  Welcome back, {session?.user?.name || 'Member'}.
                </h1>
                <p className='max-w-2xl text-base leading-7 text-slate-600 sm:text-lg'>
                  Track your upcoming car detailing appointments, review past bookings, and manage your account in real time.
                </p>
              </div>

              <div className='flex flex-wrap gap-3'>
                <Link href='/dashboard/my-bookings' className='rounded-full bg-red-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-600'>
                  View my bookings
                </Link>
                <Link href='/services/booking' className='rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-red-300 hover:text-red-600'>
                  Create booking
                </Link>
                <Link href='/dashboard/profile' className='rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-950'>
                  Profile settings
                </Link>
              </div>
            </div>

            <div className='grid min-w-[280px] gap-3 rounded-[28px] border border-slate-200 bg-slate-950 p-5 text-white shadow-lg'>
              <p className='text-xs uppercase tracking-[0.3em] text-slate-400'>Account status</p>
              <div className='flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3'>
                <div>
                  <p className='text-sm text-slate-300'>Active orders</p>
                  <p className='text-2xl font-black'>{activeCount}</p>
                </div>
                <span className='rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300'>Live Sync</span>
              </div>
              <div className='grid grid-cols-2 gap-3 text-sm'>
                <div className='rounded-2xl bg-white/5 p-4'>
                  <p className='text-slate-400'>Completed</p>
                  <p className='mt-1 text-lg font-bold'>{completedCount}</p>
                </div>
                <div className='rounded-2xl bg-white/5 p-4'>
                  <p className='text-slate-400'>Role</p>
                  <p className='mt-1 text-lg font-bold uppercase'>{session?.user?.role || 'user'}</p>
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
                <h2 className='mt-2 text-2xl font-black text-slate-950'>Recent bookings</h2>
              </div>
              <Link href='/dashboard/my-bookings' className='rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-red-600'>
                Manage all
              </Link>
            </div>

            {loading ? (
              <div className='mt-6 h-40 animate-pulse rounded-2xl bg-slate-100' />
            ) : orders.length === 0 ? (
              <div className='mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-600'>
                No bookings yet. <Link href='/services/booking' className='font-bold text-red-600 underline'>Book your first service</Link>.
              </div>
            ) : (
              <div className='mt-6 overflow-x-auto rounded-[24px] border border-slate-200'>
                <div className='min-w-[540px]'>
                  <div className='grid grid-cols-[1.2fr_1.4fr_1fr_0.8fr] gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs font-bold uppercase tracking-[0.2em] text-slate-500'>
                    <span>Service</span>
                    <span>Schedule</span>
                    <span>Status</span>
                    <span>Amount</span>
                  </div>
                  <div className='divide-y divide-slate-200'>
                    {orders.slice(0, 5).map((order) => (
                      <div key={order._id} className='grid grid-cols-[1.2fr_1.4fr_1fr_0.8fr] items-center gap-4 px-5 py-4 text-sm'>
                        <div>
                          <p className='font-semibold text-slate-950'>{order.items?.[0]?.name || 'Service'}</p>
                          <p className='mt-0.5 text-xs text-slate-500'>{order.address?.city || 'Dhaka'}</p>
                        </div>
                        <p className='font-medium text-slate-700'>
                          {new Date(order.scheduledDate).toLocaleDateString()} · {order.scheduledTime}
                        </p>
                        <span className='inline-flex w-fit rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold uppercase text-amber-700'>
                          {order.status}
                        </span>
                        <p className='font-bold text-slate-900'>৳{Number(order.totalPrice || 0).toLocaleString()}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className='space-y-6'>
            <div className='rounded-[32px] border border-white/70 bg-slate-950 p-6 text-white shadow-sm'>
              <p className='text-sm font-semibold uppercase tracking-[0.25em] text-slate-400'>Quick actions</p>
              <div className='mt-5 grid gap-3'>
                <Link href='/services/booking' className='rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-slate-100 transition hover:bg-white/10'>
                  Schedule a new car wash
                </Link>
                <Link href='/dashboard/my-bookings' className='rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-slate-100 transition hover:bg-white/10'>
                  Track or cancel active bookings
                </Link>
                <Link href='/dashboard/profile' className='rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-slate-100 transition hover:bg-white/10'>
                  Update phone & service address
                </Link>
                <Link href='/shop' className='rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-slate-100 transition hover:bg-white/10'>
                  Browse car care shop
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

export default DashboardPage
