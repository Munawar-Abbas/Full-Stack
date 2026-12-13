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

export default function ProductList({ products, onAdd }) {
  return (
    <section className="container py-4" id="products">
      <h2 className="mb-4">Product listing</h2>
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
                  <button className="btn btn-leaf btn-sm" onClick={() => onAdd(p.id)}>Add to cart</button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
