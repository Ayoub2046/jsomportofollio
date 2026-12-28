# Jsomtech Portfolio & Agency Website

A modern agency and portfolio landing page built with **Astro**, **Tailwind CSS**, and **Supabase** as the full backend & Admin CMS.

## Features
- **Preserved Clean Layout** updated exclusively with the Jsomtech brand palette (`#6027ff`, `#130c2d`, `#000000`, `#eef0f4`) and logo.
- **Projects Portfolio Section** with category filtering, tech tags, live demo & GitHub links.
- **Clients Section** showing client logo images (reuses `brands` logos; title editable via `brands_title`).
- **Highlights Section** featured-work grid (image, category, title, View Details link) styled after [recent.so/highlights](https://recent.so/highlights/), backed by a `highlights` table.
- **Direct Visitor Email Delivery** routing every Hero email signup and Contact modal message straight to `info@jsomtech.com` (or any email address the admin updates in `/admin`), with optional SMTP/Resend support via `/api/send-email` and automatic zero-config FormSubmit AJAX delivery.
- **Full Supabase Backend** (`supabase/schema.sql`) covering all sections, media uploads via Supabase Storage (`site-assets`), and visitor lead capture.
- **Admin Dashboard (`/admin`)** protected by Supabase Auth to edit every section, update or test the receiving contact email anytime, manage services, projects, brands, stats, features, CTA, footer, and view incoming leads.

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up Supabase Database**
   - Create a project at [supabase.com](https://supabase.com).
   - Open **SQL Editor** in your Supabase dashboard and run the entire contents of `supabase/schema.sql`.
   - Go to **Authentication &rarr; Users** and create your Admin user (email + password).

3. **Configure Environment Variables**
   - Copy `.env.example` to `.env`:
     ```bash
     cp .env.example .env
     ```
   - Fill in `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_ANON_KEY` from **Supabase &rarr; Project Settings &rarr; API**.

4. **Run Development Server**
   ```bash
   npm run dev
   ```
   - Public website: `http://localhost:4321/`
   - Admin dashboard: `http://localhost:4321/admin`

## Build
```bash
npm run build
```
