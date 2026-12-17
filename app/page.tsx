'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase, MenuItem, CartItem } from '@/lib/supabase';

const CATEGORIES: {
  key: MenuItem['category'];
  label: string;
  subtitle: string;
}[] = [
  {
    key: 'all_day_breakfast',
    label: 'All-Day Breakfast',
    subtitle: 'Served open to close — no cutoff time',
  },
  {
    key: 'paninis',
    label: 'Paninis',
    subtitle: 'Hot pressed to order',
  },
  {
    key: 'sandwiches',
    label: 'Sandwiches',
    subtitle: 'Classic deli favorites',
  },
  {
    key: 'coffee',
    label: 'Coffee',
    subtitle: 'Full hot, iced & espresso selection',
  },
];

export default function MenuPage() {
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [pickupNote, setPickupNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<number | null>(null);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    async function loadMenu() {
      const { data, error } = await supabase
        .from('menu_items')
        .select('*')
        .eq('is_available', true)
        .order('sort_order', { ascending: true });

      if (!error && data) {
        setMenu(data as MenuItem[]);
      }
      setLoading(false);
    }
    loadMenu();
  }, []);

  const addToCart = (item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) {
        return prev.map((c) =>
          c.id === item.id ? { ...c, qty: c.qty + 1 } : c
        );
      }
      return [...prev, { id: item.id, name: item.name, price: Number(item.price), qty: 1 }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.id === id ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0)
    );
  };

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || cart.length === 0) return;

    setSubmitting(true);
    const { data, error } = await supabase
      .from('orders')
      .insert({
        customer_name: customerName.trim(),
        pickup_note: pickupNote.trim(),
        items: cart,
        total_price: Number(cartTotal.toFixed(2)),
        status: 'new',
      })
      .select('order_number')
      .single();

    setSubmitting(false);

    if (!error && data) {
      setConfirmedOrder(data.order_number);
      setCart([]);
      setCustomerName('');
      setPickupNote('');
      setCartOpen(false);
    } else {
      alert('Could not place order. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 pb-28">
      {/* Header */}
      <header className="bg-emerald-900 text-white px-4 py-5 shadow-sm">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Battery Place Market</h1>
            <p className="text-emerald-100 text-sm">
              77 Battery Place · All-Day Breakfast, Deli & Coffee · Pay at Pickup
            </p>
          </div>
          <Link
            href="/staff"
            className="text-xs font-medium bg-emerald-800 hover:bg-emerald-700 px-3 py-1.5 rounded-lg whitespace-nowrap"
          >
            Staff View
          </Link>
        </div>
      </header>

      {/* Sticky Category Tabs */}
      <nav className="sticky top-0 z-10 bg-white border-b border-stone-200 px-4 py-2.5 overflow-x-auto">
        <div className="max-w-3xl mx-auto flex gap-2">
          {CATEGORIES.map((cat) => (
            <a
              key={cat.key}
              href={`#${cat.key}`}
              className="px-3.5 py-1.5 rounded-full text-sm font-medium bg-stone-100 hover:bg-emerald-100 hover:text-emerald-900 whitespace-nowrap transition"
            >
              {cat.label}
            </a>
          ))}
        </div>
      </nav>

      {/* Order Confirmation Banner */}
      {confirmedOrder !== null && (
        <div className="max-w-3xl mx-auto px-4 pt-5">
          <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="font-bold text-lg">Order #{confirmedOrder} sent to the counter!</p>
              <p className="text-sm">Head to the counter to pay and pick up when ready.</p>
            </div>
            <button
              onClick={() => setConfirmedOrder(null)}
              className="text-sm underline font-medium"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Menu Sections */}
      <main className="max-w-3xl mx-auto px-4 py-6 space-y-10">
        {loading ? (
          <p className="text-stone-500 text-center py-12">Loading menu...</p>
        ) : (
          CATEGORIES.map((cat) => {
            const items = menu.filter((m) => m.category === cat.key);
            if (items.length === 0) return null;

            return (
              <section key={cat.key} id={cat.key} className="scroll-mt-16">
                <div className="mb-3 flex items-baseline justify-between border-b border-stone-200 pb-2">
                  <div>
                    <h2 className="text-xl font-bold flex items-center gap-2">
                      {cat.label}
                      {cat.key === 'all_day_breakfast' && (
                        <span className="text-xs font-semibold bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full">
                          All Day
                        </span>
                      )}
                    </h2>
                    <p className="text-sm text-stone-500">{cat.subtitle}</p>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {items.map((item) => {
                    const inCart = cart.find((c) => c.id === item.id);
                    return (
                      <div
                        key={item.id}
                        className="bg-white border border-stone-200 rounded-xl p-4 flex flex-col justify-between shadow-sm"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-semibold text-base">{item.name}</h3>
                            <span className="font-bold text-emerald-900 whitespace-nowrap">
                              ${Number(item.price).toFixed(2)}
                            </span>
                          </div>
                          {item.description && (
                            <p className="text-sm text-stone-500 mt-1">{item.description}</p>
                          )}
                        </div>

                        <div className="mt-4">
                          {inCart ? (
                            <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-lg px-2 py-1">
                              <button
                                onClick={() => updateQty(item.id, -1)}
                                className="w-8 h-8 font-bold text-emerald-900 hover:bg-emerald-100 rounded"
                              >
                                −
                              </button>
                              <span className="font-semibold text-sm">{inCart.qty} in cart</span>
                              <button
                                onClick={() => updateQty(item.id, 1)}
                                className="w-8 h-8 font-bold text-emerald-900 hover:bg-emerald-100 rounded"
                              >
                                +
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => addToCart(item)}
                              className="w-full py-2 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-medium transition"
                            >
                              Add to Order
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })
        )}
      </main>

      {/* Floating Cart Button */}
      {cartCount > 0 && !cartOpen && (
        <div className="fixed bottom-4 inset-x-4 max-w-3xl mx-auto">
          <button
            onClick={() => setCartOpen(true)}
            className="w-full bg-emerald-900 hover:bg-emerald-800 text-white py-3.5 px-5 rounded-xl shadow-lg flex items-center justify-between font-semibold"
          >
            <span>View Pickup Order ({cartCount})</span>
            <span>${cartTotal.toFixed(2)}</span>
          </button>
        </div>
      )}

      {/* Cart Checkout Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-30 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-md rounded-t-2xl sm:rounded-2xl p-5 max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <h2 className="text-lg font-bold">Your Pickup Order</h2>
              <button
                onClick={() => setCartOpen(false)}
                className="text-stone-500 hover:text-stone-900 text-sm font-medium"
              >
                Close
              </button>
            </div>

            <div className="space-y-3 mb-5">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-2 text-sm">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-stone-500">${item.price.toFixed(2)} each</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQty(item.id, -1)}
                      className="w-7 h-7 rounded bg-stone-100 font-bold"
                    >
                      −
                    </button>
                    <span className="w-5 text-center font-medium">{item.qty}</span>
                    <button
                      onClick={() => updateQty(item.id, 1)}
                      className="w-7 h-7 rounded bg-stone-100 font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSubmitOrder} className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Your Name *</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Alex"
                  className="w-full border border-stone-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Notes (bread, iced/hot, etc.)</label>
                <input
                  type="text"
                  value={pickupNote}
                  onChange={(e) => setPickupNote(e.target.value)}
                  placeholder="e.g. Everything bagel, iced with oat milk"
                  className="w-full border border-stone-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div className="flex justify-between font-bold text-base pt-2 border-t">
                <span>Total (pay at counter)</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-emerald-800 hover:bg-emerald-900 disabled:bg-stone-400 text-white font-semibold py-3 rounded-xl transition"
              >
                {submitting ? 'Sending Order...' : 'Place Pickup Order'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
