import { money } from '../api.js';

// Lab 12: customer ke purane orders (GET /orders, sirf is browser ke)
export default function Orders({ orders }) {
  return (
    <section className="container pb-5" id="orders">
      <h2 className="mb-4">My orders</h2>
      {orders.length === 0 ? (
        <div className="alert alert-secondary">Abhi tak koi order nahi. Pehla order place karein!</div>
      ) : (
        <div className="d-grid gap-3">
          {orders.map((o) => (
            <div className="card p-3 order-card" key={o.id}>
              <div className="d-flex flex-wrap justify-content-between gap-2">
                <strong>Order #{o.id}</strong>
                <span className="text-muted small">{new Date(o.date).toLocaleString()}</span>
              </div>
              <ul className="mb-2 mt-2 ps-3">
                {(o.items || []).map((i) => (
                  <li key={i.id}>
                    {i.productName} × {i.qty} <span className="text-muted">({money(i.subtotal)})</span>
                  </li>
                ))}
              </ul>
              <div className="d-flex flex-wrap justify-content-between gap-2 small">
                <span className="text-muted">{o.payment} · {o.address}</span>
                <span className="price">Total: {money(o.total)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
