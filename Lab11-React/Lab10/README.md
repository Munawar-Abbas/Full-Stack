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
