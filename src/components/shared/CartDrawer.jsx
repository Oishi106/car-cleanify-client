'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'
import {
  CheckCircle2,
  Download,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X
} from 'lucide-react'
import { useCart } from '@/context/CartContext'
import { resolveCatalogImage } from '@/lib/resolveImage'
import { startStripeCheckout } from '@/lib/stripeCheckout'
import { downloadOrderInvoice } from '@/lib/invoicePdf'

const fallbackImage = '/car1.png'

const CartDrawer = () => {
  const { data: session, status: sessionStatus } = useSession()
  const pathname = usePathname()
  const {
    cartItems,
    cartCount,
    cartTotal,
    drawerOpen,
    setDrawerOpen,
    updateCartQuantity,
    removeCartItem,
    clearCart
  } = useCart()

  const [checkoutData, setCheckoutData] = useState({
    fullName: '',
    phone: '',
    street: '',
    city: 'Dhaka',
    paymentMethod: 'card',
    note: ''
  })
  const [checkingOut, setCheckingOut] = useState(false)
  const [checkoutError, setCheckoutError] = useState('')
  const [placedOrder, setPlacedOrder] = useState(null)

  const backendUrl = useMemo(() => {
    const value = process.env.NEXT_PUBLIC_BACKEND_URL
    return value ? value.replace(/\/$/, '') : ''
  }, [])

  useEffect(() => {
    if (session?.user?.name && !checkoutData.fullName) {
      setCheckoutData((prev) => ({ ...prev, fullName: session.user.name }))
    }
  }, [session?.user?.name, checkoutData.fullName])

  useEffect(() => {
    if (drawerOpen) {
      setCheckoutError('')
    } else {
      setPlacedOrder(null)
    }
  }, [drawerOpen])

  if (!drawerOpen) return null

  const handleCheckoutSubmit = async (event) => {
    event.preventDefault()
    if (!session?.user?.accessToken || cartItems.length === 0) return

    setCheckingOut(true)
    setCheckoutError('')

    try {
      const response = await fetch(`${backendUrl}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.user.accessToken}`
        },
        body: JSON.stringify({
          items: cartItems.map((item) => ({
            product: item.mongoId || item.id,
            quantity: item.quantity || 1
          })),
          scheduledDate: new Date().toISOString(),
          scheduledTime: '11:00 AM',
          paymentMethod: checkoutData.paymentMethod,
          address: {
            fullName: checkoutData.fullName.trim(),
            phone: checkoutData.phone.trim(),
            street: checkoutData.street.trim(),
            city: checkoutData.city.trim(),
            country: 'Bangladesh'
          },
          note: checkoutData.note ? `Shop Order | ${checkoutData.note}` : 'Shop Product Order'
        })
      })

      const payload = await response.json().catch(() => null)
      if (!response.ok) {
        throw new Error(payload?.message || 'Checkout failed')
      }

      if (checkoutData.paymentMethod === 'card' && payload?.order?._id) {
        try {
          const checkout = await startStripeCheckout({
            backendUrl,
            token: session.user.accessToken,
            orderId: payload.order._id
          })
          await clearCart()
          setDrawerOpen(false)
          window.location.assign(checkout.url)
          return
        } catch (stripeErr) {
          setCheckoutError(
            stripeErr instanceof Error
              ? `${stripeErr.message} Your order was saved — pay anytime from My Bookings.`
              : 'Stripe checkout unavailable. Order saved.'
          )
        }
      }

      setPlacedOrder(payload?.order || null)
      await clearCart()
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : 'Unable to place order')
    } finally {
      setCheckingOut(false)
    }
  }

  return (
    <div className='fixed inset-0 z-[60] flex justify-end'>
      <div className='absolute inset-0 bg-black/50 backdrop-blur-xs' onClick={() => setDrawerOpen(false)} />
      <div className='relative z-10 flex h-full w-full max-w-lg flex-col bg-white text-slate-900 shadow-2xl'>
        <div className='flex items-center justify-between border-b border-slate-200 px-6 py-5'>
          <div>
            <p className='text-xs font-bold uppercase tracking-[0.25em] text-red-500'>Saved Account Bag</p>
            <h2 className='text-xl font-black text-slate-950'>Cart & Checkout ({cartCount})</h2>
          </div>
          <div className='flex items-center gap-2'>
            {cartItems.length > 0 && !placedOrder && (
              <button
                type='button'
                onClick={clearCart}
                className='rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-rose-300 hover:text-rose-600'
              >
                Clear
              </button>
            )}
            <button
              type='button'
              onClick={() => setDrawerOpen(false)}
              className='rounded-full border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900'
              aria-label='Close cart'
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className='flex-1 space-y-6 overflow-y-auto px-6 py-6'>
          {placedOrder ? (
            <div className='rounded-3xl border border-emerald-200 bg-emerald-50 p-6 text-center'>
              <CheckCircle2 size={36} className='mx-auto text-emerald-600' />
              <h3 className='mt-3 text-2xl font-black text-slate-950'>Order Confirmed!</h3>
              <p className='mt-2 text-sm text-slate-600'>
                Order ID: <span className='font-mono font-bold text-slate-950'>{placedOrder._id}</span>
              </p>
              <p className='mt-1 text-sm font-semibold text-slate-800'>
                Total: ৳{Number(placedOrder.totalPrice || 0).toLocaleString()}
              </p>
              <div className='mt-5 flex flex-wrap justify-center gap-2.5'>
                <button
                  type='button'
                  onClick={() => downloadOrderInvoice(placedOrder, session?.user?.email)}
                  className='inline-flex items-center gap-1.5 rounded-full bg-linear-to-r from-red-600 to-orange-500 px-5 py-2.5 text-xs font-bold text-white transition hover:opacity-95'
                >
                  <Download size={14} />
                  PDF Invoice
                </button>
                <Link
                  href='/dashboard/my-bookings'
                  onClick={() => setDrawerOpen(false)}
                  className='inline-flex rounded-full bg-slate-950 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800'
                >
                  View Order
                </Link>
              </div>
              {checkoutError && (
                <p className='mt-3 text-xs font-semibold text-amber-800'>{checkoutError}</p>
              )}
            </div>
          ) : cartItems.length === 0 ? (
            <div className='rounded-3xl border border-dashed border-slate-300 p-10 text-center'>
              <ShoppingBag size={32} className='mx-auto text-slate-400' />
              <p className='mt-3 font-bold text-slate-800'>Your cart is empty</p>
              <p className='mt-1 text-sm text-slate-500'>
                Items you add to your cart stay saved in your account so you can access them anytime.
              </p>
              <Link
                href='/shop'
                onClick={() => setDrawerOpen(false)}
                className='mt-5 inline-flex rounded-full bg-slate-950 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600'
              >
                Browse Shop
              </Link>
            </div>
          ) : (
            <>
              <div className='space-y-3'>
                {cartItems.map((item) => (
                  <div key={item.id} className='flex items-center gap-4 rounded-2xl border border-slate-200 p-3'>
                    <img
                      src={resolveCatalogImage(item.image, item.name, fallbackImage)}
                      alt={item.name}
                      className='h-16 w-16 rounded-xl object-cover'
                      onError={(e) => {
                        e.currentTarget.onerror = null
                        e.currentTarget.src = fallbackImage
                      }}
                    />
                    <div className='min-w-0 flex-1'>
                      <p className='truncate font-bold text-slate-950'>{item.name}</p>
                      <p className='text-xs font-semibold text-red-600'>{item.priceLabel}</p>
                      <div className='mt-2 flex items-center gap-2'>
                        <button
                          type='button'
                          onClick={() => updateCartQuantity(item.id, -1)}
                          className='rounded-full border border-slate-200 p-1 text-slate-700 hover:bg-slate-100'
                        >
                          <Minus size={13} />
                        </button>
                        <span className='w-6 text-center text-xs font-bold'>{item.quantity || 1}</span>
                        <button
                          type='button'
                          onClick={() => updateCartQuantity(item.id, 1)}
                          className='rounded-full border border-slate-200 p-1 text-slate-700 hover:bg-slate-100'
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>
                    <button
                      type='button'
                      onClick={() => removeCartItem(item.id)}
                      className='rounded-full p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600'
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>

              <div className='flex items-center justify-between rounded-2xl bg-slate-100 px-4 py-3'>
                <span className='text-sm font-semibold text-slate-600'>Subtotal</span>
                <span className='text-2xl font-black text-slate-950'>৳{cartTotal.toLocaleString()}</span>
              </div>

              {sessionStatus !== 'authenticated' ? (
                <div className='rounded-3xl border border-slate-200 bg-slate-50 p-6 text-center'>
                  <Lock size={24} className='mx-auto text-red-500' />
                  <h3 className='mt-3 text-lg font-black text-slate-950'>Sign in to Save & Checkout</h3>
                  <p className='mt-1 text-xs leading-relaxed text-slate-600'>
                    Sign in to sync this cart to your account permanently and place your order.
                  </p>
                  <Link
                    href={`/login?callbackUrl=${encodeURIComponent(pathname || '/shop')}`}
                    onClick={() => setDrawerOpen(false)}
                    className='mt-4 inline-flex rounded-full bg-red-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-red-600'
                  >
                    Sign in to Checkout
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleCheckoutSubmit} className='space-y-4 border-t border-slate-200 pt-5'>
                  <p className='text-xs font-bold uppercase tracking-[0.22em] text-red-500'>Delivery Details</p>

                  {checkoutError && (
                    <div className='rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700'>
                      {checkoutError}
                    </div>
                  )}

                  <input
                    value={checkoutData.fullName}
                    onChange={(e) => setCheckoutData((p) => ({ ...p, fullName: e.target.value }))}
                    required
                    placeholder='Full name'
                    className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
                  />
                  <input
                    type='tel'
                    value={checkoutData.phone}
                    onChange={(e) => setCheckoutData((p) => ({ ...p, phone: e.target.value }))}
                    required
                    placeholder='Phone number (+880...)'
                    className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
                  />
                  <div className='grid grid-cols-2 gap-3'>
                    <input
                      value={checkoutData.street}
                      onChange={(e) => setCheckoutData((p) => ({ ...p, street: e.target.value }))}
                      required
                      placeholder='Street / Area'
                      className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
                    />
                    <input
                      value={checkoutData.city}
                      onChange={(e) => setCheckoutData((p) => ({ ...p, city: e.target.value }))}
                      required
                      placeholder='City'
                      className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
                    />
                  </div>
                  <div className='space-y-2'>
                    <select
                      value={checkoutData.paymentMethod}
                      onChange={(e) => setCheckoutData((p) => ({ ...p, paymentMethod: e.target.value }))}
                      className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium outline-none focus:border-red-500 focus:bg-white'
                    >
                      <option value='card'>Card (Stripe Online Checkout)</option>
                      <option value='cod'>Cash on Delivery</option>
                      <option value='bkash'>bKash</option>
                      <option value='nagad'>Nagad</option>
                      <option value='bank'>Bank Transfer</option>
                    </select>
                    {checkoutData.paymentMethod === 'card' && (
                      <p className='rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-[11px] font-semibold text-indigo-800'>
                        Powered by Stripe — Redirects you to Stripe&apos;s official checkout page to pay securely by card.
                      </p>
                    )}
                  </div>

                  <button
                    type='submit'
                    disabled={checkingOut}
                    className='w-full rounded-full bg-linear-to-r from-red-600 to-orange-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:opacity-95 disabled:opacity-60'
                  >
                    {checkingOut
                      ? checkoutData.paymentMethod === 'card'
                        ? 'Opening Stripe Checkout...'
                        : 'Placing Order...'
                      : checkoutData.paymentMethod === 'card'
                        ? `Pay with Stripe (৳${cartTotal.toLocaleString()})`
                        : `Place Order (৳${cartTotal.toLocaleString()})`}
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default CartDrawer
