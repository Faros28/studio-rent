'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { 
  BarChart3, 
  Calendar, 
  CreditCard, 
  Music, 
  Users, 
  TrendingUp,
  Plus,
  Eye
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface DashboardStats {
  totalBookings: number
  totalRevenue: number
  totalStudios: number
  totalCustomers: number
  monthlyData: Array<{
    month: string
    totalBookings: number
    paidBookings: number
    totalRevenue: number
  }>
  popularStudios: Array<{
    id: string
    name: string
    totalBookings: number
    totalRevenue: number
  }>
}

interface RecentBooking {
  id: string
  studio: { name: string }
  customer: { name: string }
  bookingDate: string
  startTime: string
  endTime: string
  totalPrice: number
  status: string
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [recentBookings, setRecentBookings] = useState<RecentBooking[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [analyticsRes, bookingsRes] = await Promise.all([
        fetch('/api/reports/analytics'),
        fetch('/api/bookings')
      ])

      if (analyticsRes.ok) {
        const analyticsData = await analyticsRes.json()
        
        // Calculate totals from monthly data
        const totalBookings = analyticsData.monthlyData.reduce((sum: number, month: any) => sum + month.totalBookings, 0)
        const totalRevenue = analyticsData.monthlyData.reduce((sum: number, month: any) => sum + month.totalRevenue, 0)
        
        setStats({
          totalBookings,
          totalRevenue,
          totalStudios: analyticsData.popularStudios.length,
          totalCustomers: 0, // We'll need to add this to the API
          monthlyData: analyticsData.monthlyData,
          popularStudios: analyticsData.popularStudios
        })
      }

      if (bookingsRes.ok) {
        const bookingsData = await bookingsRes.json()
        setRecentBookings(bookingsData.bookings.slice(0, 5))
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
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

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
        <p className="text-gray-600">Manage your studio rental business</p>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Bookings</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.totalBookings || 0}</p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Calendar className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-green-600">
                  {formatPrice(stats?.totalRevenue || 0)}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <CreditCard className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Studios</p>
                <p className="text-2xl font-bold text-blue-600">{stats?.totalStudios || 0}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Music className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Growth</p>
                <p className="text-2xl font-bold text-orange-600">+12%</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <Button asChild>
              <Link href="/admin/studios/new">
                <Plus className="h-4 w-4 mr-2" />
                Add New Studio
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/admin/studios">
                <Music className="h-4 w-4 mr-2" />
                Manage Studios
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/admin/bookings">
                <Calendar className="h-4 w-4 mr-2" />
                View All Bookings
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/admin/reports">
                <BarChart3 className="h-4 w-4 mr-2" />
                View Reports
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Recent Bookings */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Bookings</CardTitle>
              <Button variant="outline" size="sm" asChild>
                <Link href="/admin/bookings">
                  <Eye className="h-4 w-4 mr-2" />
                  View All
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {recentBookings.length === 0 ? (
              <p className="text-gray-600 text-center py-4">No recent bookings</p>
            ) : (
              <div className="space-y-4">
                {recentBookings.map((booking) => (
                  <div key={booking.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{booking.studio.name}</p>
                      <p className="text-sm text-gray-600">{booking.customer.name}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(booking.bookingDate).toLocaleDateString()} • {booking.startTime}-{booking.endTime}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{formatPrice(booking.totalPrice)}</p>
                      <span className={`inline-block px-2 py-1 rounded-full text-xs ${getStatusColor(booking.status)}`}>
                        {booking.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Popular Studios */}
        <Card>
          <CardHeader>
            <CardTitle>Popular Studios</CardTitle>
          </CardHeader>
          <CardContent>
            {stats?.popularStudios.length === 0 ? (
              <p className="text-gray-600 text-center py-4">No studio data available</p>
            ) : (
              <div className="space-y-4">
                {stats?.popularStudios.slice(0, 5).map((studio, index) => (
                  <div key={studio.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                        <span className="text-sm font-bold text-primary">#{index + 1}</span>
                      </div>
                      <div>
                        <p className="font-medium">{studio.name}</p>
                        <p className="text-sm text-gray-600">{studio.totalBookings} bookings</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{formatPrice(studio.totalRevenue)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}