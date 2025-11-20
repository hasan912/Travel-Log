'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { MapPin, Calendar } from 'lucide-react'
import { Trip } from '@/types/trip'

interface MapSidebarProps {
  trips: Trip[]
  selectedTripId: string | null
  onTripSelect: (tripId: string) => void
}

export function MapSidebar({ trips, selectedTripId, onTripSelect }: MapSidebarProps) {
  return (
    <Card className="w-full md:w-80 md:shrink-0">
          <CardContent className="p-4">
            <h2 className="font-semibold mb-4 flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Trip Locations
            </h2>
            <ScrollArea className="h-[300px] md:h-[600px]">
              <div className="space-y-2 pr-4">
                {trips.map((trip) => (
                  <Button
                    key={trip.id}
                    variant={selectedTripId === trip.id ? 'default' : 'outline'}
                    className="w-full justify-start text-left h-auto py-3"
                    onClick={() => onTripSelect(trip.id)}
                  >
                    <div className="flex flex-col gap-1 w-full">
                      <span className="font-medium text-sm">{trip.title}</span>
                      <span className="text-xs opacity-70">{trip.destination}</span>
                      <span className="text-xs opacity-50 flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(trip.date).toLocaleDateString()}
                      </span>
                    </div>
                  </Button>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
  )
}
