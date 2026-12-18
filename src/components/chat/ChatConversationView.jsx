'use client'

import React, { useEffect, useRef, useState } from 'react'
import {
  Ban,
  Loader2,
  MessageSquare,
  Mic,
  MoreVertical,
  Package,
  RotateCcw,
  Send,
  Trash2,
  Wifi
} from 'lucide-react'
import VoiceMessageBubble from './VoiceMessageBubble'

const formatTime = (value) => {
  if (!value) return ''
  try {
    return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  } catch {
    return ''
  }
}

const formatDuration = (seconds) => {
  const safe = Math.max(0, Math.floor(seconds || 0))
  const mins = Math.floor(safe / 60)
  const secs = safe % 60
  return `${mins}:${String(secs).padStart(2, '0')}`
}

const pickSupportedAudioMime = () => {
  if (typeof MediaRecorder === 'undefined') return ''
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/mp4'
  ]
  return candidates.find((type) => MediaRecorder.isTypeSupported?.(type)) || ''
}

const ChatConversationView = ({
  title,
  subtitle,
  messages,
  viewerRole,
  inputValue,
  onInputChange,
  onSend,
  onSendVoice,
  onDeleteMessage,
  onRecordingChange,
  sending,
  loading,
  connected,
  typingLabel,
  orders = [],
  selectedOrderId = '',
  onSelectOrder,
  emptyTitle = 'No messages yet',
  emptyDescription = 'Send a text or voice message below and our team will respond shortly.',
  compact = false
}) => {
  const endRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const mediaStreamRef = useRef(null)
  const audioChunksRef = useRef([])
  const recordingTimerRef = useRef(null)
  const recordingStartRef = useRef(0)
  const discardOnStopRef = useRef(false)

  const [recording, setRecording] = useState(false)
  const [recordingSeconds, setRecordingSeconds] = useState(0)
  const [sendingVoice, setSendingVoice] = useState(false)
  const [micError, setMicError] = useState('')
  const [menuMessageId, setMenuMessageId] = useState('')
  const [deletingMessageId, setDeletingMessageId] = useState('')
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    if (!menuMessageId) return undefined

    const closeMenu = () => setMenuMessageId('')
    const handleKey = (e) => {
      if (e.key === 'Escape') setMenuMessageId('')
    }

    window.addEventListener('click', closeMenu)
    window.addEventListener('keydown', handleKey)
    return () => {
      window.removeEventListener('click', closeMenu)
      window.removeEventListener('keydown', handleKey)
    }
  }, [menuMessageId])

  const handleDeleteChoice = async (msg, mode) => {
    if (!onDeleteMessage || !msg?._id || deletingMessageId) return
    setMenuMessageId('')
    setActionError('')
    setDeletingMessageId(msg._id)
    try {
      await onDeleteMessage(msg, mode)
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not delete message')
    } finally {
      setDeletingMessageId('')
    }
  }

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length, typingLabel])

  const cleanupMedia = () => {
    if (recordingTimerRef.current) {
      window.clearInterval(recordingTimerRef.current)
      recordingTimerRef.current = null
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop())
      mediaStreamRef.current = null
    }
    mediaRecorderRef.current = null
  }

  useEffect(() => {
    return () => {
      discardOnStopRef.current = true
      cleanupMedia()
    }
  }, [])

  const startRecording = async () => {
    if (!onSendVoice || recording || sendingVoice) return
    setMicError('')

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setMicError('Voice recording is not supported in this browser.')
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      mediaStreamRef.current = stream
      audioChunksRef.current = []
      discardOnStopRef.current = false

      const mimeType = pickSupportedAudioMime()
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream)
      mediaRecorderRef.current = recorder

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      recorder.onstop = async () => {
        const shouldDiscard = discardOnStopRef.current
        const chunks = audioChunksRef.current
        const elapsedSec = Math.max(1, Math.round((Date.now() - recordingStartRef.current) / 1000))
        const resolvedType = recorder.mimeType || mimeType || 'audio/webm'

        cleanupMedia()
        setRecording(false)
        setRecordingSeconds(0)
        onRecordingChange?.(false)

        if (shouldDiscard || chunks.length === 0) return

        const blob = new Blob(chunks, { type: resolvedType })
        setSendingVoice(true)
        try {
          await onSendVoice(blob, elapsedSec)
        } catch (err) {
          setMicError(err instanceof Error ? err.message : 'Could not send voice note')
        } finally {
          setSendingVoice(false)
        }
      }

      recordingStartRef.current = Date.now()
      setRecordingSeconds(0)
      setRecording(true)
      onRecordingChange?.(true)
      recorder.start(250)

      recordingTimerRef.current = window.setInterval(() => {
        setRecordingSeconds(Math.floor((Date.now() - recordingStartRef.current) / 1000))
      }, 400)
    } catch {
      cleanupMedia()
      setRecording(false)
      onRecordingChange?.(false)
      setMicError('Microphone permission denied or unavailable.')
    }
  }

  const cancelRecording = () => {
    discardOnStopRef.current = true
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    } else {
      cleanupMedia()
      setRecording(false)
      setRecordingSeconds(0)
      onRecordingChange?.(false)
    }
  }

  const finishAndSendRecording = () => {
    discardOnStopRef.current = false
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      onSend(event)
    }
  }

  return (
    <div className='flex h-full flex-col overflow-hidden bg-white'>
      {/* Header */}
      <div className={`flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/70 ${compact ? 'px-4 py-3' : 'px-6 py-4'}`}>
        <div className='min-w-0'>
          <h3 className={`truncate font-black text-slate-950 ${compact ? 'text-sm' : 'text-lg'}`}>
            {title}
          </h3>
          {subtitle && (
            <p className='truncate text-xs text-slate-500'>{subtitle}</p>
          )}
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold ${
            connected
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : 'border-slate-200 bg-white text-slate-500'
          }`}
        >
          <Wifi size={12} />
          {connected ? 'Live Socket' : 'Connecting...'}
        </span>
      </div>

      {/* Messages Feed */}
      <div className={`flex-1 space-y-3 overflow-y-auto overflow-x-hidden bg-[#f7f8fb] ${compact ? 'p-3' : 'p-5'}`}>
        {loading ? (
          <div className='flex h-40 items-center justify-center text-sm text-slate-500'>
            <Loader2 size={18} className='mr-2 animate-spin text-red-500' />
            Loading conversation...
          </div>
        ) : messages.length === 0 ? (
          <div className='flex h-full min-h-[200px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-6 text-center'>
            <div className='flex h-11 w-11 items-center justify-center rounded-2xl bg-red-50 text-red-500'>
              <MessageSquare size={20} />
            </div>
            <p className='mt-3 text-sm font-bold text-slate-900'>{emptyTitle}</p>
            <p className='mt-1 max-w-xs text-xs leading-relaxed text-slate-500'>{emptyDescription}</p>
          </div>
        ) : (
          messages.map((msg, msgIndex) => {
            const isOwn = msg.senderRole === viewerRole
            const isUnsent = Boolean(msg.isDeletedForEveryone)
            const isMenuOpen = menuMessageId === msg._id
            const isDeleting = deletingMessageId === msg._id
            const openUpward = messages.length > 1 && msgIndex >= messages.length - 2
            const order = !isUnsent && msg.orderRef && typeof msg.orderRef === 'object' ? msg.orderRef : null

            return (
              <div key={msg._id} className={`group flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                <div className={`min-w-0 space-y-1 ${compact ? 'max-w-[92%]' : 'max-w-[82%]'} ${isOwn ? 'items-end' : 'items-start'}`}>
                  <div className={`flex items-center gap-2 text-[11px] font-semibold text-slate-400 ${isOwn ? 'justify-end' : 'justify-start'}`}>
                    <span>{isOwn ? 'You' : msg.senderName || (msg.senderRole === 'admin' ? 'Support Team' : 'Customer')}</span>
                    <span>·</span>
                    <span>{formatTime(msg.createdAt)}</span>
                  </div>

                  <div className={`relative flex items-center gap-1.5 ${isOwn ? 'flex-row' : 'flex-row-reverse'}`}>
                    {onDeleteMessage && (
                      <div
                        className='relative shrink-0'
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type='button'
                          disabled={isDeleting}
                          onClick={() => setMenuMessageId(isMenuOpen ? '' : msg._id)}
                          aria-label='Message options'
                          title='Message options'
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-200/80 hover:text-slate-700 ${
                            isMenuOpen ? 'bg-slate-200/80 text-slate-800 opacity-100' : 'opacity-80 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100'
                          }`}
                        >
                          {isDeleting ? (
                            <Loader2 size={13} className='animate-spin text-red-500' />
                          ) : (
                            <MoreVertical size={14} />
                          )}
                        </button>

                        {isMenuOpen && (
                          <div
                            className={`absolute z-30 w-44 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl ${
                              openUpward ? 'bottom-8' : 'top-8'
                            } ${isOwn ? 'left-0' : 'right-0'}`}
                          >
                            {isOwn && !isUnsent && (
                              <button
                                type='button'
                                onClick={() => handleDeleteChoice(msg, 'everyone')}
                                className='flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold text-rose-600 transition hover:bg-rose-50'
                              >
                                <RotateCcw size={13} />
                                Unsend for everyone
                              </button>
                            )}
                            <button
                              type='button'
                              onClick={() => handleDeleteChoice(msg, 'me')}
                              className='flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-700 transition hover:bg-slate-100'
                            >
                              <Trash2 size={13} />
                              Delete for me
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    <div
                      className={`min-w-0 rounded-2xl text-sm leading-relaxed shadow-xs ${
                        compact ? 'px-3 py-2' : 'px-4 py-2.5'
                      } ${
                        isUnsent
                          ? 'border border-dashed border-slate-300 bg-slate-100/90 text-slate-500 italic'
                          : isOwn
                            ? viewerRole === 'admin'
                              ? 'rounded-br-sm bg-slate-950 text-white'
                              : 'rounded-br-sm bg-linear-to-r from-red-600 to-orange-500 text-white'
                            : 'rounded-bl-sm border border-slate-200 bg-white text-slate-800'
                      }`}
                    >
                      {isUnsent ? (
                        <p className='inline-flex items-center gap-1.5 text-xs'>
                          <Ban size={13} className='shrink-0 text-slate-400' />
                          <span>{isOwn ? 'You unsent this message' : 'This message was deleted'}</span>
                        </p>
                      ) : (
                        <>
                          {order && (
                            <div
                              className={`mb-2 inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-[11px] font-bold ${
                                isOwn ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              <Package size={12} />
                              <span>
                                Booking #{String(order._id).slice(-6)} · {order.status} · ৳{Number(order.totalPrice || 0).toLocaleString()}
                              </span>
                            </div>
                          )}

                          {msg.audioUrl ? (
                            <VoiceMessageBubble
                              audioUrl={msg.audioUrl}
                              duration={msg.audioDuration}
                              isOwn={isOwn}
                              viewerRole={viewerRole}
                            />
                          ) : null}

                          {msg.text ? (
                            <p className={`whitespace-pre-wrap break-words ${msg.audioUrl ? 'mt-2' : ''}`}>
                              {msg.text}
                            </p>
                          ) : null}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })
        )}

        {typingLabel && (
          <div className='flex justify-start'>
            <div className='inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-500 shadow-2xs'>
              <span className='flex gap-1'>
                <span className='h-1.5 w-1.5 animate-bounce rounded-full bg-red-500' />
                <span className='h-1.5 w-1.5 animate-bounce rounded-full bg-red-500 [animation-delay:150ms]' />
                <span className='h-1.5 w-1.5 animate-bounce rounded-full bg-red-500 [animation-delay:300ms]' />
              </span>
              {typingLabel}
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Composer */}
      <form onSubmit={onSend} className={`border-t border-slate-200 bg-white ${compact ? 'p-3' : 'p-4'}`}>
        {(micError || actionError) && (
          <p className='mb-2 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600'>
            {actionError || micError}
          </p>
        )}

        {orders.length > 0 && onSelectOrder && !recording && (
          <div className='mb-2.5'>
            <select
              value={selectedOrderId}
              onChange={(e) => onSelectOrder(e.target.value)}
              className='w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-slate-950'
            >
              <option value=''>Optional: Attach a booking/order to your message</option>
              {orders.slice(0, 10).map((ord) => (
                <option key={ord._id} value={ord._id}>
                  #{ord._id.slice(-6)} — {ord.items?.[0]?.name || 'Order'} ({ord.status} · ৳{Number(ord.totalPrice || 0).toLocaleString()})
                </option>
              ))}
            </select>
          </div>
        )}

        {recording ? (
          <div className='flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2'>
            <div className='flex items-center gap-2.5'>
              <span className='h-2.5 w-2.5 rounded-full bg-red-600 animate-pulse' />
              <span className='text-xs font-bold text-rose-700'>
                Recording {formatDuration(recordingSeconds)}
              </span>
              <span className='hidden text-[11px] text-rose-500 sm:inline'>Speak into your mic...</span>
            </div>

            <div className='flex items-center gap-2'>
              <button
                type='button'
                onClick={cancelRecording}
                className='inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-100'
                aria-label='Cancel voice recording'
              >
                <Trash2 size={14} />
                <span className={compact ? 'hidden' : 'hidden sm:inline'}>Cancel</span>
              </button>

              <button
                type='button'
                onClick={finishAndSendRecording}
                className='inline-flex items-center gap-1.5 rounded-xl bg-linear-to-r from-red-600 to-orange-500 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition hover:opacity-95'
              >
                <Send size={13} />
                Send Voice
              </button>
            </div>
          </div>
        ) : (
          <div className='flex items-end gap-2'>
            <textarea
              rows={1}
              value={inputValue}
              onChange={onInputChange}
              onKeyDown={handleKeyDown}
              disabled={sendingVoice}
              placeholder={sendingVoice ? 'Uploading voice note...' : 'Write a message or tap mic for voice...'}
              className='max-h-28 flex-1 resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-950 focus:bg-white'
            />

            {onSendVoice && (
              <button
                type='button'
                onClick={startRecording}
                disabled={sendingVoice || sending}
                title='Record voice message'
                aria-label='Record voice message'
                className='inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600 disabled:opacity-50'
              >
                {sendingVoice ? <Loader2 size={16} className='animate-spin text-red-500' /> : <Mic size={17} />}
              </button>
            )}

            <button
              type='submit'
              disabled={sending || sendingVoice || !inputValue.trim()}
              className={`inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-2xl px-4 text-xs font-bold text-white transition disabled:opacity-50 ${
                viewerRole === 'admin'
                  ? 'bg-slate-950 hover:bg-amber-500 hover:text-slate-950'
                  : 'bg-linear-to-r from-red-600 to-orange-500 hover:opacity-95'
              }`}
            >
              {sending ? <Loader2 size={14} className='animate-spin' /> : <Send size={14} />}
              <span className={compact ? 'hidden sm:inline' : ''}>Send</span>
            </button>
          </div>
        )}
      </form>
    </div>
  )
}

export default ChatConversationView
