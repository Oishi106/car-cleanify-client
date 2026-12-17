'use client'

import React, { useState } from 'react'
import { MoveHorizontal } from 'lucide-react'

const BeforeAfterSlider = ({
  beforeSrc = '/car2.png',
  afterSrc = '/car1.png',
  beforeAlt = 'Before detailing',
  afterAlt = 'After detailing'
}) => {
  const [position, setPosition] = useState(50)

  return (
    <div className='relative w-full overflow-hidden rounded-[28px] border border-slate-200 bg-slate-950 shadow-2xl select-none'>
      {/* After Image (Clean) */}
      <img
        src={afterSrc}
        alt={afterAlt}
        className='block h-auto w-full object-cover'
        draggable={false}
      />

      {/* Before Image (Clipped cleanly with zero distortion) */}
      <div
        className='pointer-events-none absolute inset-0 h-full w-full'
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <img
          src={beforeSrc}
          alt={beforeAlt}
          className='h-full w-full object-cover'
          draggable={false}
        />
      </div>

      {/* Divider Line & Floating Handle */}
      <div
        className='pointer-events-none absolute bottom-0 top-0 z-10 w-0.5 bg-white shadow-[0_0_16px_rgba(0,0,0,0.45)]'
        style={{ left: `${position}%` }}
      >
        <div className='absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-slate-950/90 text-white shadow-xl backdrop-blur-md transition-transform'>
          <MoveHorizontal size={18} />
        </div>
      </div>

      {/* Native Range Overlay (1-click, smooth drag, touch & keyboard) */}
      <input
        type='range'
        min={0}
        max={100}
        value={position}
        onChange={(e) => setPosition(Number(e.target.value))}
        aria-label='Compare before and after vehicle detailing'
        className='absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0'
      />

      {/* Quick Jump Labels */}
      <button
        type='button'
        onClick={() => setPosition(100)}
        className='absolute left-4 top-4 z-30 rounded-full border border-white/20 bg-black/60 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur-md transition hover:bg-red-600'
      >
        Before
      </button>
      <button
        type='button'
        onClick={() => setPosition(0)}
        className='absolute right-4 top-4 z-30 rounded-full border border-white/20 bg-black/60 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur-md transition hover:bg-emerald-600'
      >
        After
      </button>

      <span className='pointer-events-none absolute bottom-3 left-1/2 z-10 -translate-x-1/2 rounded-full border border-white/15 bg-black/55 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-white/90 backdrop-blur-md'>
        Drag or tap anywhere
      </span>
    </div>
  )
}

export default BeforeAfterSlider
