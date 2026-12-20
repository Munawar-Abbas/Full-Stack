# Bazaar Lane Backend (NestJS)

    npm install
    npm run start:dev

Server: http://localhost:3000  (PostgreSQL + TypeORM database; `.env` dekhein)
`CORS_ORIGIN` (.env) = frontend ka address (default http://localhost:5173).

Cart aur orders har customer ke liye alag hain: request header `x-session-id` (8-64 letters/digits/-/_). Na ho to `guest`.

| Method | URL | Kaam |
|---|---|---|
| GET | /products | Product listing |
| POST | /products | Product add {name, price, emoji, img, desc} — header `x-api-key: bazaar-admin-123` |
| GET | /reviews | Reviews dekhna |
| POST | /reviews | Review likhna {name, rating, text} |
| GET | /cart | Cart dekhna (is session ka) |
| POST | /cart | Item add {productId, qty} |
| PATCH | /cart/:productId | Qty edit {qty} |
| DELETE | /cart/:productId | Item remove |
| POST | /orders | Checkout {name, phone, address, payment} |
| GET | /orders | Is session ke orders |
| GET | /orders/all | Saare orders — admin key chahiye |
