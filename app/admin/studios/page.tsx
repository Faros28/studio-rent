'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Plus, Edit, Trash2, Eye, Users } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { toast } from 'sonner'

interface Studio {
  id: string
  name: string
  description: string
  pricePerHour: number
  capacity: number
  photo?: string
  isActive: boolean
  createdAt: string
}

export default function AdminStudiosPage() {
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
      toast.error('Failed to load studios')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteStudio = async (studioId: string) => {
    if (!confirm('Are you sure you want to delete this studio?')) return

    try {
      const response = await fetch(`/api/studios/${studioId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        toast.success('Studio deleted successfully')
        fetchStudios()
      } else {
        const error = await response.json()
        toast.error(error.error || 'Failed to delete studio')
      }
    } catch (error) {
      console.error('Delete studio error:', error)
      toast.error('Failed to delete studio')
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Manage Studios</h1>
          <p className="text-gray-600">Add, edit, and manage your music studios</p>
        </div>
        <Button asChild>
          <Link href="/admin/studios/new">
            <Plus className="h-4 w-4 mr-2" />
            Add New Studio
          </Link>
        </Button>
      </div>

      {studios.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Studios Yet</h3>
            <p className="text-gray-600 mb-6">Get started by adding your first studio</p>
            <Button asChild>
              <Link href="/admin/studios/new">
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Studio
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {studios.map((studio) => (
            <Card key={studio.id} className="overflow-hidden">
              <div className="aspect-video bg-gradient-to-br from-primary/10 to-emerald-100 flex items-center justify-center">
                {studio.photo ? (
                  <img 
                    src={studio.photo} 
                    alt={studio.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center">
                    <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-2">
                      <Users className="h-8 w-8 text-primary" />
                    </div>
                    <p className="text-sm text-gray-600">No Image</p>
                  </div>
                )}
              </div>
              
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg">{studio.name}</CardTitle>
                  <Badge variant={studio.isActive ? "default" : "secondary"}>
                    {studio.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent className="pt-0">
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {studio.description}
                </p>
                
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Price per hour:</span>
                    <span className="font-medium">{formatPrice(studio.pricePerHour)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Capacity:</span>
                    <span className="font-medium">{studio.capacity} people</span>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" asChild className="flex-1">
                    <Link href={`/studios/${studio.id}`}>
                      <Eye className="h-4 w-4 mr-1" />
                      View
                    </Link>
                  </Button>
                  <Button size="sm" variant="outline" asChild className="flex-1">
                    <Link href={`/admin/studios/${studio.id}/edit`}>
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Link>
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleDeleteStudio(studio.id)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}