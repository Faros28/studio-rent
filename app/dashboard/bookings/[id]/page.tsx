'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Calendar, Clock, CreditCard, MapPin, User, ArrowLeft, Download } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { Separator } from '@/components/ui/separator'
import { format } from 'date-fns'

interface BookingDetail {
  id: string
  bookingDate: string
  startTime: string
  endTime: string
  totalPrice: number
  status: string
  notes?: string
  createdAt: string
  studio: {
    id: string
    name: string
    description: string
    pricePerHour: number
    capacity: number
    photo?: string
  }
  customer: {
    id: string
    name: string
    email: string
    phone?: string
  }
  payment?: {
    id: string
    status: string
    snapToken?: string
    paidAt?: string
  }
}

export default function BookingDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [booking, setBooking] = useState<BookingDetail | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchBooking()
  }, [params.id])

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'waiting_payment':
        return 'bg-yellow-100 text-yellow-800'
      case 'paid':
        return 'bg-blue-100 text-blue-800'
      case 'confirmed':
        return 'bg-green-100 text-green-800'
      case 'completed':
        return 'bg-gray-100 text-gray-800'
      case 'cancelled':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'waiting_payment':
        return 'Waiting Payment'
      case 'paid':
        return 'Paid'
      case 'confirmed':
        return 'Confirmed'
      case 'completed':
        return 'Completed'
      case 'cancelled':
        return 'Cancelled'
      default:
        return status
    }
  }

  const calculateDuration = () => {
    if (!booking) return 0
    const start = new Date(`2000-01-01T${booking.startTime}:00`)
    const end = new Date(`2000-01-01T${booking.endTime}:00`)
    return (end.getTime() - start.getTime()) / (1000 * 60 * 60)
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

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Button
        variant="ghost"
        onClick={() => router.back()}
        className="mb-6"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Dashboard
      </Button>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Booking Header */}
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-2xl mb-2">{booking.studio.name}</CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge className={getStatusColor(booking.status)}>
                      {getStatusText(booking.status)}
                    </Badge>
                    <span className="text-sm text-gray-500">
                      Booking ID: {booking.id.slice(-8).toUpperCase()}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-primary">
                    {formatPrice(booking.totalPrice)}
                  </p>
                  <p className="text-sm text-gray-500">
                    {calculateDuration()} hours
                  </p>
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Studio Details */}
          <Card>
            <CardHeader>
              <CardTitle>Studio Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {booking.studio.photo && (
                <div className="aspect-video rounded-lg overflow-hidden">
                  <img 
                    src={booking.studio.photo} 
                    alt={booking.studio.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div>
                <h3 className="font-semibold mb-2">Description</h3>
                <p className="text-gray-600">{booking.studio.description}</p>
              </div>
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-gray-500" />
                  <span>Capacity: {booking.studio.capacity} people</span>
                </div>
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-gray-500" />
                  <span>Rate: {formatPrice(booking.studio.pricePerHour)}/hour</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Booking Information */}
          <Card>
            <CardHeader>
              <CardTitle>Booking Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <Calendar className="h-5 w-5 text-gray-500" />
                  <div>
                    <p className="font-medium">Date</p>
                    <p className="text-gray-600">
                      {format(new Date(booking.bookingDate), 'EEEE, MMMM d, yyyy')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-gray-500" />
                  <div>
                    <p className="font-medium">Time</p>
                    <p className="text-gray-600">
                      {booking.startTime} - {booking.endTime}
                    </p>
                  </div>
                </div>
              </div>
              
              {booking.notes && (
                <div>
                  <p className="font-medium mb-1">Notes</p>
                  <p className="text-gray-600 bg-gray-50 rounded-lg p-3">
                    {booking.notes}
                  </p>
                </div>
              )}

              <Separator />

              <div>
                <p className="font-medium mb-2">Booking Timeline</p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Booking Created:</span>
                    <span>{format(new Date(booking.createdAt), 'MMM d, yyyy HH:mm')}</span>
                  </div>
                  {booking.payment?.paidAt && (
                    <div className="flex justify-between">
                      <span>Payment Completed:</span>
                      <span>{format(new Date(booking.payment.paidAt), 'MMM d, yyyy HH:mm')}</span>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Payment Status */}
          <Card>
            <CardHeader>
              <CardTitle>Payment Status</CardTitle>
            </CardHeader>
            <CardContent>
              {booking.payment ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span>Status:</span>
                    <Badge className={getStatusColor(booking.payment.status)}>
                      {booking.payment.status.charAt(0).toUpperCase() + booking.payment.status.slice(1)}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Amount:</span>
                    <span className="font-bold">{formatPrice(booking.totalPrice)}</span>
                  </div>
                  {booking.payment.paidAt && (
                    <div className="flex items-center justify-between">
                      <span>Paid At:</span>
                      <span className="text-sm">
                        {format(new Date(booking.payment.paidAt), 'MMM d, HH:mm')}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-gray-600">No payment information available</p>
              )}
            </CardContent>
          </Card>

          {/* Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {booking.status === 'waiting_payment' && (
                <Button className="w-full" asChild>
                  <Link href={`/dashboard/bookings/${booking.id}/payment`}>
                    <CreditCard className="h-4 w-4 mr-2" />
                    Pay Now
                  </Link>
                </Button>
              )}
              
              <Button variant="outline" className="w-full">
                <Download className="h-4 w-4 mr-2" />
                Download Receipt
              </Button>

              <Button variant="outline" className="w-full" asChild>
                <Link href={`/studios/${booking.studio.id}`}>
                  <MapPin className="h-4 w-4 mr-2" />
                  View Studio
                </Link>
              </Button>

              {['waiting_payment', 'paid'].includes(booking.status) && (
                <Button variant="destructive" className="w-full">
                  Cancel Booking
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Customer Information */}
          <Card>
            <CardHeader>
              <CardTitle>Customer Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Name:</span>
                <span>{booking.customer.name}</span>
              </div>
              <div className="flex justify-between">
                <span>Email:</span>
                <span>{booking.customer.email}</span>
              </div>
              {booking.customer.phone && (
                <div className="flex justify-between">
                  <span>Phone:</span>
                  <span>{booking.customer.phone}</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}