'use client'

import { useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'

export const useOrderSocket = ({
  backendUrl,
  token,
  enabled = true,
  onOrderCreated,
  onOrderStatusUpdated
}) => {
  const callbacksRef = useRef({ onOrderCreated, onOrderStatusUpdated })
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    callbacksRef.current = { onOrderCreated, onOrderStatusUpdated }
  }, [onOrderCreated, onOrderStatusUpdated])

  useEffect(() => {
    if (!enabled || !backendUrl || !token) {
      return undefined
    }

    const socket = io(backendUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5
    })

    socket.on('connect', () => setConnected(true))
    socket.on('disconnect', () => setConnected(false))
    socket.on('connect_error', () => setConnected(false))

    socket.on('order:created', (payload) => {
      callbacksRef.current.onOrderCreated?.(payload)
    })

    socket.on('order:status_updated', (payload) => {
      callbacksRef.current.onOrderStatusUpdated?.(payload)
    })

    return () => {
      socket.disconnect()
      setConnected(false)
    }
  }, [backendUrl, enabled, token])

  return { connected }
}
