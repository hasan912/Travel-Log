'use client'

import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import { Trip } from '@/types/trip'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

// Fix for default marker icon
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

interface MapViewProps {
  trips: Trip[]
  height?: string
  selectedTripId?: string | null
}

function FitBounds({ trips }: { trips: Trip[] }) {
  const map = useMap()

  useEffect(() => {
    if (trips.length > 0) {
      const bounds = trips
        .filter((trip) => trip.coords.lat && trip.coords.lng)
        .map((trip) => [trip.coords.lat, trip.coords.lng] as [number, number])

      if (bounds.length > 0) {
        map.fitBounds(bounds, { padding: [50, 50] })
      }
    }
  }, [trips, map])

  return null
}

function ZoomToTrip({ selectedTripId, trips }: { selectedTripId: string | null; trips: Trip[] }) {
  const map = useMap()

  useEffect(() => {
    if (selectedTripId) {
      const trip = trips.find((t) => t.id === selectedTripId)
      if (trip && trip.coords.lat && trip.coords.lng) {
        map.flyTo([trip.coords.lat, trip.coords.lng], 12, {
          duration: 1.5,
        })
      }
    }
  }, [selectedTripId, trips, map])

  return null
}

export function MapView({ trips, height = '600px', selectedTripId = null }: MapViewProps) {
  const defaultCenter: [number, number] = [20, 0]
  const defaultZoom = 2

  return (
    <div style={{ height }} className="w-full rounded-lg overflow-hidden">
      <MapContainer
        center={defaultCenter}
        zoom={defaultZoom}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {trips.map((trip) => {
          if (trip.coords.lat && trip.coords.lng) {
            return (
              <Marker key={trip.id} position={[trip.coords.lat, trip.coords.lng]}>
                <Popup>
                  <div className="p-2">
                    <h3 className="font-semibold text-sm mb-1">{trip.title}</h3>
                    <p className="text-xs text-gray-600 mb-1">{trip.destination}</p>
                    <p className="text-xs text-gray-400">
                      {new Date(trip.date).toLocaleDateString()}
                    </p>
                  </div>
                </Popup>
              </Marker>
            )
          }
          return null
        })})

        <FitBounds trips={trips} />
        <ZoomToTrip selectedTripId={selectedTripId} trips={trips} />
      </MapContainer>
    </div>
  )
}
