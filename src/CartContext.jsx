import React, { createContext, useContext, useState, useEffect } from 'react';
import shop from './shop.json';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cart')) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(items));
  }, [items]);

  const addItem = (item) => {
    // item: { id, title, size, border, price, image, quantity }
    setItems(prev => {
      const existing = prev.find(i => i.id === item.id && i.size === item.size && i.border === item.border);
      if (existing) {
        return prev.map(i =>
          i.id === item.id && i.size === item.size && i.border === item.border
            ? { ...i, quantity: Math.min(3, i.quantity + item.quantity) }
            : i
        );
      }
      return [...prev, { ...item }];
    });
  };

  const removeItem = (id, size, border) => {
    setItems(prev => prev.filter(i => !(i.id === id && i.size === size && i.border === border)));
  };

  const updateQuantity = (id, size, border, qty) => {
    if (qty <= 0) {
      removeItem(id, size, border);
      return;
    }
    setItems(prev => prev.map(i =>
      i.id === id && i.size === size && i.border === border
        ? { ...i, quantity: Math.min(3, qty) }
        : i
    ));
  };

  const clearCart = () => setItems([]);

  // Prices from shop.json (same as checkout), not whatever was saved in the cart.
  const total = items.reduce((sum, i) => sum + (shop.prices[i.size] || i.price) * i.quantity, 0);
  const count = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, clearCart, total, count }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
