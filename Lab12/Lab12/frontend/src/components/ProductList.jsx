import { money } from '../api.js';

function ProductImage({ product }) {
  // key resets the failed state if the image URL changes
  return product.img ? (
    <img
      key={product.img}
      src={product.img}
      alt={product.name}
      onError={(e) => {
        e.currentTarget.replaceWith(document.createTextNode('📦'));
      }}
    />
  ) : (
    product.emoji
  );
}

// status: 'loading' | 'ready' | 'error'  (Lab 12: backend se data aane tak spinner, fail par Retry)
export default function ProductList({ products, onAdd, busyId, status, error, onRetry }) {
  return (
    <section className="container py-4" id="products">
      <h2 className="mb-4">Product listing</h2>

      {status === 'loading' && (
        <div className="text-center py-5">
          <div className="spinner-border text-success" role="status"></div>
          <div className="text-muted mt-2">Products load ho rahe hain...</div>
        </div>
      )}

      {status === 'error' && (
        <div className="alert alert-danger d-flex justify-content-between align-items-center">
          <span>{error}</span>
          <button className="btn btn-outline-danger btn-sm" onClick={onRetry}>Retry</button>
        </div>
      )}

      {status === 'ready' && products.length === 0 && (
        <div className="alert alert-secondary">Abhi koi product nahi. "Add product" se pehla product add karein.</div>
      )}

      <div className="row g-4">
        {products.map((p) => (
          <div className="col-sm-6 col-lg-4" key={p.id}>
            <div className="card h-100">
              <div className="product-img"><ProductImage product={p} /></div>
              <div className="card-body d-flex flex-column">
                <h5 className="card-title">{p.name}</h5>
                <p className="card-text text-muted">{p.desc}</p>
                <div className="mt-auto d-flex justify-content-between align-items-center">
                  <span className="price">{money(p.price)}</span>
                  <button className="btn btn-leaf btn-sm" disabled={busyId === p.id} onClick={() => onAdd(p.id)}>
                    {busyId === p.id ? 'Adding...' : 'Add to cart'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
