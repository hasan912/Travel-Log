import { Trip } from '@/types/trip'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Calendar, MapPin, Pencil, Trash2 } from 'lucide-react'
import { format } from 'date-fns'
import { CometCard } from "@/components/ui/comet-card"
import { motion } from 'framer-motion'
interface TripCardProps {
  trip: Trip
  onEdit: (trip: Trip) => void
  onDelete: (tripId: string) => void
}

export function TripCard({ trip, onEdit, onDelete }: TripCardProps) {
  return (
    <CometCard>
    <motion.div
      whileHover={{ scale: 1.02, y: -5 }}
      transition={{ duration: 0.2 }}
    >
    <Card className="group overflow-hidden transition-all hover:shadow-lg">
      <div className="relative h-48 overflow-hidden bg-muted">
        {trip.photos && trip.photos[0] ? (
          <img src={trip.photos[0] || "/placeholder.svg"} alt={trip.title} className="h-full w-full object-cover transition-transform group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <MapPin className="h-12 w-12 text-muted-foreground" />
          </div>
        )}
      </div>
      <CardContent className="p-4">
        <h3 className="text-lg font-semibold text-foreground mb-2">{trip.title}</h3>
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
          <MapPin className="h-4 w-4" />
          <span>{trip.destination}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
          <Calendar className="h-4 w-4" />
          <span>{format(new Date(trip.date), 'MMM dd, yyyy')}</span>
        </div>
        {trip.notes && <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{trip.notes}</p>}
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => onEdit(trip)} className="flex-1">
            <Pencil className="mr-2 h-4 w-4" />
            Edit
          </Button>
          <Button size="sm" variant="destructive" onClick={() => onDelete(trip.id)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
    </motion.div>
    </CometCard>
  )
}
