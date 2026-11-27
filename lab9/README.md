# Bazaar Lane (Frontend + Backend)

bazaar-lane/
  backend/    NestJS (module, service, controller)
  frontend/   index.html, style.css, script.js

## Chalane ka tareeqa

1) Backend (pehle yeh):
     cd backend
     npm install
     npm run start:dev
   Jab "Backend running on http://localhost:3000" aa jaye, terminal khula rehne dein.

2) Frontend:
   frontend/index.html par double click karein (ya VS Code mein Live Server).

Data memory mein hai, backend restart par reset ho jata hai.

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
