export const startStripeCheckout = async ({ backendUrl, token, orderId }) => {
  if (!backendUrl || !token || !orderId) {
    throw new Error('Missing payment session details')
  }

  const res = await fetch(`${backendUrl}/api/payments/create-checkout-session`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ orderId })
  })

  const payload = await res.json().catch(() => null)
  if (!res.ok || !payload?.url) {
    throw new Error(payload?.message || 'Could not start Stripe Checkout session')
  }

  return payload
}
