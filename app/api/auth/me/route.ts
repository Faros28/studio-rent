import { NextRequest, NextResponse } from 'next/server'
import { getUserFromToken } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value

    console.log('🔎 [me] Received token:', token ? token.slice(0, 20) + '...' : 'NO TOKEN')

    if (!token) {
      return NextResponse.json(
        { error: 'No authentication token' },
        { status: 401 }
      )
    }

    const user = await getUserFromToken(token)

    if (!user) {
      console.warn('⚠️ [me] Invalid or expired token')
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 401 }
      )
    }

    console.log('✅ [me] User fetched from token:', user.email)

    return NextResponse.json({ user })
  } catch (error) {
    console.error('❌ [me] Get user error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
