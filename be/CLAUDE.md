# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
bun install          # Install dependencies
bun run dev          # Start dev server with hot reload (port 5000)
bunx prisma migrate dev   # Run DB migrations
bunx prisma generate      # Regenerate Prisma client after schema change
bunx prisma studio        # Open Prisma Studio (DB GUI)
```

## Environment

Requires `.env` at `be/`:
```
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/auction_db"
JWT_SECRET="your-secret-key"
```

## Architecture

**Runtime:** Bun | **Framework:** Hono + `@hono/zod-openapi` | **ORM:** Prisma (pg adapter) | **Validation:** Zod

### Request flow

```
Request → authMiddleware (JWT from cookie "auth") → Controller → Service → db (Prisma)
```

All errors are caught by `app.onError` in `index.ts` and returned as `{ message: string }` with status 500.

### Module pattern

Every feature lives in `src/module/<name>/` with three files:

- **`*.Model.ts`** — Zod schemas + inferred types
- **`*.Service.ts`** — `abstract class` with `static` methods, all DB access via `db` from `../../db`
- **`*.Controller.ts`** — `OpenAPIHono` instance, routes defined with `createRoute()`, mounted with `authMiddleware` on `"/*"`

Controllers are imported and mounted in `src/index.ts`. The Prisma client singleton is at `src/db.ts`. Shared Zod schemas (`errorSchema`, `messageSchema`) live in `libs/messageanderror.ts`.

### Auth

- JWT stored in `httpOnly` cookie named `auth`, signed with `JWT_SECRET` (HS256)
- `authMiddleware` in `src/module/auth/authController.ts` verifies it and sets `c.get("user")` → `{ id, username }`
- All controllers apply `authMiddleware` on `"/*"` — there is no separate role-check middleware; admin checks are done inside service methods

### WebSocket (Real-time bidding)

- `src/module/bid/bid.ws.ts` exports `BidWsController` (route: `/ws/auction/:auctionId`) and `websocket` handler
- Auth via query param `?token=<jwt>` (not cookie) since WS upgrade requests can't easily send cookies
- `WsManager` singleton manages rooms: `Map<auctionId, Map<userId, WSContext>>`
- `wsManager.broadcast()` and `wsManager.notifyUser()` are called from `bid.Service.ts` after a bid is placed
- The `websocket` handler must be exported in the default export of `index.ts` for Bun to handle WS upgrades

### Prisma

- Schema: `prisma/schema.prisma`
- Generated client output: `generated/prisma/` (non-standard location)
- Uses `@prisma/adapter-pg` (WebAssembly-based PG adapter, not native Node.js driver)
- After any schema change: run `bunx prisma migrate dev` then `bunx prisma generate`

### API docs

Swagger UI: `http://localhost:5000/api/swagger`
OpenAPI JSON: `http://localhost:5000/api/doc`
