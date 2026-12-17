'use client'

import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { CheckCircle2, Download, Loader2, ShieldAlert } from 'lucide-react'
import { downloadOrderInvoice } from '@/lib/invoicePdf'

const PaymentSuccessContent = () => {
  const searchParams = useSearchParams()
  const sessionId = searchParams?.get('session_id') || ''
  const orderId = searchParams?.get('orderId') || ''
  const { data: session, status: sessionStatus } = useSession()

  const [verifying, setVerifying] = useState(true)
  const [error, setError] = useState('')
  const [order, setOrder] = useState(null)

  const backendUrl = useMemo(() => {
    const value = process.env.NEXT_PUBLIC_BACKEND_URL
    return value ? value.replace(/\/$/, '') : ''
  }, [])

  const verifyPayment = useCallback(async () => {
    if (!sessionId || !backendUrl || !session?.user?.accessToken) return

    setVerifying(true)
    setError('')
    try {
      const res = await fetch(`${backendUrl}/api/payments/verify-session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.user.accessToken}`
        },
        body: JSON.stringify({ sessionId, orderId })
      })
      const payload = await res.json().catch(() => null)
      if (!res.ok) {
        throw new Error(payload?.message || 'Unable to verify Stripe payment')
      }
      setOrder(payload?.order || null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment verification failed')
    } finally {
      setVerifying(false)
    }
  }, [backendUrl, orderId, session?.user?.accessToken, sessionId])

  useEffect(() => {
    if (sessionStatus === 'authenticated' && sessionId) {
      verifyPayment()
    } else if (sessionStatus === 'unauthenticated') {
      setVerifying(false)
      setError('Please sign in to verify your payment receipt.')
    } else if (sessionStatus !== 'loading' && !sessionId) {
      setVerifying(false)
      setError('Stripe session reference is missing.')
    }
  }, [sessionId, sessionStatus, verifyPayment])

  return (
    <div className='min-h-screen bg-[#f4f6fa] px-6 pb-16 pt-32 text-slate-900'>
      <div className='mx-auto max-w-2xl rounded-[32px] border border-slate-200 bg-white p-8 text-center shadow-xl sm:p-10'>
        {verifying ? (
          <div className='py-10'>
            <Loader2 size={38} className='mx-auto animate-spin text-red-500' />
            <h1 className='mt-4 text-2xl font-black text-slate-950'>Verifying Your Stripe Payment...</h1>
            <p className='mt-2 text-sm text-slate-500'>
              Confirming transaction directly with Stripe and updating your booking status.
            </p>
          </div>
        ) : error ? (
          <div className='py-6'>
            <div className='mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600'>
              <ShieldAlert size={30} />
            </div>
            <h1 className='mt-4 text-2xl font-black text-slate-950'>Verification Pending</h1>
            <p className='mt-2 text-sm text-rose-600'>{error}</p>
            <div className='mt-7 flex flex-wrap justify-center gap-3'>
              <button
                type='button'
                onClick={verifyPayment}
                className='rounded-full bg-slate-950 px-6 py-3 text-sm font-bold text-white transition hover:bg-red-600'
              >
                Retry Verification
              </button>
              <Link
                href='/dashboard/my-bookings'
                className='rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700'
              >
                View My Bookings
              </Link>
            </div>
          </div>
        ) : (
          <div>
            <div className='mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600'>
              <CheckCircle2 size={34} />
            </div>
            <p className='mt-4 text-xs font-bold uppercase tracking-[0.28em] text-emerald-600'>
              Stripe Payment Verified
            </p>
            <h1 className='mt-2 text-3xl font-black text-slate-950'>Payment Successful!</h1>
            <p className='mt-2 text-sm text-slate-600'>
              Order <span className='font-mono font-bold text-slate-950'>#{order?._id?.slice(-8)}</span> is marked as{' '}
              <span className='font-bold text-emerald-600'>PAID</span>.
            </p>

            {order && (
              <div className='mt-6 grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-left text-sm sm:grid-cols-2'>
                <div>
                  <p className='text-xs text-slate-500'>Amount Paid</p>
                  <p className='mt-1 font-black text-slate-950'>
                    ৳{Number(order.totalPrice || 0).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className='text-xs text-slate-500'>Order Status</p>
                  <p className='mt-1 font-bold uppercase text-emerald-700'>{order.status}</p>
                </div>
                <div>
                  <p className='text-xs text-slate-500'>Schedule</p>
                  <p className='mt-1 font-semibold text-slate-900'>
                    {new Date(order.scheduledDate).toLocaleDateString()} · {order.scheduledTime}
                  </p>
                </div>
                <div>
                  <p className='text-xs text-slate-500'>Transaction Ref</p>
                  <p className='mt-1 truncate font-mono text-xs font-semibold text-slate-700'>
                    {order.paymentResult?.transactionId || sessionId}
                  </p>
                </div>
              </div>
            )}

            <div className='mt-8 flex flex-wrap justify-center gap-3'>
              {order && (
                <button
                  type='button'
                  onClick={() => downloadOrderInvoice(order, session?.user?.email)}
                  className='inline-flex items-center gap-2 rounded-full bg-linear-to-r from-red-600 to-orange-500 px-6 py-3 text-sm font-bold text-white shadow-md transition hover:opacity-95'
                >
                  <Download size={16} />
                  Download PDF Invoice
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
        )}
      </div>
    </div>
  )
}

const PaymentSuccessPage = () => (
  <Suspense fallback={<div className='min-h-screen bg-[#f4f6fa]' />}>
    <PaymentSuccessContent />
  </Suspense>
)

export default PaymentSuccessPage
