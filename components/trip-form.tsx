'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Trip } from '@/types/trip'
import { createTrip, updateTrip, uploadTripPhotos } from '@/lib/trips'
import { useAuth } from '@/lib/auth-context'
import { useToast } from '@/hooks/use-toast'
import { X } from 'lucide-react'

interface TripFormProps {
  trip?: Trip | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function TripForm({ trip, open, onOpenChange, onSuccess }: TripFormProps) {
  const { user } = useAuth()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    destination: '',
    date: '',
    notes: '',
    lat: '',
    lng: '',
  })
  const [files, setFiles] = useState<File[]>([])
  const [existingPhotos, setExistingPhotos] = useState<string[]>([])
  const [loadingLocation, setLoadingLocation] = useState(false)

  const getCurrentLocation = () => {
    setLoadingLocation(true)
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData({
            ...formData,
            lat: position.coords.latitude.toString(),
            lng: position.coords.longitude.toString(),
          })
          setLoadingLocation(false)
          toast({ title: 'Location detected successfully' })
        },
        (error) => {
          console.error('Geolocation error:', error)
          setLoadingLocation(false)
          toast({
            title: 'Location access denied',
            description: 'Please enter coordinates manually or allow location access',
            variant: 'destructive',
          })
        }
      )
    } else {
      setLoadingLocation(false)
      toast({
        title: 'Geolocation not supported',
        description: 'Please enter coordinates manually',
        variant: 'destructive',
      })
    }
  }

  useEffect(() => {
    if (trip) {
      setFormData({
        title: trip.title,
        destination: trip.destination,
        date: trip.date,
        notes: trip.notes,
        lat: trip.coords.lat.toString(),
        lng: trip.coords.lng.toString(),
      })
      setExistingPhotos(trip.photos || [])
    } else {
      setFormData({
        title: '',
        destination: '',
        date: '',
        notes: '',
        lat: '',
        lng: '',
      })
      setExistingPhotos([])
    }
    setFiles([])
  }, [trip, open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setLoading(true)
    try {
      console.log('Starting trip save process...')
      let photoUrls = [...existingPhotos]

      // Convert images to base64 for storage-free solution
      if (files.length > 0) {
        console.log('Converting photos to base64...', files.length)
        const base64Photos = await Promise.all(
          files.map((file) => {
            return new Promise<string>((resolve, reject) => {
              const reader = new FileReader()
              reader.onloadend = () => resolve(reader.result as string)
              reader.onerror = reject
              reader.readAsDataURL(file)
            })
          })
        )
        console.log('Photos converted:', base64Photos.length)
        photoUrls = [...photoUrls, ...base64Photos]
      }

      const tripData = {
        title: formData.title,
        destination: formData.destination,
        date: formData.date,
        notes: formData.notes,
        coords: {
          lat: parseFloat(formData.lat) || 0,
          lng: parseFloat(formData.lng) || 0,
        },
        photos: photoUrls,
      }

      console.log('Saving trip data:', tripData)

      if (trip) {
        await updateTrip(trip.id, tripData)
        console.log('Trip updated successfully')
        toast({ title: 'Trip updated successfully' })
      } else {
        const tripId = await createTrip(user.uid, tripData)
        console.log('Trip created successfully with ID:', tripId)
        toast({ title: 'Trip created successfully' })
      }

      onSuccess()
      onOpenChange(false)
    } catch (error) {
      console.error('Error saving trip:', error)
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to save trip',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{trip ? 'Edit Trip' : 'Add New Trip'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Trip Title</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Summer Vacation"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="destination">Destination</Label>
            <Input
              id="destination"
              value={formData.destination}
              onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
              placeholder="Paris, France"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Location Coordinates</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={getCurrentLocation}
                disabled={loadingLocation}
              >
                {loadingLocation ? 'Detecting...' : '📍 Use Current Location'}
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="lat">Latitude</Label>
                <Input
                  id="lat"
                  type="number"
                  step="any"
                  value={formData.lat}
                  onChange={(e) => setFormData({ ...formData, lat: e.target.value })}
                  placeholder="48.8566"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lng">Longitude</Label>
                <Input
                  id="lng"
                  type="number"
                  step="any"
                  value={formData.lng}
                  onChange={(e) => setFormData({ ...formData, lng: e.target.value })}
                  placeholder="2.3522"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Describe your trip..."
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="photos">Photos</Label>
            <Input
              id="photos"
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setFiles(Array.from(e.target.files || []))}
            />
            <p className="text-xs text-muted-foreground">Max 3 photos recommended (stored as base64)</p>
            {files.length > 0 && (
              <p className="text-sm text-muted-foreground">{files.length} file(s) selected</p>
            )}
            {existingPhotos.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {existingPhotos.map((photo, index) => (
                  <div key={index} className="relative">
                    <img src={photo || "/placeholder.svg"} alt="" className="h-20 w-20 rounded object-cover" />
                    <button
                      type="button"
                      onClick={() => setExistingPhotos(existingPhotos.filter((_, i) => i !== index))}
                      className="absolute -right-2 -top-2 rounded-full bg-destructive p-1 text-destructive-foreground"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : trip ? 'Update Trip' : 'Create Trip'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
