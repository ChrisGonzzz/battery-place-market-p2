'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase, Order, MenuItem } from '@/lib/supabase';

export default function StaffPage() {
  const [tab, setTab] = useState<'orders' | 'prices'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [editingPrice, setEditingPrice] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchOrders();
    fetchMenu();

    // Live updates via Supabase Realtime
    const channel = supabase
      .channel('staff-orders')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        () => fetchOrders()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  async function fetchOrders() {
    const { data } = await supabase
      .from('orders')
      .select('*')
      .neq('status', 'completed')
      .order('created_at', { ascending: true });

    if (data) setOrders(data as Order[]);
  }

  async function fetchMenu() {
    const { data } = await supabase
      .from('menu_items')
      .select('*')
      .order('category', { ascending: true })
      .order('sort_order', { ascending: true });

    if (data) setMenu(data as MenuItem[]);
  }

  async function updateStatus(id: string, status: Order['status']) {
    await supabase.from('orders').update({ status }).eq('id', id);
    fetchOrders();
  }

  async function savePrice(item: MenuItem) {
    const raw = editingPrice[item.id];
    const parsed = Number(raw);
    if (isNaN(parsed) || parsed < 0) return;

    await supabase.from('menu_items').update({ price: parsed }).eq('id', item.id);
    setEditingPrice((prev) => {
      const next = { ...prev };
      delete next[item.id];
      return next;
    });
    fetchMenu();
  }

  const badgeStyle = (status: Order['status']) => {
    if (status === 'new') return 'bg-amber-100 text-amber-900 border-amber-300';
    if (status === 'preparing') return 'bg-blue-100 text-blue-900 border-blue-300';
    return 'bg-emerald-100 text-emerald-900 border-emerald-300';
  };

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900">
      <header className="bg-stone-900 text-white px-4 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold">Counter Tablet — Battery Place Market</h1>
            <p className="text-stone-400 text-xs">Live pickup orders & quick price editor</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setTab('orders')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                tab === 'orders' ? 'bg-emerald-600 text-white' : 'bg-stone-800 text-stone-200'
              }`}
            >
              Orders ({orders.length})
            </button>
            <button
              onClick={() => setTab('prices')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                tab === 'prices' ? 'bg-emerald-600 text-white' : 'bg-stone-800 text-stone-200'
              }`}
            >
              Edit Prices
            </button>
            <Link
              href="/"
              className="px-3 py-1.5 rounded-lg text-sm font-medium bg-stone-700 hover:bg-stone-600"
            >
              Menu
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4">
        {tab === 'orders' ? (
          orders.length === 0 ? (
            <div className="bg-white rounded-xl border border-stone-200 p-12 text-center text-stone-500">
              No active pickup orders right now. New orders will appear here automatically.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-xl border border-stone-200 p-4 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-lg">#{order.order_number}</span>
                      <span
                        className={`text-xs font-semibold uppercase px-2.5 py-0.5 rounded-full border ${badgeStyle(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                    </div>

                    <p className="font-semibold text-base">{order.customer_name}</p>
                    {order.pickup_note && (
                      <p className="text-sm text-amber-800 bg-amber-50 rounded px-2 py-1 mt-1">
                        Note: {order.pickup_note}
                      </p>
                    )}

                    <ul className="mt-3 space-y-1 text-sm border-t border-stone-100 pt-2">
                      {order.items.map((item, idx) => (
                        <li key={idx} className="flex justify-between">
                          <span>
                            {item.qty}× {item.name}
                          </span>
                          <span className="text-stone-500">
                            ${(item.price * item.qty).toFixed(2)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <p className="font-bold text-right mt-2 text-sm">
                      Total: ${Number(order.total_price).toFixed(2)}
                    </p>
                  </div>

                  <div className="mt-4 flex gap-2">
                    {order.status === 'new' && (
                      <button
                        onClick={() => updateStatus(order.id, 'preparing')}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg font-semibold text-sm"
                      >
                        Start Preparing
                      </button>
                    )}
                    {order.status === 'preparing' && (
                      <button
                        onClick={() => updateStatus(order.id, 'ready')}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-lg font-semibold text-sm"
                      >
                        Mark Ready
                      </button>
                    )}
                    {order.status === 'ready' && (
                      <button
                        onClick={() => updateStatus(order.id, 'completed')}
                        className="flex-1 bg-stone-800 hover:bg-stone-900 text-white py-2.5 rounded-lg font-semibold text-sm"
                      >
                        Picked Up
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-stone-50 border-b border-stone-200">
                <tr>
                  <th className="p-3 font-semibold">Item</th>
                  <th className="p-3 font-semibold">Category</th>
                  <th className="p-3 font-semibold">Price ($)</th>
                  <th className="p-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {menu.map((item) => (
                  <tr key={item.id}>
                    <td className="p-3 font-medium">{item.name}</td>
                    <td className="p-3 text-stone-500 capitalize">
                      {item.category.replace(/_/g, ' ')}
                    </td>
                    <td className="p-3">
                      <input
                        type="number"
                        step="0.05"
                        min="0"
                        value={editingPrice[item.id] ?? Number(item.price).toFixed(2)}
                        onChange={(e) =>
                          setEditingPrice((prev) => ({
                            ...prev,
                            [item.id]: e.target.value,
                          }))
                        }
                        className="w-24 border border-stone-300 rounded px-2 py-1"
                      />
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => savePrice(item)}
                        disabled={editingPrice[item.id] === undefined}
                        className="bg-emerald-700 hover:bg-emerald-800 disabled:bg-stone-300 text-white px-3 py-1 rounded font-medium"
                      >
                        Save
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
