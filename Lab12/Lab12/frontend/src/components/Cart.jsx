import { money } from '../api.js';

export default function Cart({ cart, onQty, onRemove, onCheckout }) {
  return (
    <section className="container pb-5" id="cart">
      <h2 className="mb-4">Your cart</h2>
      {cart.items.length === 0 ? (
        <div className="alert alert-secondary">Aap ka cart khali hai. Upar se products add karein.</div>
      ) : (
        <>
          <div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr><th>Product</th><th>Price</th><th>Quantity</th><th>Subtotal</th><th></th></tr>
              </thead>
              <tbody>
                {cart.items.map((i) => (
                  <tr key={i.productId}>
                    <td>{i.product.emoji} {i.product.name}</td>
                    <td>{money(i.product.price)}</td>
                    <td>
                      <input
                        type="number"
                        min="1"
                        className="form-control qty"
                        defaultValue={i.qty}
                        key={i.qty}
                        onBlur={(e) => {
                          const q = parseInt(e.target.value, 10);
                          if (q >= 1 && q !== i.qty) onQty(i.productId, q);
                        }}
                        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                      />
                    </td>
                    <td className="price">{money(i.subtotal)}</td>
                    <td>
                      <button className="btn btn-outline-danger btn-sm" onClick={() => onRemove(i.productId)}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="d-flex justify-content-between align-items-center">
            <h4 className="mb-0">Total: <span className="price">{money(cart.total)}</span></h4>
            <button className="btn btn-leaf btn-lg" onClick={onCheckout}>Checkout</button>
          </div>
        </>
      )}
    </section>
  );
}
