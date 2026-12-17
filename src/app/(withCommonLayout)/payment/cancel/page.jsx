'use client'

import React, { Suspense, useMemo, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { CreditCard, XCircle } from 'lucide-react'
import { startStripeCheckout } from '@/lib/stripeCheckout'

const PaymentCancelContent = () => {
  const searchParams = useSearchParams()
  const orderId = searchParams?.get('orderId') || ''
  const { data: session } = useSession()

  const [retrying, setRetrying] = useState(false)
  const [error, setError] = useState('')

  const backendUrl = useMemo(() => {
    const value = process.env.NEXT_PUBLIC_BACKEND_URL
    return value ? value.replace(/\/$/, '') : ''
  }, [])

  const handleRetry = async () => {
    if (!orderId || !session?.user?.accessToken) return
    setRetrying(true)
    setError('')
    try {
      const payload = await startStripeCheckout({
        backendUrl,
        token: session.user.accessToken,
        orderId
      })
      window.location.assign(payload.url)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start payment')
      setRetrying(false)
    }
  }

  return (
    <div className='min-h-screen bg-[#f4f6fa] px-6 pb-16 pt-32 text-slate-900'>
      <div className='mx-auto max-w-xl rounded-[32px] border border-slate-200 bg-white p-8 text-center shadow-xl sm:p-10'>
        <div className='mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600'>
          <XCircle size={34} />
        </div>
        <p className='mt-4 text-xs font-bold uppercase tracking-[0.28em] text-amber-600'>
          Checkout Cancelled
        </p>
        <h1 className='mt-2 text-3xl font-black text-slate-950'>Payment Was Not Completed</h1>
        <p className='mt-2 text-sm text-slate-600'>
          No charge was made. Your reservation {orderId ? `(#${orderId.slice(-8)}) ` : ''}is saved in your account so you can pay anytime.
        </p>

        {error && (
          <p className='mt-4 rounded-2xl bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-600'>
            {error}
          </p>
        )}

        <div className='mt-7 flex flex-wrap justify-center gap-3'>
          {orderId && session?.user?.accessToken && (
            <button
              type='button'
              disabled={retrying}
              onClick={handleRetry}
              className='inline-flex items-center gap-2 rounded-full bg-linear-to-r from-red-600 to-orange-500 px-6 py-3 text-sm font-bold text-white transition hover:opacity-95 disabled:opacity-60'
            >
              <CreditCard size={16} />
              {retrying ? 'Opening Stripe...' : 'Retry Stripe Payment'}
            </button>
          )}
          <Link
            href='/dashboard/my-bookings'
            className='rounded-full bg-slate-950 px-6 py-3 text-sm font-bold text-white transition hover:bg-slate-800'
          >
            View My Bookings
          </Link>
        </div>
      </div>
    </div>
  )
}

const PaymentCancelPage = () => (
  <Suspense fallback={<div className='min-h-screen bg-[#f4f6fa]' />}>
    <PaymentCancelContent />
  </Suspense>
)

export default PaymentCancelPage
