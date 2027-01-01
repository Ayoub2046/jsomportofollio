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
    {"text": "Services", "href": "/services", "children": [
      {"text": "All Services", "href": "/services", "description": "Complete engineering, design & marketing suite"},
      {"text": "Web & App Development", "href": "/services", "description": "Full-stack web platforms & custom software"},
      {"text": "UI/UX & Brand Design", "href": "/services", "description": "Visual identity, product design & prototypes"},
      {"text": "Digital Marketing & SEO", "href": "/services", "description": "Search rankings, social media & lead growth"},
      {"text": "Packages & Pricing", "href": "/pricing", "description": "Transparent service tiers & enterprise quotes"}
    ]},
    {"text": "Products", "href": "/products", "children": [
      {"text": "All Software Products", "href": "/products", "description": "Ready-to-deploy ERP & SaaS platforms"},
      {"text": "E-Madaaris Education ERP", "href": "/products#product-1", "description": "School, academy & university management"},
      {"text": "Jsomtech ERP & POS", "href": "/products#product-2", "description": "Inventory, POS sales, HR & accounting"},
      {"text": "MediCore Hospital & Clinic", "href": "/products#product-3", "description": "Patient EMR, pharmacy & clinical billing"},
      {"text": "HoyFlow Property & Rental", "href": "/products#product-4", "description": "Real estate leases & automated rent tracking"}
    ]},
    {"text": "Portfolio", "href": "/projects", "children": [
      {"text": "Featured Projects", "href": "/projects", "description": "Custom platforms & case studies we built"},
      {"text": "Highlights Showcase", "href": "/highlights", "description": "Recent branding, SMM & creative launches"},
      {"text": "Our Clients", "href": "/clients", "description": "Trusted companies & partner organizations"},
      {"text": "Client Testimonials", "href": "/testimonials", "description": "Verified 5-star reviews from our clients"}
    ]},
    {"text": "Pricing", "href": "/pricing"},
    {"text": "Company", "href": "/about-us", "children": [
      {"text": "About Jsomtech", "href": "/about-us", "description": "Our story, mission & engineering vision"},
      {"text": "Core Features", "href": "/features", "description": "Speed, Core Web Vitals & CMS architecture"},
      {"text": "FAQs / Help Center", "href": "/faq", "description": "Answers on demos, timelines & support"},
      {"text": "Contact & Request Demo", "href": "/cta", "description": "Email info@jsomtech.com or chat on WhatsApp"}
    ]}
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

-- Added for Clients + Highlights + Testimonials + Products + Pricing + FAQs + WhatsApp, Behance & Showcase Customization (safe re-run on existing databases)
alter table public.site_settings add column if not exists highlights_title text not null default 'Highlights';
alter table public.site_settings add column if not exists highlights_subtitle text not null default 'Our Latest Projects';
alter table public.site_settings add column if not exists behance_url text not null default 'https://www.behance.net/jsomtech';
alter table public.site_settings add column if not exists show_pricing boolean not null default false;
alter table public.site_settings add column if not exists service_pillars jsonb not null default '[]'::jsonb;
alter table public.site_settings add column if not exists testimonials_title text not null default 'What Our Clients Say';
alter table public.site_settings add column if not exists testimonials_subtitle text not null default 'Real feedback from founders, brands, and growing teams who partnered with Jsomtech.';
alter table public.site_settings add column if not exists products_title text not null default 'Find your system';
alter table public.site_settings add column if not exists products_subtitle text not null default 'Ready-to-deploy digital platforms and enterprise systems engineered by Jsomtech for businesses, schools, and institutions.';
alter table public.site_settings add column if not exists pricing_title text not null default 'Custom Solutions & Quotes';
alter table public.site_settings add column if not exists pricing_subtitle text not null default 'Tell us what you are building and our engineering team will prepare a tailored proposal.';
alter table public.site_settings add column if not exists faq_title text not null default 'Frequently Asked Questions';
alter table public.site_settings add column if not exists faq_subtitle text not null default 'Everything you need to know about our software products, custom development, demos, and support.';
alter table public.site_settings add column if not exists whatsapp_number text not null default '+252615000000';
alter table public.site_settings add column if not exists whatsapp_message text not null default 'Hello Jsomtech! I would like to inquire about your services or request a project demo.';
alter table public.site_settings add column if not exists phone_number text not null default '+252 61 500 0000';
alter table public.site_settings add column if not exists office_location text not null default 'Jsomtech Digital Studio — Update your office address in /admin';
alter table public.site_settings add column if not exists working_hours text not null default 'Saturday – Thursday, 8:00 AM – 5:00 PM';
alter table public.site_settings add column if not exists blog_title text not null default 'Latest articles';
alter table public.site_settings add column if not exists blog_subtitle text not null default 'Insights on software engineering, digital growth, AI, and technology from the Jsomtech team.';
alter table public.site_settings add column if not exists maintenance_mode boolean not null default false;
alter table public.site_settings add column if not exists maintenance_title text not null default 'We''re Upgrading Our Website';
alter table public.site_settings add column if not exists maintenance_message text not null default 'Jsomtech is currently undergoing scheduled maintenance and improvements. We''ll be back online shortly.';
alter table public.site_settings add column if not exists maintenance_eta text not null default 'Back online shortly';
alter table public.site_settings add column if not exists hide_admin_page boolean not null default true;
alter table public.site_settings add column if not exists admin_access_hash text not null default '7161155f5661bddc0a1176d2052c2bf0aba773eba7acd6d5d9cf298bad1ffb58';

-- -----------------------------------------------------------------------------
-- 1b. RECYCLE BIN (Soft-Deleted CMS Records — Authenticated Admins Only)
-- -----------------------------------------------------------------------------
create table if not exists public.recycle_bin (
  id uuid primary key default gen_random_uuid(),
  source_table text not null,
  source_id text not null,
  item_label text not null default 'Deleted Item',
  item_summary text not null default '',
  payload jsonb not null default '{}'::jsonb,
  deleted_at timestamptz not null default now()
);
alter table public.recycle_bin enable row level security;
drop policy if exists "Admins manage recycle_bin" on public.recycle_bin;
create policy "Admins manage recycle_bin"
  on public.recycle_bin
  for all
  to authenticated
  using (true)
  with check (true);
alter table public.site_settings alter column contact_email set default 'info@jsomtech.com';
update public.site_settings set contact_email = 'info@jsomtech.com' where id = 1 and (contact_email = 'contact@jsomtech.com' or btrim(contact_email) = '');
update public.site_settings set behance_url = 'https://www.behance.net/jsomtech' where id = 1 and btrim(coalesce(behance_url, '')) = '';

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
  showcase_config jsonb not null default '{}'::jsonb,
  is_featured boolean not null default true,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.projects add column if not exists showcase_config jsonb not null default '{}'::jsonb;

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
-- 6d. PRODUCTS / SAAS PLATFORMS (JTech-style Built Systems & Request-a-Demo)
-- -----------------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  tagline text not null default '',
  category text not null default 'Enterprise Software',
  description text not null,
  features text[] not null default '{}',
  image_url text not null default '/images/image1.webp',
  demo_url text not null default '',
  badge_text text not null default 'Ready to Deploy',
  showcase_config jsonb not null default '{}'::jsonb,
  is_featured boolean not null default true,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.products add column if not exists showcase_config jsonb not null default '{}'::jsonb;

-- -----------------------------------------------------------------------------
-- 6e. PRICING PLANS & SERVICE PACKAGES
-- -----------------------------------------------------------------------------
create table if not exists public.pricing_plans (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'Web & Software',
  price text not null default '$299',
  period text not null default 'per project',
  description text not null default '',
  features text[] not null default '{}',
  cta_text text not null default 'Get Started',
  is_popular boolean not null default false,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 6f. FAQS / HELP CENTER
-- -----------------------------------------------------------------------------
create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  category text not null default 'General',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 6g. ARTICLES / BLOG INSIGHTS
-- -----------------------------------------------------------------------------
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null default '',
  category text not null default 'Technology',
  language text not null default 'ENGLISH',
  excerpt text not null default '',
  content text not null default '',
  cover_image_url text not null default '/images/image1.webp',
  read_time text not null default '4 min read',
  published_at text not null default 'Apr 2026',
  is_featured boolean not null default false,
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
  description text not null default 'Jsomtech is a modern technology & digital marketing studio crafting high-performing software systems, brands, and cloud platforms.',
  copyright_text text not null default 'Jsomtech. All rights reserved.',
  credits_text text not null default '',
  credits_url text not null default '',
  social_links jsonb not null default '[
    {"platform": "behance", "url": "https://www.behance.net/jsomtech"},
    {"platform": "linkedin", "url": "#"},
    {"platform": "facebook", "url": "#"},
    {"platform": "twitter", "url": "#"}
  ]'::jsonb,
  nav_groups jsonb not null default '[
    {
      "title": "Products",
      "items": [
        {"itemText": "Find Your System", "itemLink": "/products"},
        {"itemText": "E-Madaaris ERP", "itemLink": "/products/e-madaaris-education-erp"},
        {"itemText": "Jsomtech ERP & POS", "itemLink": "/products/jsomtech-erp-pos"},
        {"itemText": "MediCore & HoyFlow", "itemLink": "/products"}
      ]
    },
    {
      "title": "Services",
      "items": [
        {"itemText": "Software Solutions", "itemLink": "/services"},
        {"itemText": "Creative Services", "itemLink": "/services"},
        {"itemText": "Cloud & Hosting", "itemLink": "/services"},
        {"itemText": "Core Features", "itemLink": "/features"}
      ]
    },
    {
      "title": "Company",
      "items": [
        {"itemText": "Our Work", "itemLink": "/projects"},
        {"itemText": "About Jsomtech", "itemLink": "/about-us"},
        {"itemText": "Insights & Blog", "itemLink": "/blog"},
        {"itemText": "Behance Portfolio", "itemLink": "https://www.behance.net/jsomtech"}
      ]
    },
    {
      "title": "Help & Contact",
      "items": [
        {"itemText": "Request a Demo", "itemLink": "/cta"},
        {"itemText": "FAQs", "itemLink": "/faq"},
        {"itemText": "Client Stories", "itemLink": "/testimonials"},
        {"itemText": "Contact Us", "itemLink": "/cta"}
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
alter table public.products enable row level security;
alter table public.pricing_plans enable row level security;
alter table public.faqs enable row level security;
alter table public.articles enable row level security;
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
    'projects', 'highlights', 'testimonials', 'products', 'pricing_plans', 'faqs', 'articles',
    'about_section', 'about_cards', 'features_section',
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
  public.products,
  public.pricing_plans,
  public.faqs,
  public.articles,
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
  public.products,
  public.pricing_plans,
  public.faqs,
  public.articles,
  public.about_section,
  public.about_cards,
  public.features_section,
  public.feature_items,
  public.cta_section,
  public.footer_section,
  public.leads,
  public.recycle_bin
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
    'Full-stack e-commerce and multi-branch order platform with live stock control, instant checkout, and executive sales reporting.',
    '/images/image1.webp',
    '',
    '',
    array['E-Commerce', 'Inventory Sync', 'Cloud Admin'],
    true,
    1
  ),
  (
    'Pulse Marketing CRM',
    'SaaS Dashboard',
    'Automated client lead pipeline, campaign attribution, and sales follow-up portal built for fast-growing digital teams.',
    '/images/dev-with-c-1.webp',
    '',
    '',
    array['CRM Pipeline', 'Campaign Analytics', 'Automation'],
    true,
    2
  ),
  (
    'Nova Brand & Growth Portal',
    'Brand & Web Design',
    'Complete visual brand identity, high-converting marketing portal, and SEO architecture achieving 99+ Lighthouse speed.',
    '/images/dev-with-c.webp',
    '',
    '',
    array['Brand Identity', 'UI/UX Design', 'Technical SEO'],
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

-- Seed Products / Built Platforms if empty
insert into public.products (name, tagline, category, description, features, image_url, demo_url, badge_text, is_featured, sort_order)
select * from (values
  (
    'E-Madaaris Education ERP',
    'Complete School, Academy & University Management System',
    'Education Technology',
    'All-in-one academic platform managing student admissions, attendance, exams, grading, fee billing, parent portals, and real-time analytics.',
    array['Student & Parent Portals', 'Automated Exams & Transcripts', 'Fee Billing & SMS/Email Alerts', 'Multi-Campus Role Permissions'],
    '/images/image1.webp',
    '',
    'Flagship Platform',
    true,
    1
  ),
  (
    'Jsomtech ERP & POS',
    'Inventory, Accounting, HR & Retail Operations Suite',
    'Business ERP',
    'Streamline stock control, multi-branch POS sales, supplier invoicing, payroll, and financial reporting in one cloud dashboard.',
    array['Real-Time Stock & Barcode POS', 'Supplier & Customer Ledgers', 'Staff Attendance & Payroll', 'Instant Profit & Loss Reports'],
    '/images/dev-with-c-1.webp',
    '',
    'Enterprise Ready',
    true,
    2
  ),
  (
    'MediCore Hospital & Clinic',
    'Patient Records, Pharmacy & Appointment Management',
    'Healthcare Software',
    'Modern clinical platform built for hospitals, clinics, and pharmacies to coordinate patient history, lab results, prescriptions, and billing.',
    array['Electronic Medical Records (EMR)', 'Doctor Scheduling & Queue', 'Integrated Pharmacy Inventory', 'Insurance & Invoice Billing'],
    '/images/dev-with-c.webp',
    '',
    'Healthcare Suite',
    true,
    3
  ),
  (
    'HoyFlow Property & Rental',
    'Real Estate, Tenant Leases & Automated Rent Collection',
    'Property Tech',
    'Manage apartments, commercial units, tenant contracts, maintenance tickets, and recurring rent receipts effortlessly.',
    array['Unit & Lease Tracking', 'Automated Rent Reminders', 'Maintenance Request Portal', 'Owner Payout Statements'],
    '/images/image1.webp',
    '',
    'Cloud SaaS',
    true,
    4
  )
) as v(name, tagline, category, description, features, image_url, demo_url, badge_text, is_featured, sort_order)
where not exists (select 1 from public.products);

-- Seed Pricing Plans if empty
insert into public.pricing_plans (name, category, price, period, description, features, cta_text, is_popular, sort_order)
select * from (values
  (
    'Starter Brand & Web',
    'Web & Branding',
    '$199',
    'starting / project',
    'Ideal for new businesses launching a professional brand identity and fast responsive website.',
    array['Custom Responsive Website (up to 5 pages)', 'Brand Logo & Visual Style Guide', 'Mobile & Technical SEO Setup', 'WhatsApp & Direct Email Lead Forms', '30 Days Free Launch Support'],
    'Get Started',
    false,
    1
  ),
  (
    'Growth Business & Digital',
    'Web & Marketing',
    '$499',
    'per project',
    'Full dynamic CMS website, custom admin dashboard, and growth marketing setup built to convert clients.',
    array['Dynamic Website + Full Admin CMS', 'Custom Portfolio / Products Showcase', 'Google Search SEO & Speed Optimization', 'Social Media Branding & Launch Kit', 'Domain, Cloud Hosting & SSL Setup', '90 Days Priority Support'],
    'Choose Growth Plan',
    true,
    2
  ),
  (
    'Enterprise ERP & Custom SaaS',
    'Enterprise Software',
    'Custom',
    'tailored quote',
    'Dedicated software engineering, ERP deployment (School, Business, Healthcare), mobile apps, and cloud systems.',
    array['Full-Stack Custom Web & Mobile App', 'ERP Deployment & Data Migration', 'Role-Based Auth, APIs & Cloud Database', 'Staff Training & Documentation', 'Dedicated SLA & Ongoing Maintenance'],
    'Request Custom Quote',
    false,
    3
  )
) as v(name, category, price, period, description, features, cta_text, is_popular, sort_order)
where not exists (select 1 from public.pricing_plans);

-- Seed FAQs if empty
insert into public.faqs (question, answer, category, sort_order)
select * from (values
  (
    'Can I request a live demo of your ready-made software products (like Education ERP or Business POS)?',
    'Yes! Click "Request a Demo" on any product card or message us directly on WhatsApp. Our team will schedule a live walkthrough tailored to your organization and customize modules to fit your workflow.',
    'Products & Demos',
    1
  ),
  (
    'How long does it take Jsomtech to design and launch a custom website or web application?',
    'Standard business and agency websites typically launch within 1 to 2 weeks. Custom full-stack web applications, SaaS dashboards, and ERP deployments take 3 to 8 weeks depending on scope and integrations.',
    'Development',
    2
  ),
  (
    'Will I get an Admin Dashboard to update my own content, projects, and settings?',
    'Absolutely. Every Jsomtech platform includes a secure, easy-to-use Admin CMS so your team can update pages, upload images, manage products/projects, and track incoming leads without touching code.',
    'CMS & Support',
    3
  ),
  (
    'Do you also handle domain registration, cloud hosting, branding, and digital marketing?',
    'Yes — just like a full-service ICT partner, we cover domain setup, high-speed cloud deployment, brand identity design, SEO, and social media marketing campaigns under one roof.',
    'Services',
    4
  ),
  (
    'How does ongoing support and maintenance work after launch?',
    'Every launch includes free post-launch support, security updates, and team onboarding. We also offer flexible monthly maintenance and feature-expansion retainers as your organization grows.',
    'CMS & Support',
    5
  )
) as v(question, answer, category, sort_order)
where not exists (select 1 from public.faqs);

-- Seed Blog Articles if empty
insert into public.articles (title, slug, category, language, excerpt, content, cover_image_url, read_time, published_at, is_featured, sort_order)
select * from (values
  (
    'The Future of Digital Transformation & Smart ERP Systems in East Africa',
    'future-of-digital-transformation-east-africa',
    'AFRICA TECH',
    'ENGLISH',
    'Organizations across the region are moving from manual spreadsheets to unified cloud platforms — here is how modern ERP, education, and SaaS systems accelerate growth.',
    'Digital transformation is no longer reserved for multinational enterprises. Across East Africa and global emerging markets, schools, clinics, retailers, and service agencies are adopting cloud-first systems to automate billing, inventory, analytics, and customer engagement.\n\nAt Jsomtech, we build fast, lightweight, mobile-ready web applications and ERPs designed for real operational speed. By combining reliable cloud databases, automated WhatsApp and email workflows, and intuitive admin portals, teams cut manual overhead by over 60% while delivering better client experiences.',
    '/images/image1.webp',
    '4 min read',
    'Apr 28, 2026',
    true,
    1
  ),
  (
    'How Modern School ERP Systems Save Hours Every Week for Teachers & Admins',
    'modern-school-erp-systems-guide',
    'EDTECH',
    'ENGLISH',
    'From digital attendance and automated report cards to transparent parent fee portals, explore the pillars of a modern academic platform.',
    'Managing student admissions, exams, grading, and parent communications across multiple campuses quickly overwhelms paper or disconnected spreadsheets.\n\nPlatforms like E-Madaaris bring admissions, real-time attendance, exam transcripts, and fee invoicing into one unified dashboard — empowering school leaders with instant reports and giving parents transparent access from any phone.',
    '/images/dev-with-c-1.webp',
    '3 min read',
    'Mar 18, 2026',
    false,
    2
  ),
  (
    'High-Converting Agency Websites: Speed, SEO & WhatsApp Lead Capture',
    'high-converting-agency-websites-seo-whatsapp',
    'WEB GROWTH',
    'ENGLISH',
    'Why sub-second load times, structured Google SEO schemas, and instant WhatsApp + direct email inquiries double visitor conversion rates.',
    'Most business websites lose potential clients in the first three seconds due to slow images, unclear calls to action, or buried contact information.\n\nBy pairing static-first architecture with compressed WebP media, structured Schema.org metadata, direct inbox delivery, and one-tap WhatsApp messaging, your website becomes a 24/7 sales engine.',
    '/images/dev-with-c.webp',
    '3 min read',
    'Mar 6, 2026',
    false,
    3
  ),
  (
    'How Generative AI & Automation Are Transforming Business Operations',
    'generative-ai-automation-business-operations',
    'GENERATIVE AI',
    'ENGLISH',
    'Practical ways growing companies are using AI workflows, automated customer pipelines, and cloud analytics to scale faster.',
    'Artificial intelligence and workflow automation are reshaping how modern teams market, sell, and support customers.\n\nFrom instant lead routing and smart content workflows to automated reporting dashboards, adopting practical AI tools helps small teams operate with enterprise-level consistency and speed.',
    '/images/image1.webp',
    '4 min read',
    'Feb 20, 2026',
    false,
    4
  )
) as v(title, slug, category, language, excerpt, content, cover_image_url, read_time, published_at, is_featured, sort_order)
where not exists (select 1 from public.articles);