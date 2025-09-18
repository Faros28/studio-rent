import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'
import { z } from 'zod'

const updateBookingSchema = z.object({
  status: z.enum(['waiting_payment', 'paid', 'confirmed', 'cancelled', 'completed']).optional(),
  notes: z.string().optional(),
})

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const token = request.cookies.get('auth-token')?.value
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const payload = verifyToken(token)

    let where: any = { id: params.id }
    
    // Customers can only see their own bookings
    if (payload.role !== 'admin') {
      where.customerId = payload.userId
    }

    const booking = await prisma.booking.findFirst({
      where,
      include: {
        studio: true,
        customer: {
          select: { id: true, name: true, email: true, phone: true }
        },
        payment: true
      }
    })

    if (!booking) {
      return NextResponse.json(
        { error: 'Booking not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ booking })
  } catch (error) {
    console.error('Get booking error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const token = request.cookies.get('auth-token')?.value
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const payload = verifyToken(token)
    const body = await request.json()
    const data = updateBookingSchema.parse(body)

    let where: any = { id: params.id }
    
    // Customers can only update their own bookings
    if (payload.role !== 'admin') {
      where.customerId = payload.userId
    }

    const booking = await prisma.booking.update({
      where,
      data,
      include: {
        studio: true,
        customer: {
          select: { id: true, name: true, email: true, phone: true }
        },
        payment: true
      }
    })

    return NextResponse.json({ booking, message: 'Booking updated successfully' })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error('Update booking error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}