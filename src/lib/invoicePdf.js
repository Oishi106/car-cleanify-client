import { jsPDF } from 'jspdf'

const formatMoneyBdt = (amount) =>
  `BDT ${Number(amount || 0).toLocaleString('en-US')}`

const formatDateShort = (value) => {
  if (!value) return 'N/A'
  try {
    return new Date(value).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  } catch {
    return 'N/A'
  }
}

export const downloadOrderInvoice = (order, fallbackEmail = '') => {
  if (!order?._id) return

  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const shortId = String(order._id).slice(-8).toUpperCase()

  // Dark Slate Brand Header
  doc.setFillColor(10, 13, 20)
  doc.rect(0, 0, pageWidth, 110, 'F')

  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(22)
  doc.text('CARCLEANIFY', 44, 48)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(203, 213, 225)
  doc.text('Automotive Detailing Studio & Car Care Shop', 44, 68)
  doc.text('Dhaka, Bangladesh | support@carcleanify.com', 44, 83)

  // Invoice Tag & Payment Pill
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(14)
  doc.setTextColor(255, 255, 255)
  doc.text(`INVOICE #${shortId}`, pageWidth - 44, 46, { align: 'right' })

  const isPaid = Boolean(order.isPaid)
  doc.setFillColor(isPaid ? 16 : 245, isPaid ? 185 : 158, isPaid ? 129 : 11)
  doc.roundedRect(pageWidth - 144, 58, 100, 22, 6, 6, 'F')
  doc.setFontSize(9.5)
  doc.setTextColor(isPaid ? 255 : 15, isPaid ? 255 : 23, isPaid ? 255 : 42)
  doc.text(isPaid ? 'PAID ONLINE' : 'PAYMENT DUE', pageWidth - 94, 72.5, { align: 'center' })

  // Meta & Customer Details Cards
  let y = 140
  doc.setTextColor(15, 23, 42)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.text('BILLED TO', 44, y)
  doc.text('ORDER & SCHEDULE DETAILS', pageWidth / 2 + 12, y)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(71, 85, 105)

  const customerName = order.address?.fullName || order.user?.name || 'Valued Customer'
  const customerPhone = order.address?.phone || 'N/A'
  const customerEmail = order.user?.email || fallbackEmail || ''
  const customerAddr = [order.address?.street, order.address?.city, order.address?.country]
    .filter(Boolean)
    .join(', ')

  doc.text(customerName, 44, y + 18)
  doc.text(`Phone: ${customerPhone}`, 44, y + 34)
  if (customerEmail) {
    doc.text(`Email: ${customerEmail}`, 44, y + 50)
  }
  doc.text(customerAddr || 'Dhaka, Bangladesh', 44, y + (customerEmail ? 66 : 50), {
    maxWidth: 230
  })

  const rightX = pageWidth / 2 + 12
  doc.text(`Order ID: ${order._id}`, rightX, y + 18)
  doc.text(`Issued: ${formatDateShort(order.createdAt || new Date())}`, rightX, y + 34)
  doc.text(
    `Service Slot: ${formatDateShort(order.scheduledDate)} | ${order.scheduledTime || '11:00 AM'}`,
    rightX,
    y + 50
  )
  doc.text(
    `Method: ${String(order.paymentMethod || 'cod').toUpperCase()} | Status: ${String(order.status || 'pending').toUpperCase()}`,
    rightX,
    y + 66
  )

  if (order.paymentResult?.transactionId) {
    doc.text(`Stripe Ref: ${order.paymentResult.transactionId}`, rightX, y + 82, {
      maxWidth: 245
    })
  }

  // Items Table Header
  y = 265
  doc.setFillColor(241, 245, 249)
  doc.roundedRect(44, y, pageWidth - 88, 28, 6, 6, 'F')

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9.5)
  doc.setTextColor(51, 65, 85)
  doc.text('ITEM / PACKAGE', 58, y + 18)
  doc.text('QTY', pageWidth - 210, y + 18, { align: 'right' })
  doc.text('UNIT PRICE', pageWidth - 135, y + 18, { align: 'right' })
  doc.text('TOTAL', pageWidth - 58, y + 18, { align: 'right' })

  y += 46
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)

  const items = Array.isArray(order.items) ? order.items : []
  items.forEach((item) => {
    const qty = Number(item.quantity || 1)
    const price = Number(item.price || 0)
    const lineTotal = qty * price

    doc.setTextColor(15, 23, 42)
    doc.text(String(item.name || 'CarCleanify Item'), 58, y, { maxWidth: 250 })
    doc.setTextColor(71, 85, 105)
    doc.text(String(qty), pageWidth - 210, y, { align: 'right' })
    doc.text(formatMoneyBdt(price), pageWidth - 135, y, { align: 'right' })
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(15, 23, 42)
    doc.text(formatMoneyBdt(lineTotal), pageWidth - 58, y, { align: 'right' })
    doc.setFont('helvetica', 'normal')

    y += 24
    doc.setDrawColor(226, 232, 240)
    doc.line(44, y - 10, pageWidth - 44, y - 10)
  })

  // Totals Box
  y += 14
  doc.setFillColor(248, 250, 252)
  doc.roundedRect(pageWidth - 254, y, 210, 76, 8, 8, 'F')

  doc.setFontSize(10)
  doc.setTextColor(71, 85, 105)
  doc.text('Subtotal:', pageWidth - 238, y + 24)
  doc.text(formatMoneyBdt(order.itemsPrice || order.totalPrice), pageWidth - 58, y + 24, { align: 'right' })

  doc.text('Service Fee:', pageWidth - 238, y + 42)
  doc.text('BDT 0', pageWidth - 58, y + 42, { align: 'right' })

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.setTextColor(15, 23, 42)
  doc.text(isPaid ? 'Total Paid:' : 'Total Payable:', pageWidth - 238, y + 64)
  doc.setTextColor(220, 38, 38)
  doc.text(formatMoneyBdt(order.totalPrice), pageWidth - 58, y + 64, { align: 'right' })

  // Footer
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(148, 163, 184)
  doc.text(
    'Thank you for choosing CarCleanify. This is an electronically generated invoice.',
    pageWidth / 2,
    785,
    { align: 'center' }
  )

  doc.save(`CarCleanify-Invoice-${shortId}.pdf`)
}
