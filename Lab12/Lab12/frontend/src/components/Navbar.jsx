import { useState } from 'react';

export default function Navbar({ cartCount }) {
  const [open, setOpen] = useState(false);
  const links = [
    ['#home', 'Home'],
    ['#products', 'Products'],
    ['#reviews', 'Reviews'],
    ['#addProduct', 'Add product'],
    ['#orders', 'My orders'],
  ];
  return (
    <nav className="navbar navbar-expand-lg navbar-dark sticky-top">
      <div className="container">
        <a className="navbar-brand" href="#home">🛍️ Bazaar Lane</a>
        <button className="navbar-toggler" onClick={() => setOpen(!open)}>
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className={`collapse navbar-collapse ${open ? 'show' : ''}`}>
          <ul className="navbar-nav me-auto">
            {links.map(([href, label]) => (
              <li className="nav-item" key={href}>
                <a className="nav-link" href={href} onClick={() => setOpen(false)}>{label}</a>
              </li>
            ))}
            <li className="nav-item">
              <a className="nav-link" href="#cart" onClick={() => setOpen(false)}>
                Cart <span className="badge bg-warning text-dark">{cartCount}</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}
