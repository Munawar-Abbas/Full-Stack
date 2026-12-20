# Bazaar Lane (Frontend + Backend)

bazaar-lane/
  backend/    NestJS (module, service, controller)
  frontend/   React (Vite) - src/App.jsx, src/components/*

## Chalane ka tareeqa

1) Database (PostgreSQL):
   PostgreSQL mein `bazaar_lane` database banayein aur `backend/.env` mein apne credentials (`DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME`) set karein (reference: `backend/.env.example`).

2) Backend (pehle yeh):
     cd backend
     npm install
     npm run start:dev
   Jab "Backend running on http://localhost:3000" aa jaye, terminal khula rehne dein.
   TypeORM automatically tables (`products`, `reviews`, `cart_items`, `orders`, `order_items`) create/sync aur initial 3 products seed kar dega.

3) Frontend (React):
     cd frontend
     npm install
     npm run dev
   Phir browser mein http://localhost:5173 kholein.

Data ab PostgreSQL database mein persist hota hai (TypeORM ke zariye).

## NestJS Request Pipeline (Lab Task)

Request ka safar (backend/src/common/ mein sab files):

  Client -> 1) Middleware -> 2) Guard -> 3) Interceptor (pehle) -> 4) Pipes
         -> Controller/Service -> 3) Interceptor (baad) -> 5) Exception Filter (agar error) -> Client

| Stage            | File                                         | Kya karta hai |
|------------------|----------------------------------------------|---------------|
| Middleware       | middleware/logger.middleware.ts              | Har request/response ko log karta hai (method, url, status, ms) |
| Guard            | guards/roles.guard.ts + decorators/roles.decorator.ts | `POST /products` sirf admin (header `x-api-key`) kar sakta hai. Key na ho to 401, user key ho to 403 |
| Interceptor      | interceptors/timing.interceptor.ts           | `X-Response-Time` header lagata hai |
| Interceptor      | interceptors/response.interceptor.ts         | Success response ko `{ success, statusCode, path, timestamp, data }` mein wrap karta hai |
| Pipe (custom)    | pipes/trim.pipe.ts                           | Body ki strings ke extra spaces hata deta hai |
| Pipe (built-in)  | ValidationPipe + DTOs (`*/dto/*.dto.ts`), ParseIntPipe | Body/params validate karta hai (class-validator) |
| Exception Filter | filters/all-exceptions.filter.ts             | Har error ko `{ success:false, statusCode, message, path, timestamp }` banata hai |

Global setup: `main.ts` (guard, interceptors, pipes, filter) aur `app.module.ts` (middleware).

Demo keys: admin = `bazaar-admin-123`, user = `bazaar-user-456`
Frontend "Add product" automatically admin key bhejta hai.

Chalane ke liye pehle `npm install` zaroor chalayen (nayi packages: class-validator, class-transformer).


---

# Lab 12 – Frontend ko Backend se Integrate karna (E-commerce)

React frontend ab NestJS backend se poori tarah jura hua hai. Lab 10 mein sirf data aata jata tha; Lab 12 mein yeh cheezein add/theek ki gayin:

| # | Kya | Kahan |
|---|-----|-------|
| 1 | **Har customer ka apna cart** – pehle sab visitors ek hi cart share karte thay. Ab browser ek `x-session-id` header bhejta hai (random id, localStorage mein) aur backend cart/orders isi id se alag rakhta hai | `frontend/src/api.js`, `backend/src/common/decorators/session-id.decorator.ts`, `cart/*`, `orders/*` |
| 2 | **My orders** section – checkout ke baad customer apne purane orders dekh sakta hai (`GET /orders`) | `frontend/src/components/Orders.jsx` |
| 3 | **Admin orders** – `GET /orders/all` sirf admin key se saare customers ke orders dikhata hai | `backend/src/orders/orders.controller.ts` |
| 4 | **API layer** – saare calls `api.js` se: `productsApi`, `cartApi`, `ordersApi`, `reviewsApi`. Timeout (10s), error messages (`err.status` ke saath) | `frontend/src/api.js` |
| 5 | **Loading / error states** – products aane tak spinner, backend band ho to error + **Retry** button; Add to cart / Post review / Place order dabane par button disable (double click se double order nahi) | `App.jsx`, `ProductList.jsx`, `CheckoutModal.jsx` ... |
| 6 | **Config .env se** – frontend `VITE_API_URL`, backend `CORS_ORIGIN` (sirf `http://localhost:5173` allowed) | `frontend/.env.example`, `backend/.env` |
| 7 | **Integration test** – 17 checks, backend chalta ho to ek command se | `scripts/integration-test.mjs` |

## Data ka safar (React -> NestJS -> PostgreSQL)

    Component (button click)
      -> App.jsx handler  -> cartApi.add(productId)            (frontend/src/api.js)
      -> fetch POST http://localhost:3000/cart  + headers: x-session-id
      -> [Middleware -> Guard -> Interceptor -> Pipes] -> CartController -> CartService -> PostgreSQL
      -> { success:true, data:{ items, total } }  (ResponseInterceptor)
      -> api() "data" nikal kar return karta hai -> setCart(...) -> React dobara draw karta hai
      Error par: { success:false, message } (ExceptionFilter) -> api() Error throw -> alert / modal mein dikhta hai

## Endpoints (Lab 12)

| Method | URL | Headers | Kaam |
|---|---|---|---|
| GET | /products | – | Product listing |
| POST | /products | `x-api-key` (admin) | Product add |
| GET | /reviews, POST /reviews | – | Reviews |
| GET | /cart | `x-session-id` | Is customer ka cart |
| POST | /cart | `x-session-id` | Item add `{productId, qty}` |
| PATCH | /cart/:productId | `x-session-id` | Qty edit `{qty}` |
| DELETE | /cart/:productId | `x-session-id` | Item remove |
| POST | /orders | `x-session-id` | Checkout `{name, phone, address, payment}` |
| GET | /orders | `x-session-id` | Is customer ke orders |
| GET | /orders/all | `x-api-key` (admin) | Saare orders |

`x-session-id` na ho (curl/Postman) to backend `guest` session use karta hai.

## Chalane ka tareeqa

1. PostgreSQL chalayen, `backend/.env` ke credentials theek karein.
2. `cd backend && npm install && npm run start:dev`  (http://localhost:3000)
3. `cd frontend && npm install && npm run dev`  (http://localhost:5173)
4. Purana Lab 10 database ho to koi reset nahi chahiye: TypeORM `cart_items` / `orders` tables khud update kar deta hai (`DB_SYNCHRONIZE=true`).

## Integration test

Backend chalta ho to (project ke root folder se):

    node scripts/integration-test.mjs

Yeh asli `frontend/src/api.js` se customer A ke saare kaam (products, cart, checkout, orders, admin) karta hai, aur doosra session bana kar check karta hai ke cart/orders alag hain, guard (401/403) aur CORS theek hain. Test database mein thoda test data chhor deta hai (1 product, 1 review, 1 order).

## Browser mein manual check (viva ke liye)

1. Products load hon -> "Add to cart" -> navbar ka Cart badge badhe.
2. Cart mein qty badlein / Remove -> total foran update ho.
3. Checkout: khali form par error; phone "abc" likhein -> backend ka error modal mein aaye; sahi phone par "Order #N place ho gaya".
4. "My orders" mein order dikhe; page reload par bhi rahe.
5. Doosre browser/incognito mein kholein -> cart khali aur orders khali (alag customer).
6. Backend band karke page kholein -> error + Retry; backend chala kar Retry -> products aa jayen.
