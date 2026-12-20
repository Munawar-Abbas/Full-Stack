import { useState } from 'react';

const empty = { name: '', price: '', emoji: '📦', img: '', desc: '' };

export default function AddProduct({ onSubmit, showAlert }) {
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit() {
    const name = form.name.trim();
    if (!name || form.price === '' || Number(form.price) < 0) {
      return showAlert('Product name aur sahi price likhna zaroori hai.', 'danger');
    }
    setBusy(true);
    const ok = await onSubmit({
      name,
      price: Number(form.price),
      emoji: form.emoji.trim() || '📦',
      img: form.img.trim(),
      desc: form.desc.trim(),
    });
    setBusy(false);
    if (ok) setForm(empty);
  }

  return (
    <section className="container py-5" id="addProduct">
      <h2 className="mb-4">Add product</h2>
      <div className="card p-3">
        <div className="row g-3">
          <div className="col-md-4">
            <label className="form-label">Product name</label>
            <input className="form-control" value={form.name} onChange={set('name')} />
          </div>
          <div className="col-md-2">
            <label className="form-label">Price ($)</label>
            <input type="number" min="0" step="0.01" className="form-control" value={form.price} onChange={set('price')} />
          </div>
          <div className="col-md-2">
            <label className="form-label">Emoji icon</label>
            <input className="form-control" maxLength={2} value={form.emoji} onChange={set('emoji')} />
          </div>
          <div className="col-md-4">
            <label className="form-label">Image URL (optional)</label>
            <input className="form-control" value={form.img} onChange={set('img')} />
          </div>
          <div className="col-12">
            <label className="form-label">Description</label>
            <input className="form-control" value={form.desc} onChange={set('desc')} />
          </div>
          <div className="col-12">
            <button className="btn btn-leaf" disabled={busy} onClick={submit}>
              {busy ? 'Adding...' : 'Add product to store'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
