import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { calcularResumenCarritoLocal } from '../utils/promoCalculator';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('gm_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [promociones, setPromociones] = useState([]);

  useEffect(() => {
    localStorage.setItem('gm_cart', JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    api
      .get('/promociones/activas')
      .then((res) => setPromociones(res.data || []))
      .catch(() => setPromociones([]));
  }, []);

  const addItem = (producto, cantidad = 1) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.producto.id === producto.id);
      if (idx >= 0) {
        const next = [...prev];
        const maxStock = producto.stock ?? 99;
        next[idx] = {
          ...next[idx],
          cantidad: Math.min(maxStock, next[idx].cantidad + cantidad)
        };
        return next;
      }
      return [...prev, { producto, cantidad: Math.min(producto.stock ?? 99, cantidad) }];
    });
  };

  const updateCantidad = (productoId, cantidad) => {
    if (cantidad <= 0) {
      removeItem(productoId);
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.producto.id === productoId
          ? { ...i, cantidad: Math.min(i.producto.stock ?? 99, cantidad) }
          : i
      )
    );
  };

  const removeItem = (productoId) => {
    setItems((prev) => prev.filter((i) => i.producto.id !== productoId));
  };

  const clearCart = () => setItems([]);

  const resumen = calcularResumenCarritoLocal(items, promociones);
  const totalItems = items.reduce((sum, i) => sum + i.cantidad, 0);

  return (
    <CartContext.Provider
      value={{ items, totalItems, resumen, promociones, addItem, updateCantidad, removeItem, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
