const escapeCsvCell = (value) => {
  const str = String(value ?? '').replace(/"/g, '""')
  return `"${str}"`
}

export const downloadOrdersCsv = (orders = []) => {
  if (!Array.isArray(orders) || orders.length === 0) return

  const headers = [
    'Order ID',
    'Created Date',
    'Scheduled Date',
    'Time Slot',
    'Customer Name',
    'Customer Email',
    'Phone',
    'City',
    'Items',
    'Total (BDT)',
    'Payment Method',
    'Payment Status',
    'Order Status'
  ]

  const rows = orders.map((order) => {
    const itemsText = (order.items || [])
      .map((item) => `${item.name || 'Item'} (x${item.quantity || 1})`)
      .join(' | ')

    return [
      order._id,
      order.createdAt ? new Date(order.createdAt).toISOString().split('T')[0] : '',
      order.scheduledDate ? new Date(order.scheduledDate).toISOString().split('T')[0] : '',
      order.scheduledTime || '',
      order.address?.fullName || order.user?.name || 'Customer',
      order.user?.email || '',
      order.address?.phone || '',
      order.address?.city || '',
      itemsText,
      Number(order.totalPrice || 0),
      String(order.paymentMethod || 'cod').toUpperCase(),
      order.isPaid ? 'PAID' : 'UNPAID',
      String(order.status || 'pending').toUpperCase()
    ]
      .map(escapeCsvCell)
      .join(',')
  })

  const csvContent = [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n')
  const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  link.download = `carcleanify-orders-${new Date().toISOString().split('T')[0]}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
