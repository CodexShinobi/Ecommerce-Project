# Forever

An online clothing store in three parts:

| Folder | What it is | Local address |
| --- | --- | --- |
| `frontend` | Storefront (React, Vite, Tailwind) | http://localhost:5174 |
| `admin` | Orders and products panel | http://localhost:5173 |
| `Backend` | API (Express, MongoDB) | http://localhost:4000 |

## Run it

1. Copy `Backend/.env.example` to `Backend/.env` and fill it in.
2. In `frontend/.env` and `admin/.env`, set `VITE_BACKEND_URL=http://localhost:4000`.
   The storefront also needs `VITE_RAZORPAY_KEY_ID` for Razorpay payments.
3. In each folder run `npm install`, then `npm run dev` (`npm run server` for the backend).

To fill an empty database with the sample clothing, run this in `Backend` with
the address where the storefront is hosted:

    npm run seed -- https://your-storefront-address

If the API can't be reached, the storefront shows the same sample clothing with
a notice, and checkout is paused.

## Edit the shop details

Phone, email, address and opening hours are in `frontend/src/lib/store.js`.
The delivery fee is there too, and must match `DELIVERY_CHARGE` in
`Backend/controllers/orderController.js`.

Editorial photos in `frontend/public/editorial` are from Unsplash.
