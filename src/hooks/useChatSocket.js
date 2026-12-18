'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'

export const useChatSocket = ({
  backendUrl,
  token,
  enabled = true,
  onNewMessage,
  onMessageDeleted,
  onTyping,
  onThreadRead
}) => {
  const socketRef = useRef(null)
  const callbacksRef = useRef({ onNewMessage, onMessageDeleted, onTyping, onThreadRead })
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    callbacksRef.current = { onNewMessage, onMessageDeleted, onTyping, onThreadRead }
  }, [onNewMessage, onMessageDeleted, onTyping, onThreadRead])

  useEffect(() => {
    if (!enabled || !backendUrl || !token) {
      return undefined
    }

    const socket = io(backendUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5
    })

    socketRef.current = socket

    socket.on('connect', () => setConnected(true))
    socket.on('disconnect', () => setConnected(false))
    socket.on('connect_error', () => setConnected(false))

    socket.on('chat:new_message', (payload) => {
      callbacksRef.current.onNewMessage?.(payload)
    })

    socket.on('chat:message_deleted', (payload) => {
      callbacksRef.current.onMessageDeleted?.(payload)
    })

    socket.on('chat:typing', (payload) => {
      callbacksRef.current.onTyping?.(payload)
    })

    socket.on('chat:thread_read', (payload) => {
      callbacksRef.current.onThreadRead?.(payload)
    })

    return () => {
      socket.disconnect()
      socketRef.current = null
      setConnected(false)
    }
  }, [backendUrl, enabled, token])

  const emitTyping = useCallback((targetUserId, isTyping, mode = 'typing') => {
    if (!socketRef.current?.connected) return
    socketRef.current.emit('chat:typing', { targetUserId, isTyping, mode })
  }, [])

  return { connected, emitTyping }
}
