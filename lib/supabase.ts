import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'all_day_breakfast' | 'paninis' | 'sandwiches' | 'coffee';
  sort_order: number;
  is_available: boolean;
};

export type CartItem = {
  id: string;
  name: string;
  price: number;
  qty: number;
};

export type Order = {
  id: string;
  order_number: number;
  customer_name: string;
  pickup_note: string;
  items: CartItem[];
  total_price: number;
  status: 'new' | 'preparing' | 'ready' | 'completed';
  created_at: string;
};
