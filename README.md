# FestFlow

FestFlow is a React/TypeScript event booking frontend with an Express/Mongoose API and Razorpay checkout. The production container serves the frontend and API from one origin; MongoDB is a separate persistent service.

## Run the complete app with Docker Compose

1. Copy `server/.env.example` to `server/.env`.
2. Set `JWT_SECRET` to a long random value. Add a matching Razorpay test key ID and secret if you want to test checkout. Keep secrets in this ignored file.
3. From the repository root, run:

   ```sh
   docker compose up --build
   ```

4. Open `http://localhost:5000`. The API health check is at `http://localhost:5000/api/health`.

Compose starts MongoDB as a single-node replica set because payment verification uses MongoDB transactions. The `mongo_data` volume preserves local database data across container restarts. To stop the containers, run `docker compose down`; avoid `docker compose down -v` unless you intend to delete that data.

The Vite development server can also be run separately with `npm run dev --prefix client`; `/api` requests are proxied to the local backend on port 5000. Start the backend with `npm run dev --prefix server`.

## Deploy to Render

1. Push this repository to GitHub and create a Render Blueprint from the repository root. [`render.yaml`](./render.yaml) creates a single Docker web service that builds and serves both frontend and API.
2. Create a MongoDB Atlas database. Set `MONGO_URI` in the Render service environment to its connection string. Atlas supports the replica-set transactions used by payment verification. Allow the Render service’s outbound IP ranges in Atlas Network Access; avoid opening the database to all IPs for production.
3. Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` as Render environment secrets. Use a matching test pair for testing and a matching live pair only after the account is ready to accept real payments. Never put the secret in frontend variables.
4. Render generates `JWT_SECRET`. Keep the health check at `/api/health`. Render supplies `PORT` at runtime.
5. The Blueprint uses Render’s free web-service plan to avoid unexpected charges. Free services can spin down when idle; choose an always-on paid plan in Render if uptime and cold-start behavior are not acceptable.

The Docker image contains no `.env` files or credentials. The frontend calls `/api`, so the hosted application remains same-origin and does not need a separately configured production API URL.

## Deployment boundaries

- Production MongoDB must be external and persistent (for example, Atlas); do not use a container-local database for Render.
- Health checks fail when MongoDB is not ready, and the server handles `SIGTERM` for graceful shutdown.
- Razorpay test-mode UPI Intent/QR flows do not complete through real UPI apps. Use Razorpay’s test UPI ID flow (`success@razorpay`) in Checkout.
- A payment can still remain pending if the user closes checkout before server verification; the backend currently has no cancellation/refund or payment-webhook recovery endpoint.
