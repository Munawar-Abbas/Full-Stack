import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from './api.js';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import ProductList from './components/ProductList.jsx';
import Reviews from './components/Reviews.jsx';
import AddProduct from './components/AddProduct.jsx';
import Cart from './components/Cart.jsx';
import CheckoutModal from './components/CheckoutModal.jsx';

export default function App() {
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [alert, setAlert] = useState(null); // { msg, type }
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const alertTimer = useRef();

  const showAlert = useCallback((msg, type = 'success') => {
    setAlert({ msg, type });
    clearTimeout(alertTimer.current);
    alertTimer.current = setTimeout(() => setAlert(null), 3500);
  }, []);

  // Runs an api call, shows an alert on error, returns null on failure
  const safe = useCallback(
    async (...args) => {
      try {
        return await api(...args);
      } catch (e) {
        showAlert(e.message, 'danger');
        return null;
      }
    },
    [showAlert]
  );

  const loadProducts = useCallback(async () => {
    const data = await safe('/products');
    if (data) setProducts(data);
  }, [safe]);

  const loadReviews = useCallback(async () => {
    const data = await safe('/reviews');
    if (data) setReviews(data);
  }, [safe]);

  const loadCart = useCallback(async () => {
    const data = await safe('/cart');
    if (data) setCart(data);
  }, [safe]);

  useEffect(() => {
    loadProducts();
    loadReviews();
    loadCart();
  }, [loadProducts, loadReviews, loadCart]);

  const cartCount = cart.items.reduce((s, i) => s + i.qty, 0);

  return (
    <>
      <Navbar cartCount={cartCount} />
      <Hero />

      <div className="container my-4" id="alertBox">
        {alert && <div className={`alert alert-${alert.type} mb-0`}>{alert.msg}</div>}
      </div>

      <ProductList
        products={products}
        onAdd={async (productId) => {
          const c = await safe('/cart', 'POST', { productId, qty: 1 });
          if (c) {
            setCart(c);
            showAlert('Cart mein add ho gaya.');
          }
        }}
      />

      <Reviews
        reviews={reviews}
        showAlert={showAlert}
        onSubmit={async (review) => {
          const created = await safe('/reviews', 'POST', review);
          if (created) {
            showAlert('Review post ho gaya. Shukriya!');
            loadReviews();
          }
          return !!created;
        }}
      />

      <AddProduct
        showAlert={showAlert}
        onSubmit={async (product, headers) => {
          const created = await safe('/products', 'POST', product, headers);
          if (created) {
            showAlert(`"${created.name}" store mein add ho gaya.`);
            loadProducts();
          }
          return !!created;
        }}
      />

      <Cart
        cart={cart}
        onQty={async (productId, qty) => {
          const c = await safe(`/cart/${productId}`, 'PATCH', { qty });
          if (c) setCart(c);
        }}
        onRemove={async (productId) => {
          const c = await safe(`/cart/${productId}`, 'DELETE');
          if (c) setCart(c);
        }}
        onCheckout={() => setCheckoutOpen(true)}
      />

      <footer className="text-center text-white py-3 footer-bg">
        © 2026 Bazaar Lane · Lab project built with React + Bootstrap 5
      </footer>

      <CheckoutModal
        open={checkoutOpen}
        total={cart.total}
        onClose={() => setCheckoutOpen(false)}
        onSubmit={async (details) => {
          const order = await api('/orders', 'POST', details); // errors shown inside modal
          setCheckoutOpen(false);
          showAlert(`Order #${order.id} place ho gaya! Total: $${Number(order.total).toFixed(2)}`);
          loadCart();
        }}
      />
    </>
  );
}
