export default function Hero() {
  return (
    <header className="hero py-5" id="home">
      <div className="container">
        <div className="row align-items-center g-4">
          <div className="col-md-7">
            <h1>Everyday things, picked with care.</h1>
            <p className="lead mt-3">
              Shop bags, gadgets, kitchenware and more. Add items to your cart and check out in a few clicks.
            </p>
            <a href="#products" className="btn btn-leaf btn-lg me-2">Shop products</a>
            <a href="#cart" className="btn btn-outline-dark btn-lg">View cart</a>
          </div>
          <div className="col-md-5 text-center hero-art">🎒🎧☕</div>
        </div>
      </div>
    </header>
  );
}
