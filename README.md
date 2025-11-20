# TravelLog - Personal Travel Journal & Map Tracker

A full-stack Next.js application that lets users record trips, upload photos, and visualize visited locations on an interactive map.

## Features

- **Authentication**: Email/password and Google sign-in with Firebase Auth
- **Trip Management**: Create, edit, and delete trips with photos
- **Interactive Map**: Visualize all your trips on Google Maps with clickable markers
- **Photo Gallery**: Browse all your travel photos in one place
- **Search & Filter**: Find trips by destination, title, or notes
- **Protected Routes**: Secure dashboard accessible only to authenticated users

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Authentication**: Firebase Authentication
- **Database**: Firebase Firestore
- **Storage**: Firebase Storage
- **Maps**: Google Maps JavaScript API
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui

## Prerequisites

Before you begin, ensure you have:

1. Node.js 18+ installed
2. A Firebase project created
3. A Google Maps API key with Maps JavaScript API enabled

## Setup Instructions

### 1. Clone and Install

\`\`\`bash
npm install
\`\`\`

### 2. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or use an existing one
3. Enable **Authentication** with Email/Password and Google providers
4. Create a **Firestore Database** (start in test mode for development)
5. Enable **Storage** for file uploads
6. Go to Project Settings > General and copy your Firebase configuration

### 3. Google Maps Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable **Maps JavaScript API**
4. Create an API key under **Credentials**
5. Restrict the API key to your domain (optional but recommended)

### 4. Environment Variables

Create a `.env.local` file in the root directory:

\`\`\`env
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Google Maps API Key
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
\`\`\`

### 5. Run Locally

\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment to Vercel

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add all environment variables in Vercel project settings
4. Deploy!

\`\`\`bash
# Or use Vercel CLI
npm install -g vercel
vercel
\`\`\`

## Firestore Data Structure

### Trips Collection

\`\`\`typescript
{
  id: string (auto-generated)
  title: string
  destination: string
  date: string (ISO format)
  notes: string
  photos: string[] (Firebase Storage URLs)
  coords: {
    lat: number
    lng: number
  }
  createdBy: string (user uid)
  createdAt: number (timestamp)
}
\`\`\`

## Acceptance Criteria

### Manual Testing Checklist

1. **Authentication**
   - [ ] Sign up with email and password
   - [ ] Sign in with email and password
   - [ ] Sign in with Google
   - [ ] Sign out successfully
   - [ ] Redirect to login when accessing protected routes while logged out

2. **Trip Management**
   - [ ] Create a new trip with title, destination, date, and notes
   - [ ] Upload photos when creating a trip
   - [ ] Edit an existing trip
   - [ ] Delete a trip (with confirmation)
   - [ ] View all trips in dashboard

3. **Map View**
   - [ ] See all trips with coordinates displayed on the map
   - [ ] Click on a marker to see trip details in an info window
   - [ ] Map automatically fits bounds to show all markers

4. **Gallery**
   - [ ] View all uploaded photos from all trips
   - [ ] Click on a photo to see it in full size
   - [ ] See trip information when viewing a photo

5. **Search Functionality**
   - [ ] Search trips by destination name
   - [ ] Search trips by title
   - [ ] See filtered results update in real-time

6. **Responsive Design**
   - [ ] App works on mobile devices
   - [ ] Sidebar navigation is accessible
   - [ ] Forms are usable on small screens

## Project Structure

\`\`\`
travelog/
├── app/
│   ├── dashboard/
│   │   ├── gallery/
│   │   ├── map/
│   │   ├── trips/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── login/
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── ui/           # shadcn/ui components
│   ├── auth-form.tsx
│   ├── map-view.tsx
│   ├── protected-route.tsx
│   ├── sidebar.tsx
│   ├── trip-card.tsx
│   └── trip-form.tsx
├── lib/
│   ├── auth-context.tsx
│   ├── firebase.ts
│   ├── trips.ts
│   └── utils.ts
├── types/
│   └── trip.ts
└── package.json
\`\`\`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## Security Notes

- Never commit `.env.local` to version control
- In production, configure Firebase Security Rules for Firestore and Storage
- Restrict Google Maps API key to your domain
- Set up proper Firebase Authentication rules

## Sample Firestore Security Rules

\`\`\`javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /trips/{tripId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.createdBy;
      allow create: if request.auth != null;
    }
  }
}
\`\`\`

## Sample Storage Security Rules

\`\`\`javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /trips/{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
\`\`\`

## Support

For issues or questions:
- Check Firebase documentation
- Check Google Maps API documentation
- Review Next.js documentation
- Open an issue in the repository

## License

MIT License - feel free to use this project for learning or production!
