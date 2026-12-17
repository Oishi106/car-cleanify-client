'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { BellRing, X } from 'lucide-react'
import { useOrderSocket } from '@/hooks/useOrderSocket'

const STATUS_LABELS = {
  pending: 'Booking received & pending review',
  confirmed: 'Confirmed by CarCleanify studio',
  'on-the-way': 'Detailing specialist is on the way!',
  'in-progress': 'Your vehicle wash is now in progress',
  completed: 'Service completed! Ready for pickup',
  cancelled: 'Booking marked as cancelled'
}

const LiveOrderToast = () => {
  const { data: session, status: sessionStatus } = useSession()
  const pathname = usePathname()
  const [notice, setNotice] = useState(null)
  const timerRef = useRef(null)

  const backendUrl = useMemo(() => {
    const value = process.env.NEXT_PUBLIC_BACKEND_URL
    return value ? value.replace(/\/$/, '') : ''
  }, [])

  const token = session?.user?.accessToken
  const enabled =
    sessionStatus === 'authenticated' &&
    Boolean(token) &&
    session?.user?.role !== 'admin' &&
    !pathname?.startsWith('/admin')

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
    }
  }, [])

  const handleStatusUpdate = useCallback(({ orderId, status }) => {
    if (!orderId || !status) return

    setNotice({
      orderId,
      status,
      message: STATUS_LABELS[status] || `Status updated to ${status}`
    })

    if (timerRef.current) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setNotice(null), 6500)
  }, [])

  useOrderSocket({
    backendUrl,
    token,
    enabled,
    onOrderStatusUpdated: handleStatusUpdate
  })

  if (!notice) return null

  return (
    <div className='fixed right-5 top-24 z-50 w-[340px] max-w-[calc(100vw-2.5rem)] rounded-2xl border border-slate-800 bg-[#0a0d14]/95 p-4 text-white shadow-2xl backdrop-blur-xl'>
      <div className='flex items-start gap-3'>
        <div className='flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-r from-red-600 to-orange-500 text-white'>
          <BellRing size={16} />
        </div>
        <div className='min-w-0 flex-1'>
          <p className='text-[10px] font-bold uppercase tracking-[0.2em] text-amber-400'>
            Live Order Update · #{String(notice.orderId).slice(-6)}
          </p>
          <p className='mt-1 text-xs font-semibold leading-snug text-white'>
            {notice.message}
          </p>
          <Link
            href='/dashboard/my-bookings'
            onClick={() => setNotice(null)}
            className='mt-2 inline-block text-[11px] font-bold text-red-400 hover:text-red-300'
          >
            Track Live →
          </Link>
        </div>
        <button
          type='button'
          onClick={() => setNotice(null)}
          className='rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white'
          aria-label='Dismiss order alert'
        >
          <X size={14} />
        </button>
      </div>
    </div>
  )
}

export default LiveOrderToast
