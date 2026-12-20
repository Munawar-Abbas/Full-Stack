# Bazaar Lane – React Frontend (Vite)

## Run
1. Backend chalayen:  `cd backend && npm install && npm run start:dev`  (http://localhost:3000)
2. React app:  `cd frontend && npm install && npm run dev`  (http://localhost:5173)

## Config
Backend ka address / admin key `.env` se (dekhein `.env.example`): `VITE_API_URL`, `VITE_ADMIN_KEY`.
Na dein to defaults: `http://localhost:3000` aur demo admin key.

## Code ka naqsha
- `src/api.js` – backend se baat karne ki ek hi jagah (`productsApi`, `cartApi`, `ordersApi`, `reviewsApi`), session id, timeout, error handling
- `src/App.jsx` – state (products, cart, orders, reviews), loading/error, handlers
- `src/components/*` – UI sections (ProductList, Cart, CheckoutModal, Orders, Reviews, AddProduct ...)
