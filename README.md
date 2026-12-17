# Battery Place Market

A full-stack mobile pickup menu and real-time counter order-management system built with **Next.js**, **TypeScript**, **Tailwind CSS**, and **Supabase (PostgreSQL + Realtime)**, deployed on **Vercel**.

**Live Demo:** https://battery-place-market-p2.vercel.app/

## Features
- **Customer Menu (`/`)**: Browse live menu categories and prices from PostgreSQL, add items to a cart, and submit pickup orders.
- **Staff Counter Queue (`/staff`)**: Receives incoming orders in real time via Supabase Realtime, supports status transitions (`Start Preparing → Mark Ready → Picked Up`), and includes inline menu price editing.
- **Security & Deployment**: Enforces Row-Level Security (RLS) policies and explicit table-level `GRANT`s with public `anon` key exposure scoped via environment variables. Continuously deployed to Vercel from `main`.

## Tech Stack
- **Frontend:** Next.js, TypeScript, Tailwind CSS
- **Backend / Database:** Supabase (PostgreSQL, Realtime, RLS)
- **Deployment:** Vercel + GitHub CI/CD
