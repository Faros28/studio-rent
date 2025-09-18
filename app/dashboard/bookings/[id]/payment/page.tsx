'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { CreditCard, ArrowLeft, CheckCircle, XCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { toast } from 'sonner'

declare global {
  interface Window {
    snap: any
  }
}

interface BookingPayment {
  id: string
  totalPrice: number
  studio: {
    name: string
  }
  bookingDate: string
  startTime: string
  endTime: string
  payment?: {
    snapToken?: string
    status: string
  }
}

export default function PaymentPage() {
  const params = useParams()
  const router = useRouter()
  const [booking, setBooking] = useState<BookingPayment | null>(null)
  const [loading, setLoading] = useState(true)
  const [paymentLoading, setPaymentLoading] = useState(false)

  useEffect(() => {
    fetchBooking()
    loadMidtransScript()
  }, [params.id])

  const loadMidtransScript = () => {
    const script = document.createElement('script')
    script.src = 'https://app.sandbox.midtrans.com/snap/snap.js'
    script.setAttribute('data-client-key', process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || '')
    document.head.appendChild(script)
  }

  const fetchBooking = async () => {
    try {
      const response = await fetch(`/api/bookings/${params.id}`)
      if (response.ok) {
        const data = await response.json()
        setBooking(data.booking)
      } else {
        router.push('/dashboard')
      }
    } catch (error) {
      console.error('Failed to fetch booking:', error)
      router.push('/dashboard')
    } finally {
      setLoading(false)
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price)
  }

  const handlePayment = async () => {
    if (!booking) return

    setPaymentLoading(true)

    try {
      // Create payment if doesn't exist
      if (!booking.payment?.snapToken) {
        const response = await fetch('/api/payments/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ bookingId: booking.id }),
        })

        if (!response.ok) {
          const error = await response.json()
          throw new Error(error.error)
        }

        const data = await response.json()
        
        // Update booking with payment info
        setBooking(prev => prev ? {
          ...prev,
          payment: { ...data.payment, snapToken: data.snapToken }
        } : null)

        // Open Midtrans payment popup
        window.snap.pay(data.snapToken, {
          onSuccess: function(result: any) {
            toast.success('Payment successful!')
            router.push(`/dashboard/bookings/${booking.id}`)
          },
          onPending: function(result: any) {
            toast.info('Payment is being processed')
            router.push(`/dashboard/bookings/${booking.id}`)
          },
          onError: function(result: any) {
            toast.error('Payment failed')
          },
          onClose: function() {
            toast.info('Payment popup closed')
          }
        })
      } else {
        // Use existing snap token
        window.snap.pay(booking.payment.snapToken, {
          onSuccess: function(result: any) {
            toast.success('Payment successful!')
            router.push(`/dashboard/bookings/${booking.id}`)
          },
          onPending: function(result: any) {
            toast.info('Payment is being processed')
            router.push(`/dashboard/bookings/${booking.id}`)
          },
          onError: function(result: any) {
            toast.error('Payment failed')
          },
          onClose: function() {
            toast.info('Payment popup closed')
          }
        })
      }
    } catch (error: any) {
      console.error('Payment error:', error)
      toast.error(error.message || 'Failed to process payment')
    } finally {
      setPaymentLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!booking) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 text-lg">Booking not found</p>
      </div>
    )
  }

  if (booking.payment?.status === 'success') {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="text-center">
          <CardContent className="p-8">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Payment Successful!</h1>
            <p className="text-gray-600 mb-6">
              Your booking has been confirmed. You will receive a confirmation email shortly.
            </p>
            <Button asChild>
              <a href={`/dashboard/bookings/${booking.id}`}>
                View Booking Details
              </a>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Button
        variant="ghost"
        onClick={() => router.back()}
        className="mb-6"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back
      </Button>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Complete Your Payment
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Booking Summary */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-semibold mb-3">Booking Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Studio:</span>
                <span className="font-medium">{booking.studio.name}</span>
              </div>
              <div className="flex justify-between">
                <span>Date:</span>
                <span>{new Date(booking.bookingDate).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Time:</span>
                <span>{booking.startTime} - {booking.endTime}</span>
              </div>
              <div className="border-t pt-2 flex justify-between text-lg font-bold">
                <span>Total Amount:</span>
                <span className="text-primary">{formatPrice(booking.totalPrice)}</span>
              </div>
            </div>
          </div>

          {/* Payment Methods */}
          <div>
            <h3 className="font-semibold mb-3">Payment Methods</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="border rounded-lg p-3 text-center">
                <img src="https://via.placeholder.com/60x30/0066CC/FFFFFF?text=BCA" alt="BCA" className="mx-auto mb-1" />
                <p className="text-xs">BCA</p>
              </div>
              <div className="border rounded-lg p-3 text-center">
                <img src="https://via.placeholder.com/60x30/FF6B35/FFFFFF?text=BNI" alt="BNI" className="mx-auto mb-1" />
                <p className="text-xs">BNI</p>
              </div>
              <div className="border rounded-lg p-3 text-center">
                <img src="https://via.placeholder.com/60x30/1E88E5/FFFFFF?text=BRI" alt="BRI" className="mx-auto mb-1" />
                <p className="text-xs">BRI</p>
              </div>
              <div className="border rounded-lg p-3 text-center">
                <img src="https://via.placeholder.com/60x30/4CAF50/FFFFFF?text=GOPAY" alt="GoPay" className="mx-auto mb-1" />
                <p className="text-xs">GoPay</p>
              </div>
            </div>
          </div>

          {/* Security Notice */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-blue-600 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-blue-900 mb-1">Secure Payment</p>
                <p className="text-blue-700">
                  Your payment is secured by Midtrans. We don't store your payment information.
                </p>
              </div>
            </div>
          </div>

          {/* Payment Button */}
          <Button
            onClick={handlePayment}
            disabled={paymentLoading}
            className="w-full"
            size="lg"
          >
            {paymentLoading && <LoadingSpinner size="sm" className="mr-2" />}
            Pay {formatPrice(booking.totalPrice)}
          </Button>

          <p className="text-xs text-gray-500 text-center">
            By clicking "Pay", you agree to our terms and conditions.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}