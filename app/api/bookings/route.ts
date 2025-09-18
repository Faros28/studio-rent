import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'
import { z } from 'zod'
import { format, parse, isAfter, isBefore } from 'date-fns'

const createBookingSchema = z.object({
  studioId: z.string().min(1),
  bookingDate: z.string().min(1),
  startTime: z.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid start time format'),
  endTime: z.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid end time format'),
  notes: z.string().optional(),
})

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const payload = verifyToken(token)
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')

    let where: any = {}
    
    // Admin can see all bookings, customers only their own
    if (payload.role !== 'admin') {
      where.customerId = payload.userId
    }

    if (status) {
      where.status = status
    }

    const bookings = await prisma.booking.findMany({
      where,
      include: {
        studio: true,
        customer: {
          select: { id: true, name: true, email: true, phone: true }
        },
        payment: true
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ bookings })
  } catch (error) {
    console.error('Get bookings error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const payload = verifyToken(token)
    const body = await request.json()
    const { studioId, bookingDate, startTime, endTime, notes } = createBookingSchema.parse(body)

    // Validate time range
    const startTimeDate = parse(startTime, 'HH:mm', new Date())
    const endTimeDate = parse(endTime, 'HH:mm', new Date())

    if (!isAfter(endTimeDate, startTimeDate)) {
      return NextResponse.json(
        { error: 'End time must be after start time' },
        { status: 400 }
      )
    }

    // Check for conflicts
    const existingBookings = await prisma.booking.findMany({
      where: {
        studioId,
        bookingDate: new Date(bookingDate),
        status: { in: ['waiting_payment', 'paid', 'confirmed'] },
        OR: [
          {
            AND: [
              { startTime: { lte: startTime } },
              { endTime: { gt: startTime } }
            ]
          },
          {
            AND: [
              { startTime: { lt: endTime } },
              { endTime: { gte: endTime } }
            ]
          },
          {
            AND: [
              { startTime: { gte: startTime } },
              { endTime: { lte: endTime } }
            ]
          }
        ]
      }
    })

    if (existingBookings.length > 0) {
      return NextResponse.json(
        { error: 'Studio is already booked for this time slot' },
        { status: 400 }
      )
    }

    // Get studio details for pricing
    const studio = await prisma.studio.findUnique({
      where: { id: studioId }
    })

    if (!studio || !studio.isActive) {
      return NextResponse.json(
        { error: 'Studio not found or inactive' },
        { status: 404 }
      )
    }

    // Calculate duration and total price
    const startHour = parseInt(startTime.split(':')[0])
    const startMinute = parseInt(startTime.split(':')[1])
    const endHour = parseInt(endTime.split(':')[0])
    const endMinute = parseInt(endTime.split(':')[1])

    const durationInMinutes = (endHour * 60 + endMinute) - (startHour * 60 + startMinute)
    const durationInHours = durationInMinutes / 60
    const totalPrice = Math.round(durationInHours * studio.pricePerHour)

    // Create booking
    const booking = await prisma.booking.create({
      data: {
        customerId: payload.userId,
        studioId,
        bookingDate: new Date(bookingDate),
        startTime,
        endTime,
        totalPrice,
        notes: notes || '',
      },
      include: {
        studio: true,
        customer: {
          select: { id: true, name: true, email: true, phone: true }
        }
      }
    })

    return NextResponse.json({ booking, message: 'Booking created successfully' })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error('Create booking error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}