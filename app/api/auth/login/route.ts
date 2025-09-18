// app/api/auth/login/route.ts

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyPassword, generateToken } from '@/lib/auth'
import { z } from 'zod'

// INI ADALAH PERBAIKAN UTAMA UNTUK ERROR SEBELUMNYA
export const dynamic = 'force-dynamic'

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

export async function POST(request: NextRequest) {
  try {
    console.log('1. Menerima request login...')
    const body = await request.json()
    console.log('2. Body request diterima:', body.email)

    const { email, password } = loginSchema.parse(body)
    console.log('3. Validasi Zod berhasil.')

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
    })
    console.log('4. Mencari user di database...')

    if (!user) {
      console.log('❌ User tidak ditemukan.')
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }
    console.log(`5. User ditemukan: ${user.email}`)

    // Verify password
    const isValidPassword = await verifyPassword(password, user.password)
    if (!isValidPassword) {
      console.log('❌ Password tidak valid.')
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }
    console.log('6. Password valid.')

    // Generate token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    })
    console.log('7. Token berhasil dibuat.')

    const response = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
      },
      message: 'Login successful',
    })

    // Set cookie
    response.cookies.set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60, // 7 days
    })

    console.log('✅ 8. Login berhasil, mengirim respons.')
    return response

  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('❌ Error Validasi Zod:', error.errors)
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error('❌ Terjadi Error Tak Terduga:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}