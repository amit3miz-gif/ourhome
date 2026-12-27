# OurTime

## Running and testing safely

- Never send requests to a server running on port 3001 or 5173. Those are the user's own dev server and client, and they work on the real database.
- Never use the database in `server/.env`. For checks, use only a temporary MongoDB.
- `npm run dev:server` loads `server/.env`, so always pass both `PORT` and `MONGODB_URI` when starting it for a check.
- `client/vite.config.ts` sends `/api` to port 3001, so a second `npm run dev:client` on another port still reaches the real database. Do not send `/api` requests through it.
- Use other ports for checks, and make sure a port is free (for example with `ss -ltn`) before starting a server on it.
