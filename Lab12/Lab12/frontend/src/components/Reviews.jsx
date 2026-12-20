import { useState } from 'react';

export default function Reviews({ reviews, onSubmit, showAlert }) {
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!name.trim() || !text.trim()) {
      return showAlert('Naam aur review likhna zaroori hai.', 'danger');
    }
    setBusy(true);
    const ok = await onSubmit({ name: name.trim(), rating: Number(rating), text: text.trim() });
    setBusy(false);
    if (ok) {
      setName('');
      setText('');
    }
  }

  return (
    <section className="py-5 reviews-bg" id="reviews">
      <div className="container">
        <h2 className="mb-4">Customer reviews</h2>
        <div className="row g-4">
          <div className="col-lg-7">
            <div className="d-grid gap-3">
              {reviews.length === 0 ? (
                <div className="text-muted">Abhi tak koi review nahi. Pehla review aap likhein!</div>
              ) : (
                reviews.map((r) => (
                  <div className="card p-3 review" key={r.id}>
                    <div className="d-flex justify-content-between">
                      <strong>{r.name}</strong>
                      <span className="text-warning">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                    </div>
                    <p className="mb-0 mt-1">{r.text}</p>
                  </div>
                ))
              )}
            </div>
          </div>
          <div className="col-lg-5">
            <div className="card p-3">
              <h5>Write a review</h5>
              <input className="form-control mb-2" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
              <select className="form-select mb-2" value={rating} onChange={(e) => setRating(e.target.value)}>
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>{n} star{n > 1 ? 's' : ''}</option>
                ))}
              </select>
              <textarea className="form-control mb-2" rows="3" placeholder="What did you think?" value={text} onChange={(e) => setText(e.target.value)} />
              <button className="btn btn-leaf" disabled={busy} onClick={submit}>{busy ? 'Posting...' : 'Post review'}</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
