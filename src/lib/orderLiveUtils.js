export const mergeCreatedOrder = (orders, order) => {
  if (!order?._id) return orders
  if (orders.some((item) => item._id === order._id)) return orders
  return [order, ...orders]
}

export const mergeUpdatedOrder = (orders, payload) => {
  const { orderId, status, isPaid, isCompleted, order } = payload || {}
  if (!orderId) return orders

  return orders.map((item) => {
    if (item._id !== orderId) return item
    return {
      ...item,
      ...(order || {}),
      user: typeof order?.user === 'object' ? order.user : item.user,
      status: status || order?.status || item.status,
      isPaid: typeof isPaid === 'boolean' ? isPaid : item.isPaid,
      isCompleted: typeof isCompleted === 'boolean' ? isCompleted : item.isCompleted
    }
  })
}
