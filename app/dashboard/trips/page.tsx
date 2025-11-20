'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/lib/auth-context'
import { getUserTrips } from '@/lib/trips'
import { Trip } from '@/types/trip'
import { TripCard } from '@/components/trip-card'
import { TripForm } from '@/components/trip-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Plus, Search } from 'lucide-react'
import { deleteTrip } from '@/lib/trips'
import { useToast } from '@/hooks/use-toast'
import { LoaderTwo } from '@/components/ui/loader'
import { motion } from 'framer-motion'

export default function TripsPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [trips, setTrips] = useState<Trip[]>([])
  const [filteredTrips, setFilteredTrips] = useState<Trip[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingTrip, setEditingTrip] = useState<Trip | null>(null)

  const loadTrips = async () => {
    if (!user) return
    setLoading(true)
    try {
      console.log('Loading trips for user:', user.uid)
      const userTrips = await getUserTrips(user.uid)
      console.log('Trips loaded:', userTrips)
      setTrips(userTrips)
      setFilteredTrips(userTrips)
    } catch (error) {
      console.error('Error loading trips:', error)
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to load trips',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTrips()
  }, [user])

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredTrips(trips)
    } else {
      const filtered = trips.filter(
        (trip) =>
          trip.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          trip.destination.toLowerCase().includes(searchQuery.toLowerCase()) ||
          trip.notes.toLowerCase().includes(searchQuery.toLowerCase())
      )
      setFilteredTrips(filtered)
    }
  }, [searchQuery, trips])

  const handleEdit = (trip: Trip) => {
    setEditingTrip(trip)
    setFormOpen(true)
  }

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

  const handleAddNew = () => {
    setEditingTrip(null)
    setFormOpen(true)
  }

  return (
    <div className="p-8">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8 flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-foreground">My Trips</h1>
          <p className="text-muted-foreground">Search and manage your travel collection</p>
        </div>
        <Button onClick={handleAddNew}>
          <Plus className="mr-2 h-4 w-4" />
          Add Trip
        </Button>
      </motion.div>

      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search trips..."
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
      ) : filteredTrips.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <p className="text-lg text-muted-foreground mb-4">
            {searchQuery ? 'No trips found matching your search' : 'No trips yet'}
          </p>
          {!searchQuery && (
            <Button onClick={handleAddNew}>
              <Plus className="mr-2 h-4 w-4" />
              Create Your First Trip
            </Button>
          )}
        </div>
      ) : (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {filteredTrips.map((trip, index) => (
            <motion.div
              key={trip.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <TripCard trip={trip} onEdit={handleEdit} onDelete={handleDelete} />
            </motion.div>
          ))}
        </motion.div>
      )}

      <TripForm trip={editingTrip} open={formOpen} onOpenChange={setFormOpen} onSuccess={loadTrips} />
    </div>
  )
}
