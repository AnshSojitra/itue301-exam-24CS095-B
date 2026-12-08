# SwiftParcel — Set A

Courier booking and parcel tracking application for ITUE301. The project is organized into `/frontend` (React + Vite) and `/backend` (Express + Mongoose).

## Requirements

- Node.js 18 or later and npm
- MongoDB local service or a MongoDB Atlas connection string

## Setup and run

1. In `backend`, install dependencies with `npm install`.
2. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI`, a private random `JWT_SECRET`, and `PORT`. Do not commit `.env`.
3. Seed the three example hubs with `npm run seed:hubs` from `backend`.
4. Start the API with `npm start` from `backend`. It listens on port 3000 by default.
5. In `frontend`, install dependencies with `npm install`. Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL` if using a non-default API URL.
6. Start the UI with `npm run dev` from `frontend`; open the URL printed by Vite.
7. Register a customer from the login page. To create an agent, first register a user, then set its `role` to `agent` directly in the MongoDB `Customer` collection. Do not grant roles through the public registration endpoint.

## API outline

All routes use the `/api/v1/` prefix. Public routes are registration, login, and hub listing. Authenticated customer routes book and list parcels and cancel their own booked parcels. Agents can toggle hub operation and advance a parcel by exactly one status. Every protected route passes through `authGuard`; role-restricted routes also use `authorize`. API errors are JSON `{ "success": false, "message": "..." }`; passwords are never returned.

The API reaches **Richardson Maturity Model Level 2**: it exposes resource-oriented URIs and uses HTTP methods and status codes to represent operations and outcomes. It does not expose hypermedia controls, so it does not reach Level 3.

## Lazy-load bundle evidence

The `AgentPanel` route uses `React.lazy` and `Suspense`. To collect the required before/after measurements, build the eager version before enabling the lazy import, record the main JS asset size from `frontend/dist/assets`, then run `npm run build` on this implementation and record the main JS asset size. The current build emits the agent panel as a separate chunk; capture the Vite build output and a DevTools Network capture with Slow 3G enabled while opening `/agent`.

| Build | Main JS bundle size |
|---|---:|
| Before lazy loading | Record from eager-build output |
| After lazy loading | Record from `npm run build` output |

Do not treat gzip figures and raw asset bytes as the same measure; use the same reported size column for both builds.

## Hub cache response-time evidence

`GET /api/v1/hubs` caches the hub list in-process for 60 seconds. It returns `X-Cache: MISS` when MongoDB is queried and `X-Cache: HIT` when the cached value is served. Measure three requests of each kind in Postman; issue an agent hub toggle between groups (or wait for expiry) to force a fresh MISS.

| Request | Response time (ms) |
|---|---:|
| MISS 1 | Record from Postman |
| MISS 2 | Record from Postman |
| MISS 3 | Record from Postman |
| **MISS average** | **Calculate from measurements** |
| HIT 1 | Record from Postman |
| HIT 2 | Record from Postman |
| HIT 3 | Record from Postman |
| **HIT average** | **Calculate from measurements** |

Interpretation: compare the two measured averages; a cache hit should reduce database work and usually lowers response time, though the observed difference depends on the MongoDB deployment and network.

## Asynchronous notification and scale analysis

After a parcel is saved, the API responds with HTTP 201 and emits `parcel-booked`. A separately registered listener simulates a two-second SMS and logs start/done timestamps; the request logger measures response completion independently. Capture the server console to show the POST request log before `[NOTIFY] done`.

With three backend instances, each process has its own `node-cache`, so a hub update on one instance leaves stale values on the others; replace it with a shared cache such as Redis and shared invalidation. An in-process EventEmitter is also local to one process, so work is lost if that process exits and other instances cannot consume it; replace it with a durable message broker/queue such as RabbitMQ or Kafka and independent workers. Keeping API instances stateless lets any instance handle a request while shared infrastructure coordinates cache and background jobs.

## Report evidence checklist

Capture these real-run screenshots for `[RollNo]_SetA_Report.pdf`:

- My Parcels page showing ParcelCards, status badges and the client-side filter
- Postman `POST /api/v1/parcels` response with HTTP 201
- A real validation or duplicate-key response with HTTP 400 or 409
- Vite build output showing the separate AgentPanel chunk; DevTools Network under Slow 3G showing that chunk fetched only on `/agent`
- Postman response headers showing `X-Cache: MISS` and `HIT`
- Server console showing the POST request log before `[NOTIFY] done`
- MongoDB Compass/Atlas showing a saved `Parcel` document

Populate the two measurement tables above from your actual runs and include the screenshots in the PDF. No runtime measurements or screenshots are pre-filled because they must reflect your own MongoDB, browser and API environment.
