'use client'

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useSession } from 'next-auth/react'
import { resolveCatalogImage } from '@/lib/resolveImage'

const CartContext = createContext(null)
const cartStorageKey = 'car-cleanify-cart'

const readGuestCart = () => {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(cartStorageKey)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

const writeGuestCart = (items) => {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(cartStorageKey, JSON.stringify(items))
  } catch (err) {
    console.error('Failed to save guest cart:', err)
  }
}

const normalizeServerItem = (item) => {
  const id = item.product?._id || item.product || item._id
  const priceValue = Number(item.price || 0)
  return {
    id: String(id),
    mongoId: String(id),
    name: item.name || item.product?.name || 'Car Care Item',
    priceValue,
    priceLabel: `৳${priceValue.toLocaleString()}`,
    image: resolveCatalogImage(item.image || item.product?.image, item.name || item.product?.name, '/car1.png'),
    category: item.category || 'Shop',
    quantity: Number(item.quantity || 1)
  }
}

export const CartProvider = ({ children }) => {
  const { data: session, status: sessionStatus } = useSession()
  const [cartItems, setCartItems] = useState([])
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [recentlyAddedId, setRecentlyAddedId] = useState('')

  const backendUrl = useMemo(() => {
    const value = process.env.NEXT_PUBLIC_BACKEND_URL
    return value ? value.replace(/\/$/, '') : ''
  }, [])

  const token = session?.user?.accessToken

  const fetchServerCart = useCallback(async () => {
    if (!token || !backendUrl) return

    setSyncing(true)
    try {
      // Merge any guest cart items saved before login
      const guestItems = readGuestCart()
      if (guestItems.length > 0) {
        for (const item of guestItems) {
          if (!item.mongoId && !item.id) continue
          await fetch(`${backendUrl}/api/cart`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
              productId: item.mongoId || item.id,
              quantity: item.quantity || 1,
              increment: true
            })
          }).catch(() => null)
        }
        writeGuestCart([])
      }

      const res = await fetch(`${backendUrl}/api/cart`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const payload = await res.json().catch(() => null)
      if (res.ok && payload?.cart?.items) {
        setCartItems(payload.cart.items.map(normalizeServerItem))
      }
    } catch (err) {
      console.error('Failed to sync cart with database:', err)
    } finally {
      setSyncing(false)
    }
  }, [backendUrl, token])

  useEffect(() => {
    if (sessionStatus === 'authenticated' && token) {
      fetchServerCart()
    } else if (sessionStatus === 'unauthenticated') {
      setCartItems(readGuestCart())
    }
  }, [sessionStatus, token, fetchServerCart])

  useEffect(() => {
    if (!recentlyAddedId) return
    const timer = window.setTimeout(() => setRecentlyAddedId(''), 1600)
    return () => window.clearTimeout(timer)
  }, [recentlyAddedId])

  const addToCart = async (product, openDrawerAfter = false) => {
    const id = String(product.mongoId || product.id)
    const priceValue = Number(product.priceValue || 0)

    setCartItems((current) => {
      const existing = current.find((item) => item.id === id)
      const next = existing
        ? current.map((item) =>
            item.id === id ? { ...item, quantity: (item.quantity || 1) + 1 } : item
          )
        : [
            ...current,
            {
              id,
              mongoId: id,
              name: product.name,
              priceLabel: product.priceLabel || `৳${priceValue.toLocaleString()}`,
              priceValue,
              image: resolveCatalogImage(product.image, product.name, '/car1.png'),
              category: product.category || 'Shop',
              quantity: 1
            }
          ]
      if (!token) writeGuestCart(next)
      return next
    })

    setRecentlyAddedId(id)
    if (openDrawerAfter) {
      setDrawerOpen(true)
    }

    if (token && backendUrl) {
      try {
        const res = await fetch(`${backendUrl}/api/cart`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            productId: id,
            quantity: 1,
            increment: true
          })
        })
        const payload = await res.json().catch(() => null)
        if (res.ok && payload?.cart?.items) {
          setCartItems(payload.cart.items.map(normalizeServerItem))
        }
      } catch (err) {
        console.error('Failed to add item to server cart:', err)
      }
    }
  }

  const updateCartQuantity = async (id, delta) => {
    const target = cartItems.find((item) => item.id === id)
    if (!target) return

    const nextQty = (target.quantity || 1) + delta
    if (nextQty <= 0) {
      await removeCartItem(id)
      return
    }

    setCartItems((prev) => {
      const next = prev.map((item) => (item.id === id ? { ...item, quantity: nextQty } : item))
      if (!token) writeGuestCart(next)
      return next
    })

    if (token && backendUrl) {
      try {
        const res = await fetch(`${backendUrl}/api/cart`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            productId: id,
            quantity: nextQty,
            increment: false
          })
        })
        const payload = await res.json().catch(() => null)
        if (res.ok && payload?.cart?.items) {
          setCartItems(payload.cart.items.map(normalizeServerItem))
        }
      } catch (err) {
        console.error('Failed to update cart quantity:', err)
      }
    }
  }

  const removeCartItem = async (id) => {
    setCartItems((prev) => {
      const next = prev.filter((item) => item.id !== id)
      if (!token) writeGuestCart(next)
      return next
    })

    if (token && backendUrl) {
      try {
        await fetch(`${backendUrl}/api/cart/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        })
      } catch (err) {
        console.error('Failed to remove cart item:', err)
      }
    }
  }

  const clearCart = async () => {
    setCartItems([])
    writeGuestCart([])

    if (token && backendUrl) {
      try {
        await fetch(`${backendUrl}/api/cart`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        })
      } catch (err) {
        console.error('Failed to clear server cart:', err)
      }
    }
  }

  const cartCount = useMemo(
    () => cartItems.reduce((total, item) => total + (item.quantity || 1), 0),
    [cartItems]
  )

  const cartTotal = useMemo(
    () =>
      cartItems.reduce(
        (total, item) => total + Number(item.priceValue || 0) * Number(item.quantity || 1),
        0
      ),
    [cartItems]
  )

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartTotal,
        drawerOpen,
        setDrawerOpen,
        syncing,
        recentlyAddedId,
        addToCart,
        updateCartQuantity,
        removeCartItem,
        clearCart,
        refreshCart: fetchServerCart
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const ctx = useContext(CartContext)
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider')
  }
  return ctx
}
