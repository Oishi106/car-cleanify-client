'use client'

import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { io } from 'socket.io-client'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'
import {
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  Lock,
  MapPin,
  ShieldCheck,
  Sparkles
} from 'lucide-react'
import { resolveCatalogImage } from '@/lib/resolveImage'
import { startStripeCheckout } from '@/lib/stripeCheckout'
import { downloadOrderInvoice } from '@/lib/invoicePdf'

const timeSlots = ['9:00 AM', '11:00 AM', '1:00 PM', '3:00 PM', '5:00 PM']

const paymentMethods = [
  { id: 'cod', label: 'Cash on Service' },
  { id: 'bkash', label: 'bKash' },
  { id: 'nagad', label: 'Nagad' },
  { id: 'card', label: 'Card (Stripe Online)' },
  { id: 'bank', label: 'Bank Transfer' }
]

const fallbackImage =
  'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=900&q=80'

const BookingContent = () => {
  const searchParams = useSearchParams()
  const requestedService = searchParams?.get('service') || ''
  const { data: session, status } = useSession()

  const [services, setServices] = useState([])
  const [loadingServices, setLoadingServices] = useState(true)
  const [selectedServiceId, setSelectedServiceId] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [createdOrder, setCreatedOrder] = useState(null)

  const [formData, setFormData] = useState(() => ({
    fullName: '',
    phone: '',
    street: '',
    city: 'Dhaka',
    vehicle: '',
    scheduledDate: new Date().toISOString().split('T')[0],
    scheduledTime: '11:00 AM',
    paymentMethod: 'cod',
    notes: ''
  }))
  const [slotAvailability, setSlotAvailability] = useState([])
  const [loadingSlots, setLoadingSlots] = useState(false)

  const backendUrl = useMemo(() => {
    const value = process.env.NEXT_PUBLIC_BACKEND_URL
    return value ? value.replace(/\/$/, '') : ''
  }, [])

  useEffect(() => {
    if (session?.user?.name && !formData.fullName) {
      setFormData((prev) => ({ ...prev, fullName: session.user.name }))
    }
  }, [session?.user?.name, formData.fullName])

  useEffect(() => {
    const fetchServices = async () => {
      try {
        if (!backendUrl) {
          throw new Error('Backend URL is not configured')
        }

        const res = await fetch(`${backendUrl}/api/products?limit=50`)
        const data = await res.json()
        const list = data?.products || []
        setServices(list)

        if (list.length > 0) {
          const match = list.find(
            (item) =>
              item._id === requestedService ||
              item.slug === requestedService ||
              item.name?.toLowerCase() === requestedService.toLowerCase()
          )
          setSelectedServiceId((match || list[0])._id)
        }
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'Could not load services')
      } finally {
        setLoadingServices(false)
      }
    }

    fetchServices()
  }, [backendUrl, requestedService])

  const fetchAvailability = useCallback(
    async (dateValue) => {
      if (!backendUrl || !dateValue) return
      setLoadingSlots(true)
      try {
        const res = await fetch(
          `${backendUrl}/api/orders/availability?date=${encodeURIComponent(dateValue)}`
        )
        const payload = await res.json().catch(() => null)
        if (res.ok && Array.isArray(payload?.slots)) {
          setSlotAvailability(payload.slots)
          setFormData((prev) => {
            const currentSlot = payload.slots.find((s) => s.time === prev.scheduledTime)
            if (currentSlot && !currentSlot.isFull) return prev
            const firstAvailable = payload.slots.find((s) => !s.isFull)
            return { ...prev, scheduledTime: firstAvailable ? firstAvailable.time : '' }
          })
        }
      } catch {
        // Keep default slots visible if availability check fails transiently
      } finally {
        setLoadingSlots(false)
      }
    },
    [backendUrl]
  )

  useEffect(() => {
    if (formData.scheduledDate) {
      fetchAvailability(formData.scheduledDate)
    }
  }, [fetchAvailability, formData.scheduledDate])

  useEffect(() => {
    const token = session?.user?.accessToken
    if (!backendUrl || !token || !formData.scheduledDate) return undefined

    const socket = io(backendUrl, {
      auth: { token },
      transports: ['websocket', 'polling']
    })

    socket.on('slots:updated', (payload) => {
      if (!payload?.date || payload.date === formData.scheduledDate) {
        fetchAvailability(formData.scheduledDate)
      }
    })

    return () => socket.disconnect()
  }, [backendUrl, fetchAvailability, formData.scheduledDate, session?.user?.accessToken])

  const selectedService = useMemo(
    () => services.find((item) => item._id === selectedServiceId) || null,
    [services, selectedServiceId]
  )

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!session?.user?.accessToken) {
      setErrorMessage('Please sign in to confirm your booking.')
      return
    }

    if (!selectedService) {
      setErrorMessage('Please select a service package.')
      return
    }

    setSubmitting(true)
    setErrorMessage('')

    try {
      const combinedNote = [
        formData.vehicle ? `Vehicle: ${formData.vehicle}` : '',
        formData.notes.trim()
      ]
        .filter(Boolean)
        .join(' | ')

      const response = await fetch(`${backendUrl}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.user.accessToken}`
        },
        body: JSON.stringify({
          items: [{ product: selectedService._id, quantity: 1 }],
          scheduledDate: formData.scheduledDate,
          scheduledTime: formData.scheduledTime,
          paymentMethod: formData.paymentMethod,
          address: {
            fullName: formData.fullName.trim(),
            phone: formData.phone.trim(),
            street: formData.street.trim(),
            city: formData.city.trim(),
            country: 'Bangladesh'
          },
          note: combinedNote
        })
      })

      const payload = await response.json().catch(() => null)
      if (response.status === 401) {
        await signOut({ callbackUrl: '/login?expired=1&callbackUrl=%2Fservices%2Fbooking' })
        return
      }
      if (!response.ok) {
        if (response.status === 409 && formData.scheduledDate) {
          fetchAvailability(formData.scheduledDate)
        }
        throw new Error(payload?.message || 'Booking submission failed')
      }

      if (formData.paymentMethod === 'card' && payload?.order?._id) {
        try {
          const checkout = await startStripeCheckout({
            backendUrl,
            token: session.user.accessToken,
            orderId: payload.order._id
          })
          window.location.assign(checkout.url)
          return
        } catch (stripeErr) {
          setErrorMessage(
            stripeErr instanceof Error
              ? `${stripeErr.message} Your booking was saved — you can pay anytime from My Bookings.`
              : 'Stripe checkout unavailable. Your booking was saved.'
          )
        }
      }

      setCreatedOrder(payload?.order || null)
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  const effectivePrice = selectedService
    ? selectedService.discountPrice > 0
      ? selectedService.discountPrice
      : selectedService.price
    : 0

  return (
    <div className='min-h-screen bg-slate-50 text-slate-900'>
      {/* Signature Full-Bleed Hero Section */}
      <div
        className='relative flex min-h-[70vh] w-full items-center pt-24 pb-16'
        style={{
          backgroundImage: 'url(/servicehero.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div className='absolute inset-0 bg-black/50' />
        <div className='relative z-10 mx-auto grid w-full max-w-7xl items-center gap-8 px-6 lg:grid-cols-[1.2fr_0.8fr]'>
          <div className='max-w-2xl'>
            <span className='mb-4 inline-flex items-center gap-2 rounded-full bg-red-500 px-4 py-1 text-xs font-bold uppercase tracking-[0.2em] text-white'>
              <Sparkles size={13} />
              Live Bay Reservation
            </span>
            <h1 className='mb-6 text-5xl font-bold leading-tight text-white lg:text-7xl'>
              Book Service
            </h1>
            <div className='mb-6 h-1 w-20 bg-red-500' />
            <p className='text-xl leading-relaxed text-gray-200'>
              Pick your detailing package, reserve an arrival slot, and track live status updates straight from your dashboard.
            </p>
          </div>

          <div className='grid gap-4 rounded-3xl border border-white/15 bg-black/45 p-5 text-white backdrop-blur-xl sm:grid-cols-2'>
            <div className='rounded-2xl border border-white/10 bg-white/10 p-4'>
              <p className='text-xs font-semibold uppercase tracking-[0.2em] text-red-300'>Hotline</p>
              <p className='mt-2 font-bold text-white'>+880 1812-456789</p>
            </div>
            <div className='rounded-2xl border border-white/10 bg-white/10 p-4'>
              <p className='text-xs font-semibold uppercase tracking-[0.2em] text-red-300'>Concierge</p>
              <p className='mt-2 font-bold text-white'>support@carcleanify.com</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bright 2026 Booking Form + Summary */}
      <section className='py-14'>
        <div className='mx-auto max-w-7xl px-6'>
          {status === 'unauthenticated' ? (
            <div className='mx-auto max-w-2xl rounded-[32px] border border-slate-200 bg-white p-10 text-center shadow-xl shadow-slate-200/70'>
              <div className='mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500'>
                <Lock size={24} />
              </div>
              <h2 className='text-3xl font-black text-slate-950'>Member Sign-In Required</h2>
              <p className='mt-3 text-sm leading-relaxed text-slate-600'>
                Please sign in before submitting a booking so we can attach the reservation to your account and show live status tracking.
              </p>
              <Link
                href={`/login?callbackUrl=${encodeURIComponent(
                  requestedService ? `/services/booking?service=${requestedService}` : '/services/booking'
                )}`}
                className='mt-7 inline-flex rounded-full bg-linear-to-r from-red-600 to-orange-500 px-8 py-3.5 text-sm font-bold text-white transition hover:opacity-95'
              >
                Sign in to Continue
              </Link>
            </div>
          ) : createdOrder ? (
            <div className='mx-auto max-w-2xl rounded-[32px] border border-emerald-200 bg-white p-10 text-center shadow-xl shadow-emerald-100/60'>
              <div className='mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600'>
                <CheckCircle2 size={32} />
              </div>
              <p className='text-xs font-bold uppercase tracking-[0.28em] text-emerald-600'>Booking Confirmed</p>
              <h2 className='mt-3 text-3xl font-black text-slate-950'>Your bay slot is reserved!</h2>
              <p className='mt-3 text-sm text-slate-600'>
                Saved to database · Order ID: <span className='font-mono font-bold text-slate-950'>{createdOrder._id}</span>
              </p>
              <div className='mt-6 grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-left text-sm sm:grid-cols-2'>
                <div>
                  <p className='text-xs text-slate-500'>Date & Time</p>
                  <p className='mt-1 font-semibold text-slate-950'>
                    {new Date(createdOrder.scheduledDate).toLocaleDateString()} at {createdOrder.scheduledTime}
                  </p>
                </div>
                <div>
                  <p className='text-xs text-slate-500'>Total Payable</p>
                  <p className='mt-1 font-semibold text-slate-950'>
                    ৳{Number(createdOrder.totalPrice || 0).toLocaleString()} ({createdOrder.paymentMethod?.toUpperCase()})
                  </p>
                </div>
              </div>
              <div className='mt-8 flex flex-wrap justify-center gap-4'>
                <button
                  type='button'
                  onClick={() => downloadOrderInvoice(createdOrder, session?.user?.email)}
                  className='inline-flex items-center gap-2 rounded-full bg-linear-to-r from-red-600 to-orange-500 px-6 py-3 text-sm font-bold text-white transition hover:opacity-95'
                >
                  <Download size={16} />
                  Download PDF Invoice
                </button>
                <Link
                  href='/dashboard/my-bookings'
                  className='rounded-full bg-slate-950 px-7 py-3 text-sm font-bold text-white transition hover:bg-slate-800'
                >
                  View My Bookings
                </Link>
                <button
                  type='button'
                  onClick={() => setCreatedOrder(null)}
                  className='rounded-full border border-slate-300 px-7 py-3 text-sm font-semibold text-slate-800 transition hover:border-slate-900'
                >
                  Book Another Service
                </button>
              </div>
              {errorMessage && (
                <p className='mt-4 rounded-2xl bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-800'>
                  {errorMessage}
                </p>
              )}
            </div>
          ) : (
            <div className='grid items-start gap-8 lg:grid-cols-[1.35fr_0.65fr]'>
              <form
                onSubmit={handleSubmit}
                className='space-y-6 rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm sm:p-9'
              >
                {errorMessage && (
                  <div className='rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700'>
                    {errorMessage}
                  </div>
                )}

                <div>
                  <label htmlFor='service-select' className='mb-2 block text-xs font-bold uppercase tracking-wider text-slate-600'>
                    Select Detailing Package
                  </label>
                  <select
                    id='service-select'
                    value={selectedServiceId}
                    onChange={(e) => setSelectedServiceId(e.target.value)}
                    disabled={loadingServices}
                    required
                    className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm font-medium text-slate-900 outline-none transition focus:border-red-500 focus:bg-white'
                  >
                    {loadingServices ? (
                      <option>Loading services...</option>
                    ) : (
                      services.map((item) => (
                        <option key={item._id} value={item._id}>
                          {item.name} — ৳{Number(item.discountPrice > 0 ? item.discountPrice : item.price).toLocaleString()} ({item.duration})
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div className='grid gap-5 md:grid-cols-2'>
                  <div>
                    <label className='mb-2 block text-xs font-bold uppercase tracking-wider text-slate-600'>
                      Full Name
                    </label>
                    <input
                      name='fullName'
                      value={formData.fullName}
                      onChange={handleChange}
                      required
                      placeholder='Your full name'
                      className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-red-500 focus:bg-white'
                    />
                  </div>
                  <div>
                    <label className='mb-2 block text-xs font-bold uppercase tracking-wider text-slate-600'>
                      Phone Number
                    </label>
                    <input
                      type='tel'
                      name='phone'
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      placeholder='+880 1XXXXXXXXX'
                      className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-red-500 focus:bg-white'
                    />
                  </div>
                  <div>
                    <label className='mb-2 block text-xs font-bold uppercase tracking-wider text-slate-600'>
                      Street / Service Location
                    </label>
                    <input
                      name='street'
                      value={formData.street}
                      onChange={handleChange}
                      required
                      placeholder='House, Road, Area'
                      className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-red-500 focus:bg-white'
                    />
                  </div>
                  <div>
                    <label className='mb-2 block text-xs font-bold uppercase tracking-wider text-slate-600'>
                      City
                    </label>
                    <input
                      name='city'
                      value={formData.city}
                      onChange={handleChange}
                      required
                      placeholder='Dhaka, Chattogram...'
                      className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-red-500 focus:bg-white'
                    />
                  </div>
                  <div>
                    <label className='mb-2 block text-xs font-bold uppercase tracking-wider text-slate-600'>
                      Vehicle Model / Type
                    </label>
                    <input
                      name='vehicle'
                      value={formData.vehicle}
                      onChange={handleChange}
                      required
                      placeholder='e.g. Toyota Crown / SUV'
                      className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-red-500 focus:bg-white'
                    />
                  </div>
                  <div>
                    <label className='mb-2 block text-xs font-bold uppercase tracking-wider text-slate-600'>
                      Preferred Date
                    </label>
                    <input
                      type='date'
                      name='scheduledDate'
                      min={new Date().toISOString().split('T')[0]}
                      value={formData.scheduledDate}
                      onChange={handleChange}
                      required
                      className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-red-500 focus:bg-white'
                    />
                  </div>
                </div>

                {/* Time Slot Pills with Live Bay Availability */}
                <div>
                  <div className='mb-3 flex flex-wrap items-center justify-between gap-2'>
                    <p className='text-xs font-bold uppercase tracking-wider text-slate-600'>
                      Arrival Time Slot
                    </p>
                    <span className='text-[11px] font-semibold text-slate-400'>
                      {loadingSlots ? 'Checking studio bays...' : 'Live studio bay availability'}
                    </span>
                  </div>
                  <div className='flex flex-wrap gap-2.5'>
                    {timeSlots.map((slot) => {
                      const info = slotAvailability.find((item) => item.time === slot)
                      const isFull = Boolean(info?.isFull)
                      const remaining = typeof info?.remaining === 'number' ? info.remaining : null
                      const isSelected = formData.scheduledTime === slot && !isFull

                      return (
                        <button
                          key={slot}
                          type='button'
                          disabled={isFull}
                          onClick={() => setFormData((prev) => ({ ...prev, scheduledTime: slot }))}
                          className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                            isFull
                              ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 opacity-75'
                              : isSelected
                                ? 'border-red-500 bg-red-500 text-white shadow-md shadow-red-500/20'
                                : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          <span>{slot}</span>
                          {remaining !== null && (
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                isFull
                                  ? 'bg-rose-100 text-rose-600'
                                  : isSelected
                                    ? 'bg-white/20 text-white'
                                    : remaining === 1
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-emerald-100 text-emerald-700'
                              }`}
                            >
                              {isFull ? 'Full' : `${remaining} left`}
                            </span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                  {slotAvailability.length > 0 && slotAvailability.every((s) => s.isFull) && (
                    <p className='mt-2.5 text-xs font-semibold text-rose-600'>
                      All bays on this date are booked. Please select another preferred date.
                    </p>
                  )}
                </div>

                {/* Payment Method Pills */}
                <div>
                  <p className='mb-3 text-xs font-bold uppercase tracking-wider text-slate-600'>
                    Payment Method
                  </p>
                  <div className='flex flex-wrap gap-2.5'>
                    {paymentMethods.map((method) => (
                      <button
                        key={method.id}
                        type='button'
                        onClick={() => setFormData((prev) => ({ ...prev, paymentMethod: method.id }))}
                        className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                          formData.paymentMethod === method.id
                            ? 'border-slate-950 bg-slate-950 text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {method.label}
                      </button>
                    ))}
                  </div>
                  {formData.paymentMethod === 'card' && (
                    <p className='mt-3 rounded-2xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs font-semibold text-indigo-800'>
                      Powered by Stripe — Clicking below redirects you to Stripe&apos;s official checkout page to pay securely by card.
                    </p>
                  )}
                </div>

                <div>
                  <label className='mb-2 block text-xs font-bold uppercase tracking-wider text-slate-600'>
                    Special Instructions (Optional)
                  </label>
                  <textarea
                    name='notes'
                    rows={3}
                    value={formData.notes}
                    onChange={handleChange}
                    placeholder='Mention stain spots, pet hair, or gate entry instructions...'
                    className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-red-500 focus:bg-white'
                  />
                </div>

                <button
                  type='submit'
                  disabled={submitting || loadingServices || !formData.scheduledTime}
                  className='w-full rounded-full bg-linear-to-r from-red-600 to-orange-500 px-8 py-4 text-sm font-bold tracking-wide text-white shadow-lg shadow-red-500/25 transition hover:opacity-95 disabled:opacity-60'
                >
                  {submitting
                    ? formData.paymentMethod === 'card'
                      ? 'Opening Stripe Checkout...'
                      : 'Confirming Reservation...'
                    : formData.paymentMethod === 'card'
                      ? `Pay with Stripe & Confirm (৳${Number(effectivePrice || 0).toLocaleString()})`
                      : 'Confirm Booking'}
                </button>
              </form>

              {/* Bright Order Summary Sidebar */}
              <aside className='sticky top-28 space-y-5 rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm'>
                <p className='text-xs font-bold uppercase tracking-[0.25em] text-red-500'>Order Summary</p>

                {selectedService ? (
                  <>
                    <div className='overflow-hidden rounded-2xl border border-slate-200 bg-slate-100'>
                      <img
                        src={resolveCatalogImage(selectedService.image, selectedService.name, fallbackImage)}
                        alt={selectedService.name}
                        className='h-44 w-full object-cover'
                      />
                    </div>
                    <div>
                      <h2 className='text-xl font-black text-slate-950'>{selectedService.name}</h2>
                      <p className='mt-1 text-xs leading-relaxed text-slate-600'>{selectedService.description}</p>
                    </div>
                    <div className='space-y-3 border-t border-slate-200 pt-4 text-sm'>
                      <div className='flex items-center justify-between text-slate-600'>
                        <span className='inline-flex items-center gap-2'>
                          <Clock size={15} className='text-red-500' /> Duration
                        </span>
                        <span className='font-semibold text-slate-950'>{selectedService.duration}</span>
                      </div>
                      <div className='flex items-center justify-between text-slate-600'>
                        <span className='inline-flex items-center gap-2'>
                          <Calendar size={15} className='text-red-500' /> Slot
                        </span>
                        <span className='font-semibold text-slate-950'>
                          {formData.scheduledDate || 'Select date'} · {formData.scheduledTime}
                        </span>
                      </div>
                      <div className='flex items-center justify-between text-slate-600'>
                        <span className='inline-flex items-center gap-2'>
                          <MapPin size={15} className='text-red-500' /> City
                        </span>
                        <span className='font-semibold text-slate-950'>{formData.city || 'Dhaka'}</span>
                      </div>
                      <div className='flex items-center justify-between text-slate-600'>
                        <span className='inline-flex items-center gap-2'>
                          <CreditCard size={15} className='text-red-500' /> Payment
                        </span>
                        <span className='font-semibold uppercase text-slate-950'>{formData.paymentMethod}</span>
                      </div>
                    </div>
                    <div className='flex items-baseline justify-between border-t border-slate-200 pt-4'>
                      <span className='text-sm font-medium text-slate-500'>Total Estimate</span>
                      <span className='text-3xl font-black text-slate-950'>
                        ৳{Number(effectivePrice).toLocaleString()}
                      </span>
                    </div>
                  </>
                ) : (
                  <p className='text-sm text-slate-500'>Select a package to see your estimate.</p>
                )}

                <div className='flex items-start gap-2.5 rounded-2xl bg-emerald-50 p-4 text-xs font-medium text-emerald-900'>
                  <ShieldCheck size={16} className='mt-0.5 shrink-0 text-emerald-600' />
                  <span>Free rescheduling or cancellation directly from your Member Dashboard before service begins.</span>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

const BookingPage = () => (
  <Suspense fallback={<div className='min-h-screen bg-slate-50' />}>
    <BookingContent />
  </Suspense>
)

export default BookingPage
