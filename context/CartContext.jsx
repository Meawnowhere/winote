"use client";

import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "winote_cart";
const GIFT_NOTE_STORAGE_KEY = "winote_gift_notes";
const GIFT_NOTE_TEXT_STORAGE_KEY = "winote_gift_note_text";
export const GIFT_NOTE_FEE = 50;

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [giftNotes, setGiftNotes] = useState(false);
  const [giftNoteText, setGiftNoteText] = useState("");
  const [hydrated, setHydrated] = useState(false);

  // Load from localStorage once on mount.
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) setItems(JSON.parse(stored));
      const storedGiftNotes = window.localStorage.getItem(
        GIFT_NOTE_STORAGE_KEY,
      );
      if (storedGiftNotes) setGiftNotes(storedGiftNotes === "true");
      const storedGiftNoteText = window.localStorage.getItem(
        GIFT_NOTE_TEXT_STORAGE_KEY,
      );
      if (storedGiftNoteText) setGiftNoteText(storedGiftNoteText);
    } catch {
      // ignore corrupt/unavailable storage
    }
    setHydrated(true);
  }, []);

  // Persist whenever items change (after initial hydration).
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        GIFT_NOTE_STORAGE_KEY,
        giftNotes ? "true" : "false",
      );
    } catch {
      // ignore
    }
  }, [giftNotes, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(GIFT_NOTE_TEXT_STORAGE_KEY, giftNoteText);
    } catch {
      // ignore
    }
  }, [giftNoteText, hydrated]);

  // entry: { id, type: 'product' | 'bundle' | 'digital', name_en, name_ar, price, image, quantity }
  const addItem = (entry, quantity = 1) => {
    const key = `${entry.type}:${entry.id}`;
    setItems((prev) => {
      const existing = prev.find((i) => `${i.type}:${i.id}` === key);
      if (existing) {
        return prev.map((i) =>
          `${i.type}:${i.id}` === key
            ? { ...i, quantity: i.quantity + quantity }
            : i,
        );
      }
      return [...prev, { ...entry, quantity }];
    });
  };

  const removeItem = (type, id) => {
    setItems((prev) => prev.filter((i) => !(i.type === type && i.id === id)));
  };

  const updateQuantity = (type, id, quantity) => {
    setItems((prev) =>
      prev.map((i) =>
        i.type === type && i.id === id
          ? { ...i, quantity: Math.max(1, quantity) }
          : i,
      ),
    );
  };

  const clearCart = () => {
    setItems([]);
    setGiftNotes(false);
    setGiftNoteText("");
  };

  const count = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        count,
        subtotal,
        giftNotes,
        setGiftNotes,
        giftNoteText,
        setGiftNoteText,
        giftNoteFee: giftNotes ? GIFT_NOTE_FEE : 0,
        hydrated,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
