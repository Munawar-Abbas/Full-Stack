// Lab 12 – Frontend <-> Backend integration test
// Chalane ka tareeqa (backend pehle se chal raha ho):   node scripts/integration-test.mjs
// Customer A = frontend ka asli src/api.js (jo React app use karti hai)
// Customer B = alag session (seedha fetch) -> isolation check karne ke liye
// Note: yeh test database mein thoda test data (1 product, 1 review, 1 order) bana deta hai.
import assert from 'node:assert/strict';

// Node mein browser ka localStorage nahi hota -> chhota sa nakli localStorage
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
};

const { API, getSessionId, productsApi, reviewsApi, cartApi, ordersApi } = await import('../frontend/src/api.js');

// Customer B ke liye raw helper
const B_SESSION = 'customer-b-' + Date.now();
async function raw(path, method = 'GET', body, headers = {}) {
  const res = await fetch(API + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => null);
  return { status: res.status, json, data: json && json.data };
}
const asB = (path, method, body) => raw(path, method, body, { 'x-session-id': B_SESSION });

async function rejects(promise, status, textPart) {
  try {
    await promise;
  } catch (e) {
    assert.equal(e.status, status, `expected HTTP ${status}, got ${e.status} (${e.message})`);
    if (textPart) assert.match(e.message.toLowerCase(), new RegExp(textPart));
    return;
  }
  assert.fail(`expected request to fail with ${status}`);
}

let passed = 0;
async function test(name, fn) {
  try {
    await fn();
    passed++;
    console.log('  ✓', name);
  } catch (e) {
    console.error('  ✗', name, '\n     ', e.message);
    process.exitCode = 1;
  }
}

console.log(`Backend: ${API}\nCustomer A session: ${getSessionId()}\n`);

let backpack, headphones, order;

await test('GET /products returns seeded products (frontend productsApi.list)', async () => {
  const list = await productsApi.list();
  assert.ok(list.length >= 3);
  backpack = list.find((p) => p.name === 'Backpack');
  headphones = list.find((p) => p.name === 'Headphones');
  assert.ok(backpack && headphones);
  assert.equal(typeof backpack.price, 'number'); // numeric transformer: string nahi, number
});

await test('new customer starts with an empty cart', async () => {
  const c = await cartApi.get();
  assert.deepEqual([c.items.length, c.total], [0, 0]);
});

await test('add to cart + same product again merges qty', async () => {
  await cartApi.add(backpack.id, 1);
  await cartApi.add(backpack.id, 1);
  const c = await cartApi.add(headphones.id, 1);
  assert.equal(c.items.length, 2);
  assert.equal(c.items.find((i) => i.productId === backpack.id).qty, 2);
  assert.equal(c.total, 2 * backpack.price + headphones.price);
});

await test('update qty (PATCH) recalculates subtotal and total', async () => {
  const c = await cartApi.setQty(backpack.id, 3);
  assert.equal(c.items.find((i) => i.productId === backpack.id).subtotal, 3 * backpack.price);
  assert.equal(c.total, 3 * backpack.price + headphones.price);
});

await test('customer B does NOT see customer A cart (session isolation)', async () => {
  const r = await asB('/cart');
  assert.equal(r.status, 200);
  assert.equal(r.data.items.length, 0);
});

await test('customer B cannot check out with an empty cart -> 400', async () => {
  const r = await asB('/orders', 'POST', { name: 'B', phone: '03001234567', address: 'Multan' });
  assert.equal(r.status, 400);
  assert.match(String(r.json.message), /Cart is empty/);
});

await test('add unknown product -> 404 with readable message', async () => {
  await rejects(cartApi.add(999999, 1), 404, 'not found');
});

await test('invalid qty -> 400 validation message reaches the frontend', async () => {
  await rejects(cartApi.add(backpack.id, 0), 400, 'qty');
});

await test('checkout with bad phone -> 400 mentioning phone', async () => {
  await rejects(ordersApi.place({ name: 'Ali', phone: 'abc', address: 'Multan' }), 400, 'phone');
});

await test('place order -> totals match, cart is emptied', async () => {
  const expected = 3 * backpack.price + headphones.price;
  order = await ordersApi.place({ name: 'Ali', phone: '0300-1234567', address: 'Multan', payment: 'Cash on delivery' });
  assert.equal(order.total, expected);
  assert.equal(order.items.length, 2);
  const c = await cartApi.get();
  assert.equal(c.items.length, 0);
});

await test('GET /orders shows the order to customer A only', async () => {
  const mine = await ordersApi.mine();
  assert.ok(mine.some((o) => o.id === order.id));
  const theirs = await asB('/orders');
  assert.ok(!theirs.data.some((o) => o.id === order.id));
});

await test('POST /products: no key -> 401, user key -> 403', async () => {
  const body = { name: 'X', price: 1 };
  assert.equal((await raw('/products', 'POST', body)).status, 401);
  assert.equal((await raw('/products', 'POST', body, { 'x-api-key': 'bazaar-user-456' })).status, 403);
});

await test('POST /products with admin key (frontend productsApi.create) works', async () => {
  const p = await productsApi.create({ name: 'Lab12 Test Lamp', price: 12.75, emoji: '💡', img: '', desc: 'test' });
  assert.equal(p.price, 12.75);
  assert.ok((await productsApi.list()).some((x) => x.id === p.id));
});

await test('GET /orders/all is admin only and includes every customer', async () => {
  assert.equal((await raw('/orders/all')).status, 401);
  const r = await raw('/orders/all', 'GET', undefined, { 'x-api-key': 'bazaar-admin-123' });
  assert.equal(r.status, 200);
  assert.ok(r.data.some((o) => o.id === order.id));
});

await test('reviews: create then list (newest first)', async () => {
  const text = 'Lab12 review ' + Date.now();
  await reviewsApi.create({ name: 'Sara', rating: 4, text });
  const list = await reviewsApi.list();
  assert.equal(list[0].text, text);
});

await test('malformed x-session-id -> 400', async () => {
  const r = await raw('/cart', 'GET', undefined, { 'x-session-id': 'bad id!' });
  assert.equal(r.status, 400);
});

await test('CORS: browser preflight from the React dev server is allowed (custom headers)', async () => {
  const res = await fetch(API + '/cart', {
    method: 'OPTIONS',
    headers: {
      Origin: 'http://localhost:5173',
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'content-type,x-session-id,x-api-key',
    },
  });
  assert.ok(res.status < 300);
  assert.equal(res.headers.get('access-control-allow-origin'), 'http://localhost:5173');
  const allowed = (res.headers.get('access-control-allow-headers') || '').toLowerCase();
  assert.ok(allowed.includes('x-session-id') && allowed.includes('x-api-key'));
});

console.log(`\n${passed} passed${process.exitCode ? ', some FAILED' : ' — all good'}`);
