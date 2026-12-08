# Divinee Asstitva

Code rebuild of the WordPress/WooCommerce store at divineeasstitva.com: storefront, customer accounts, checkout with
three payment options, and an admin panel.

```
frontend/ React 19 + Vite + Tailwind CSS 4 (components/, pages/, layouts/, context/, data/, lib/, hooks/)
backend/  Express 5 + MySQL, MVC (routes → controllers → services → models, views shape replies, validators check input)
          db/wordpress-export/ holds the old site’s catalogue (products, categories, pages, posts) for `npm run db:import`
          img/ has the tools used to copy the old site (photo list and downloader, saved pages, test script)
```

## Run locally

1. Copy `backend/.env.example` to `backend/.env`, then set `DATABASE_URL` (your MySQL) and `SESSION_SECRET` (any random 32+ characters).
2. Load the old site's catalogue (creates the database and tables, ~680 products, 159 categories, pages and blogs):
   ```
   cd backend && npm install && npm run db:import
   ```
3. Start both apps:
   ```
   cd backend && npm run dev        # API on http://localhost:4100
   cd frontend && npm install && npm run dev   # store on http://localhost:5173
   ```
4. Admin panel: register on the store, then `cd backend && npm run admin -- you@example.com`, and open `/admin`.
   (Or set `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `backend/.env` and the account is created on start.)

## Payments

| Option | Online now | Cash on delivery |
| --- | --- | --- |
| Online | full total | – |
| Partial | 30% (rounded up to the rupee) | remaining 70% |
| COD | – | full total |

Online and partial use Razorpay. Put `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` (and the webhook secret) in
`backend/.env`; until then checkout offers COD only. Orders paid online wait in "Awaiting payment" until Razorpay
confirms; admins mark the COD balance collected on the order page. The 30% lives in
`backend/services/pricing.service.js`.

## Production

`cd frontend && npm run build`, then `cd backend && npm start`: the API also serves `frontend/dist`, so one Node process
runs the whole site. Keep `backend/uploads/` (product photos) on a disk that survives deploys.
