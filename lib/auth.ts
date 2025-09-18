import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'

// Biarkan ini di sini, hanya untuk mengambil nilai dari .env
const JWT_SECRET = process.env.JWT_SECRET;

export interface TokenPayload {
  userId: string
  email: string
  role: string
}

// Fungsi hashPassword tidak berubah
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

// Fungsi verifyPassword tidak berubah
export async function verifyPassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword)
}

// Generate JWT
export function generateToken(payload: TokenPayload): string {
  // 👇 Pindahkan pengecekan ke sini
  if (!JWT_SECRET) {
    throw new Error('FATAL ERROR: JWT_SECRET is not defined in your .env file');
  }
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' })
}

// Verify JWT
export function verifyToken(token: string): TokenPayload {
  // 👇 Pindahkan pengecekan ke sini juga
  if (!JWT_SECRET) {
    throw new Error('FATAL ERROR: JWT_SECRET is not defined in your .env file');
  }
  return jwt.verify(token, JWT_SECRET) as TokenPayload
}

// Fungsi getUserFromToken tidak perlu diubah
export async function getUserFromToken(token: string) {
  try {
    const payload = verifyToken(token)
    // ... sisa kodenya sama
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, name: true, email: true, role: true, phone: true },
    })
    return user
  } catch (error) {
    return null
  }
}