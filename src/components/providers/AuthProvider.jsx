'use client'

import { SessionProvider } from 'next-auth/react'
import { CartProvider } from '@/context/CartContext'
import CartDrawer from '@/components/shared/CartDrawer'

const AuthProvider = ({ children }) => {
  return (
    <SessionProvider>
      <CartProvider>
        {children}
        <CartDrawer />
      </CartProvider>
    </SessionProvider>
  )
}

export default AuthProvider
