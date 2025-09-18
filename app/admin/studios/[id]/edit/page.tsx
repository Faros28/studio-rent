'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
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
}

export default function EditStudioPage() {
  const params = useParams()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [studio, setStudio] = useState<Studio | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    pricePerHour: '',
    capacity: '',
    photo: '',
    isActive: true,
  })

  useEffect(() => {
    fetchStudio()
  }, [params.id])

  const fetchStudio = async () => {
    try {
      const response = await fetch(`/api/studios/${params.id}`)
      if (response.ok) {
        const data = await response.json()
        setStudio(data.studio)
        setFormData({
          name: data.studio.name,
          description: data.studio.description,
          pricePerHour: data.studio.pricePerHour.toString(),
          capacity: data.studio.capacity.toString(),
          photo: data.studio.photo || '',
          isActive: data.studio.isActive,
        })
      } else {
        toast.error('Studio not found')
        router.push('/admin/studios')
      }
    } catch (error) {
      console.error('Failed to fetch studio:', error)
      toast.error('Failed to load studio')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const handleSwitchChange = (checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      isActive: checked
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const response = await fetch(`/api/studios/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          pricePerHour: parseInt(formData.pricePerHour),
          capacity: parseInt(formData.capacity),
          photo: formData.photo || undefined,
        }),
      })

      if (response.ok) {
        toast.success('Studio updated successfully!')
        router.push('/admin/studios')
      } else {
        const error = await response.json()
        toast.error(error.error || 'Failed to update studio')
      }
    } catch (error) {
      console.error('Update studio error:', error)
      toast.error('Failed to update studio')
    } finally {
      setSaving(false)
    }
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
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Button
        variant="ghost"
        onClick={() => router.back()}
        className="mb-6"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Studios
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Edit Studio: {studio.name}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="name">Studio Name *</Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="Enter studio name"
              />
            </div>

            <div>
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                placeholder="Describe your studio..."
                rows={4}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="pricePerHour">Price per Hour (IDR) *</Label>
                <Input
                  id="pricePerHour"
                  name="pricePerHour"
                  type="number"
                  value={formData.pricePerHour}
                  onChange={handleChange}
                  required
                  min="1000"
                  placeholder="50000"
                />
              </div>
              <div>
                <Label htmlFor="capacity">Capacity (people) *</Label>
                <Input
                  id="capacity"
                  name="capacity"
                  type="number"
                  value={formData.capacity}
                  onChange={handleChange}
                  required
                  min="1"
                  placeholder="10"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="photo">Photo URL (Optional)</Label>
              <Input
                id="photo"
                name="photo"
                type="url"
                value={formData.photo}
                onChange={handleChange}
                placeholder="https://example.com/studio-photo.jpg"
              />
              <p className="text-sm text-gray-500 mt-1">
                Enter a URL to a photo of your studio
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="isActive"
                checked={formData.isActive}
                onCheckedChange={handleSwitchChange}
              />
              <Label htmlFor="isActive">Studio is active</Label>
            </div>

            <div className="flex gap-4">
              <Button type="submit" disabled={saving} className="flex-1">
                {saving && <LoadingSpinner size="sm" className="mr-2" />}
                Update Studio
              </Button>
              <Button type="button" variant="outline" onClick={() => router.back()}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}