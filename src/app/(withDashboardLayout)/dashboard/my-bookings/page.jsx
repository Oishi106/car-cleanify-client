'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  Clock,
  CreditCard,
  MapPin,
  Package,
  Plus,
  XCircle
} from 'lucide-react'

const statusStyles = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
  'on-the-way': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'in-progress': 'bg-orange-50 text-orange-700 border-orange-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200'
}

const fallbackItemImg =
  'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=400&q=80'

const MyBookingsPage = () => {
  const { data: session, status: sessionStatus } = useSession()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [cancellingId, setCancellingId] = useState('')
  const [expandedOrderIds, setExpandedOrderIds] = useState({})

  const backendUrl = useMemo(() => {
    const value = process.env.NEXT_PUBLIC_BACKEND_URL
    return value ? value.replace(/\/$/, '') : ''
  }, [])

  const fetchMyOrders = useCallback(async () => {
    if (!session?.user?.accessToken) {
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${backendUrl}/api/orders/my?limit=50`, {
        headers: {
          Authorization: `Bearer ${session.user.accessToken}`
        }
      })

      const payload = await response.json().catch(() => null)
      if (!response.ok) {
        throw new Error(payload?.message || 'Failed to load bookings')
      }

      setOrders(payload?.orders || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch your bookings')
    } finally {
      setLoading(false)
    }
  }, [backendUrl, session?.user?.accessToken])

  useEffect(() => {
    if (sessionStatus === 'authenticated') {
      fetchMyOrders()
    } else if (sessionStatus === 'unauthenticated') {
      setLoading(false)
    }
  }, [fetchMyOrders, sessionStatus])

  const handleCancelOrder = async (orderId) => {
    if (!session?.user?.accessToken) return

    setCancellingId(orderId)
    setError('')

    try {
      const response = await fetch(`${backendUrl}/api/orders/${orderId}/cancel`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${session.user.accessToken}`
        }
      })

      const payload = await response.json().catch(() => null)
      if (!response.ok) {
        throw new Error(payload?.message || 'Could not cancel booking')
      }

      setOrders((prev) =>
        prev.map((order) =>
          order._id === orderId ? { ...order, status: 'cancelled' } : order
        )
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cancellation failed')
    } finally {
      setCancellingId('')
    }
  }

  const toggleExpandOrder = (orderId) => {
    setExpandedOrderIds((prev) => ({ ...prev, [orderId]: !prev[orderId] }))
  }

  const filteredOrders = useMemo(() => {
    if (filter === 'active') {
      return orders.filter((o) => !['completed', 'cancelled'].includes(o.status))
    }
    if (filter === 'completed') {
      return orders.filter((o) => o.status === 'completed')
    }
    if (filter === 'cancelled') {
      return orders.filter((o) => o.status === 'cancelled')
    }
    return orders
  }, [orders, filter])

  return (
    <div className='min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(220,38,38,0.08),_transparent_28%),linear-gradient(180deg,_#f8fafc_0%,_#eef2f7_100%)] px-6 py-8 text-slate-900'>
      <div className='mx-auto max-w-6xl space-y-6'>
        {/* Header */}
        <section className='flex flex-wrap items-center justify-between gap-4 rounded-[32px] border border-white/80 bg-white p-7 shadow-sm'>
          <div>
            <p className='text-xs font-bold uppercase tracking-[0.28em] text-red-500'>Reservations</p>
            <h1 className='mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl'>
              My Bookings & Orders
            </h1>
            <p className='mt-1 text-sm text-slate-600'>
              Live bookings synced directly from your MongoDB account history.
            </p>
          </div>
          <Link
            href='/services/booking'
            className='inline-flex items-center gap-2 rounded-full bg-linear-to-r from-red-600 to-orange-500 px-6 py-3 text-sm font-bold text-white shadow-md shadow-red-500/20 transition hover:opacity-95'
          >
            <Plus size={17} />
            New Booking
          </Link>
        </section>

        {/* Filter Pills */}
        <div className='flex flex-wrap gap-2'>
          {[
            { id: 'all', label: `All (${orders.length})` },
            { id: 'active', label: 'Active' },
            { id: 'completed', label: 'Completed' },
            { id: 'cancelled', label: 'Cancelled' }
          ].map((tab) => (
            <button
              key={tab.id}
              type='button'
              onClick={() => setFilter(tab.id)}
              className={`rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
                filter === tab.id
                  ? 'border-slate-950 bg-slate-950 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {error && (
          <div className='rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-medium text-rose-700'>
            {error}
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className='space-y-4'>
            {[...Array(3)].map((_, idx) => (
              <div key={idx} className='h-36 animate-pulse rounded-[28px] bg-white p-6 shadow-sm' />
            ))}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className='rounded-[32px] border border-slate-200 bg-white p-12 text-center shadow-sm'>
            <h2 className='text-2xl font-black text-slate-950'>No bookings found</h2>
            <p className='mt-2 text-sm text-slate-600'>
              You haven&apos;t placed a booking in this category yet.
            </p>
            <Link
              href='/services/booking'
              className='mt-6 inline-flex rounded-full bg-red-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-red-600'
            >
              Book Your First Service
            </Link>
          </div>
        ) : (
          <div className='space-y-4'>
            {filteredOrders.map((order) => {
              const items = Array.isArray(order.items) ? order.items : []
              const firstItem = items[0]
              const extraCount = items.length > 1 ? items.length - 1 : 0
              const isExpanded = Boolean(expandedOrderIds[order._id])
              const canCancel = !['completed', 'cancelled', 'in-progress'].includes(order.status)

              return (
                <article
                  key={order._id}
                  className='rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md'
                >
                  <div className='flex flex-col gap-5 md:flex-row md:items-center md:justify-between'>
                    <div className='flex items-start gap-4'>
                      <div className='h-20 w-24 shrink-0 overflow-hidden rounded-2xl bg-slate-100'>
                        <img
                          src={firstItem?.image || fallbackItemImg}
                          alt={firstItem?.name || 'Service'}
                          className='h-full w-full object-cover'
                          onError={(e) => {
                            e.currentTarget.src = fallbackItemImg
                          }}
                        />
                      </div>
                      <div>
                        <div className='flex flex-wrap items-center gap-2.5'>
                          <span
                            className={`rounded-full border px-3 py-0.5 text-xs font-bold uppercase tracking-wider ${
                              statusStyles[order.status] || 'border-slate-200 bg-slate-100 text-slate-700'
                            }`}
                          >
                            {order.status}
                          </span>
                          <span className='font-mono text-xs text-slate-400'>#{order._id.slice(-8)}</span>
                        </div>

                        <div className='mt-2 flex flex-wrap items-center gap-2.5'>
                          <h3 className='text-lg font-black text-slate-950'>
                            {firstItem?.name || 'Car Detailing Service'}
                          </h3>
                          {extraCount > 0 && (
                            <button
                              type='button'
                              onClick={() => toggleExpandOrder(order._id)}
                              className='inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-bold text-red-600 transition hover:bg-red-100'
                            >
                              +{extraCount} more
                              {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                            </button>
                          )}
                        </div>

                        <div className='mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-xs font-medium text-slate-600'>
                          <span className='inline-flex items-center gap-1.5'>
                            <Calendar size={14} className='text-red-500' />
                            {new Date(order.scheduledDate).toLocaleDateString()}
                          </span>
                          <span className='inline-flex items-center gap-1.5'>
                            <Clock size={14} className='text-red-500' />
                            {order.scheduledTime}
                          </span>
                          <span className='inline-flex items-center gap-1.5'>
                            <MapPin size={14} className='text-red-500' />
                            {order.address?.street}, {order.address?.city}
                          </span>
                          <span className='inline-flex items-center gap-1.5 uppercase'>
                            <CreditCard size={14} className='text-red-500' />
                            {order.paymentMethod}
                          </span>
                        </div>
                        {order.note && (
                          <p className='mt-2 text-xs text-slate-500'>Note: {order.note}</p>
                        )}
                      </div>
                    </div>

                    <div className='flex flex-row items-center justify-between gap-4 border-t border-slate-100 pt-4 md:flex-col md:items-end md:border-t-0 md:pt-0'>
                      <div className='text-left md:text-right'>
                        <p className='text-xs text-slate-400'>Total</p>
                        <p className='text-2xl font-black text-slate-950'>
                          ৳{Number(order.totalPrice || 0).toLocaleString()}
                        </p>
                      </div>
                      <div className='flex flex-wrap items-center gap-2'>
                        {items.length > 0 && (
                          <button
                            type='button'
                            onClick={() => toggleExpandOrder(order._id)}
                            className='inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-100'
                          >
                            <Package size={14} />
                            {isExpanded ? 'Hide Items' : `View Items (${items.length})`}
                          </button>
                        )}
                        {canCancel && (
                          <button
                            type='button'
                            disabled={cancellingId === order._id}
                            onClick={() => handleCancelOrder(order._id)}
                            className='inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60'
                          >
                            <XCircle size={14} />
                            {cancellingId === order._id ? 'Cancelling...' : 'Cancel Booking'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Expandable Itemized Products / Services List */}
                  {isExpanded && items.length > 0 && (
                    <div className='mt-5 border-t border-slate-100 pt-4'>
                      <p className='mb-3 text-xs font-bold uppercase tracking-[0.2em] text-slate-500'>
                        Order Breakdown ({items.length} {items.length === 1 ? 'item' : 'items'})
                      </p>
                      <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-3'>
                        {items.map((item, idx) => {
                          const qty = Number(item.quantity || 1)
                          const unitPrice = Number(item.price || 0)
                          return (
                            <div
                              key={item._id || `${order._id}-${idx}`}
                              className='flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50 p-3'
                            >
                              <img
                                src={item.image || fallbackItemImg}
                                alt={item.name}
                                className='h-12 w-12 shrink-0 rounded-xl object-cover'
                                onError={(e) => {
                                  e.currentTarget.src = fallbackItemImg
                                }}
                              />
                              <div className='min-w-0 flex-1'>
                                <p className='truncate text-sm font-bold text-slate-900'>{item.name}</p>
                                <p className='text-xs text-slate-500'>
                                  ৳{unitPrice.toLocaleString()} × {qty}
                                </p>
                              </div>
                              <p className='text-sm font-black text-slate-950'>
                                ৳{(unitPrice * qty).toLocaleString()}
                              </p>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default MyBookingsPage
