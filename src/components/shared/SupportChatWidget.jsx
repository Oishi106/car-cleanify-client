'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { ArrowRight, Headphones, Lock, MessageCircle, Sparkles, X } from 'lucide-react'
import ChatConversationView from '@/components/chat/ChatConversationView'
import { useChatSocket } from '@/hooks/useChatSocket'
import { uploadVoiceAndSend } from '@/lib/chatVoice'
import { applyMessageDeleted, deleteChatMessage } from '@/lib/chatDelete'

const SupportChatWidget = () => {
  const { data: session, status: sessionStatus } = useSession()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [loading, setLoading] = useState(false)
  const [sending, setSending] = useState(false)
  const [unread, setUnread] = useState(0)
  const [adminTypingMode, setAdminTypingMode] = useState('')

  const typingTimeoutRef = useRef(null)

  const backendUrl = useMemo(() => {
    const value = process.env.NEXT_PUBLIC_BACKEND_URL
    return value ? value.replace(/\/$/, '') : ''
  }, [])

  const token = session?.user?.accessToken
  const isAdmin = sessionStatus === 'authenticated' && session?.user?.role === 'admin'
  const isMember = sessionStatus === 'authenticated' && !isAdmin && Boolean(token)

  const hiddenRoute =
    !pathname ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/dashboard/chat') ||
    pathname.startsWith('/login')

  const fetchHistory = useCallback(async () => {
    if (!backendUrl || !token || !isMember) return
    setLoading(true)
    try {
      const res = await fetch(`${backendUrl}/api/chat/my`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const payload = await res.json().catch(() => null)
      if (res.ok && payload?.messages) {
        setMessages(payload.messages)
        setUnread(0)
      }
    } catch {
      // Ignore silent background sync errors
    } finally {
      setLoading(false)
    }
  }, [backendUrl, isMember, token])

  useEffect(() => {
    if (open && isMember) {
      fetchHistory()
    }
  }, [open, isMember, fetchHistory])

  const handleNewMessage = useCallback(
    ({ message }) => {
      if (!message?._id) return
      setMessages((prev) =>
        prev.some((item) => item._id === message._id) ? prev : [...prev, message]
      )
      setAdminTypingMode('')

      if (message.senderRole === 'admin') {
        if (open && backendUrl && token) {
          fetch(`${backendUrl}/api/chat/read`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            }
          }).catch(() => null)
        } else if (!open) {
          setUnread((count) => count + 1)
        }
      }
    },
    [backendUrl, open, token]
  )

  const handleMessageDeleted = useCallback(
    (payload) => {
      setMessages((prev) => applyMessageDeleted(prev, payload, session?.user?.id))
    },
    [session?.user?.id]
  )

  const handleTyping = useCallback((payload) => {
    if (payload?.senderRole === 'admin') {
      setAdminTypingMode(payload.isTyping ? payload.mode || 'typing' : '')
    }
  }, [])

  const { connected, emitTyping } = useChatSocket({
    backendUrl,
    token,
    enabled: isMember && !hiddenRoute,
    onNewMessage: handleNewMessage,
    onMessageDeleted: handleMessageDeleted,
    onTyping: handleTyping
  })

  if (isAdmin || hiddenRoute) return null

  const handleInputChange = (event) => {
    setInputValue(event.target.value)
    emitTyping(null, true)
    if (typingTimeoutRef.current) window.clearTimeout(typingTimeoutRef.current)
    typingTimeoutRef.current = window.setTimeout(() => emitTyping(null, false), 1200)
  }

  const handleSend = async (event) => {
    event.preventDefault()
    const trimmed = inputValue.trim()
    if (!trimmed || !backendUrl || !token) return

    setSending(true)
    emitTyping(null, false)
    try {
      const res = await fetch(`${backendUrl}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ text: trimmed })
      })
      const payload = await res.json().catch(() => null)
      if (res.ok && payload?.message?._id) {
        setInputValue('')
        setMessages((prev) =>
          prev.some((item) => item._id === payload.message._id) ? prev : [...prev, payload.message]
        )
      }
    } finally {
      setSending(false)
    }
  }

  const handleSendVoice = async (blob, durationSeconds) => {
    const message = await uploadVoiceAndSend({
      backendUrl,
      token,
      blob,
      durationSeconds
    })
    if (message?._id) {
      setMessages((prev) =>
        prev.some((item) => item._id === message._id) ? prev : [...prev, message]
      )
    }
  }

  const handleDeleteMessage = async (msg, mode) => {
    const payload = await deleteChatMessage({
      backendUrl,
      token,
      messageId: msg._id,
      mode
    })
    setMessages((prev) => applyMessageDeleted(prev, payload, session?.user?.id))
  }

  return (
    <div className='fixed bottom-5 right-5 z-40'>
      {open ? (
        <div
          className={`flex w-[360px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-[26px] border border-slate-200 bg-white shadow-2xl ${
            isMember ? 'h-[480px]' : ''
          }`}
        >
          <div className='flex items-center justify-between bg-[#090c14] px-4 py-3 text-white'>
            <div className='flex items-center gap-2'>
              <span className='h-2 w-2 rounded-full bg-emerald-400 animate-pulse' />
              <span className='text-xs font-bold uppercase tracking-wider'>CarCleanify Support</span>
            </div>
            <button
              type='button'
              onClick={() => setOpen(false)}
              className='rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white'
              aria-label='Close support chat'
            >
              <X size={16} />
            </button>
          </div>

          {isMember ? (
            <div className='flex-1 overflow-hidden'>
              <ChatConversationView
                title='Quick Concierge'
                messages={messages}
                viewerRole='user'
                inputValue={inputValue}
                onInputChange={handleInputChange}
                onSend={handleSend}
                onSendVoice={handleSendVoice}
                onDeleteMessage={handleDeleteMessage}
                onRecordingChange={(active) => emitTyping(null, active, 'recording')}
                sending={sending}
                loading={loading}
                connected={connected}
                typingLabel={
                  adminTypingMode === 'recording'
                    ? 'Support is recording voice...'
                    : adminTypingMode
                      ? 'Support is typing...'
                      : ''
                }
                compact
              />
            </div>
          ) : (
            <div className='space-y-4 p-6 text-center'>
              <div className='mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600'>
                <Headphones size={22} />
              </div>
              <div>
                <h3 className='text-lg font-black text-slate-950'>Live Studio Concierge</h3>
                <p className='mt-1.5 text-xs leading-relaxed text-slate-600'>
                  Sign in to message our detailing team live, send voice notes, or link an active booking to your chat.
                </p>
              </div>
              <div className='flex flex-col gap-2.5 pt-1'>
                <Link
                  href='/login'
                  onClick={() => setOpen(false)}
                  className='inline-flex items-center justify-center gap-2 rounded-full bg-linear-to-r from-red-600 to-orange-500 px-5 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-red-500/20 transition hover:opacity-95'
                >
                  <Lock size={13} />
                  Sign In to Start Chat
                  <ArrowRight size={13} />
                </Link>
                <Link
                  href='/ai-advisor'
                  onClick={() => setOpen(false)}
                  className='inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-5 py-2.5 text-xs font-bold text-slate-700 transition hover:border-slate-950 hover:text-slate-950'
                >
                  <Sparkles size={13} className='text-amber-500' />
                  Try AI Detailing Advisor
                </Link>
              </div>
            </div>
          )}
        </div>
      ) : (
        <button
          type='button'
          onClick={() => {
            setOpen(true)
            setUnread(0)
          }}
          className='group relative inline-flex items-center gap-2.5 rounded-full bg-slate-950 px-4 py-3 text-xs font-bold text-white shadow-xl shadow-slate-950/30 transition hover:scale-105 hover:bg-red-600'
          aria-label='Open support chat'
        >
          <MessageCircle size={18} />
          <span className='hidden sm:inline'>Live Chat</span>
          {unread > 0 && (
            <span className='flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400 px-1.5 text-[11px] font-black text-slate-950'>
              {unread}
            </span>
          )}
        </button>
      )}
    </div>
  )
}

export default SupportChatWidget
