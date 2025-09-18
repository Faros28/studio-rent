'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Calendar, Clock, Users, MapPin, Star, ArrowLeft } from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { toast } from 'sonner'
import { format, addDays, isBefore, isToday } from 'date-fns'

interface Studio {
  id: string
  name: string
  description: string
  pricePerHour: number
  capacity: number
  photo?: string
  bookings: Array<{
    bookingDate: string
    startTime: string
    endTime: string
  }>
}

export default function StudioDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const [studio, setStudio] = useState<Studio | null>(null)
  const [loading, setLoading] = useState(true)
  const [bookingLoading, setBookingLoading] = useState(false)
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [startTime, setStartTime] = useState('09:00')
  const [endTime, setEndTime] = useState('12:00')
  const [notes, setNotes] = useState('')

  useEffect(() => {
    fetchStudio()
  }, [params.id])

  const fetchStudio = async () => {
    try {
      const response = await fetch(`/api/studios/${params.id}`)
      if (response.ok) {
        const data = await response.json()
        setStudio(data.studio)
      } else {
        toast.error('Studio not found')
        router.push('/')
      }
    } catch (error) {
      console.error('Failed to fetch studio:', error)
      toast.error('Failed to load studio details')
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

  const calculateDuration = () => {
    const start = new Date(`2000-01-01T${startTime}:00`)
    const end = new Date(`2000-01-01T${endTime}:00`)
    return (end.getTime() - start.getTime()) / (1000 * 60 * 60)
  }

  const calculateTotalPrice = () => {
    if (!studio) return 0
    return calculateDuration() * studio.pricePerHour
  }

  const isTimeSlotAvailable = () => {
    if (!studio) return true
    
    const selectedDateBookings = studio.bookings.filter(
      booking => booking.bookingDate === selectedDate
    )

    return !selectedDateBookings.some(booking => {
      const bookingStart = booking.startTime
      const bookingEnd = booking.endTime
      
      return (
        (startTime >= bookingStart && startTime < bookingEnd) ||
        (endTime > bookingStart && endTime <= bookingEnd) ||
        (startTime <= bookingStart && endTime >= bookingEnd)
      )
    })
  }

  const handleBooking = async () => {
    if (!user) {
      toast.error('Please login to make a booking')
      router.push('/login')
      return
    }

    if (!isTimeSlotAvailable()) {
      toast.error('Selected time slot is not available')
      return
    }

    if (calculateDuration() <= 0) {
      toast.error('End time must be after start time')
      return
    }

    setBookingLoading(true)

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studioId: params.id,
          bookingDate: selectedDate,
          startTime,
          endTime,
          notes,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        toast.success('Booking created successfully!')
        router.push(`/dashboard/bookings/${data.booking.id}`)
      } else {
        const error = await response.json()
        toast.error(error.error || 'Failed to create booking')
      }
    } catch (error) {
      console.error('Booking error:', error)
      toast.error('Failed to create booking')
    } finally {
      setBookingLoading(false)
    }
  }

  const generateTimeOptions = () => {
    const options = []
    for (let hour = 6; hour <= 23; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
        options.push(time)
      }
    }
    return options
  }

  const getAvailableDates = () => {
    const dates = []
    for (let i = 0; i < 30; i++) {
      const date = addDays(new Date(), i)
      dates.push({
        value: format(date, 'yyyy-MM-dd'),
        label: format(date, 'EEE, MMM d'),
        isToday: isToday(date)
      })
    }
    return dates
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!studio) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 text-lg">Studio not found</p>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Button
        variant="ghost"
        onClick={() => router.back()}
        className="mb-6"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back
      </Button>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Studio Details */}
        <div>
          <div className="aspect-video rounded-2xl overflow-hidden mb-6">
            {studio.photo ? (
              <img 
                src={studio.photo} 
                alt={studio.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary/10 to-emerald-100 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Users className="h-10 w-10 text-primary" />
                  </div>
                  <p className="text-gray-600">Studio Image</p>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{studio.name}</h1>
              <div className="flex items-center gap-4 text-gray-600">
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  <span>Up to {studio.capacity} people</span>
                </div>
                <div className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  <span>Professional Studio</span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-2">Description</h3>
              <p className="text-gray-600 leading-relaxed">{studio.description}</p>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-2">Pricing</h3>
              <div className="bg-primary/5 rounded-lg p-4">
                <div className="text-3xl font-bold text-primary">
                  {formatPrice(studio.pricePerHour)}
                  <span className="text-lg font-normal text-gray-600">/hour</span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-2">Features</h3>
              <div className="grid grid-cols-2 gap-2">
                <Badge variant="secondary">Professional Equipment</Badge>
                <Badge variant="secondary">Soundproof Room</Badge>
                <Badge variant="secondary">Air Conditioning</Badge>
                <Badge variant="secondary">Free WiFi</Badge>
              </div>
            </div>
          </div>
        </div>

        {/* Booking Form */}
        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Book This Studio
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="date">Select Date</Label>
              <select
                id="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full mt-1 p-2 border rounded-md"
              >
                {getAvailableDates().map((date) => (
                  <option key={date.value} value={date.value}>
                    {date.label} {date.isToday && '(Today)'}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="startTime">Start Time</Label>
                <select
                  id="startTime"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full mt-1 p-2 border rounded-md"
                >
                  {generateTimeOptions().map((time) => (
                    <option key={time} value={time}>
                      {time}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="endTime">End Time</Label>
                <select
                  id="endTime"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full mt-1 p-2 border rounded-md"
                >
                  {generateTimeOptions().map((time) => (
                    <option key={time} value={time}>
                      {time}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any special requirements or notes..."
                className="mt-1"
              />
            </div>

            {/* Booking Summary */}
            <div className="bg-gray-50 rounded-lg p-4 space-y-2">
              <div className="flex justify-between">
                <span>Duration:</span>
                <span className="font-medium">{calculateDuration()} hours</span>
              </div>
              <div className="flex justify-between">
                <span>Rate:</span>
                <span>{formatPrice(studio.pricePerHour)}/hour</span>
              </div>
              <div className="border-t pt-2 flex justify-between text-lg font-bold">
                <span>Total:</span>
                <span className="text-primary">{formatPrice(calculateTotalPrice())}</span>
              </div>
            </div>

            {!isTimeSlotAvailable() && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-red-600 text-sm">
                  This time slot is not available. Please select a different time.
                </p>
              </div>
            )}

            <Button
              onClick={handleBooking}
              disabled={bookingLoading || !isTimeSlotAvailable() || calculateDuration() <= 0}
              className="w-full"
              size="lg"
            >
              {bookingLoading && <LoadingSpinner size="sm" className="mr-2" />}
              {user ? 'Book Now' : 'Login to Book'}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}