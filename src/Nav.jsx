import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useCart } from './CartContext.jsx';
import shop from './shop.json';

const FALLBACK_IMG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1' height='1'%3E%3Crect width='1' height='1' fill='%23D9D9D9'/%3E%3C/svg%3E";

function Nav() {
  const location = useLocation();
  const navigate = useNavigate();
  const showBack = location.pathname.startsWith('/print/') || location.pathname === '/contact';
  const { items, removeItem, updateQuantity, total, count } = useCart();
  const [cartOpen, setCartOpen] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState(null);
  const [region, setRegion] = useState(() => {
    try { return localStorage.getItem('shippingRegion') || 'australia'; } catch { return 'australia'; }
  });
  const chooseRegion = (r) => {
    setRegion(r);
    try { localStorage.setItem('shippingRegion', r); } catch {}
  };
  const shippingFrom = Math.min(...shop.shipping[region].options.map(o => o.amount));
  const cartRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (cartRef.current && !cartRef.current.contains(e.target)) {
        setCartOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCheckout = async () => {
    if (items.length === 0) return;
    setCheckingOut(true);
    setCheckoutError(null);
    try {
      const res = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Only what was chosen; checkout sets the prices itself.
        body: JSON.stringify({
          region,
          items: items.map(item => ({
            id: item.id,
            size: item.size,
            border: item.border,
            image: item.image,
            quantity: item.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        setCheckoutError(data.error || 'something went wrong');
        setCheckingOut(false);
      }
    } catch (err) {
      setCheckoutError('could not reach checkout');
      setCheckingOut(false);
    }
  };

  return createPortal(
    <nav className="nav">
      <div className="nav-left">
        <button
          className="nav-home"
          onClick={() => navigate('/', { state: { direction: 'back' } })}
        >
          {showBack && <span className="nav-back">←</span>}
          <span className="nav-label">alchemy_oliver</span>
        </button>
      </div>
      <div className="nav-center">
        <Link to="/contact" className="nav-contact">contact</Link>
      </div>
      <div className="nav-right">
        <a href="https://instagram.com/alchemyoliver" target="_blank" rel="noopener noreferrer" className="nav-contact">instagram</a>
        <div className="nav-cart-wrapper" ref={cartRef}>
          <button
            className="nav-contact nav-cart-btn"
            onClick={() => setCartOpen(prev => !prev)}
          >
            cart{count > 0 ? ` (${count})` : ''}
          </button>
          {cartOpen && (
            <div className="cart-dropdown">
              {items.length === 0 ? (
                <p className="cart-empty">your cart is empty</p>
              ) : (
                <>
                  <div className="cart-items">
                    {items.map(item => (
                      <div key={`${item.id}-${item.size}-${item.border}`} className="cart-item">
                        <img src={item.image} alt={item.title} className="cart-item-thumb" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_IMG; }} />
                        <div className="cart-item-info">
                          <span className="cart-item-title">{item.title}</span>
                          <div className="cart-item-qty">
                            <button
                              className="cart-qty-btn"
                              onClick={(e) => { e.stopPropagation(); updateQuantity(item.id, item.size, item.border, item.quantity - 1); }}
                            >−</button>
                            <span className="cart-qty-num">{item.quantity}</span>
                            <button
                              className="cart-qty-btn"
                              onClick={(e) => { e.stopPropagation(); updateQuantity(item.id, item.size, item.border, item.quantity + 1); }}
                              disabled={item.quantity >= 3}
                            >+</button>
                            <span className="cart-item-detail">{item.size} · {item.border}</span>
                          </div>
                        </div>
                        <span className="cart-item-price">${(shop.prices[item.size] || item.price) * item.quantity}</span>
                        <button
                          className="cart-item-remove"
                          onClick={(e) => { e.stopPropagation(); removeItem(item.id, item.size, item.border); }}
                        >×</button>
                      </div>
                    ))}
                  </div>
                  <div className="cart-shipping">
                    <span className="cart-shipping-label">shipping to</span>
                    <div className="cart-shipping-options">
                      {[['australia', 'australia'], ['international', 'international']].map(([key, label]) => (
                        <button
                          key={key}
                          className={`cart-region-btn ${region === key ? 'active' : ''}`}
                          onClick={(e) => { e.stopPropagation(); chooseRegion(key); }}
                        >{label}</button>
                      ))}
                    </div>
                  </div>
                  <div className="cart-total">
                    <span>total</span>
                    <span>${total} <span className="keep-case">AUD</span></span>
                  </div>
                  <p className="cart-shipping-note">+ shipping from <span className="keep-case">A${shippingFrom}</span>, chosen at checkout</p>
                  {checkoutError && (
                    <p className="cart-error">{checkoutError}</p>
                  )}
                  <button
                    className="dm-button cart-checkout-btn"
                    onClick={handleCheckout}
                    disabled={checkingOut}
                  >
                    {checkingOut ? 'loading...' : 'checkout'}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>,
    document.body
  );
}

export default Nav;
