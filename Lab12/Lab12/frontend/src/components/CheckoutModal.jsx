import { useEffect, useState } from 'react';
import { money } from '../api.js';

const PAYMENTS = ['Cash on delivery', 'Credit / debit card', 'Bank transfer'];

export default function CheckoutModal({ open, total, onClose, onSubmit }) {
  const [form, setForm] = useState({ name: '', phone: '', address: '', payment: PAYMENTS[0] });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  useEffect(() => {
    if (open) setErr('');
  }, [open]);

  if (!open) return null;

  async function submit() {
    const name = form.name.trim();
    const phone = form.phone.trim();
    const address = form.address.trim();
    if (!name || !phone || !address) {
      setErr('Naam, phone aur address zaroori hain.');
      return;
    }
    setBusy(true);
    setErr('');
    try {
      await onSubmit({ name, phone, address, payment: form.payment });
      setForm({ name: '', phone: '', address: '', payment: PAYMENTS[0] });
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="modal fade show d-block" tabIndex="-1" onClick={onClose}>
        <div className="modal-dialog modal-lg" onClick={(e) => e.stopPropagation()}>
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Checkout</h5>
              <button className="btn-close" onClick={onClose}></button>
            </div>
            <div className="modal-body">
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Full name</label>
                  <input className="form-control" value={form.name} onChange={set('name')} />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Phone</label>
                  <input className="form-control" value={form.phone} onChange={set('phone')} />
                </div>
                <div className="col-12">
                  <label className="form-label">Delivery address</label>
                  <input className="form-control" value={form.address} onChange={set('address')} />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Payment method</label>
                  <select className="form-select" value={form.payment} onChange={set('payment')}>
                    {PAYMENTS.map((p) => <option key={p}>{p}</option>)}
                  </select>
                </div>
                <div className="col-md-6 d-flex align-items-end">
                  <h5 className="mb-0">Order total: <span className="price">{money(total)}</span></h5>
                </div>
              </div>
              <div className="text-danger small mt-2">{err}</div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-leaf" disabled={busy} onClick={submit}>
                {busy ? 'Placing order...' : 'Place order'}
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show"></div>
    </>
  );
}
