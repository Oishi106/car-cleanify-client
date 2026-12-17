'use client'

import { useEffect, useRef } from 'react'
import { SessionProvider, signOut, useSession } from 'next-auth/react'
import { CartProvider } from '@/context/CartContext'
import CartDrawer from '@/components/shared/CartDrawer'
import SupportChatWidget from '@/components/shared/SupportChatWidget'
import LiveOrderToast from '@/components/shared/LiveOrderToast'

const SessionExpiryWatcher = () => {
  const { data: session, status } = useSession()
  const triggeredRef = useRef(false)

  useEffect(() => {
    if (triggeredRef.current) return

    if (
      status === 'authenticated' &&
      (session?.error === 'TokenExpired' || !session?.user?.accessToken)
    ) {
      triggeredRef.current = true
      const currentPath =
        typeof window !== 'undefined'
          ? window.location.pathname + window.location.search
          : '/'
      const loginUrl = currentPath.startsWith('/login')
        ? '/login?expired=1'
        : `/login?expired=1&callbackUrl=${encodeURIComponent(currentPath)}`
      signOut({ callbackUrl: loginUrl })
    }
  }, [session?.error, session?.user?.accessToken, status])

  return null
}

const AuthProvider = ({ children }) => {
  return (
    <SessionProvider>
      <SessionExpiryWatcher />
      <CartProvider>
        {children}
        <CartDrawer />
        <SupportChatWidget />
        <LiveOrderToast />
      </CartProvider>
    </SessionProvider>
  )
}

export default AuthProvider
