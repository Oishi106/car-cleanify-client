'use client'

import React, { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'

const BAR_HEIGHTS = [38, 62, 84, 48, 92, 68, 42, 78, 96, 54, 72, 88, 44, 66, 90, 52, 76, 40, 82, 58, 70, 46, 64, 36]

const formatClock = (seconds) => {
  const safe = Math.max(0, Math.floor(Number(seconds) || 0))
  const mins = Math.floor(safe / 60)
  const secs = safe % 60
  return `${mins}:${String(secs).padStart(2, '0')}`
}

const VoiceMessageBubble = ({ audioUrl, duration = 0, isOwn = false, viewerRole = 'user' }) => {
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [detectedDuration, setDetectedDuration] = useState(0)
  const [playbackRate, setPlaybackRate] = useState(1)

  const totalDuration = detectedDuration > 0 ? detectedDuration : Number(duration) || 0

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return undefined

    const handleLoaded = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDetectedDuration(audio.duration)
      }
    }
    const handleTime = () => setCurrentTime(audio.currentTime || 0)
    const handleEnded = () => {
      setPlaying(false)
      setCurrentTime(0)
    }

    audio.addEventListener('loadedmetadata', handleLoaded)
    audio.addEventListener('timeupdate', handleTime)
    audio.addEventListener('ended', handleEnded)

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoaded)
      audio.removeEventListener('timeupdate', handleTime)
      audio.removeEventListener('ended', handleEnded)
    }
  }, [audioUrl])

  const togglePlay = async () => {
    const audio = audioRef.current
    if (!audio) return

    if (playing) {
      audio.pause()
      setPlaying(false)
    } else {
      try {
        audio.playbackRate = playbackRate
        await audio.play()
        setPlaying(true)
      } catch {
        setPlaying(false)
      }
    }
  }

  const toggleSpeed = () => {
    const next = playbackRate === 1 ? 1.5 : playbackRate === 1.5 ? 2 : 1
    setPlaybackRate(next)
    if (audioRef.current) {
      audioRef.current.playbackRate = next
    }
  }

  const handleSeek = (barIndex) => {
    const audio = audioRef.current
    if (!audio || !totalDuration) return
    const targetTime = ((barIndex + 0.5) / BAR_HEIGHTS.length) * totalDuration
    audio.currentTime = targetTime
    setCurrentTime(targetTime)
  }

  const progress = totalDuration > 0 ? Math.min(1, currentTime / totalDuration) : 0
  const activeBarCount = Math.round(progress * BAR_HEIGHTS.length)

  const buttonClasses = isOwn
    ? viewerRole === 'admin'
      ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
      : 'bg-white text-red-600 hover:bg-white/90'
    : 'bg-slate-950 text-white hover:bg-red-600'

  const activeBarColor = isOwn ? 'bg-white' : 'bg-red-500'
  const idleBarColor = isOwn ? 'bg-white/35' : 'bg-slate-300'
  const metaColor = isOwn ? 'text-white/80' : 'text-slate-500'

  return (
    <div className='w-full min-w-[175px] max-w-[240px] space-y-1.5 sm:min-w-[210px] sm:max-w-[260px]'>
      <audio ref={audioRef} src={audioUrl} preload='metadata' className='hidden' />

      <div className='flex items-center gap-2'>
        <button
          type='button'
          onClick={togglePlay}
          aria-label={playing ? 'Pause voice message' : 'Play voice message'}
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full shadow-xs transition sm:h-9 sm:w-9 ${buttonClasses}`}
        >
          {playing ? <Pause size={14} fill='currentColor' /> : <Play size={14} fill='currentColor' className='ml-0.5' />}
        </button>

        <div className='flex min-w-0 flex-1 items-center justify-between gap-[2px]' role='slider' aria-label='Voice progress' aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
          {BAR_HEIGHTS.map((height, idx) => (
            <button
              key={idx}
              type='button'
              onClick={() => handleSeek(idx)}
              style={{ height: `${Math.max(8, Math.round(height * 0.26))}px` }}
              className={`w-[2.5px] shrink-0 rounded-full transition-colors sm:w-[3px] ${
                idx < activeBarCount ? activeBarColor : idleBarColor
              }`}
              aria-label={`Jump to ${Math.round(((idx + 1) / BAR_HEIGHTS.length) * 100)}%`}
            />
          ))}
        </div>

        <button
          type='button'
          onClick={toggleSpeed}
          className={`rounded-full px-2 py-0.5 text-[10px] font-bold transition ${
            isOwn
              ? 'bg-white/20 text-white hover:bg-white/30'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          {playbackRate}x
        </button>
      </div>

      <div className={`flex items-center justify-between text-[10px] font-semibold ${metaColor}`}>
        <span>{playing || currentTime > 0 ? formatClock(currentTime) : formatClock(totalDuration)}</span>
        <span>Voice note</span>
      </div>
    </div>
  )
}

export default VoiceMessageBubble
