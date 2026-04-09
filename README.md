# Super — Ride-Sharing Platform

A full-stack ride-sharing platform that connects riders with drivers in real-time, built with React 19, Node.js, tRPC, MySQL, Google Maps, and Stripe.

---

## Features

- **Role-based access** — Rider, Driver, and Admin roles
- **Real-time ride matching** — Drivers matched within 5km using Socket.io
- **Live GPS tracking** — Route visualization via Google Maps Directions API
- **Fare calculation** — Dynamic pricing with surge multipliers
- **Secure payments** — Stripe Payment Intents with automatic charge on completion
- **Notifications** — In-app toast + database notification history
- **Driver dashboard** — Earnings tracking, availability toggle, ride history
- **Rider dashboard** — Ride requests, live tracking, ride history & ratings

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Tailwind CSS 4 |
| Backend | Node.js, Express 4, tRPC 11 |
| Real-time | Socket.io |
| Database | MySQL / TiDB with Drizzle ORM |
| Maps | Google Maps API |
| Payments | Stripe API |
| Auth | OAuth (JWT session cookies) |
| Build | Vite 7, esbuild |

---

## Project Structure

```
super-app/
├── client/             # React frontend (Vite)
│   └── src/
│       ├── pages/      # Route-level page components
│       ├── components/ # Shared UI components
│       ├── hooks/      # Custom hooks (auth, socket, location)
│       ├── contexts/   # Theme & Socket context providers
│       └── lib/        # tRPC client, map utils, fare logic
├── server/             # Node.js backend
│   ├── routers.ts      # tRPC procedures
│   ├── db.ts           # Database query helpers
│   ├── socket.ts       # Socket.io event handlers
│   ├── services/       # Business logic (rides, payments, matching)
│   └── _core/          # Server bootstrap, auth, env, OAuth
├── drizzle/            # Schema & migrations (Drizzle ORM)
├── shared/             # Shared types and constants
└── patches/            # pnpm patches
```

---

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm 10+
- MySQL or TiDB instance

### 1. Clone the repo

```bash
git clone https://github.com/Ritesh00007/super-app.git
cd super-app
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
DATABASE_URL=mysql://user:password@host:3306/super_app
JWT_SECRET=your-jwt-secret

# OAuth
VITE_APP_ID=your-oauth-app-id
OAUTH_SERVER_URL=https://your-oauth-server.com
VITE_OAUTH_PORTAL_URL=https://your-oauth-portal.com

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...

# Google Maps
GOOGLE_MAPS_API_KEY=your-google-maps-api-key

# LLM / Forge (optional)
BUILT_IN_FORGE_API_KEY=your-api-key
BUILT_IN_FORGE_API_URL=https://api.example.com
```

### 4. Run database migrations

```bash
pnpm db:push
```

### 5. Start the development server

```bash
pnpm dev
```

The app runs at `http://localhost:3000` (frontend + backend served together via Express).

---

## Available Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Start dev server with hot reload |
| `pnpm build` | Build frontend + bundle server for production |
| `pnpm start` | Start production server |
| `pnpm check` | TypeScript type check |
| `pnpm test` | Run tests with Vitest |
| `pnpm db:push` | Generate and apply database migrations |
| `pnpm format` | Format code with Prettier |

---

## Fare Calculation

```
Base Fare:      $2.50
Distance Rate:  $1.50 / km
Time Rate:      $0.35 / minute
Surge:          1.0x – 3.0x based on demand

Total = (Base + Distance + Time) × Surge
```

---

## Real-time Events (Socket.io)

| Event | Direction | Description |
|---|---|---|
| `rideRequested` | Server → Rider | Ride request sent to drivers |
| `newRideRequest` | Server → Driver | New ride available nearby |
| `rideAccepted` | Server → Rider | Driver accepted ride |
| `driverArrived` | Server → Rider | Driver at pickup |
| `rideStarted` | Server → Rider | Ride in progress |
| `rideCompleted` | Server → Both | Ride finished |
| `updateLocation` | Driver → Server | GPS location update |

---

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for the full database schema, API procedure list, deployment diagram, and security considerations.

---

## License

MIT
