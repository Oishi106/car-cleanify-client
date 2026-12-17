'use client'

import React from 'react'
import { CheckCircle2, ClipboardCheck, ShieldCheck, Sparkles, Truck, XCircle } from 'lucide-react'

const TRACKER_STEPS = [
  { id: 'pending', label: 'Placed', icon: ClipboardCheck },
  { id: 'confirmed', label: 'Confirmed', icon: ShieldCheck },
  { id: 'on-the-way', label: 'On the Way', icon: Truck },
  { id: 'in-progress', label: 'In Progress', icon: Sparkles },
  { id: 'completed', label: 'Completed', icon: CheckCircle2 }
]

const OrderProgressStepper = ({ status = 'pending' }) => {
  if (status === 'cancelled') {
    return (
      <div className='mt-4 flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50/70 px-4 py-2.5 text-xs font-semibold text-rose-700'>
        <XCircle size={15} className='shrink-0' />
        <span>This booking was cancelled. Need to reschedule? Book a new slot anytime.</span>
      </div>
    )
  }

  const activeIndex = Math.max(
    0,
    TRACKER_STEPS.findIndex((step) => step.id === status)
  )
  const progressPercent = (activeIndex / (TRACKER_STEPS.length - 1)) * 100

  return (
    <div className='mt-4 rounded-2xl border border-slate-100 bg-slate-50/80 px-4 py-3.5'>
      <div className='relative flex items-center justify-between gap-2'>
        {/* Background Rail */}
        <div className='absolute left-4 right-4 top-4 h-1 rounded-full bg-slate-200' />
        {/* Filled Live Progress Bar */}
        <div
          className='absolute left-4 top-4 h-1 rounded-full bg-linear-to-r from-emerald-500 to-red-500 transition-all duration-500'
          style={{ width: `calc((100% - 2rem) * ${progressPercent / 100})` }}
        />

        {TRACKER_STEPS.map((step, index) => {
          const Icon = step.icon
          const isCompleted = index < activeIndex || (status === 'completed' && index === activeIndex)
          const isCurrent = index === activeIndex && status !== 'completed'

          return (
            <div key={step.id} className='relative z-10 flex flex-col items-center gap-1.5 text-center'>
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                  isCompleted
                    ? 'border-emerald-500 bg-emerald-500 text-white shadow-xs'
                    : isCurrent
                      ? 'border-red-500 bg-white text-red-600 shadow-md ring-4 ring-red-500/15'
                      : 'border-slate-200 bg-white text-slate-400'
                }`}
              >
                <Icon size={14} className={isCurrent ? 'animate-pulse' : ''} />
              </div>
              <span
                className={`text-[10px] font-bold tracking-wide sm:text-[11px] ${
                  isCompleted
                    ? 'text-emerald-700'
                    : isCurrent
                      ? 'text-red-600'
                      : 'text-slate-400'
                }`}
              >
                {step.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default OrderProgressStepper
