'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { toast } from 'sonner'

export default function NewStudioPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    pricePerHour: '',
    capacity: '',
    photo: '',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('/api/studios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          pricePerHour: parseInt(formData.pricePerHour),
          capacity: parseInt(formData.capacity),
          photo: formData.photo || undefined,
        }),
      })

      if (response.ok) {
        toast.success('Studio created successfully!')
        router.push('/admin/studios')
      } else {
        const error = await response.json()
        toast.error(error.error || 'Failed to create studio')
      }
    } catch (error) {
      console.error('Create studio error:', error)
      toast.error('Failed to create studio')
    } finally {
      setLoading(false)
    }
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
          <CardTitle>Add New Studio</CardTitle>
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

            <div className="flex gap-4">
              <Button type="submit" disabled={loading} className="flex-1">
                {loading && <LoadingSpinner size="sm" className="mr-2" />}
                Create Studio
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