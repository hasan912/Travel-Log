export interface Trip {
  id: string
  title: string
  destination: string
  date: string
  notes: string
  photos: string[]
  coords: {
    lat: number
    lng: number
  }
  createdBy: string
  createdAt: number
}
