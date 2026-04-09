# Super: Ride-Sharing Platform - Architecture Documentation

## Project Overview

**Super** is a comprehensive ride-sharing platform that connects riders with drivers in real-time. The application features user authentication with role-based access, real-time ride matching, Google Maps integration, and secure payment processing via Stripe.

---

## Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 19 + TypeScript | UI components and user interactions |
| **Styling** | Tailwind CSS 4 | Responsive design and theming |
| **Backend** | Node.js + Express 4 | REST API and server logic |
| **API Framework** | tRPC 11 | End-to-end type-safe API |
| **Real-time** | Socket.io | Real-time ride matching and status updates |
| **Database** | MySQL/TiDB | Data persistence with Drizzle ORM |
| **Maps** | Google Maps API | Location services and route visualization |
| **Payments** | Stripe API | Secure payment processing |
| **Authentication** | Manus OAuth | User authentication and session management |

---

## Database Schema

### Core Tables

#### `users` Table
Stores user profile information with role-based access control.

```
id (int, PK, auto-increment)
openId (varchar, unique) - Manus OAuth identifier
name (text)
email (varchar)
phone (varchar) - Contact number
role (enum: 'rider', 'driver', 'admin')
profilePicture (text) - URL to profile image
createdAt (timestamp)
updatedAt (timestamp)
lastSignedIn (timestamp)
```

#### `drivers` Table
Extended profile for driver-specific information.

```
id (int, PK, auto-increment)
userId (int, FK → users.id)
licenseNumber (varchar, unique)
licenseExpiry (date)
vehicleType (varchar) - sedan, suv, xl, etc.
vehicleMake (varchar)
vehicleModel (varchar)
vehicleYear (int)
licensePlate (varchar)
insuranceProvider (varchar)
insuranceExpiry (date)
isVerified (boolean)
isActive (boolean) - availability toggle
currentLatitude (float)
currentLongitude (float)
lastLocationUpdate (timestamp)
totalRides (int)
averageRating (float)
createdAt (timestamp)
updatedAt (timestamp)
```

#### `riders` Table
Extended profile for rider-specific information.

```
id (int, PK, auto-increment)
userId (int, FK → users.id)
emergencyContact (varchar)
emergencyPhone (varchar)
preferredPaymentMethod (varchar)
homeAddress (text)
workAddress (text)
totalRides (int)
averageRating (float)
createdAt (timestamp)
updatedAt (timestamp)
```

#### `rides` Table
Core ride request and completion records.

```
id (int, PK, auto-increment)
riderId (int, FK → riders.id)
driverId (int, FK → drivers.id, nullable)
pickupLatitude (float)
pickupLongitude (float)
pickupAddress (text)
dropoffLatitude (float)
dropoffLongitude (float)
dropoffAddress (text)
status (enum: 'requested', 'accepted', 'arrived', 'in_progress', 'completed', 'cancelled')
estimatedDistance (float) - in kilometers
estimatedDuration (int) - in minutes
actualDistance (float)
actualDuration (int)
baseFare (decimal)
distanceFare (decimal)
timeFare (decimal)
surgePricing (decimal)
totalFare (decimal)
paymentMethod (varchar)
paymentStatus (enum: 'pending', 'completed', 'failed', 'refunded')
stripePaymentIntentId (varchar)
riderRating (int) - 1-5 stars
riderReview (text)
driverRating (int) - 1-5 stars
driverReview (text)
requestedAt (timestamp)
acceptedAt (timestamp, nullable)
arrivedAt (timestamp, nullable)
startedAt (timestamp, nullable)
completedAt (timestamp, nullable)
cancelledAt (timestamp, nullable)
createdAt (timestamp)
updatedAt (timestamp)
```

#### `rideRequests` Table
Tracks ride requests sent to drivers for matching.

```
id (int, PK, auto-increment)
rideId (int, FK → rides.id)
driverId (int, FK → drivers.id)
status (enum: 'sent', 'accepted', 'rejected', 'expired')
sentAt (timestamp)
respondedAt (timestamp, nullable)
expiresAt (timestamp)
createdAt (timestamp)
```

#### `payments` Table
Detailed payment transaction records.

```
id (int, PK, auto-increment)
rideId (int, FK → rides.id)
userId (int, FK → users.id)
amount (decimal)
currency (varchar)
paymentMethod (varchar)
stripePaymentIntentId (varchar, unique)
stripeChargeId (varchar)
status (enum: 'pending', 'succeeded', 'failed', 'refunded')
failureReason (text, nullable)
processedAt (timestamp, nullable)
createdAt (timestamp)
updatedAt (timestamp)
```

#### `notifications` Table
Stores ride status notifications.

```
id (int, PK, auto-increment)
userId (int, FK → users.id)
rideId (int, FK → rides.id, nullable)
type (varchar) - ride_requested, ride_accepted, driver_arrived, ride_started, ride_completed, payment_failed
title (text)
message (text)
isRead (boolean)
readAt (timestamp, nullable)
createdAt (timestamp)
```

#### `earnings` Table
Tracks driver earnings and payouts.

```
id (int, PK, auto-increment)
driverId (int, FK → drivers.id)
rideId (int, FK → rides.id)
grossEarnings (decimal)
platformFee (decimal)
netEarnings (decimal)
payoutStatus (enum: 'pending', 'processed', 'failed')
payoutDate (timestamp, nullable)
createdAt (timestamp)
```

---

## File Structure

```
super-app/
├── client/                          # React frontend
│   ├── public/
│   │   ├── favicon.ico
│   │   ├── robots.txt
│   │   └── manifest.json
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.tsx             # Landing page
│   │   │   ├── Auth.tsx             # Login/signup
│   │   │   ├── RiderDashboard.tsx   # Rider main interface
│   │   │   ├── RideRequest.tsx      # Request ride form
│   │   │   ├── RideTracking.tsx     # Real-time ride tracking
│   │   │   ├── RideHistory.tsx      # Past rides and receipts
│   │   │   ├── DriverDashboard.tsx  # Driver main interface
│   │   │   ├── DriverAcceptance.tsx # Accept/reject rides
│   │   │   ├── DriverNavigation.tsx # Navigation during ride
│   │   │   ├── EarningsDashboard.tsx # Driver earnings
│   │   │   ├── Profile.tsx          # User profile management
│   │   │   ├── Settings.tsx         # App settings
│   │   │   └── NotFound.tsx         # 404 page
│   │   ├── components/
│   │   │   ├── Map.tsx              # Google Maps wrapper
│   │   │   ├── RideCard.tsx         # Ride display component
│   │   │   ├── DriverCard.tsx       # Driver info card
│   │   │   ├── RideStatusBadge.tsx  # Status indicator
│   │   │   ├── PaymentForm.tsx      # Stripe payment UI
│   │   │   ├── NotificationCenter.tsx # Notifications
│   │   │   ├── DashboardLayout.tsx  # Sidebar layout
│   │   │   └── ui/                  # shadcn/ui components
│   │   ├── contexts/
│   │   │   ├── ThemeContext.tsx
│   │   │   └── SocketContext.tsx    # Socket.io context
│   │   ├── hooks/
│   │   │   ├── useAuth.ts           # Auth state
│   │   │   ├── useSocket.ts         # Socket.io hook
│   │   │   ├── useLocation.ts       # Geolocation
│   │   │   └── useRideTracking.ts   # Real-time tracking
│   │   ├── lib/
│   │   │   ├── trpc.ts              # tRPC client
│   │   │   ├── mapUtils.ts          # Map helpers
│   │   │   └── fareCalculation.ts   # Fare logic
│   │   ├── _core/
│   │   │   └── hooks/
│   │   │       └── useAuth.ts       # Auth hook
│   │   ├── App.tsx                  # Main router
│   │   ├── main.tsx                 # Entry point
│   │   └── index.css                # Global styles
│   ├── index.html
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── server/                          # Node.js backend
│   ├── routers.ts                   # tRPC procedures
│   ├── db.ts                        # Database queries
│   ├── socket.ts                    # Socket.io handlers
│   ├── services/
│   │   ├── rideService.ts           # Ride logic
│   │   ├── matchingService.ts       # Driver matching
│   │   ├── paymentService.ts        # Stripe integration
│   │   ├── notificationService.ts   # Notifications
│   │   ├── mapService.ts            # Maps API calls
│   │   └── earningsService.ts       # Driver earnings
│   ├── _core/
│   │   ├── index.ts                 # Server entry
│   │   ├── context.ts               # tRPC context
│   │   ├── trpc.ts                  # tRPC setup
│   │   ├── env.ts                   # Environment vars
│   │   ├── cookies.ts               # Session handling
│   │   ├── oauth.ts                 # OAuth flow
│   │   ├── llm.ts                   # LLM integration
│   │   ├── voiceTranscription.ts    # Voice API
│   │   ├── imageGeneration.ts       # Image API
│   │   ├── map.ts                   # Maps proxy
│   │   ├── notification.ts          # Notifications
│   │   └── systemRouter.ts          # System procedures
│   └── tests/
│       ├── auth.logout.test.ts
│       ├── rideService.test.ts
│       └── paymentService.test.ts
│
├── drizzle/                         # Database migrations
│   ├── schema.ts                    # Table definitions
│   └── migrations/
│
├── shared/                          # Shared types & constants
│   ├── const.ts                     # Constants
│   └── types.ts                     # Shared types
│
├── storage/                         # S3 helpers
│   └── index.ts
│
├── ARCHITECTURE.md                  # This file
├── README.md                        # Project README
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── postcss.config.ts
├── drizzle.config.ts
├── vite.config.ts
└── .env.example
```

---

## API Endpoints (tRPC Procedures)

### Authentication
- `auth.me` - Get current user
- `auth.logout` - Logout user
- `auth.updateProfile` - Update user profile

### Rider Operations
- `rider.requestRide` - Create new ride request
- `rider.cancelRide` - Cancel active ride
- `rider.getRideHistory` - Get past rides
- `rider.getRideDetails` - Get specific ride info
- `rider.rateDriver` - Rate completed ride
- `rider.getActiveRide` - Get current ride

### Driver Operations
- `driver.toggleAvailability` - Set online/offline
- `driver.acceptRide` - Accept ride request
- `driver.rejectRide` - Reject ride request
- `driver.updateRideStatus` - Update ride progress
- `driver.getRideHistory` - Get completed rides
- `driver.getEarnings` - Get earnings dashboard
- `driver.getAvailableRides` - Get nearby requests

### Ride Management
- `ride.getNearbyDrivers` - Get drivers near pickup
- `ride.calculateFare` - Estimate ride cost
- `ride.getRideDetails` - Get ride information
- `ride.completeRide` - Mark ride as complete

### Payments
- `payment.createPaymentIntent` - Stripe payment setup
- `payment.confirmPayment` - Process payment
- `payment.getPaymentHistory` - Payment records

### Notifications
- `notification.getNotifications` - Get user notifications
- `notification.markAsRead` - Mark notification read

---

## Real-time Events (Socket.io)

### Rider Events
- `rideRequested` - Ride request sent to drivers
- `rideAccepted` - Driver accepted ride
- `driverArrived` - Driver at pickup location
- `rideStarted` - Ride in progress
- `rideCompleted` - Ride finished
- `rideCancelled` - Ride cancelled

### Driver Events
- `newRideRequest` - New ride available
- `rideAccepted` - Ride accepted by driver
- `rideRejected` - Ride rejected by driver
- `updateLocation` - Driver location update
- `rideStatus` - Ride status change

### Shared Events
- `notification` - Generic notification
- `error` - Error message

---

## Key Features Implementation

### 1. Real-time Ride Matching
- Drivers broadcast their location every 10 seconds
- System calculates distance to active ride requests
- Matches drivers within 5km radius
- Sends requests to top 3 closest drivers
- 30-second timeout for driver response

### 2. Fare Calculation
```
Base Fare: $2.50
Distance Rate: $1.50 per km
Time Rate: $0.35 per minute
Surge Multiplier: 1.0x - 3.0x based on demand
Total = (Base + Distance + Time) × Surge
```

### 3. Payment Processing
- Stripe Payment Intents for secure transactions
- Automatic charge on ride completion
- Refund handling for cancellations
- Receipt generation and email delivery

### 4. Location Tracking
- Real-time GPS updates from driver
- Route visualization using Google Directions API
- ETA calculation and updates
- Pickup/dropoff address geocoding

### 5. Notifications
- In-app toast notifications
- Database notification history
- Email notifications for important events
- Push notifications (future enhancement)

---

## Authentication Flow

1. User clicks "Sign In" → redirected to Manus OAuth portal
2. User authenticates with credentials
3. OAuth callback returns to `/api/oauth/callback`
4. Session cookie created with JWT
5. User redirected to app with authenticated session
6. Frontend reads auth state via `trpc.auth.me`

---

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Manus Platform                       │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌──────────────────┐          ┌──────────────────┐   │
│  │   React Frontend │◄────────►│  Express Backend │   │
│  │   (Vite + React) │          │  (tRPC + Node)   │   │
│  └──────────────────┘          └──────────────────┘   │
│          │                             │               │
│          │                             │               │
│          ▼                             ▼               │
│  ┌──────────────────┐          ┌──────────────────┐   │
│  │  Google Maps API │          │  MySQL Database  │   │
│  │  Stripe API      │          │  (Drizzle ORM)   │   │
│  │  Manus OAuth     │          └──────────────────┘   │
│  └──────────────────┘                                 │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## Security Considerations

1. **Authentication**: Manus OAuth with JWT session cookies
2. **Authorization**: Role-based access control (rider/driver/admin)
3. **Payment**: Stripe handles PCI compliance
4. **Data**: Encrypted database connections
5. **API**: tRPC type-safety prevents injection attacks
6. **Location**: Only shared during active rides
7. **Sensitive Data**: Passwords never stored (OAuth handled)

---

## Performance Optimizations

1. **Real-time Updates**: Socket.io for instant notifications
2. **Query Optimization**: Indexed database queries
3. **Caching**: tRPC query caching with React Query
4. **Code Splitting**: Route-based lazy loading
5. **Image Optimization**: Compressed profile pictures
6. **Location Updates**: Throttled to 10-second intervals

---

## Future Enhancements

1. Push notifications for mobile apps
2. In-app chat between riders and drivers
3. Scheduled rides and recurring bookings
4. Multiple payment methods (Apple Pay, Google Pay)
5. Accessibility features (audio directions)
6. Driver background verification system
7. Insurance integration
8. Carbon offset tracking
9. Corporate accounts and billing
10. International expansion support

---

## Development Workflow

1. Update schema in `drizzle/schema.ts`
2. Run `pnpm db:push` to migrate
3. Add database helpers in `server/db.ts`
4. Create tRPC procedures in `server/routers.ts`
5. Build UI components in `client/src/pages/`
6. Wire frontend to backend via tRPC hooks
7. Test with `pnpm test`
8. Deploy with `pnpm build && pnpm start`

---

## Environment Variables

```
DATABASE_URL=mysql://user:pass@host/db
JWT_SECRET=your-secret-key
VITE_APP_ID=manus-oauth-app-id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://oauth.manus.im
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
GOOGLE_MAPS_API_KEY=your-api-key
BUILT_IN_FORGE_API_KEY=your-forge-key
BUILT_IN_FORGE_API_URL=https://api.manus.im
```

---

## Support & Documentation

- **tRPC Docs**: https://trpc.io
- **Drizzle ORM**: https://orm.drizzle.team
- **Tailwind CSS**: https://tailwindcss.com
- **Google Maps**: https://developers.google.com/maps
- **Stripe**: https://stripe.com/docs

