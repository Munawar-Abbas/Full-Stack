import { useCallback, useEffect, useRef, useState } from 'react';
import { cartApi, ordersApi, productsApi, reviewsApi } from './api.js';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import ProductList from './components/ProductList.jsx';
import Reviews from './components/Reviews.jsx';
import AddProduct from './components/AddProduct.jsx';
import Cart from './components/Cart.jsx';
import Orders from './components/Orders.jsx';
import CheckoutModal from './components/CheckoutModal.jsx';

export default function App() {
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'  (pehli baar data load)
  const [loadError, setLoadError] = useState('');
  const [addingId, setAddingId] = useState(null); // jis product ka "Add to cart" chal raha hai
  const [alert, setAlert] = useState(null); // { msg, type }
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const alertTimer = useRef();

  const showAlert = useCallback((msg, type = 'success') => {
    setAlert({ msg, type });
    clearTimeout(alertTimer.current);
    alertTimer.current = setTimeout(() => setAlert(null), 3500);
  }, []);

  // Ek api call chalata hai; error aaye to alert dikhata hai aur null return karta hai
  const safe = useCallback(
    async (fn) => {
      try {
        return await fn();
      } catch (e) {
        showAlert(e.message, 'danger');
        return null;
      }
    },
    [showAlert]
  );

  // Page khulte hi (aur Retry par) backend se sab kuch ek saath mangwata hai
  const loadAll = useCallback(async () => {
    setStatus('loading');
    setLoadError('');
    try {
      const [p, r, c, o] = await Promise.all([
        productsApi.list(),
        reviewsApi.list(),
        cartApi.get(),
        ordersApi.mine(),
      ]);
      setProducts(p);
      setReviews(r);
      setCart(c);
      setOrders(o);
      setStatus('ready');
    } catch (e) {
      setLoadError(e.message);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const refresh = async (fn, set) => {
    const data = await safe(fn);
    if (data) set(data);
  };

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
        status={status}
        error={loadError}
        onRetry={loadAll}
        busyId={addingId}
        onAdd={async (productId) => {
          setAddingId(productId);
          const c = await safe(() => cartApi.add(productId, 1));
          setAddingId(null);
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
          const created = await safe(() => reviewsApi.create(review));
          if (created) {
            showAlert('Review post ho gaya. Shukriya!');
            refresh(reviewsApi.list, setReviews);
          }
          return !!created;
        }}
      />

      <AddProduct
        showAlert={showAlert}
        onSubmit={async (product) => {
          const created = await safe(() => productsApi.create(product));
          if (created) {
            showAlert(`"${created.name}" store mein add ho gaya.`);
            refresh(productsApi.list, setProducts);
          }
          return !!created;
        }}
      />

      <Cart
        cart={cart}
        onQty={async (productId, qty) => {
          const c = await safe(() => cartApi.setQty(productId, qty));
          if (c) setCart(c);
        }}
        onRemove={async (productId) => {
          const c = await safe(() => cartApi.remove(productId));
          if (c) setCart(c);
        }}
        onCheckout={() => setCheckoutOpen(true)}
      />

      <Orders orders={orders} />

      <footer className="text-center text-white py-3 footer-bg">
        © 2026 Bazaar Lane · Lab project built with React + Bootstrap 5
      </footer>

      <CheckoutModal
        open={checkoutOpen}
        total={cart.total}
        onClose={() => setCheckoutOpen(false)}
        onSubmit={async (details) => {
          const order = await ordersApi.place(details); // errors modal ke andar dikhte hain
          setCheckoutOpen(false);
          showAlert(`Order #${order.id} place ho gaya! Total: $${Number(order.total).toFixed(2)}`);
          refresh(cartApi.get, setCart);
          refresh(ordersApi.mine, setOrders);
        }}
      />
    </>
  );
}
