# FestFlow frontend

The client is a React, TypeScript, and Vite application for the existing FestFlow API.

## Run locally

1. Copy `.env.example` to `.env.local` and set `VITE_API_BASE_URL` if the API is not at `http://localhost:5000/api`.
2. Install and start the frontend:

   ```sh
   npm install
   npm run dev
   ```

3. Copy `server/.env.example` to `server/.env`, configure MongoDB/JWT, then add a matching Razorpay test-mode key ID and secret from your Razorpay Dashboard. Restart the backend after changing the environment.
4. Start the backend separately from `server/` with `npm install` and `npm run dev`.

The backend currently allows browser requests from `http://localhost:5173`. The client uses bearer JWTs returned by the existing login/register endpoints and does not send cookies.
Use a Razorpay test key ID (with the `rzp_test_` prefix) and its matching test secret. Never put the secret in a `VITE_` variable or share it in the browser.

## API integration

- Events are read from `GET /events`; filtering and search are performed in the browser because the API does not expose filter or pagination parameters.
- Booking creation uses `POST /bookings`, which reserves the requested seats and creates the Razorpay order in the same backend operation.
- The Razorpay checkout public key is read from the booking response. Payment signatures are sent to `POST /payments/verify`; the frontend never verifies or declares a successful payment by itself.
- `GET /bookings/mine` is the protected endpoint added for the current user's booking history. Cancellation and refund operations are not available in the backend.

Payment credentials belong only in the backend environment. Checkout requires valid server-side Razorpay configuration.
