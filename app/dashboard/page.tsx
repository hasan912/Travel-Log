'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/lib/auth-context'
import { getUserTrips } from '@/lib/trips'
import { Trip } from '@/types/trip'
import { deleteTrip } from '@/lib/trips'
import { useToast } from '@/hooks/use-toast'
import { MapView } from '@/components/map-view'
import { TripForm } from '@/components/trip-form'
import { ThemeToggle } from '@/components/theme-toggle'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Search } from 'lucide-react'
import { CometCard } from "@/components/ui/comet-card";
import { LoaderTwo } from "@/components/ui/loader";
import { motion } from 'framer-motion';
export default function DashboardPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [trips, setTrips] = useState<Trip[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editingTrip, setEditingTrip] = useState<Trip | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const loadTrips = async () => {
    if (!user) return
    setLoading(true)
    try {
      const userTrips = await getUserTrips(user.uid)
      setTrips(userTrips)
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load trips',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTrips()
  }, [user])

  const handleDelete = async (tripId: string) => {
    if (!confirm('Are you sure you want to delete this trip?')) return
    try {
      await deleteTrip(tripId)
      toast({ title: 'Trip deleted successfully' })
      loadTrips()
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete trip',
        variant: 'destructive',
      })
    }
  }

  const filteredTrips = trips.filter(
    (trip) =>
      trip.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trip.destination.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const recentTrips = [...filteredTrips].sort((a, b) => b.createdAt - a.createdAt).slice(0, 6)
  const galleryPhotos = trips.flatMap((trip) => trip.photos).slice(0, 3)

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="border-b border-border"
      >
        <div className="flex items-center justify-between px-8 py-4">
          <h1 className="text-3xl font-bold">My Trips</h1>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-primary text-primary-foreground">
                {user?.email?.[0].toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            <Button onClick={() => setFormOpen(true)}>Add Trip</Button>
          </div>
        </div>
      </motion.div>

      <div className="p-8">
        {loading ? (
          
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex items-center gap-2">
          <LoaderTwo/>
        </div>
      </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8"
          >
            {/* Left Column - Trips List */}
            <div>
              {/* Search Bar */}
              <div className="mb-6">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search trips"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 bg-card"
                  />
                </div>
              </div>

              {/* Trips List */}
<CometCard>
              <div className="space-y-4">
                {recentTrips.map((trip) => (
                  <Card
                    key={trip.id}
                    className="p-4 hover:bg-accent/50 transition-colors cursor-pointer"
                    onClick={() => {
                      setEditingTrip(trip)
                      setFormOpen(true)
                    }}
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-16 w-16 rounded-lg overflow-hidden bg-muted shrink-0">
                        {trip.photos && trip.photos[0] ? (
                          <img
                            src={trip.photos[0]}
                            alt={trip.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="h-full w-full bg-linear-to-br from-primary/20 to-primary/5" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-lg truncate">{trip.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          {new Date(trip.date).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </p>
                        <p className="text-sm text-muted-foreground truncate mt-1">
                          {trip.notes || trip.destination}
                        </p>
                      </div>
                    </div>
                  </Card>
                ))}

                {filteredTrips.length === 0 && (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">No trips found</p>
                    <Button onClick={() => setFormOpen(true)} className="mt-4">
                      Add Your First Trip
                    </Button>
                  </div>
                )}
              </div>
              </CometCard>
            </div>

            {/* Right Column - Map & Gallery */}
            <div className="space-y-8">
              {/* Map */}
              <div className="relative z-0">
                <div className="rounded-lg overflow-hidden border border-border">
                  <MapView
                    trips={trips.filter((t) => t.coords.lat && t.coords.lng)}
                    height="300px"
                  />
                </div>
              </div>

              {/* Gallery */}
              {galleryPhotos.length > 0 && (
                
                <div>
                  <h2 className="text-2xl font-semibold mb-4">Gallery</h2>
                  <div className="grid grid-cols-3 gap-4">
                    {galleryPhotos.map((photo, index) => (
                      
                      <div
                        key={index}
                        
                      >
                        <CometCard>
                          <div className="aspect-square rounded-lg overflow-hidden bg-muted">
                        <img
                          src={photo}
                          alt={`Gallery ${index + 1}`}
                          className="h-full w-full object-cover hover:scale-110 transition-transform duration-300"
                        />
                        </div>
                        </CometCard>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </div>

      <TripForm 
        trip={editingTrip} 
        open={formOpen} 
        onOpenChange={(open) => {
          setFormOpen(open)
          if (!open) setEditingTrip(null)
        }} 
        onSuccess={loadTrips} 
      />
    </div>
  )
}
