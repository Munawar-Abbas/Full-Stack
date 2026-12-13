// ============ SETTINGS ============
export const API = 'http://localhost:3000'; // backend address
export const ADMIN_KEY = 'bazaar-admin-123'; // only for "Add product" (RolesGuard)

export const money = (n) => '$' + Number(n).toFixed(2);

// Single function for all backend calls. Throws Error(message) on failure.
export async function api(path, method = 'GET', body, extraHeaders = {}) {
  let res;
  try {
    res = await fetch(API + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...extraHeaders },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Backend se connect nahi ho saka. Pehle backend chalayen (npm run start:dev).');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    // ExceptionFilter format: { success:false, message: string | string[] }
    const m = data && data.message;
    throw new Error(Array.isArray(m) ? m.join(', ') : m || 'Something went wrong');
  }
  // ResponseInterceptor format: { success:true, data } -> unwrap
  return data && data.success === true ? data.data : data;
}
