import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { coreApi } from '@/lib/midtrans'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { order_id, transaction_status, payment_type, fraud_status } = body

    // Verify notification authenticity
    const statusResponse = await coreApi.transaction.status(order_id)
    
    if (statusResponse.order_id !== order_id) {
      return NextResponse.json({ error: 'Invalid notification' }, { status: 400 })
    }

    // Extract booking ID from order ID (format: booking-{bookingId}-{timestamp})
    const bookingId = order_id.split('-')[1]

    // Find payment record
    const payment = await prisma.payment.findUnique({
      where: { bookingId },
      include: { booking: true }
    })

    if (!payment) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
    }

    let paymentStatus = 'pending'
    let bookingStatus = 'waiting_payment'

    // Determine payment status based on transaction status
    if (transaction_status === 'capture') {
      if (fraud_status === 'challenge') {
        paymentStatus = 'pending'
      } else if (fraud_status === 'accept') {
        paymentStatus = 'success'
        bookingStatus = 'paid'
      }
    } else if (transaction_status === 'settlement') {
      paymentStatus = 'success'
      bookingStatus = 'paid'
    } else if (transaction_status === 'cancel' || transaction_status === 'deny' || transaction_status === 'expire') {
      paymentStatus = 'failed'
      bookingStatus = 'cancelled'
    } else if (transaction_status === 'pending') {
      paymentStatus = 'pending'
    }

    // Update payment status
    const updatedPayment = await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: paymentStatus,
        paidAt: paymentStatus === 'success' ? new Date() : null
      }
    })

    // Update booking status
    await prisma.booking.update({
      where: { id: bookingId },
      data: { status: bookingStatus }
    })

    console.log(`Payment notification processed: ${order_id} - ${paymentStatus}`)

    return NextResponse.json({ status: 'success' })
  } catch (error) {
    console.error('Payment notification error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}