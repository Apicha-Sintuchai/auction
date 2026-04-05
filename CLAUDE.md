# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Structure

Monorepo with two independent apps:
- `be/` — Hono + Bun backend (port 5000)
- `frontend/` — Vite + React + TypeScript frontend (port 3000)

## Commands

### Backend (`be/`)
```bash
bun run dev                   # Start dev server with hot reload
bunx prisma migrate dev       # Run DB migrations
bunx prisma generate          # Regenerate Prisma client after schema change
bunx prisma studio            # Open DB GUI
```

### Frontend (`frontend/`)
```bash
bun run dev                   # Start Vite dev server (port 3000)
bun run build                 # TypeScript check + production build
bun run lint                  # ESLint
```

## Environment

`be/.env` (required):
```
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/auction_db"
JWT_SECRET="your-secret-key"
MINIO_ENDPOINT="localhost"
MINIO_PORT=9000
MINIO_ACCESS_KEY="admin"
MINIO_SECRET_KEY="password123"
MINIO_BUCKET="auction"
MINIO_PUBLIC_URL="http://localhost:9000"
```

## Architecture

### Backend

**Stack:** Bun runtime | Hono + `@hono/zod-openapi` | Prisma ORM (WebAssembly pg adapter) | PostgreSQL | MinIO

**Module pattern** — every feature in `src/module/<name>/`:
- `*.Model.ts` — Zod schemas + inferred TypeScript types
- `*.Service.ts` — `abstract class` with `static` methods, all DB via `db` from `../../db`
- `*.Controller.ts` — `OpenAPIHono` instance with `createRoute()`, mounted with `authMiddleware`

**Request flow:**
```
Request → authMiddleware (JWT from cookie "auth") → Controller → Service → Prisma → PostgreSQL
```

**Auth:** JWT in httpOnly cookie `auth` (HS256). `authMiddleware` verifies it and sets `c.get("user") → { id, username }`. No separate role middleware — admin checks are inside service methods.

**WebSocket (real-time bidding):**
- Route: `/api/ws/auction/:auctionId` handled by `BidWsController` + `websocket` export in `src/index.ts`
- Auth via `?token=<jwt>` query param (httpOnly cookie not accessible for WS upgrades)
- `GET /api/auth/ws-token` returns the raw JWT for frontend to use
- Anonymous viewers connect as `anon_<uuid>` — they receive broadcasts but can't bid
- `WsManager` singleton manages rooms: `Map<auctionId, Map<userId, WSContext>>`
- **Do not add a Vite WS proxy** — Bun's WS is incompatible with Vite's proxy (`socket.destroySoon` crash)

**Scheduler (`src/scheduler.ts`):** Runs every 30s — auto-starts PENDING auctions past `startTime`, auto-ends ACTIVE auctions past `endTime`, broadcasts `AUCTION_STARTED`/`AUCTION_ENDED` events.

**Image upload:** `POST /api/products/:id/images` (multipart/form-data) → MinIO bucket `auction` → creates `CdnProduct` record with `imageUrl` field.

**API docs:** Swagger UI at `http://localhost:5000/api/swagger`

### Frontend

**Stack:** Vite + React 19 + TypeScript | React Router v7 | Axios | Tailwind CSS v4

**Key conventions:**
- Axios instance at `src/api/client.ts` — `baseURL: '/api'`, `withCredentials: true` (sends auth cookie)
- Auth state in `AuthContext` — `user`, `refetch()`, `logout()` consumed via `useAuth()`
- `ProtectedRoute` wraps private routes; redirects to `/login` if unauthenticated; accepts `adminOnly` prop
- Global styles in `src/index.css` — black/red theme (`bg: #0a0a0a`, `btn-primary: red-600`, `card: zinc-900`)

**Route map:**
| Path | Page | Auth |
|------|------|------|
| `/` | Home (auction list) | Required |
| `/login` | Login | Public |
| `/register` | Register | Public |
| `/auctions/:id` | AuctionDetail (live bidding) | Required |
| `/dashboard` | Dashboard | Required |
| `/wallet` | Wallet | Required |
| `/profile` | Profile | Required |
| `/products/new` | CreateProduct | Required |
| `/auctions/new` | CreateAuction | Required |
| `/admin` | Admin panel | Admin only |

**Prisma model → TypeScript type mapping** (in `src/types/index.ts`):
- `ProductAuction` → `Product` | `CdnProduct` → `ProductImage` (field: `imageUrl`, not `url`)
- `WalletTransaction` → `Transaction` | `Auction.product` → `Product` with `images: ProductImage[]`

**WebSocket flow in AuctionDetail:**
1. Fetch `GET /api/auth/ws-token` to get JWT (empty string if not logged in)
2. Connect to `ws://127.0.0.1:5000/api/ws/auction/:id?token=<jwt>`
3. Handle events: `NEW_BID` (update price + bids list), `AUCTION_ENDED`, `AUCTION_STARTED`
4. Auto-reconnect after 3s on disconnect; ping every 20s to keep alive

### Auction business logic

- **Soft close (anti-sniping):** If a bid lands within 5 minutes of `endTime`, extend by +5 minutes
- **Auto-bid:** After each manual bid, service loops up to 20 rounds triggering competing auto-bidders
- **Bid validation:** Amount must be ≥ `currentPrice + minBidStep`; rejected if `now >= endTime`
- **Wallet hold:** Manual bids hold funds via `BID_HOLD` transaction; refunded via `BID_REFUND` on outbid
- **Admin approval:** Deposits/withdrawals require admin approval via `PATCH /api/wallet/admin/transactions/:id`

### External services

- **MinIO:** Object storage for product images. Bucket `auction` must be public. Admin UI at `http://localhost:9001` (admin/password123). Public image URLs served at `http://localhost:9000/auction/<filename>`
- **PostgreSQL:** Required before running backend. Prisma client output at `be/generated/prisma/` (non-standard)
