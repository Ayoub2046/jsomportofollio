-- =============================================================================
-- Jsomtech Portfolio & Agency — Complete Supabase Database Schema & Seed Data
-- =============================================================================
-- Run this entire script in your Supabase Dashboard -> SQL Editor.
-- It creates all tables, storage bucket, RLS policies, and initial seed data
-- covering every section of the website and the /admin dashboard.
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. SITE SETTINGS (Navbar, Brand, Logo, Section Headers)
-- -----------------------------------------------------------------------------
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  brand_name text not null default 'Jsomtech',
  logo_url text not null default '/images/jsomtech-logo.webp',
  site_title text not null default 'Welcome to Jsomtech',
  meta_description text not null default 'Jsomtech - Digital Solutions, Web Development & Marketing Agency',
  nav_items jsonb not null default '[
    {"text": "Home", "href": "/"},
    {"text": "Clients", "href": "/clients"},
    {"text": "Services", "href": "/services"},
    {"text": "Projects", "href": "/projects"},
    {"text": "Highlights", "href": "/highlights"},
    {"text": "About us", "href": "/about-us"},
    {"text": "Features", "href": "/features"}
  ]'::jsonb,
  nav_cta_text text not null default 'Get Started',
  nav_cta_href text not null default '/cta',
  brands_title text not null default 'Trusted by companies like',
  services_title text not null default 'What we offer',
  services_subtitle text not null default 'We deliver modern digital engineering, design, and strategic marketing tailored to grow your brand.',
  projects_title text not null default 'Our Featured Projects',
  projects_subtitle text not null default 'Explore selected platforms, websites, and digital products crafted by Jsomtech.',
  contact_email text not null default 'info@jsomtech.com',
  updated_at timestamptz not null default now()
);

-- Added for Clients + Highlights + Testimonials sections & default receiving email (safe re-run on existing databases)
alter table public.site_settings add column if not exists highlights_title text not null default 'Highlights';
alter table public.site_settings add column if not exists highlights_subtitle text not null default 'Our Latest Projects';
alter table public.site_settings add column if not exists behance_url text not null default '';
alter table public.site_settings add column if not exists testimonials_title text not null default 'What Our Clients Say';
alter table public.site_settings add column if not exists testimonials_subtitle text not null default 'Real feedback from founders, brands, and growing teams who partnered with Jsomtech.';
alter table public.site_settings alter column contact_email set default 'info@jsomtech.com';
update public.site_settings set contact_email = 'info@jsomtech.com' where id = 1 and (contact_email = 'contact@jsomtech.com' or btrim(contact_email) = '');

-- -----------------------------------------------------------------------------
-- 2. HERO SECTION
-- -----------------------------------------------------------------------------
create table if not exists public.hero_section (
  id integer primary key default 1 check (id = 1),
  headline_prefix text not null default 'Digital Solutions &',
  headline_highlight text not null default 'Marketing',
  headline_suffix text not null default 'Built for Growth.',
  description text not null default 'Jsomtech builds high-converting digital products, scalable web platforms, and strategic marketing campaigns that accelerate your business.',
  email_placeholder text not null default 'johndoe@gmail.com',
  cta_button_text text not null default 'Get Started',
  hero_image_url text not null default '/images/image1.webp',
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 3. BY NUMBER / STATS
-- -----------------------------------------------------------------------------
create table if not exists public.stats (
  id uuid primary key default gen_random_uuid(),
  value text not null,
  label text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 4. TRUSTED BRANDS
-- -----------------------------------------------------------------------------
create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  logo_url text not null,
  website_url text not null default '#',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 5. SERVICES
-- -----------------------------------------------------------------------------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  icon_svg text not null default '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6"><path stroke-linecap="round" stroke-linejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" /></svg>',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 6. PROJECTS (Portfolio Showcase)
-- -----------------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'Web Development',
  description text not null,
  image_url text not null default '/images/image1.webp',
  live_url text not null default '',
  github_url text not null default '',
  tags text[] not null default '{}',
  is_featured boolean not null default true,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 6b. HIGHLIGHTS (Featured work showcase — recent.so/highlights style)
-- -----------------------------------------------------------------------------
create table if not exists public.highlights (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'Branding Identity',
  image_url text not null default '/images/image1.webp',
  link_url text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 6c. TESTIMONIALS (Verified Client Reviews & Social Proof)
-- -----------------------------------------------------------------------------
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  client_role text not null default '',
  quote text not null,
  rating integer not null default 5 check (rating >= 1 and rating <= 5),
  service_tag text not null default 'Web Development',
  avatar_url text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 7. ABOUT US SECTION & INFO CARDS
-- -----------------------------------------------------------------------------
create table if not exists public.about_section (
  id integer primary key default 1 check (id = 1),
  title text not null default 'We help drive your business forward faster',
  description text not null default 'At Jsomtech, we combine engineering precision with creative digital strategy. From custom web applications to high-impact brand campaigns, we build experiences that convert and scale.',
  image_url text not null default '/images/dev-with-c-1.webp',
  updated_at timestamptz not null default now()
);

create table if not exists public.about_cards (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  icon_svg text not null default '<svg xmlns="http://www.w3.org/2000/svg" width="30" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-4 h-4 sm:w-5 sm:h-5"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" /></svg>',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 8. FEATURES SECTION & CHECKLIST ITEMS
-- -----------------------------------------------------------------------------
create table if not exists public.features_section (
  id integer primary key default 1 check (id = 1),
  title text not null default 'We provide Important Features for Digital Growth',
  description_primary text not null default 'Every Jsomtech solution is engineered for speed, search visibility, and seamless user conversion across all devices.',
  description_secondary text not null default 'We back every launch with analytics, continuous optimization, and clean maintainable architecture.',
  image_url text not null default '/images/dev-with-c.webp',
  updated_at timestamptz not null default now()
);

create table if not exists public.feature_items (
  id uuid primary key default gen_random_uuid(),
  text text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 9. CTA SECTION
-- -----------------------------------------------------------------------------
create table if not exists public.cta_section (
  id integer primary key default 1 check (id = 1),
  headline_prefix text not null default 'Quick Start your',
  headline_highlight text not null default 'Strategic Digital',
  headline_suffix text not null default 'Transformation',
  description text not null default 'Ready to launch your next web platform, product, or marketing campaign with Jsomtech? Let us bring your vision to life.',
  button_text text not null default 'Get In Touch',
  button_link text not null default '#contact',
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 10. FOOTER SECTION
-- -----------------------------------------------------------------------------
create table if not exists public.footer_section (
  id integer primary key default 1 check (id = 1),
  description text not null default 'Jsomtech is a modern technology & digital marketing studio crafting high-performing web apps, brands, and growth systems.',
  copyright_text text not null default 'Jsomtech. All rights reserved',
  credits_text text not null default 'Jsomtech Studio',
  credits_url text not null default 'https://github.com/Jsomtech',
  social_links jsonb not null default '[
    {"platform": "facebook", "url": "#"},
    {"platform": "linkedin", "url": "#"},
    {"platform": "twitter", "url": "#"},
    {"platform": "github", "url": "https://github.com/Jsomtech"}
  ]'::jsonb,
  nav_groups jsonb not null default '[
    {
      "title": "Company",
      "items": [
        {"itemText": "About", "itemLink": "#about-us"},
        {"itemText": "Projects", "itemLink": "#projects"},
        {"itemText": "Services", "itemLink": "#services"},
        {"itemText": "Features", "itemLink": "#features"}
      ]
    },
    {
      "title": "Solutions",
      "items": [
        {"itemText": "Web Engineering", "itemLink": "#services"},
        {"itemText": "Digital Marketing", "itemLink": "#services"},
        {"itemText": "UI/UX Design", "itemLink": "#projects"},
        {"itemText": "Analytics", "itemLink": "#features"}
      ]
    },
    {
      "title": "Support",
      "items": [
        {"itemText": "Get Started", "itemLink": "#cta"},
        {"itemText": "Admin Portal", "itemLink": "/admin"},
        {"itemText": "FAQ", "itemLink": "#features"},
        {"itemText": "Contact", "itemLink": "#cta"}
      ]
    },
    {
      "title": "Resources",
      "items": [
        {"itemText": "GitHub", "itemLink": "https://github.com/Jsomtech"},
        {"itemText": "Privacy", "itemLink": "#"},
        {"itemText": "Terms", "itemLink": "#"}
      ]
    }
  ]'::jsonb,
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 11. LEADS / CONTACT SUBMISSIONS
-- -----------------------------------------------------------------------------
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  name text not null default '',
  message text not null default '',
  source text not null default 'hero_form',
  status text not null default 'new' check (status in ('new', 'contacted', 'archived')),
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 12. ROW LEVEL SECURITY (RLS)
-- -----------------------------------------------------------------------------
alter table public.site_settings enable row level security;
alter table public.hero_section enable row level security;
alter table public.stats enable row level security;
alter table public.brands enable row level security;
alter table public.services enable row level security;
alter table public.projects enable row level security;
alter table public.highlights enable row level security;
alter table public.testimonials enable row level security;
alter table public.about_section enable row level security;
alter table public.about_cards enable row level security;
alter table public.features_section enable row level security;
alter table public.feature_items enable row level security;
alter table public.cta_section enable row level security;
alter table public.footer_section enable row level security;
alter table public.leads enable row level security;

-- Public read access for all website content tables
do $$
declare
  tbl text;
  content_tables text[] := array[
    'site_settings', 'hero_section', 'stats', 'brands', 'services',
    'projects', 'highlights', 'testimonials', 'about_section', 'about_cards', 'features_section',
    'feature_items', 'cta_section', 'footer_section'
  ];
begin
  foreach tbl in array content_tables loop
    execute format('drop policy if exists "Public read %I" on public.%I', tbl, tbl);
    execute format('create policy "Public read %I" on public.%I for select to anon, authenticated using (true)', tbl, tbl);

    execute format('drop policy if exists "Admin insert %I" on public.%I', tbl, tbl);
    execute format('create policy "Admin insert %I" on public.%I for insert to authenticated with check (true)', tbl, tbl);

    execute format('drop policy if exists "Admin update %I" on public.%I', tbl, tbl);
    execute format('create policy "Admin update %I" on public.%I for update to authenticated using (true) with check (true)', tbl, tbl);

    execute format('drop policy if exists "Admin delete %I" on public.%I', tbl, tbl);
    execute format('create policy "Admin delete %I" on public.%I for delete to authenticated using (true)', tbl, tbl);
  end loop;
end $$;

-- Leads policies: anyone can submit, only authenticated admin can read/manage
drop policy if exists "Public insert leads" on public.leads;
create policy "Public insert leads" on public.leads for insert to anon, authenticated with check (true);

drop policy if exists "Admin read leads" on public.leads;
create policy "Admin read leads" on public.leads for select to authenticated using (true);

drop policy if exists "Admin update leads" on public.leads;
create policy "Admin update leads" on public.leads for update to authenticated using (true) with check (true);

drop policy if exists "Admin delete leads" on public.leads;
create policy "Admin delete leads" on public.leads for delete to authenticated using (true);

-- Explicit table & schema privileges (required by PostgREST alongside RLS)
grant usage on schema public to anon, authenticated;

grant select on
  public.site_settings,
  public.hero_section,
  public.stats,
  public.brands,
  public.services,
  public.projects,
  public.highlights,
  public.testimonials,
  public.about_section,
  public.about_cards,
  public.features_section,
  public.feature_items,
  public.cta_section,
  public.footer_section
to anon;

grant insert on public.leads to anon;

grant select, insert, update, delete on
  public.site_settings,
  public.hero_section,
  public.stats,
  public.brands,
  public.services,
  public.projects,
  public.highlights,
  public.testimonials,
  public.about_section,
  public.about_cards,
  public.features_section,
  public.feature_items,
  public.cta_section,
  public.footer_section,
  public.leads
to authenticated;

grant usage, select on all sequences in schema public to anon, authenticated;

-- -----------------------------------------------------------------------------
-- 13. STORAGE BUCKET FOR MEDIA UPLOADS
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('site-assets', 'site-assets', true)
on conflict (id) do nothing;

drop policy if exists "Public read site-assets" on storage.objects;
create policy "Public read site-assets"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'site-assets');

drop policy if exists "Admin upload site-assets" on storage.objects;
create policy "Admin upload site-assets"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'site-assets');

drop policy if exists "Admin update site-assets" on storage.objects;
create policy "Admin update site-assets"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'site-assets');

drop policy if exists "Admin delete site-assets" on storage.objects;
create policy "Admin delete site-assets"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'site-assets');

-- -----------------------------------------------------------------------------
-- 14. SEED DEFAULT DATA (Safe to re-run)
-- -----------------------------------------------------------------------------
insert into public.site_settings (id) values (1) on conflict (id) do nothing;
insert into public.hero_section (id) values (1) on conflict (id) do nothing;
insert into public.about_section (id) values (1) on conflict (id) do nothing;
insert into public.features_section (id) values (1) on conflict (id) do nothing;
insert into public.cta_section (id) values (1) on conflict (id) do nothing;
insert into public.footer_section (id) values (1) on conflict (id) do nothing;

-- Seed Stats if empty
insert into public.stats (value, label, sort_order)
select * from (values
  ('12+', 'Created projects', 1),
  ('200+', 'Projects', 2),
  ('120', 'Happy Client', 3),
  ('5+', 'Years', 4)
) as v(value, label, sort_order)
where not exists (select 1 from public.stats);

-- Seed Brands if empty
insert into public.brands (name, logo_url, website_url, sort_order)
select * from (values
  ('Spotify', '/logos/spotify.png', '#', 1),
  ('Slack', '/logos/slack.png', '#', 2),
  ('PayPal', '/logos/paypallogo.png', '#', 3),
  ('Spotify', '/logos/spotify.png', '#', 4),
  ('Slack', '/logos/slack.png', '#', 5),
  ('PayPal', '/logos/paypallogo.png', '#', 6)
) as v(name, logo_url, website_url, sort_order)
where not exists (select 1 from public.brands);

-- Seed Services if empty
insert into public.services (title, description, icon_svg, sort_order)
select * from (values
  (
    'Web & App Development',
    'High-speed, responsive websites and full-stack web applications engineered with modern frameworks and scalable backends.',
    '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6"><path stroke-linecap="round" stroke-linejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5" /></svg>',
    1
  ),
  (
    'Social Media Marketing',
    'Data-driven social media campaigns designed to grow audience engagement, brand authority, and qualified conversions.',
    '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6"><path stroke-linecap="round" stroke-linejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" /></svg>',
    2
  ),
  (
    'UI/UX & Brand Design',
    'Clean, conversion-focused interfaces and cohesive visual identities tailored to stand out in competitive markets.',
    '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6"><path stroke-linecap="round" stroke-linejoin="round" d="M9.53 16.122a3 3 0 00-5.78 1.128 2.25 2.25 0 01-2.4 2.245 4.5 4.5 0 008.4-2.245c0-.399-.078-.78-.22-1.128zm0 0a15.998 15.998 0 003.388-1.62m-5.043-.025a15.994 15.994 0 011.622-3.395m3.42 3.42a15.995 15.995 0 004.764-4.648l3.876-5.814a1.151 1.151 0 00-1.597-1.597L14.146 6.32a15.996 15.996 0 00-4.649 4.763m3.42 3.42a6.776 6.776 0 00-3.42-3.42" /></svg>',
    3
  ),
  (
    'SEO & Growth Strategy',
    'Technical SEO audits, keyword architecture, and organic content strategies that rank and drive sustainable traffic.',
    '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" /></svg>',
    4
  ),
  (
    'Cloud & Backend Systems',
    'Secure Supabase & API architectures with authentication, real-time dashboards, and automated workflows.',
    '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6"><path stroke-linecap="round" stroke-linejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375" /></svg>',
    5
  ),
  (
    'Email & Funnel Automation',
    'Automated customer journeys, newsletter flows, and lead-nurturing pipelines that maximize lifetime value.',
    '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6"><path stroke-linecap="round" stroke-linejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" /></svg>',
    6
  )
) as v(title, description, icon_svg, sort_order)
where not exists (select 1 from public.services);

-- Seed Projects if empty
insert into public.projects (title, category, description, image_url, live_url, github_url, tags, is_featured, sort_order)
select * from (values
  (
    'Jsomtech Commerce Suite',
    'Web Application',
    'Full-stack e-commerce and analytics platform with real-time inventory management, Stripe checkout, and custom admin portal.',
    '/images/image1.webp',
    'https://github.com/Jsomtech',
    'https://github.com/Jsomtech',
    array['Astro', 'Supabase', 'Tailwind CSS'],
    true,
    1
  ),
  (
    'Pulse Marketing CRM',
    'SaaS Dashboard',
    'Automated client lead pipeline and campaign performance tracker built for fast-growing digital teams.',
    '/images/dev-with-c-1.webp',
    'https://github.com/Jsomtech',
    'https://github.com/Jsomtech',
    array['TypeScript', 'PostgreSQL', 'Auth'],
    true,
    2
  ),
  (
    'Nova Brand & Growth Portal',
    'Brand & SEO',
    'High-converting agency showcase and SEO landing system achieving 99+ Lighthouse performance scores.',
    '/images/dev-with-c.webp',
    'https://github.com/Jsomtech',
    'https://github.com/Jsomtech',
    array['SEO', 'Performance', 'UI/UX'],
    true,
    3
  )
) as v(title, category, description, image_url, live_url, github_url, tags, is_featured, sort_order)
where not exists (select 1 from public.projects);

-- Seed Highlights if empty
insert into public.highlights (title, category, image_url, link_url, sort_order)
select * from (values
  ('Digital Brand Identity Refresh', 'Branding Identity', '/images/image1.webp', '#', 1),
  ('Annual Conference & Expo Branding', 'Event Branding', '/images/dev-with-c.webp', '#', 2),
  ('Social Media Growth Campaign', 'SMM', '/images/dev-with-c-1.webp', '#', 3),
  ('School Management Platform', 'Web Development', '/images/image1.webp', '#', 4),
  ('E-Commerce Storefront Redesign', 'Web Development', '/images/dev-with-c.webp', '#', 5),
  ('Fintech Mobile App Design', 'UI/UX Design', '/images/dev-with-c-1.webp', '#', 6),
  ('Restaurant Brand Launch', 'Branding Identity', '/images/image1.webp', '#', 7),
  ('Product Launch Event', 'Event Branding', '/images/dev-with-c.webp', '#', 8),
  ('Content Marketing Series', 'SMM', '/images/dev-with-c-1.webp', '#', 9)
) as v(title, category, image_url, link_url, sort_order)
where not exists (select 1 from public.highlights);

-- Seed About Cards if empty
insert into public.about_cards (title, description, icon_svg, sort_order)
select * from (values
  (
    'Mission',
    'Empower businesses with reliable engineering and bold digital strategies that deliver measurable results.',
    '<svg xmlns="http://www.w3.org/2000/svg" width="30" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-4 h-4 sm:w-5 sm:h-5"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" /></svg>',
    1
  ),
  (
    'Vision',
    'To be the trusted technology and growth partner for ambitious startups and modern brands worldwide.',
    '<svg xmlns="http://www.w3.org/2000/svg" width="30" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-4 h-4 sm:w-5 sm:h-5"><path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>',
    2
  )
) as v(title, description, icon_svg, sort_order)
where not exists (select 1 from public.about_cards);

-- Seed Feature Items if empty
insert into public.feature_items (text, sort_order)
select * from (values
  ('Web site Analysis & Technical Audits', 1),
  ('Speed & Core Web Vitals Optimization', 2),
  ('Full-Stack Supabase & Admin Management', 3),
  ('SEO & Content Optimization', 4)
) as v(text, sort_order)
where not exists (select 1 from public.feature_items);

-- Seed Testimonials if empty
insert into public.testimonials (client_name, client_role, quote, rating, service_tag, avatar_url, sort_order)
select * from (values
  (
    'Amina Warsame',
    'Founder, HornMart Digital',
    'Jsomtech rebuilt our entire online storefront and checkout experience. Page load speed improved dramatically and our monthly online orders doubled within six weeks.',
    5,
    'Web & App Development',
    '',
    1
  ),
  (
    'Khalid Hassan',
    'Managing Director, EduBridge Academy',
    'From brand identity to our custom student portal and admin dashboard, the Jsomtech team delivered clean engineering, clear communication, and zero downtime.',
    5,
    'Cloud & Backend Systems',
    '',
    2
  ),
  (
    'Sofia Lindqvist',
    'Head of Growth, NordPulse Media',
    'Their SEO architecture and social media campaigns brought consistent, high-intent leads every week. They feel like a dedicated in-house product and growth team.',
    5,
    'SEO & Growth Strategy',
    '',
    3
  )
) as v(client_name, client_role, quote, rating, service_tag, avatar_url, sort_order)
where not exists (select 1 from public.testimonials);