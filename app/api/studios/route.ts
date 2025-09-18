import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'
import { z } from 'zod'

const createStudioSchema = z.object({
  name: z.string().min(2, 'Studio name must be at least 2 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  pricePerHour: z.number().min(1000, 'Price must be at least 1000'),
  capacity: z.number().min(1, 'Capacity must be at least 1'),
  photo: z.string().url().optional(),
})

export async function GET() {
  try {
    const studios = await prisma.studio.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ studios })
  } catch (error) {
    console.error('Get studios error:', error)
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
    if (payload.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const data = createStudioSchema.parse(body)

    const studio = await prisma.studio.create({
      data
    })

    return NextResponse.json({ studio, message: 'Studio created successfully' })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error('Create studio error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}