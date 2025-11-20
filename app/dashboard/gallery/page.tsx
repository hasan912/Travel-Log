'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/lib/auth-context'
import { getUserTrips } from '@/lib/trips'
import { Trip } from '@/types/trip'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Search, Download, X, MapPin, Calendar } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { LoaderTwo } from '@/components/ui/loader'
import { CometCard } from '@/components/ui/comet-card'
import { motion, AnimatePresence } from 'framer-motion'

export default function GalleryPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [trips, setTrips] = useState<Trip[]>([])
  const [photos, setPhotos] = useState<Array<{ url: string; trip: Trip }>>([])
  const [filteredPhotos, setFilteredPhotos] = useState<Array<{ url: string; trip: Trip }>>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedPhoto, setSelectedPhoto] = useState<{ url: string; trip: Trip } | null>(null)

  const handleDownload = async (url: string, filename: string) => {
    try {
      const response = await fetch(url)
      const blob = await response.blob()
      const blobUrl = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = blobUrl
      link.download = `${filename}.jpg`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(blobUrl)
      toast({ title: 'Photo downloaded successfully!' })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to download photo',
        variant: 'destructive',
      })
    }
  }

  useEffect(() => {
    const loadTrips = async () => {
      if (!user) return
      setLoading(true)
      try {
        const userTrips = await getUserTrips(user.uid)
        setTrips(userTrips)

        // Extract all photos with trip info
        const allPhotos: Array<{ url: string; trip: Trip }> = []
        userTrips.forEach((trip) => {
          trip.photos.forEach((photoUrl) => {
            allPhotos.push({ url: photoUrl, trip })
          })
        })
        setPhotos(allPhotos)
        setFilteredPhotos(allPhotos)
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to load photos',
          variant: 'destructive',
        })
      } finally {
        setLoading(false)
      }
    }

    loadTrips()
  }, [user])

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredPhotos(photos)
    } else {
      const filtered = photos.filter(
        (photo) =>
          photo.trip.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          photo.trip.destination.toLowerCase().includes(searchQuery.toLowerCase())
      )
      setFilteredPhotos(filtered)
    }
  }, [searchQuery, photos])

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Gallery</h1>
        <p className="text-muted-foreground">Browse all your travel photos</p>
      </div>

      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by trip or destination..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex items-center gap-2">
          <LoaderTwo/>
        </div>
      </div>
      ) : filteredPhotos.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <p className="text-lg text-muted-foreground">
            {searchQuery ? 'No photos found matching your search' : 'No photos yet'}
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            {!searchQuery && 'Upload photos to your trips to see them here'}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filteredPhotos.map((photo, index) => (
            <CometCard key={index}>
              <div
                className="group relative aspect-square cursor-pointer overflow-hidden rounded-lg bg-muted transition-transform hover:scale-105"
                onClick={() => setSelectedPhoto(photo)}
              >
                <img
                  src={photo.url || "/placeholder.svg"}
                  alt={photo.trip.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent opacity-0 transition-opacity group-hover:opacity-100">
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <p className="text-sm font-medium text-white">{photo.trip.title}</p>
                    <p className="text-xs text-white/80">{photo.trip.destination}</p>
                  </div>
                </div>
              </div>
            </CometCard>
          ))}
        </div>
      )}

      {selectedPhoto && (
        <Dialog open={!!selectedPhoto} onOpenChange={() => setSelectedPhoto(null)}>
          <DialogContent className="max-w-5xl p-0 overflow-hidden border-0 bg-transparent">
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="relative"
              >
                {/* Close Button */}
                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  onClick={() => setSelectedPhoto(null)}
                  className="absolute top-4 right-4 z-50 rounded-full bg-black/50 p-2 text-white backdrop-blur-sm transition-all hover:bg-black/70"
                >
                  <X className="h-5 w-5" />
                </motion.button>

                {/* Download Button */}
                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  onClick={() => handleDownload(selectedPhoto.url, selectedPhoto.trip.title)}
                  className="absolute top-4 right-16 z-50 rounded-full bg-black/50 p-2 text-white backdrop-blur-sm transition-all hover:bg-black/70"
                >
                  <Download className="h-5 w-5" />
                </motion.button>

                {/* Image Container */}
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className="relative overflow-hidden rounded-2xl bg-card shadow-2xl"
                >
                  <div className="relative">
                    <img
                      src={selectedPhoto.url || "/placeholder.svg"}
                      alt={selectedPhoto.trip.title}
                      className="w-full h-auto max-h-[70vh] object-contain"
                    />
                    
                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                  </div>

                  {/* Info Section */}
                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="relative bg-card/95 backdrop-blur-lg p-6 border-t border-border"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold text-foreground mb-2">
                          {selectedPhoto.trip.title}
                        </h3>
                        
                        <div className="flex flex-col gap-2 text-sm text-muted-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4" />
                            <span>{selectedPhoto.trip.destination}</span>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            <span>
                              {new Date(selectedPhoto.trip.date).toLocaleDateString('en-US', {
                                month: 'long',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </span>
                          </div>
                        </div>

                        {selectedPhoto.trip.notes && (
                          <p className="mt-3 text-sm text-muted-foreground line-clamp-2">
                            {selectedPhoto.trip.notes}
                          </p>
                        )}
                      </div>

                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => handleDownload(selectedPhoto.url, selectedPhoto.trip.title)}
                        className="ml-4"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </Button>
                    </div>
                  </motion.div>
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
