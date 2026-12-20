// ============ SETTINGS (Lab 12: .env se aati hain, warna default) ============
// import.meta.env?. -> Vite ke bahar (jaise test script) bhi file chal jaye
const env = (import.meta && import.meta.env) || {};
export const API = env.VITE_API_URL || 'http://localhost:3000'; // backend address
export const ADMIN_KEY = env.VITE_ADMIN_KEY || 'bazaar-admin-123'; // sirf "Add product" ke liye (RolesGuard)
const TIMEOUT_MS = 10000;

export const money = (n) => '$' + Number(n).toFixed(2);

// ============ SESSION (har browser ka apna cart + orders) ============
// Pehli visit par random id bani kar localStorage mein rakhte hain; har request ke saath
// header `x-session-id` mein jati hai. Backend isi se cart/orders alag alag rakhta hai.
let memorySession = null;
export function getSessionId() {
  try {
    let id = localStorage.getItem('bazaar_session');
    if (!id) {
      id = newId();
      localStorage.setItem('bazaar_session', id);
    }
    return id;
  } catch {
    // localStorage block ho (private mode) to is tab tak memory mein
    return (memorySession ||= newId());
  }
}
function newId() {
  if (globalThis.crypto && crypto.randomUUID) return crypto.randomUUID();
  return 's' + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

// ============ Core function: backend ke saare calls yahin se guzarte hain ============
// Success par `data` return karta hai, fail par Error(message) throw (err.status mein HTTP code).
export async function api(path, method = 'GET', body, extraHeaders = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  let res;
  try {
    res = await fetch(API + path, {
      method,
      headers: { 'Content-Type': 'application/json', 'x-session-id': getSessionId(), ...extraHeaders },
      body: body ? JSON.stringify(body) : undefined,
      signal: ctrl.signal,
    });
  } catch (e) {
    const err = new Error(
      e && e.name === 'AbortError'
        ? 'Backend ne waqt par jawab nahi diya. Dobara koshish karein.'
        : 'Backend se connect nahi ho saka. Pehle backend chalayen (npm run start:dev).'
    );
    err.status = 0;
    throw err;
  } finally {
    clearTimeout(timer);
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    // ExceptionFilter format: { success:false, message: string | string[] }
    const m = data && data.message;
    const err = new Error(Array.isArray(m) ? m.join(', ') : m || 'Something went wrong');
    err.status = res.status;
    throw err;
  }
  // ResponseInterceptor format: { success:true, data } -> unwrap
  return data && data.success === true ? data.data : data;
}

// ============ Resource helpers (components ko URLs yaad rakhne ki zaroorat nahi) ============
export const productsApi = {
  list: () => api('/products'),
  create: (product) => api('/products', 'POST', product, { 'x-api-key': ADMIN_KEY }),
};

export const reviewsApi = {
  list: () => api('/reviews'),
  create: (review) => api('/reviews', 'POST', review),
};

export const cartApi = {
  get: () => api('/cart'),
  add: (productId, qty = 1) => api('/cart', 'POST', { productId, qty }),
  setQty: (productId, qty) => api(`/cart/${productId}`, 'PATCH', { qty }),
  remove: (productId) => api(`/cart/${productId}`, 'DELETE'),
};

export const ordersApi = {
  place: (details) => api('/orders', 'POST', details),
  mine: () => api('/orders'),
};
