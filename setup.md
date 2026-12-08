# FestFlow Setup

FestFlow consists of a React/TypeScript frontend, an Express API, MongoDB, and Razorpay Checkout. The Docker and Render deployments serve the frontend and API from the same origin; the API is available under `/api`.

## Requirements

- Docker Desktop with the Linux container engine and Docker Compose v2 for the complete containerized setup.
- Node.js 22 or later for running the frontend and backend directly.
- A MongoDB replica set for payment verification transactions. The Compose setup configures a local single-node replica set; production should use a persistent MongoDB service such as Atlas.
- Razorpay test-mode API keys to exercise checkout. Keys are optional for browsing events and using the app without payment.

## Run the complete app with Docker

From the repository root, create the backend environment file if it does not already exist:

```powershell
Copy-Item server\.env.example server\.env
```

Edit `server\.env` and set a long random `JWT_SECRET`. For test payments, add the **matching** `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` from Razorpay Dashboard test mode. Never put the secret in a frontend variable or commit it.

Start the app:

```powershell
docker compose up --build
```

Open:

- App: <http://localhost:5000>
- API readiness: <http://localhost:5000/api/health>

Compose starts MongoDB with a replica set, waits for it to become writable, then starts the app. MongoDB data persists in the `mongo_data` volume. To stop the app while preserving data:

```powershell
docker compose down
```

Do not add `-v` unless you intend to delete the database volume. Useful diagnostics:

```powershell
docker compose ps
docker compose logs -f app
docker compose logs -f mongodb
```

## Run frontend and backend separately

Use this mode when working on the Vite frontend with hot reload. The Vite `/api` proxy expects the backend at `http://localhost:5000`.

1. Copy `server\.env.example` to `server\.env` if needed. Set `JWT_SECRET`, Razorpay test keys if desired, and `MONGO_URI` for a MongoDB replica set.
2. Install dependencies:

   ```powershell
   npm ci --prefix server
   npm ci --prefix client
   ```

3. Start the backend in one terminal:

   ```powershell
   npm run dev --prefix server
   ```

4. Start the frontend in another terminal:

   ```powershell
   npm run dev --prefix client
   ```

5. Open <http://localhost:5173>.

The `client/.env.example` uses `/api`; the Vite development proxy forwards those requests to the backend. The backend requires a MongoDB URI even for normal startup. A standalone local MongoDB server does not support the payment verification transaction; use the Compose MongoDB replica set or a replica-set-enabled Atlas cluster.

## Razorpay test payments

- Configure both Razorpay credentials on the **server**. The key ID and secret must be from the same mode.
- Use a test key ID beginning with `rzp_test_`; restart the backend after changing environment values.
- Razorpay test mode simulates payments. For UPI, choose the UPI ID entry flow in Checkout and enter `success@razorpay`. Use `failure@razorpay` to simulate a failure. UPI Intent/QR app switching (for example, opening Amazon Pay) is not a supported test flow.
- Never use real payment credentials for a test deployment or put `RAZORPAY_KEY_SECRET` in a `VITE_` variable.

## Deploy to Render

The root `render.yaml` defines one Docker web service. It builds the frontend and backend together, serves them on the same origin, and uses `/api/health` for the Render health check.

1. Push the repository to GitHub and create a Render Blueprint from it.
2. Create a persistent MongoDB Atlas database. Add its connection string as `MONGO_URI` when Render prompts for the unsynced variable. Allow the Render service’s outbound IP ranges in Atlas Network Access; do not expose the database to all IPs for production.
3. Provide `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` as Render environment secrets. Start with a matching test pair. Render generates `JWT_SECRET` for the service and provides `PORT`.
4. Deploy and check `https://<your-render-host>/api/health`.
5. Before accepting real payments, configure a matching live Razorpay key pair in Render and verify the live account settings.

MongoDB must remain external to Render’s application container; the container filesystem is not a production database. The Blueprint uses Render’s free plan to avoid unexpected charges, but free services can spin down while idle. Select an always-on paid plan in Render if required.

## Build checks

Run these from the repository root:

```powershell
npm run build --prefix client
npm run typecheck --prefix client
npm run lint --prefix client
docker compose config --quiet
```

## Troubleshooting

- **Docker cannot connect to its engine:** Start Docker Desktop and ensure the Linux container engine is running, then retry `docker compose up --build`.
- **`/api/health` returns 503:** Check the backend logs and MongoDB connection. In Render, verify the `MONGO_URI` value and Atlas network access.
- **Payment gateway is not configured:** Confirm both Razorpay variables are set on the server and restart it. The API intentionally reports a configuration error before reserving seats.
- **UPI app says the test ID is invalid:** Return to Razorpay Checkout and use UPI ID entry with `success@razorpay`; do not use the test QR/intent app switch.
- **Booking remains pending after checkout closes:** Payment verification is initiated by the browser. The backend currently has no payment webhook recovery or booking cancellation/refund endpoint, so check the booking status before attempting another booking.

For API contracts and implementation details, see the project [README](./README.md) and [frontend README](./client/README.md).
