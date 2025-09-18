import './globals.css'
import type { Metadata } from 'next'
import { AuthProvider } from '@/hooks/use-auth'
import { Navbar } from '@/components/layout/navbar'
import { Toaster } from '@/components/ui/sonner'

export const metadata: Metadata = {
  title: 'StudioRent - Music Studio Rental Platform',
  description: 'Book music studios easily with our modern rental platform',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="font-sans">
        <AuthProvider>
          <Navbar />
          <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50">
            {children}
          </main>
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  )
}