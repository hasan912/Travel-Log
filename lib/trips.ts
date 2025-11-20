import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  getDocs,
  orderBy,
  Timestamp,
} from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage'
import { db, storage } from './firebase'
import { Trip } from '@/types/trip'

export async function createTrip(userId: string, tripData: Omit<Trip, 'id' | 'createdBy' | 'createdAt'>) {
  const tripsRef = collection(db, 'trips')
  const docRef = await addDoc(tripsRef, {
    ...tripData,
    createdBy: userId,
    createdAt: Timestamp.now().toMillis(),
  })
  return docRef.id
}

export async function updateTrip(tripId: string, tripData: Partial<Trip>) {
  const tripRef = doc(db, 'trips', tripId)
  await updateDoc(tripRef, tripData)
}

export async function deleteTrip(tripId: string) {
  const tripRef = doc(db, 'trips', tripId)
  await deleteDoc(tripRef)
}

export async function getUserTrips(userId: string): Promise<Trip[]> {
  const tripsRef = collection(db, 'trips')
  const q = query(tripsRef, where('createdBy', '==', userId), orderBy('createdAt', 'desc'))
  const querySnapshot = await getDocs(q)

  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Trip[]
}

export async function uploadTripPhotos(files: File[]): Promise<string[]> {
  const uploadPromises = files.map(async (file) => {
    const storageRef = ref(storage, `trips/${Date.now()}_${file.name}`)
    await uploadBytes(storageRef, file)
    return getDownloadURL(storageRef)
  })

  return Promise.all(uploadPromises)
}

export async function deletePhoto(photoUrl: string) {
  try {
    const photoRef = ref(storage, photoUrl)
    await deleteObject(photoRef)
  } catch (error) {
    console.error('Error deleting photo:', error)
  }
}
