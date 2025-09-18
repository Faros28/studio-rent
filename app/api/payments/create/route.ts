import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'
import { createTransaction } from '@/lib/midtrans'
import { z } from 'zod'

const createPaymentSchema = z.object({
  bookingId: z.string().min(1),
})

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const payload = verifyToken(token)
    const body = await request.json()
    const { bookingId } = createPaymentSchema.parse(body)

    // Get booking details
    const booking = await prisma.booking.findFirst({
      where: {
        id: bookingId,
        customerId: payload.userId,
        status: 'waiting_payment'
      },
      include: {
        studio: true,
        customer: true
      }
    })

    if (!booking) {
      return NextResponse.json(
        { error: 'Booking not found or not eligible for payment' },
        { status: 404 }
      )
    }

    // Check if payment already exists
    const existingPayment = await prisma.payment.findUnique({
      where: { bookingId }
    })

    if (existingPayment) {
      return NextResponse.json(
        { error: 'Payment already exists for this booking' },
        { status: 400 }
      )
    }

    // Create transaction with Midtrans
    const orderId = `booking-${bookingId}-${Date.now()}`
    const transactionData = {
      orderId,
      grossAmount: booking.totalPrice,
      customerDetails: {
        first_name: booking.customer.name,
        email: booking.customer.email,
        phone: booking.customer.phone || '',
      },
      itemDetails: [{
        id: booking.studio.id,
        price: booking.totalPrice,
        quantity: 1,
        name: `${booking.studio.name} - ${booking.bookingDate.toLocaleDateString()} ${booking.startTime}-${booking.endTime}`,
      }]
    }

    const midtransResponse = await createTransaction(transactionData)

    // Create payment record
    const payment = await prisma.payment.create({
      data: {
        bookingId,
        amount: booking.totalPrice,
        snapToken: midtransResponse.token,
      }
    })

    return NextResponse.json({
      payment,
      snapToken: midtransResponse.token,
      redirectUrl: midtransResponse.redirect_url,
      message: 'Payment created successfully'
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error('Create payment error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}