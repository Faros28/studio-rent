import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'
import { startOfMonth, endOfMonth, subMonths, format } from 'date-fns'

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const payload = verifyToken(token)
    if (payload.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const months = parseInt(searchParams.get('months') || '6')

    const monthlyData = []
    for (let i = 0; i < months; i++) {
      const date = subMonths(new Date(), i)
      const startDate = startOfMonth(date)
      const endDate = endOfMonth(date)

      const bookings = await prisma.booking.findMany({
        where: {
          createdAt: {
            gte: startDate,
            lte: endDate
          }
        },
        include: {
          payment: true
        }
      })

      const totalBookings = bookings.length
      const paidBookings = bookings.filter(b => b.status === 'paid' || b.status === 'confirmed' || b.status === 'completed')
      const totalRevenue = paidBookings.reduce((sum, booking) => sum + booking.totalPrice, 0)

      monthlyData.unshift({
        month: format(date, 'MMM yyyy'),
        totalBookings,
        paidBookings: paidBookings.length,
        totalRevenue
      })
    }

    // Studio popularity
    const studioStats = await prisma.studio.findMany({
      include: {
        bookings: {
          where: {
            status: { in: ['paid', 'confirmed', 'completed'] }
          }
        }
      }
    })

    const popularStudios = studioStats.map(studio => ({
      id: studio.id,
      name: studio.name,
      totalBookings: studio.bookings.length,
      totalRevenue: studio.bookings.reduce((sum, booking) => sum + booking.totalPrice, 0)
    })).sort((a, b) => b.totalBookings - a.totalBookings)

    return NextResponse.json({
      monthlyData,
      popularStudios
    })
  } catch (error) {
    console.error('Analytics error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}