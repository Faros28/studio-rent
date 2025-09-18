'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Clock, Users, Star, ArrowRight } from 'lucide-react'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { LoadingSpinner } from '@/components/ui/loading-spinner'

interface Studio {
  id: string
  name: string
  description: string
  pricePerHour: number
  capacity: number
  photo?: string
}

export default function Home() {
  const [studios, setStudios] = useState<Studio[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStudios()
  }, [])

  const fetchStudios = async () => {
    try {
      const response = await fetch('/api/studios')
      if (response.ok) {
        const data = await response.json()
        setStudios(data.studios)
      }
    } catch (error) {
      console.error('Failed to fetch studios:', error)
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

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
          Book Your Perfect
          <span className="text-primary block">Music Studio</span>
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
          Professional music studios available for rent by the hour. 
          High-quality equipment, soundproof rooms, and flexible booking.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button size="lg" className="text-lg px-8" asChild>
            <a href="#studios">
            Browse Studios
            <ArrowRight className="ml-2 h-5 w-5" />
            </a>
          </Button>
          <Button size="lg" variant="outline" className="text-lg px-8">
            Learn More
          </Button>
        </div>
      </div>

      {/* Features */}
      <div className="grid md:grid-cols-3 gap-8 mb-16">
        <div className="text-center p-6 rounded-2xl bg-white/60 backdrop-blur-sm border">
          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
            <Clock className="h-6 w-6 text-primary" />
          </div>
          <h3 className="text-xl font-semibold mb-2">Flexible Hours</h3>
          <p className="text-gray-600">Book studios by the hour with real-time availability</p>
        </div>
        <div className="text-center p-6 rounded-2xl bg-white/60 backdrop-blur-sm border">
          <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center mx-auto mb-4">
            <Users className="h-6 w-6 text-emerald-600" />
          </div>
          <h3 className="text-xl font-semibold mb-2">All Sizes</h3>
          <p className="text-gray-600">From solo recording to full band rehearsals</p>
        </div>
        <div className="text-center p-6 rounded-2xl bg-white/60 backdrop-blur-sm border">
          <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-4">
            <Star className="h-6 w-6 text-orange-600" />
          </div>
          <h3 className="text-xl font-semibold mb-2">Premium Quality</h3>
          <p className="text-gray-600">Professional equipment and acoustic treatment</p>
        </div>
      </div>

      {/* Studios Grid */}
      <div id="studios" className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Available Studios</h2>
        <p className="text-gray-600 mb-8">Choose from our selection of professional music studios</p>
      </div>

      {studios.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-600 text-lg">No studios available at the moment.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {studios.map((studio) => (
            <Card key={studio.id} className="overflow-hidden hover:shadow-xl transition-all duration-300 bg-white/80 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader className="pb-4">
                {studio.photo ? (
                  <div className="aspect-video rounded-lg overflow-hidden mb-4">
                    <img 
                      src={studio.photo} 
                      alt={studio.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                ) : (
                  <div className="aspect-video rounded-lg bg-gradient-to-br from-primary/10 to-emerald-100 flex items-center justify-center mb-4">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-2">
                        <Users className="h-8 w-8 text-primary" />
                      </div>
                      <p className="text-sm text-gray-600">Studio Image</p>
                    </div>
                  </div>
                )}
                <CardTitle className="text-xl">{studio.name}</CardTitle>
              </CardHeader>
              <CardContent className="pb-4">
                <p className="text-gray-600 mb-4 line-clamp-2">{studio.description}</p>
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    <span>Up to {studio.capacity} people</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="pt-0">
                <div className="flex items-center justify-between w-full">
                  <div>
                    <p className="text-2xl font-bold text-primary">
                      {formatPrice(studio.pricePerHour)}
                      <span className="text-sm font-normal text-gray-500">/hour</span>
                    </p>
                  </div>
                  <Button asChild>
                    <Link href={`/studios/${studio.id}`}>
                      Book Now
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}