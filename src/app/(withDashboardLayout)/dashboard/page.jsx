'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import {
  Activity,
  ArrowUpRight,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Clock,
  Plus,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  UserCircle,
  Wallet
} from 'lucide-react'
import { useCart } from '@/context/CartContext'
import { resolveCatalogImage } from '@/lib/resolveImage'
import { useOrderSocket } from '@/hooks/useOrderSocket'
import { mergeCreatedOrder, mergeUpdatedOrder } from '@/lib/orderLiveUtils'

const statusFlow = ['pending', 'confirmed', 'on-the-way', 'in-progress', 'completed', 'cancelled']

const statusBadgeColors = {
  pending: 'border-amber-200 bg-amber-50 text-amber-800',
  confirmed: 'border-sky-200 bg-sky-50 text-sky-700',
  'on-the-way': 'border-indigo-200 bg-indigo-50 text-indigo-700',
  'in-progress': 'border-orange-200 bg-orange-50 text-orange-700',
  completed: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  cancelled: 'border-rose-200 bg-rose-50 text-rose-700'
}

const statusBarColors = {
  pending: 'bg-amber-400',
  confirmed: 'bg-sky-500',
  'on-the-way': 'bg-indigo-500',
  'in-progress': 'bg-orange-500',
  completed: 'bg-emerald-500',
  cancelled: 'bg-rose-400'
}

const DashboardPage = () => {
  const { data: session, status: sessionStatus } = useSession()
  const { cartCount, setDrawerOpen } = useCart()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [expandedOrderIds, setExpandedOrderIds] = useState({})

  const backendUrl = useMemo(() => {
    const value = process.env.NEXT_PUBLIC_BACKEND_URL
    return value ? value.replace(/\/$/, '') : ''
  }, [])

  const fetchOrders = useCallback(async () => {
    if (!session?.user?.accessToken || !backendUrl) {
      setLoading(false)
      return
    }

    setLoading(true)
    try {
      const res = await fetch(`${backendUrl}/api/orders/my?limit=50`, {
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
  }, [backendUrl, session?.user?.accessToken])

  useEffect(() => {
    if (sessionStatus === 'authenticated') {
      fetchOrders()
    } else if (sessionStatus === 'unauthenticated') {
      setLoading(false)
    }
  }, [fetchOrders, sessionStatus])

  const handleLiveCreated = useCallback(({ order }) => {
    setOrders((prev) => mergeCreatedOrder(prev, order))
  }, [])

  const handleLiveUpdated = useCallback((payload) => {
    setOrders((prev) => mergeUpdatedOrder(prev, payload))
  }, [])

  const { connected: liveConnected } = useOrderSocket({
    backendUrl,
    token: session?.user?.accessToken,
    enabled: sessionStatus === 'authenticated',
    onOrderCreated: handleLiveCreated,
    onOrderStatusUpdated: handleLiveUpdated
  })

  const toggleExpandOrder = (orderId) => {
    setExpandedOrderIds((prev) => ({ ...prev, [orderId]: !prev[orderId] }))
  }

  const activeCount = orders.filter((o) => !['completed', 'cancelled'].includes(o.status)).length
  const completedCount = orders.filter((o) => o.status === 'completed').length
  const totalSpent = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + Number(o.totalPrice || 0), 0)
  const completionRate = orders.length > 0 ? Math.round((completedCount / orders.length) * 100) : 0

  return (
    <div className='min-h-screen bg-[#f4f6fa] text-slate-900'>
      {/* Sticky Glass Top Command Bar */}
      <header className='sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 px-6 py-4 backdrop-blur-xl'>
        <div className='mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4'>
          <div>
            <p className='text-[11px] font-bold uppercase tracking-[0.22em] text-slate-400'>
              Member Studio / Overview
            </p>
            <h1 className='text-xl font-black tracking-tight text-slate-950 sm:text-2xl'>
              Welcome back, {session?.user?.name || 'Member'}
            </h1>
          </div>

          <div className='flex flex-wrap items-center gap-2.5'>
            <span
              className={`hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold sm:inline-flex ${
                liveConnected
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 bg-white text-slate-500'
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${liveConnected ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
              {liveConnected ? 'Live Sync' : 'Connecting...'}
            </span>
            <button
              type='button'
              onClick={fetchOrders}
              className='inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:border-slate-950'
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              Sync
            </button>

            <button
              type='button'
              onClick={() => setDrawerOpen(true)}
              className='inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-800 transition hover:border-red-400 hover:text-red-600'
            >
              <ShoppingBag size={14} />
              Cart ({cartCount})
            </button>

            <Link
              href='/services/booking'
              className='inline-flex items-center gap-1.5 rounded-full bg-linear-to-r from-red-600 to-orange-500 px-5 py-2 text-xs font-bold text-white shadow-md shadow-red-500/20 transition hover:opacity-95'
            >
              <Plus size={14} />
              New Booking
            </Link>
          </div>
        </div>
      </header>

      <main className='mx-auto max-w-7xl space-y-6 px-6 py-7'>
        {/* 4 Bento KPI Cards */}
        <section className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          <div className='rounded-[28px] border border-slate-200/80 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:shadow-lg'>
            <div className='flex items-center justify-between'>
              <span className='text-xs font-bold uppercase tracking-[0.2em] text-slate-400'>Total Bookings</span>
              <div className='flex h-10 w-10 items-center justify-center rounded-2xl bg-linear-to-br from-red-500 to-orange-500 text-white shadow-md shadow-red-500/20'>
                <ClipboardList size={18} />
              </div>
            </div>
            <p className='mt-4 text-3xl font-black tracking-tight text-slate-950'>{orders.length}</p>
            <p className='mt-2 text-xs font-medium text-slate-500'>All-time account reservations</p>
          </div>

          <div className='rounded-[28px] border border-slate-200/80 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:shadow-lg'>
            <div className='flex items-center justify-between'>
              <span className='text-xs font-bold uppercase tracking-[0.2em] text-slate-400'>Active Queue</span>
              <div className='flex h-10 w-10 items-center justify-center rounded-2xl bg-linear-to-br from-amber-400 to-orange-500 text-slate-950 shadow-md shadow-amber-500/20'>
                <Clock size={18} />
              </div>
            </div>
            <p className='mt-4 text-3xl font-black tracking-tight text-slate-950'>{activeCount}</p>
            <p className='mt-2 text-xs font-semibold text-amber-600'>Pending or in progress</p>
          </div>

          <div className='rounded-[28px] border border-slate-200/80 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:shadow-lg'>
            <div className='flex items-center justify-between'>
              <span className='text-xs font-bold uppercase tracking-[0.2em] text-slate-400'>Completed</span>
              <div className='flex h-10 w-10 items-center justify-center rounded-2xl bg-linear-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/20'>
                <CheckCircle2 size={18} />
              </div>
            </div>
            <p className='mt-4 text-3xl font-black tracking-tight text-slate-950'>{completedCount}</p>
            <p className='mt-2 text-xs font-semibold text-emerald-600'>{completionRate}% completion rate</p>
          </div>

          <div className='rounded-[28px] border border-slate-200/80 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:shadow-lg'>
            <div className='flex items-center justify-between'>
              <span className='text-xs font-bold uppercase tracking-[0.2em] text-slate-400'>Total Spent</span>
              <div className='flex h-10 w-10 items-center justify-center rounded-2xl bg-linear-to-br from-slate-800 to-slate-950 text-white shadow-md'>
                <Wallet size={18} />
              </div>
            </div>
            <p className='mt-4 text-3xl font-black tracking-tight text-slate-950'>
              ৳{totalSpent.toLocaleString()}
            </p>
            <p className='mt-2 text-xs font-medium text-slate-500'>Excl. cancelled orders</p>
          </div>
        </section>

        {/* Bento Middle Row: Status Breakdown + Dark Concierge Panel */}
        <section className='grid gap-6 xl:grid-cols-[1.35fr_0.65fr]'>
          <div className='rounded-[30px] border border-slate-200/80 bg-white p-6 shadow-xs'>
            <div className='flex flex-wrap items-center justify-between gap-3'>
              <div>
                <p className='text-xs font-bold uppercase tracking-[0.22em] text-red-500'>Activity</p>
                <h2 className='mt-1 text-xl font-black text-slate-950'>Your Order Status Summary</h2>
              </div>
              <span className='inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-bold text-emerald-700'>
                <Activity size={13} />
                Live Sync
              </span>
            </div>

            <div className='mt-6 space-y-3.5'>
              {statusFlow.map((status) => {
                const count = orders.filter((o) => o.status === status).length
                const pct = orders.length > 0 ? Math.round((count / orders.length) * 100) : 0
                return (
                  <div key={status} className='space-y-1.5'>
                    <div className='flex items-center justify-between text-xs font-bold'>
                      <span className='uppercase tracking-wider text-slate-600'>{status}</span>
                      <span className='text-slate-950'>
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className='h-2.5 w-full overflow-hidden rounded-full bg-slate-100'>
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${statusBarColors[status]}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Obsidian Quick Actions Card */}
          <div className='flex flex-col justify-between gap-5 rounded-[30px] border border-slate-800 bg-[#090c14] p-6 text-white shadow-lg'>
            <div>
              <span className='inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.22em] text-red-400'>
                <Sparkles size={13} />
                Quick Shortcuts
              </span>
              <h2 className='mt-1.5 text-xl font-black text-white'>Manage Your Garage</h2>

              <div className='mt-5 space-y-2.5'>
                <Link
                  href='/services/booking'
                  className='flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10'
                >
                  <span className='flex items-center gap-2.5'>
                    <CalendarCheck size={16} className='text-red-400' />
                    Schedule a Car Wash
                  </span>
                  <ArrowUpRight size={16} className='text-slate-400' />
                </Link>

                <Link
                  href='/dashboard/my-bookings'
                  className='flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10'
                >
                  <span className='flex items-center gap-2.5'>
                    <ClipboardList size={16} className='text-amber-400' />
                    Track or Cancel Bookings
                  </span>
                  <ArrowUpRight size={16} className='text-slate-400' />
                </Link>

                <Link
                  href='/dashboard/profile'
                  className='flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10'
                >
                  <span className='flex items-center gap-2.5'>
                    <UserCircle size={16} className='text-emerald-400' />
                    Update Address & Security
                  </span>
                  <ArrowUpRight size={16} className='text-slate-400' />
                </Link>
              </div>
            </div>

            <Link
              href='/shop'
              className='inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-red-600 to-orange-500 px-5 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:opacity-95'
            >
              <ShoppingBag size={15} />
              Explore Car Care Shop
            </Link>
          </div>
        </section>

        {/* Recent Bookings Feed with Clickable +N more Breakdown */}
        <section className='rounded-[30px] border border-slate-200/80 bg-white p-6 shadow-xs'>
          <div className='mb-5 flex flex-wrap items-center justify-between gap-3'>
            <div>
              <p className='text-xs font-bold uppercase tracking-[0.22em] text-red-500'>Live Queue</p>
              <h2 className='mt-1 text-xl font-black text-slate-950'>Recent Bookings & Orders</h2>
            </div>
            <Link
              href='/dashboard/my-bookings'
              className='rounded-full bg-slate-950 px-5 py-2 text-xs font-bold text-white transition hover:bg-red-600'
            >
              View All ({orders.length}) →
            </Link>
          </div>

          {loading ? (
            <div className='h-40 animate-pulse rounded-2xl bg-slate-100' />
          ) : orders.length === 0 ? (
            <div className='rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-10 text-center text-sm text-slate-600'>
              You haven&apos;t placed any bookings or orders yet.{' '}
              <Link href='/services/booking' className='font-bold text-red-600 underline'>
                Book your first service
              </Link>
              .
            </div>
          ) : (
            <div className='divide-y divide-slate-100'>
              {orders.slice(0, 5).map((order) => {
                const items = Array.isArray(order.items) ? order.items : []
                const firstItem = items[0]
                const extraCount = items.length > 1 ? items.length - 1 : 0
                const isExpanded = Boolean(expandedOrderIds[order._id])

                return (
                  <div key={order._id} className='py-4'>
                    <div className='flex flex-wrap items-center justify-between gap-4'>
                      <div className='flex items-center gap-3.5'>
                        <img
                          src={resolveCatalogImage(firstItem?.image, firstItem?.name, '/car1.png')}
                          alt={firstItem?.name || 'Order'}
                          className='h-12 w-14 shrink-0 rounded-xl bg-slate-100 object-cover'
                          onError={(e) => {
                            e.currentTarget.onerror = null
                            e.currentTarget.src = '/car1.png'
                          }}
                        />
                        <div>
                          <div className='flex flex-wrap items-center gap-2'>
                            <p className='text-sm font-bold text-slate-950'>
                              {firstItem?.name || 'Service'}
                            </p>
                            {extraCount > 0 && (
                              <button
                                type='button'
                                onClick={() => toggleExpandOrder(order._id)}
                                className='inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-bold text-red-600 transition hover:bg-red-100'
                              >
                                +{extraCount} more
                                {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                              </button>
                            )}
                          </div>
                          <p className='text-xs text-slate-500'>
                            {new Date(order.scheduledDate).toLocaleDateString()} · {order.scheduledTime} ·{' '}
                            {order.address?.city || 'Dhaka'}
                          </p>
                        </div>
                      </div>

                      <div className='flex items-center gap-3'>
                        <span
                          className={`rounded-full border px-3 py-1 text-[11px] font-bold uppercase ${
                            statusBadgeColors[order.status] || 'border-slate-200 bg-slate-100 text-slate-700'
                          }`}
                        >
                          {order.status}
                        </span>
                        <span className='text-base font-black text-slate-950'>
                          ৳{Number(order.totalPrice || 0).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {isExpanded && items.length > 0 && (
                      <div className='mt-3 grid gap-2.5 rounded-2xl border border-slate-100 bg-slate-50/70 p-3 sm:grid-cols-2 lg:grid-cols-3'>
                        {items.map((item, idx) => {
                          const qty = Number(item.quantity || 1)
                          const unitPrice = Number(item.price || 0)
                          return (
                            <div
                              key={item._id || `${order._id}-ov-${idx}`}
                              className='flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white p-2.5'
                            >
                              <img
                                src={resolveCatalogImage(item.image, item.name, '/car1.png')}
                                alt={item.name}
                                className='h-10 w-10 shrink-0 rounded-lg object-cover'
                                onError={(e) => {
                                  e.currentTarget.onerror = null
                                  e.currentTarget.src = '/car1.png'
                                }}
                              />
                              <div className='min-w-0 flex-1'>
                                <p className='truncate text-xs font-bold text-slate-900'>{item.name}</p>
                                <p className='text-[11px] text-slate-500'>
                                  ৳{unitPrice.toLocaleString()} × {qty}
                                </p>
                              </div>
                              <p className='text-xs font-black text-slate-950'>
                                ৳{(unitPrice * qty).toLocaleString()}
                              </p>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default DashboardPage
