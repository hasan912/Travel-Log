'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/lib/auth-context'
import { getUserTrips } from '@/lib/trips'
import { Trip } from '@/types/trip'
import { MapView } from '@/components/map-view'
import { MapSidebar } from '@/components/map-sidebar'
import { useToast } from '@/hooks/use-toast'
import { LoaderTwo } from '@/components/ui/loader'
import { motion } from 'framer-motion'

export default function MapPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [trips, setTrips] = useState<Trip[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTripId, setSelectedTripId] = useState<string | null>(null)

  useEffect(() => {
    const loadTrips = async () => {
      if (!user) return
      setLoading(true)
      try {
        const userTrips = await getUserTrips(user.uid)
        setTrips(userTrips.filter((trip) => trip.coords.lat && trip.coords.lng))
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

    loadTrips()
  }, [user])

  return (
    <div className="p-4 md:p-8">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-4 md:mb-8"
      >
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">Trip Map</h1>
        <p className="text-sm md:text-base text-muted-foreground">Click on trip locations to zoom in</p>
      </motion.div>

      {loading ? (
        <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex items-center gap-2">
          <LoaderTwo/>
        </div>
      </div>
      ) : trips.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-card p-12 text-center">
          <p className="text-lg text-muted-foreground">No trips with location data yet</p>
          <p className="text-sm text-muted-foreground mt-2">Add coordinates to your trips to see them on the map</p>
        </div>
      ) : (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex flex-col md:flex-row gap-4 md:gap-6"
        >
          <MapSidebar
            trips={trips}
            selectedTripId={selectedTripId}
            onTripSelect={setSelectedTripId}
          />
          <div className="flex-1 w-full">
            <MapView trips={trips} selectedTripId={selectedTripId} />
          </div>
        </motion.div>
      )}
    </div>
  )
}
