'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSession } from 'next-auth/react'
import { Headphones, RefreshCw } from 'lucide-react'
import ChatConversationView from '@/components/chat/ChatConversationView'
import { useChatSocket } from '@/hooks/useChatSocket'
import { uploadVoiceAndSend } from '@/lib/chatVoice'
import { applyMessageDeleted, deleteChatMessage } from '@/lib/chatDelete'

const MemberChatPage = () => {
  const { data: session, status: sessionStatus } = useSession()
  const [messages, setMessages] = useState([])
  const [orders, setOrders] = useState([])
  const [selectedOrderId, setSelectedOrderId] = useState('')
  const [inputValue, setInputValue] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [adminTypingMode, setAdminTypingMode] = useState('')

  const typingTimeoutRef = useRef(null)

  const backendUrl = useMemo(() => {
    const value = process.env.NEXT_PUBLIC_BACKEND_URL
    return value ? value.replace(/\/$/, '') : ''
  }, [])

  const token = session?.user?.accessToken

  const loadChatData = useCallback(async () => {
    if (!backendUrl || !token) {
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')
    try {
      const headers = { Authorization: `Bearer ${token}` }
      const [msgRes, ordRes] = await Promise.all([
        fetch(`${backendUrl}/api/chat/my`, { headers }),
        fetch(`${backendUrl}/api/orders/my`, { headers })
      ])
      const [msgData, ordData] = await Promise.all([
        msgRes.json().catch(() => ({})),
        ordRes.json().catch(() => ({}))
      ])

      if (!msgRes.ok) throw new Error(msgData?.message || 'Unable to load support chat')
      setMessages(msgData.messages || [])
      if (ordRes.ok) setOrders(ordData.orders || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load support chat')
    } finally {
      setLoading(false)
    }
  }, [backendUrl, token])

  useEffect(() => {
    if (sessionStatus === 'authenticated' && token) {
      loadChatData()
    } else if (sessionStatus !== 'loading') {
      setLoading(false)
    }
  }, [sessionStatus, token, loadChatData])

  const handleSocketNewMessage = useCallback(
    ({ message }) => {
      if (!message?._id) return
      setMessages((prev) =>
        prev.some((item) => item._id === message._id) ? prev : [...prev, message]
      )
      setAdminTypingMode('')

      if (message.senderRole === 'admin' && backendUrl && token) {
        fetch(`${backendUrl}/api/chat/read`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          }
        }).catch(() => null)
      }
    },
    [backendUrl, token]
  )

  const handleSocketMessageDeleted = useCallback(
    (payload) => {
      setMessages((prev) => applyMessageDeleted(prev, payload, session?.user?.id))
    },
    [session?.user?.id]
  )

  const handleSocketTyping = useCallback((payload) => {
    if (payload?.senderRole === 'admin') {
      setAdminTypingMode(payload.isTyping ? payload.mode || 'typing' : '')
    }
  }, [])

  const { connected, emitTyping } = useChatSocket({
    backendUrl,
    token,
    enabled: sessionStatus === 'authenticated',
    onNewMessage: handleSocketNewMessage,
    onMessageDeleted: handleSocketMessageDeleted,
    onTyping: handleSocketTyping
  })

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
    setError('')
    emitTyping(null, false)

    try {
      const res = await fetch(`${backendUrl}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          text: trimmed,
          orderRef: selectedOrderId || undefined
        })
      })
      const payload = await res.json().catch(() => null)
      if (!res.ok) throw new Error(payload?.message || 'Message failed to send')

      setInputValue('')
      setSelectedOrderId('')
      if (payload?.message?._id) {
        setMessages((prev) =>
          prev.some((item) => item._id === payload.message._id) ? prev : [...prev, payload.message]
        )
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message')
    } finally {
      setSending(false)
    }
  }

  const handleSendVoice = async (blob, durationSeconds) => {
    setError('')
    const message = await uploadVoiceAndSend({
      backendUrl,
      token,
      blob,
      durationSeconds,
      orderRef: selectedOrderId || undefined
    })
    setSelectedOrderId('')
    if (message?._id) {
      setMessages((prev) =>
        prev.some((item) => item._id === message._id) ? prev : [...prev, message]
      )
    }
  }

  const handleDeleteMessage = async (msg, mode) => {
    setError('')
    const payload = await deleteChatMessage({
      backendUrl,
      token,
      messageId: msg._id,
      mode
    })
    setMessages((prev) => applyMessageDeleted(prev, payload, session?.user?.id))
  }

  return (
    <div className='min-h-screen bg-[#f4f6fa] text-slate-900'>
      <header className='sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 px-6 py-4 backdrop-blur-xl'>
        <div className='mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4'>
          <div>
            <p className='text-[11px] font-bold uppercase tracking-[0.22em] text-red-500'>
              Member Studio / Concierge
            </p>
            <h1 className='mt-0.5 text-xl font-black tracking-tight text-slate-950 sm:text-2xl'>
              Live Support Chat
            </h1>
          </div>

          <button
            type='button'
            onClick={loadChatData}
            className='inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:border-slate-950'
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Sync Chat
          </button>
        </div>
      </header>

      <main className='mx-auto max-w-5xl px-6 py-6'>
        {error && (
          <div className='mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700'>
            {error}
          </div>
        )}

        <div className='h-[calc(100vh-190px)] min-h-[500px] overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm'>
          <ChatConversationView
            title='CarCleanify Support Team'
            subtitle='Ask about bookings, detailing packages, pricing, or order updates'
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
                ? 'Admin support is recording voice...'
                : adminTypingMode
                  ? 'Admin support is typing...'
                  : ''
            }
            orders={orders}
            selectedOrderId={selectedOrderId}
            onSelectOrder={setSelectedOrderId}
            emptyTitle='Start a conversation with CarCleanify'
            emptyDescription='Have a question about a wash booking or product? Send a message and an admin will reply live.'
          />
        </div>

        <p className='mt-3 flex items-center justify-center gap-2 text-xs text-slate-500'>
          <Headphones size={14} className='text-red-500' />
          All messages are synced live over Socket.io and stored in your account history.
        </p>
      </main>
    </div>
  )
}

export default MemberChatPage
