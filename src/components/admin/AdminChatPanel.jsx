'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSession } from 'next-auth/react'
import { MessageSquare, Search } from 'lucide-react'
import ChatConversationView from '@/components/chat/ChatConversationView'
import { useChatSocket } from '@/hooks/useChatSocket'
import { uploadVoiceAndSend } from '@/lib/chatVoice'
import { applyMessageDeleted, deleteChatMessage } from '@/lib/chatDelete'

const AdminChatPanel = ({ backendUrl, token, onUnreadCountChange }) => {
  const { data: session } = useSession()
  const [threads, setThreads] = useState([])
  const [selectedUserId, setSelectedUserId] = useState('')
  const [messages, setMessages] = useState([])
  const [loadingThreads, setLoadingThreads] = useState(true)
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [sending, setSending] = useState(false)
  const [inputValue, setInputValue] = useState('')
  const [threadSearch, setThreadSearch] = useState('')
  const [typingByThread, setTypingByThread] = useState({})
  const [error, setError] = useState('')

  const typingTimeoutRef = useRef(null)
  const selectedUserIdRef = useRef('')

  useEffect(() => {
    selectedUserIdRef.current = selectedUserId
  }, [selectedUserId])

  useEffect(() => {
    const totalUnread = threads.reduce((sum, item) => sum + Number(item.unreadCount || 0), 0)
    onUnreadCountChange?.(totalUnread)
  }, [threads, onUnreadCountChange])

  const loadThreads = useCallback(async () => {
    if (!backendUrl || !token) return
    setLoadingThreads(true)
    try {
      const res = await fetch(`${backendUrl}/api/chat/threads`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const payload = await res.json().catch(() => null)
      if (!res.ok) throw new Error(payload?.message || 'Unable to load support threads')

      const list = payload?.threads || []
      setThreads(list)
      if (list.length > 0 && !selectedUserIdRef.current) {
        setSelectedUserId(list[0].userId)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load support threads')
    } finally {
      setLoadingThreads(false)
    }
  }, [backendUrl, token])

  const loadThreadMessages = useCallback(
    async (userId) => {
      if (!backendUrl || !token || !userId) return
      setLoadingMessages(true)
      setError('')
      try {
        const res = await fetch(`${backendUrl}/api/chat/threads/${userId}`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        const payload = await res.json().catch(() => null)
        if (!res.ok) throw new Error(payload?.message || 'Unable to load messages')

        setMessages(payload?.messages || [])
        setThreads((prev) =>
          prev.map((item) => (item.userId === userId ? { ...item, unreadCount: 0 } : item))
        )
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load messages')
      } finally {
        setLoadingMessages(false)
      }
    },
    [backendUrl, token]
  )

  useEffect(() => {
    loadThreads()
  }, [loadThreads])

  useEffect(() => {
    if (selectedUserId) {
      loadThreadMessages(selectedUserId)
    } else {
      setMessages([])
    }
  }, [selectedUserId, loadThreadMessages])

  const handleNewMessage = useCallback(
    ({ threadId, message }) => {
      if (!threadId || !message?._id) return

      const isActive = selectedUserIdRef.current === threadId
      if (isActive) {
        setMessages((prev) =>
          prev.some((item) => item._id === message._id) ? prev : [...prev, message]
        )

        if (message.senderRole === 'user' && backendUrl && token) {
          fetch(`${backendUrl}/api/chat/read`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ targetUserId: threadId })
          }).catch(() => null)
        }
      }

      setTypingByThread((prev) => ({ ...prev, [threadId]: '' }))

      setThreads((prev) => {
        const exists = prev.find((item) => item.userId === threadId)
        if (!exists) {
          loadThreads()
          return prev
        }

        const updated = {
          ...exists,
          lastMessage:
            message.text || (message.messageType === 'voice' ? 'Voice message' : ''),
          lastMessageType: message.messageType || 'text',
          lastMessageAt: message.createdAt,
          lastSenderRole: message.senderRole,
          unreadCount:
            message.senderRole === 'user' && !isActive ? (exists.unreadCount || 0) + 1 : 0
        }

        return [updated, ...prev.filter((item) => item.userId !== threadId)]
      })
    },
    [backendUrl, loadThreads, token]
  )

  const handleMessageDeleted = useCallback(
    (payload) => {
      if (!payload?.messageId) return
      if (selectedUserIdRef.current === payload.threadId) {
        setMessages((prev) => applyMessageDeleted(prev, payload, session?.user?.id))
      }
      loadThreads()
    },
    [loadThreads, session?.user?.id]
  )

  const handleTyping = useCallback((payload) => {
    if (payload?.senderRole === 'user' && payload?.threadId) {
      const actionText =
        payload.mode === 'recording' ? 'recording voice...' : 'typing...'
      setTypingByThread((prev) => ({
        ...prev,
        [payload.threadId]: payload.isTyping ? `${payload.senderName || 'Customer'} is ${actionText}` : ''
      }))
    }
  }, [])

  const handleThreadRead = useCallback(({ threadId }) => {
    if (!threadId) return
    setThreads((prev) =>
      prev.map((item) => (item.userId === threadId ? { ...item, unreadCount: 0 } : item))
    )
  }, [])

  const { connected, emitTyping } = useChatSocket({
    backendUrl,
    token,
    enabled: Boolean(backendUrl && token),
    onNewMessage: handleNewMessage,
    onMessageDeleted: handleMessageDeleted,
    onTyping: handleTyping,
    onThreadRead: handleThreadRead
  })

  const activeThread = useMemo(
    () => threads.find((item) => item.userId === selectedUserId) || null,
    [threads, selectedUserId]
  )

  const filteredThreads = useMemo(() => {
    const q = threadSearch.trim().toLowerCase()
    if (!q) return threads
    return threads.filter(
      (item) =>
        item.user?.name?.toLowerCase().includes(q) ||
        item.user?.email?.toLowerCase().includes(q) ||
        item.lastMessage?.toLowerCase().includes(q)
    )
  }, [threads, threadSearch])

  const handleInputChange = (event) => {
    setInputValue(event.target.value)
    if (!selectedUserId) return
    emitTyping(selectedUserId, true)
    if (typingTimeoutRef.current) window.clearTimeout(typingTimeoutRef.current)
    typingTimeoutRef.current = window.setTimeout(() => emitTyping(selectedUserId, false), 1200)
  }

  const handleSend = async (event) => {
    event.preventDefault()
    const trimmed = inputValue.trim()
    if (!trimmed || !selectedUserId || !backendUrl || !token) return

    setSending(true)
    setError('')
    emitTyping(selectedUserId, false)

    try {
      const res = await fetch(`${backendUrl}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          targetUserId: selectedUserId,
          text: trimmed
        })
      })
      const payload = await res.json().catch(() => null)
      if (!res.ok) throw new Error(payload?.message || 'Failed to send reply')

      setInputValue('')
      if (payload?.message?._id) {
        setMessages((prev) =>
          prev.some((item) => item._id === payload.message._id) ? prev : [...prev, payload.message]
        )
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send reply')
    } finally {
      setSending(false)
    }
  }

  const handleSendVoice = async (blob, durationSeconds) => {
    if (!selectedUserId) return
    setError('')
    const message = await uploadVoiceAndSend({
      backendUrl,
      token,
      blob,
      durationSeconds,
      targetUserId: selectedUserId
    })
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
    loadThreads()
  }

  return (
    <section className='space-y-4'>
      {error && (
        <div className='rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700'>
          {error}
        </div>
      )}

      <div className='grid h-[calc(100vh-210px)] min-h-[540px] overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-xs lg:grid-cols-[320px_1fr]'>
        {/* Left: Customer Threads List */}
        <div className='flex flex-col border-b border-slate-200 bg-slate-50/70 lg:border-b-0 lg:border-r'>
          <div className='border-b border-slate-200 p-4'>
            <div className='relative'>
              <Search size={14} className='absolute left-3 top-1/2 -translate-y-1/2 text-slate-400' />
              <input
                value={threadSearch}
                onChange={(e) => setThreadSearch(e.target.value)}
                placeholder='Search customer chats...'
                className='w-full rounded-xl border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs outline-none focus:border-slate-950'
              />
            </div>
          </div>

          <div className='flex-1 divide-y divide-slate-100 overflow-y-auto'>
            {loadingThreads ? (
              <div className='p-6 text-center text-xs text-slate-500'>Loading customer inbox...</div>
            ) : filteredThreads.length === 0 ? (
              <div className='p-8 text-center text-xs text-slate-500'>
                No customer support conversations yet.
              </div>
            ) : (
              filteredThreads.map((thread) => {
                const isSelected = thread.userId === selectedUserId
                const initials = (thread.user?.name || thread.user?.email || 'U').slice(0, 2).toUpperCase()

                return (
                  <button
                    key={thread.userId}
                    type='button'
                    onClick={() => setSelectedUserId(thread.userId)}
                    className={`flex w-full items-start gap-3 p-4 text-left transition ${
                      isSelected ? 'bg-white shadow-2xs ring-1 ring-inset ring-slate-200' : 'hover:bg-white/70'
                    }`}
                  >
                    <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-950 text-xs font-black text-amber-400'>
                      {initials}
                    </div>
                    <div className='min-w-0 flex-1'>
                      <div className='flex items-center justify-between gap-2'>
                        <p className='truncate text-sm font-bold text-slate-950'>
                          {thread.user?.name || 'Customer'}
                        </p>
                        {thread.unreadCount > 0 && (
                          <span className='rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-black text-white'>
                            {thread.unreadCount}
                          </span>
                        )}
                      </div>
                      <p className='truncate text-[11px] text-slate-400'>{thread.user?.email}</p>
                      <p className='mt-1 truncate text-xs text-slate-600'>
                        {typingByThread[thread.userId] ? (
                          <span className='font-semibold text-red-600'>
                            {typingByThread[thread.userId].includes('recording') ? 'Recording voice...' : 'Typing...'}
                          </span>
                        ) : (
                          thread.lastMessage
                        )}
                      </p>
                    </div>
                  </button>
                )
              })
            )}
          </div>
        </div>

        {/* Right: Active Conversation */}
        {activeThread ? (
          <ChatConversationView
            title={activeThread.user?.name || 'Customer'}
            subtitle={`${activeThread.user?.email || ''}${activeThread.user?.phone ? ` · ${activeThread.user.phone}` : ''}`}
            messages={messages}
            viewerRole='admin'
            inputValue={inputValue}
            onInputChange={handleInputChange}
            onSend={handleSend}
            onSendVoice={handleSendVoice}
            onDeleteMessage={handleDeleteMessage}
            onRecordingChange={(active) => selectedUserId && emitTyping(selectedUserId, active, 'recording')}
            sending={sending}
            loading={loadingMessages}
            connected={connected}
            typingLabel={typingByThread[activeThread.userId] || ''}
            emptyTitle='No messages in this thread'
            emptyDescription='Send a message below to reach out to this customer.'
          />
        ) : (
          <div className='flex flex-col items-center justify-center p-10 text-center text-slate-500'>
            <div className='flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400'>
              <MessageSquare size={26} />
            </div>
            <p className='mt-3 text-base font-bold text-slate-900'>Customer Support Inbox</p>
            <p className='mt-1 max-w-sm text-xs text-slate-500'>
              When members send questions from their dashboard or floating support widget, conversations will appear here live.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}

export default AdminChatPanel
