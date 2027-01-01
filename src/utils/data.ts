export interface NavSubItem {
  text: string;
  href: string;
  description?: string;
  group?: string;
  icon?: string;
}

export interface NavItem {
  text: string;
  href: string;
  children?: NavSubItem[];
}

export type ShowcaseTemplate = "dashboard_cards" | "building_floors" | "visual_showcase";
export type ShowcaseVisualMode = "auto" | "animated" | "3d_isometric" | "images";
export type Scene3DTheme =
  | "auto"
  | "hospital_clinic"
  | "blood_donation"
  | "flight_travel_agency"
  | "enterprise_hq"
  | "retail_pos_erp"
  | "school_erp"
  | "ict_academy"
  | "campus_library"
  | "contributions_fintech"
  | "property_estate"
  | "ai_portfolio_lab";

export interface ShowcaseStageInput {
  code?: string;
  label?: string;
  title: string;
  summary: string;
  modules?: string[];
  imageUrl?: string;
}

export interface ShowcaseWorkflowInput {
  title: string;
  description: string;
}

export interface ShowcaseFaqInput {
  question: string;
  answer: string;
}

export interface ShowcaseKpiInput {
  label: string;
  value: string;
  delta?: string;
}

export interface ShowcaseConfig {
  template?: ShowcaseTemplate;
  visualMode?: ShowcaseVisualMode;
  scene3d?: Scene3DTheme;
  /** Controls Section 4 Spotlight Dashboard: "screenshot" (default — real uploaded app dashboard), "mockup" (generated interactive mockup), or "toggle" (visitor switcher). Legacy "interactive" maps to real uploaded dashboard when available. */
  spotlightDisplayMode?: "screenshot" | "mockup" | "interactive" | "toggle";
  /** Controls whether "Open Live ↗" button is displayed in the Spotlight Dashboard (false/hidden by default). */
  showLiveLink?: boolean;
  spotlightUrl?: string;
  spotlightKpis?: ShowcaseKpiInput[];
  heroPrefix?: string;
  heroHighlight?: string;
  heroSubtitle?: string;
  adoptionCount?: string;
  adoptionLabel?: string;
  adoptionDesc?: string;
  dashboardImage?: string;
  spotlightImage?: string;
  stageImages?: string[];
  bentoHeading?: string;
  calcTitle?: string;
  calcDescription?: string;
  calcUnitLabel?: string;
  calcUnitSingular?: string;
  calcUnitPrice?: number;
  calcFeeLabel?: string;
  calcFee?: number;
  calcAddonLabel?: string;
  calcAddonPrice?: number;
  calcDefaultQty?: number;
  workflowEyebrow?: string;
  workflowTitle?: string;
  workflowSubtitle?: string;
  stages?: ShowcaseStageInput[];
  workflowSteps?: ShowcaseWorkflowInput[];
  faqs?: ShowcaseFaqInput[];
  galleryImages?: string[];
}

export interface ServicePillarItem {
  label: string;
  topic?: string;
  href?: string;
}

export interface ServicePillar {
  id: string;
  title: string;
  description: string;
  cta: string;
  cta_href?: string;
  icon: string;
  image_url?: string;
  items: ServicePillarItem[];
}

export interface SiteSettings {
  id: number;
  brand_name: string;
  logo_url: string;
  site_title: string;
  meta_description: string;
  nav_items: NavItem[];
  nav_cta_text: string;
  nav_cta_href: string;
  brands_title: string;
  services_title: string;
  services_subtitle: string;
  service_pillars?: ServicePillar[];
  projects_title: string;
  projects_subtitle: string;
  highlights_title: string;
  highlights_subtitle: string;
  testimonials_title: string;
  testimonials_subtitle: string;
  products_title: string;
  products_subtitle: string;
  pricing_title: string;
  pricing_subtitle: string;
  faq_title: string;
  faq_subtitle: string;
  blog_title: string;
  blog_subtitle: string;
  /** Behance account/portfolio URL shown across Footer, Mega-Menu, and Highlights. */
  behance_url: string;
  /** Pricing visibility toggle (hidden by default). */
  show_pricing?: boolean;
  contact_email: string;
  whatsapp_number: string;
  whatsapp_message: string;
  phone_number: string;
  office_location: string;
  working_hours: string;
  /** Pause / Maintenance Mode: stops public browsing until updates finish. */
  maintenance_mode?: boolean;
  maintenance_title?: string;
  maintenance_message?: string;
  maintenance_eta?: string;
  /** Stealth Admin Security: returns 404 Page Not Found on /admin for normal visitors. */
  hide_admin_page?: boolean;
  /** One-way SHA-256 hex hash of the private Admin Access Key (never stored in plaintext). */
  admin_access_hash?: string;
}

export interface RecycleBinItem {
  id: string;
  source_table: string;
  source_id: string;
  item_label: string;
  item_summary: string;
  payload: Record<string, any>;
  deleted_at: string;
}

export interface HeroSection {
  id: number;
  headline_prefix: string;
  headline_highlight: string;
  headline_suffix: string;
  description: string;
  email_placeholder: string;
  cta_button_text: string;
  hero_image_url: string;
}

export interface StatItem {
  id: string;
  value: string;
  label: string;
  sort_order: number;
  is_active: boolean;
}

export interface BrandItem {
  id: string;
  name: string;
  logo_url: string;
  website_url: string;
  sort_order: number;
  is_active: boolean;
}

export interface HighlightItem {
  id: string;
  title: string;
  category: string;
  image_url: string;
  link_url: string;
  sort_order: number;
  is_active: boolean;
}

export interface TestimonialItem {
  id: string;
  client_name: string;
  client_role: string;
  quote: string;
  rating: number;
  service_tag: string;
  avatar_url: string;
  sort_order: number;
  is_active: boolean;
}

export interface ProductItem {
  id: string;
  name: string;
  tagline: string;
  category: string;
  description: string;
  features: string[];
  image_url: string;
  demo_url: string;
  badge_text: string;
  showcase_config?: ShowcaseConfig;
  is_featured: boolean;
  sort_order: number;
  is_active: boolean;
}

export interface PricingPlanItem {
  id: string;
  name: string;
  category: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  cta_text: string;
  is_popular: boolean;
  sort_order: number;
  is_active: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  sort_order: number;
  is_active: boolean;
}

export interface ArticleItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  language: string;
  excerpt: string;
  content: string;
  cover_image_url: string;
  read_time: string;
  published_at: string;
  is_featured: boolean;
  sort_order: number;
  is_active: boolean;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  icon_svg: string;
  sort_order: number;
  is_active: boolean;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  description: string;
  image_url: string;
  live_url: string;
  github_url: string;
  tags: string[];
  showcase_config?: ShowcaseConfig;
  is_featured: boolean;
  sort_order: number;
  is_active: boolean;
}

export interface AboutSection {
  id: number;
  title: string;
  description: string;
  image_url: string;
}

export interface AboutCardItem {
  id: string;
  title: string;
  description: string;
  icon_svg: string;
  sort_order: number;
  is_active: boolean;
}

export interface FeaturesSection {
  id: number;
  title: string;
  description_primary: string;
  description_secondary: string;
  image_url: string;
}

export interface FeatureItem {
  id: string;
  text: string;
  sort_order: number;
  is_active: boolean;
}

export interface CtaSection {
  id: number;
  headline_prefix: string;
  headline_highlight: string;
  headline_suffix: string;
  description: string;
  button_text: string;
  button_link: string;
}

export interface SocialLink {
  platform: string;
  url: string;
  number?: string;
  message?: string;
}

export interface FooterNavGroup {
  title: string;
  items: { itemText: string; itemLink: string }[];
}

export interface FooterSection {
  id: number;
  description: string;
  copyright_text: string;
  credits_text: string;
  credits_url: string;
  social_links: SocialLink[];
  nav_groups: FooterNavGroup[];
}

export interface LeadItem {
  id: string;
  email: string;
  name: string;
  message: string;
  source: string;
  status: "new" | "contacted" | "archived";
  created_at: string;
}

export interface FullSiteData {
  settings: SiteSettings;
  hero: HeroSection;
  stats: StatItem[];
  brands: BrandItem[];
  services: ServiceItem[];
  projects: ProjectItem[];
  highlights: HighlightItem[];
  testimonials: TestimonialItem[];
  products: ProductItem[];
  pricingPlans: PricingPlanItem[];
  faqs: FaqItem[];
  articles: ArticleItem[];
  about: AboutSection;
  aboutCards: AboutCardItem[];
  features: FeaturesSection;
  featureItems: FeatureItem[];
  cta: CtaSection;
  footer: FooterSection;
}

export const DEFAULT_CONTACT_EMAIL = "info@jsomtech.com";
export const DEFAULT_BEHANCE_URL = "https://www.behance.net/jsomtech";

export const SERVICE_PILLAR_ICONS: Record<string, string> = {
  creative: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.7" stroke="currentColor" class="w-6 h-6"><path stroke-linecap="round" stroke-linejoin="round" d="M9.53 16.122a3 3 0 00-5.78 1.128 2.25 2.25 0 01-2.4 2.245 4.5 4.5 0 008.4-2.245c0-.399-.078-.78-.22-1.128zm0 0a15.998 15.998 0 003.388-1.62m-5.043-.025a15.994 15.994 0 011.622-3.395m3.42 3.42a15.995 15.995 0 004.764-4.648l3.876-5.814a1.151 1.151 0 00-1.597-1.597L14.146 6.32a15.996 15.996 0 00-4.649 4.763m3.42 3.42a6.776 6.776 0 00-3.42-3.42" /></svg>`,
  software: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.7" stroke="currentColor" class="w-6 h-6"><path stroke-linecap="round" stroke-linejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5" /></svg>`,
  cloud: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.7" stroke="currentColor" class="w-6 h-6"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 15a4.5 4.5 0 004.5 4.5H18a3.75 3.75 0 001.332-7.257 3 3 0 00-3.758-3.848 5.25 5.25 0 00-10.233 2.33A4.502 4.502 0 002.25 15z" /></svg>`,
  ai: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.7" stroke="currentColor" class="w-6 h-6"><path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z" /></svg>`,
  shield: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.7" stroke="currentColor" class="w-6 h-6"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" /></svg>`,
  analytics: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.7" stroke="currentColor" class="w-6 h-6"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" /></svg>`,
};

export function resolvePillarIconSvg(icon?: string): string {
  const raw = String(icon || "").trim();
  if (raw.startsWith("<svg")) return raw;
  return SERVICE_PILLAR_ICONS[raw.toLowerCase()] || SERVICE_PILLAR_ICONS.software;
}

export const DEFAULT_SERVICE_PILLARS: ServicePillar[] = [
  {
    id: "creative",
    title: "Creative services",
    description:
      "Brand identity, digital marketing, UI/UX design and creative campaign direction.",
    cta: "Explore creative services",
    cta_href: "/services",
    icon: "creative",
    items: [
      { label: "Brand Identity & Visual Design", topic: "Creative: Brand Identity" },
      { label: "Social Media Marketing", topic: "Creative: Social Media Marketing" },
      { label: "UI/UX & Product Interfaces", topic: "Creative: UI/UX Design" },
    ],
  },
  {
    id: "software",
    title: "Software solutions",
    description:
      "Business ERP systems, custom web applications, mobile apps and high-converting websites.",
    cta: "Explore software solutions",
    cta_href: "/products",
    icon: "software",
    items: [
      { label: "ERP & Business Systems", topic: "Software: ERP Solutions" },
      { label: "Custom Software Development", topic: "Software: Custom Development" },
      { label: "Mobile Apps & SaaS Portals", topic: "Software: Mobile Apps" },
      { label: "Web Engineering & Design", topic: "Software: Web Design" },
    ],
  },
  {
    id: "cloud",
    title: "Cloud & growth services",
    description:
      "Cloud infrastructure, domain & hosting setup, Supabase backends, SEO and analytics.",
    cta: "Explore cloud services",
    cta_href: "/services",
    icon: "cloud",
    items: [
      { label: "Cloud & Supabase Architecture", topic: "Cloud: Supabase & Backend" },
      { label: "Web Hosting & Domain Setup", topic: "Cloud: Hosting & Domains" },
      { label: "SEO & Growth Optimization", topic: "Cloud: SEO & Growth" },
    ],
  },
];

export function getServicePillars(settings?: Partial<SiteSettings> | null): ServicePillar[] {
  if (Array.isArray(settings?.service_pillars) && settings.service_pillars.length > 0) {
    return settings.service_pillars;
  }
  return DEFAULT_SERVICE_PILLARS;
}
export const DEFAULT_WHATSAPP_NUMBER = "+252615000000";
export const DEFAULT_PHONE_NUMBER = "+252 61 500 0000";
export const DEFAULT_OFFICE_LOCATION = "Jsomtech Digital Studio (Update your location in /admin)";
export const DEFAULT_WORKING_HOURS = "Saturday – Thursday, 8:00 AM – 5:00 PM";
export const DEFAULT_WHATSAPP_MESSAGE =
  "Hello Jsomtech! I would like to inquire about your services or request a project demo.";
export const DEFAULT_MAINTENANCE_TITLE = "We're Upgrading Our Website";
export const DEFAULT_MAINTENANCE_MESSAGE =
  "Jsomtech is currently undergoing scheduled maintenance and updates. We'll be back online shortly.";
export const DEFAULT_MAINTENANCE_ETA = "Back online shortly";
/** Default SHA-256 hex hash for initial access key "jsom-owner" (Admin can change anytime in Security settings). */
export const DEFAULT_ADMIN_ACCESS_KEY = "jsom-owner";
export const DEFAULT_ADMIN_ACCESS_HASH =
  "7161155f5661bddc0a1176d2052c2bf0aba773eba7acd6d5d9cf298bad1ffb58";

export async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function buildWhatsAppUrl(
  rawPhone: string | null | undefined,
  customMessage?: string
): string {
  const digits = String(rawPhone || "").replace(/[^\d]/g, "");
  if (!digits) return "";
  const msg = (customMessage || DEFAULT_WHATSAPP_MESSAGE).trim();
  return `https://wa.me/${digits}${msg ? `?text=${encodeURIComponent(msg)}` : ""}`;
}

export function applyWhatsAppFallback(
  rawSettings: Partial<SiteSettings> | null | undefined,
  mergedSettings: SiteSettings,
  footer: FooterSection
): SiteSettings {
  let result: SiteSettings = { ...mergedSettings };

  const hasExplicitWaColumn =
    rawSettings !== null &&
    rawSettings !== undefined &&
    Object.prototype.hasOwnProperty.call(rawSettings, "whatsapp_number");

  if (!hasExplicitWaColumn) {
    const waEntry = Array.isArray(footer?.social_links)
      ? footer.social_links.find((s) => s.platform?.toLowerCase() === "whatsapp")
      : undefined;

    if (waEntry) {
      if (waEntry.number !== undefined) {
        result = {
          ...result,
          whatsapp_number: waEntry.number,
          whatsapp_message: waEntry.message || result.whatsapp_message,
        };
      } else {
        const match = String(waEntry.url || "").match(/wa\.me\/(\d+)/);
        if (match?.[1]) {
          result = { ...result, whatsapp_number: `+${match[1]}` };
        }
      }
    }
  }

  // Zero-migration fallback for Maintenance Mode & Stealth Admin Security settings
  const hasExplicitSecColumn =
    rawSettings !== null &&
    rawSettings !== undefined &&
    Object.prototype.hasOwnProperty.call(rawSettings, "maintenance_mode");

  if (!hasExplicitSecColumn) {
    const secEntry = Array.isArray(footer?.social_links)
      ? (footer.social_links.find((s) => s.platform === "__jsom_security__") as any)
      : undefined;
    if (secEntry && typeof secEntry === "object") {
      result = {
        ...result,
        maintenance_mode: Boolean(secEntry.maintenance_mode),
        maintenance_title: secEntry.maintenance_title || result.maintenance_title,
        maintenance_message: secEntry.maintenance_message || result.maintenance_message,
        maintenance_eta: secEntry.maintenance_eta || result.maintenance_eta,
        hide_admin_page:
          typeof secEntry.hide_admin_page === "boolean"
            ? secEntry.hide_admin_page
            : result.hide_admin_page,
        admin_access_hash: secEntry.admin_access_hash || result.admin_access_hash,
      };
    }
  }

  return result;
}

export const DEFAULT_SITE_DATA: FullSiteData = {
  settings: {
    id: 1,
    brand_name: "Jsomtech",
    logo_url: "/images/jsomtech-logo.webp",
    site_title: "Welcome to Jsomtech",
    meta_description:
      "Jsomtech - Digital Solutions, Web Development & Marketing Agency",
    nav_items: [
      { text: "Home", href: "/" },
      {
        text: "Services",
        href: "/services",
        children: [
          { text: "ERP solutions", href: "/products", group: "Software Solutions", icon: "erp" },
          { text: "Custom software", href: "/services", group: "Software Solutions", icon: "code" },
          { text: "Mobile apps", href: "/services", group: "Software Solutions", icon: "mobile" },
          { text: "Web design", href: "/services", group: "Software Solutions", icon: "web" },
          { text: "Branding", href: "/highlights", group: "Creative Services", icon: "brand" },
          { text: "Digital marketing", href: "/services", group: "Creative Services", icon: "marketing" },
          { text: "Jsomtech Studio", href: "/projects", group: "Creative Services", icon: "studio" },
          { text: "Web hosting", href: "/services", group: "Cloud Services", icon: "hosting" },
          { text: "Domain registration", href: "/cta", group: "Cloud Services", icon: "domain" },
          { text: "Cloud solutions", href: "/features", group: "Cloud Services", icon: "cloud" },
        ],
      },
      {
        text: "Products",
        href: "/products",
        children: [
          {
            text: "E-Madaaris Education ERP",
            href: "/products/e-madaaris-education-erp",
            description: "School, academy & university management",
            group: "Education & Healthcare",
            icon: "erp",
          },
          {
            text: "Jsomtech ERP & POS",
            href: "/products/jsomtech-erp-pos",
            description: "Inventory, POS sales, HR & accounting",
            group: "Business & Operations",
            icon: "code",
          },
          {
            text: "MediCore Hospital & Clinic",
            href: "/products/medicore-hospital-clinic",
            description: "Patient EMR, pharmacy & clinical billing",
            group: "Education & Healthcare",
            icon: "cloud",
          },
          {
            text: "HoyFlow Property & Rental",
            href: "/products/hoyflow-property-rental",
            description: "Real estate leases & automated rent tracking",
            group: "Business & Operations",
            icon: "web",
          },
        ],
      },
      { text: "Our Work", href: "/projects" },
      {
        text: "Resources",
        href: "/blog",
        children: [
          {
            text: "Insights & Blog",
            href: "/blog",
            description: "Articles on software, AI & digital growth",
            group: "Knowledge & Stories",
            icon: "web",
          },
          {
            text: "Client Stories",
            href: "/testimonials",
            description: "Verified reviews from partner organizations",
            group: "Knowledge & Stories",
            icon: "brand",
          },
          {
            text: "Highlights Gallery",
            href: "/highlights",
            description: "Creative branding, SMM & visual campaigns",
            group: "Knowledge & Stories",
            icon: "studio",
          },
          {
            text: "Core Features",
            href: "/features",
            description: "Speed, Core Web Vitals & CMS architecture",
            group: "Help & Architecture",
            icon: "code",
          },
          {
            text: "Our Clients",
            href: "/clients",
            description: "Companies and institutions we serve",
            group: "Help & Architecture",
            icon: "hosting",
          },
          {
            text: "FAQs & Support",
            href: "/faq",
            description: "Answers on demos, timelines & support",
            group: "Help & Architecture",
            icon: "domain",
          },
        ],
      },
      { text: "About", href: "/about-us" },
      { text: "Contact", href: "/cta" },
    ],
    nav_cta_text: "Get Started",
    nav_cta_href: "#cta",
    brands_title: "Trusted by companies like",
    services_title: "Our Technology Solutions",
    services_subtitle:
      "We deliver modern digital engineering, design, and strategic marketing tailored to grow your brand.",
    service_pillars: DEFAULT_SERVICE_PILLARS,
    projects_title: "Our Featured Projects",
    projects_subtitle:
      "Explore selected platforms, websites, and digital products crafted by Jsomtech.",
    highlights_title: "Highlights",
    highlights_subtitle: "Our Latest Projects",
    testimonials_title: "What Our Clients Say",
    testimonials_subtitle:
      "Real feedback from founders, brands, and growing teams who partnered with Jsomtech.",
    products_title: "Find your system",
    products_subtitle:
      "Ready-to-deploy digital platforms and enterprise systems engineered by Jsomtech for businesses, schools, and institutions.",
    pricing_title: "Custom Solutions & Quotes",
    pricing_subtitle:
      "Tell us what you are building and our engineering team will prepare a tailored proposal.",
    faq_title: "Frequently Asked Questions",
    faq_subtitle:
      "Everything you need to know about our software products, custom development, demos, and support.",
    blog_title: "Latest articles",
    blog_subtitle:
      "Insights on software engineering, digital growth, AI, and technology from the Jsomtech team.",
    behance_url: DEFAULT_BEHANCE_URL,
    show_pricing: false,
    contact_email: DEFAULT_CONTACT_EMAIL,
    whatsapp_number: DEFAULT_WHATSAPP_NUMBER,
    whatsapp_message: DEFAULT_WHATSAPP_MESSAGE,
    phone_number: DEFAULT_PHONE_NUMBER,
    office_location: DEFAULT_OFFICE_LOCATION,
    working_hours: DEFAULT_WORKING_HOURS,
    maintenance_mode: false,
    maintenance_title: DEFAULT_MAINTENANCE_TITLE,
    maintenance_message: DEFAULT_MAINTENANCE_MESSAGE,
    maintenance_eta: DEFAULT_MAINTENANCE_ETA,
    hide_admin_page: true,
    admin_access_hash: DEFAULT_ADMIN_ACCESS_HASH,
  },
  hero: {
    id: 1,
    headline_prefix: "Digital Solutions &",
    headline_highlight: "Marketing",
    headline_suffix: "Built for Growth.",
    description:
      "Jsomtech builds high-converting digital products, scalable web platforms, and strategic marketing campaigns that accelerate your business.",
    email_placeholder: "johndoe@gmail.com",
    cta_button_text: "Get Started",
    hero_image_url: "/images/image1.webp",
  },
  stats: [
    { id: "stat-1", value: "12+", label: "Created projects", sort_order: 1, is_active: true },
    { id: "stat-2", value: "200+", label: "Projects", sort_order: 2, is_active: true },
    { id: "stat-3", value: "120", label: "Happy Client", sort_order: 3, is_active: true },
    { id: "stat-4", value: "5+", label: "Years", sort_order: 4, is_active: true },
  ],
  brands: [
    { id: "brand-1", name: "Spotify", logo_url: "/logos/spotify.png", website_url: "#", sort_order: 1, is_active: true },
    { id: "brand-2", name: "Slack", logo_url: "/logos/slack.png", website_url: "#", sort_order: 2, is_active: true },
    { id: "brand-3", name: "PayPal", logo_url: "/logos/paypallogo.png", website_url: "#", sort_order: 3, is_active: true },
    { id: "brand-4", name: "Spotify", logo_url: "/logos/spotify.png", website_url: "#", sort_order: 4, is_active: true },
    { id: "brand-5", name: "Slack", logo_url: "/logos/slack.png", website_url: "#", sort_order: 5, is_active: true },
    { id: "brand-6", name: "PayPal", logo_url: "/logos/paypallogo.png", website_url: "#", sort_order: 6, is_active: true },
  ],
  services: [
    {
      id: "srv-1",
      title: "Web & App Development",
      description:
        "High-speed, responsive websites and full-stack web applications engineered with modern frameworks and scalable backends.",
      icon_svg: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6"><path stroke-linecap="round" stroke-linejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5" /></svg>`,
      sort_order: 1,
      is_active: true,
    },
    {
      id: "srv-2",
      title: "Social Media Marketing",
      description:
        "Data-driven social media campaigns designed to grow audience engagement, brand authority, and qualified conversions.",
      icon_svg: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6"><path stroke-linecap="round" stroke-linejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" /></svg>`,
      sort_order: 2,
      is_active: true,
    },
    {
      id: "srv-3",
      title: "UI/UX & Brand Design",
      description:
        "Clean, conversion-focused interfaces and cohesive visual identities tailored to stand out in competitive markets.",
      icon_svg: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6"><path stroke-linecap="round" stroke-linejoin="round" d="M9.53 16.122a3 3 0 00-5.78 1.128 2.25 2.25 0 01-2.4 2.245 4.5 4.5 0 008.4-2.245c0-.399-.078-.78-.22-1.128zm0 0a15.998 15.998 0 003.388-1.62m-5.043-.025a15.994 15.994 0 011.622-3.395m3.42 3.42a15.995 15.995 0 004.764-4.648l3.876-5.814a1.151 1.151 0 00-1.597-1.597L14.146 6.32a15.996 15.996 0 00-4.649 4.763m3.42 3.42a6.776 6.776 0 00-3.42-3.42" /></svg>`,
      sort_order: 3,
      is_active: true,
    },
    {
      id: "srv-4",
      title: "SEO & Growth Strategy",
      description:
        "Technical SEO audits, keyword architecture, and organic content strategies that rank and drive sustainable traffic.",
      icon_svg: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" /></svg>`,
      sort_order: 4,
      is_active: true,
    },
    {
      id: "srv-5",
      title: "Cloud & Backend Systems",
      description:
        "Secure Supabase & API architectures with authentication, real-time dashboards, and automated workflows.",
      icon_svg: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6"><path stroke-linecap="round" stroke-linejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375" /></svg>`,
      sort_order: 5,
      is_active: true,
    },
    {
      id: "srv-6",
      title: "Email & Funnel Automation",
      description:
        "Automated customer journeys, newsletter flows, and lead-nurturing pipelines that maximize lifetime value.",
      icon_svg: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6"><path stroke-linecap="round" stroke-linejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" /></svg>`,
      sort_order: 6,
      is_active: true,
    },
  ],
  projects: [
    {
      id: "proj-1",
      title: "Jsomtech Commerce Suite",
      category: "Web Application",
      description:
        "Full-stack e-commerce and multi-branch order platform with live stock control, instant checkout, and executive sales reporting.",
      image_url: "/images/image1.webp",
      live_url: "",
      github_url: "",
      tags: ["E-Commerce", "Inventory Sync", "Cloud Admin"],
      showcase_config: { template: "dashboard_cards" },
      is_featured: true,
      sort_order: 1,
      is_active: true,
    },
    {
      id: "proj-2",
      title: "Pulse Marketing CRM",
      category: "SaaS Dashboard",
      description:
        "Automated client lead pipeline, campaign attribution, and sales follow-up portal built for fast-growing digital teams.",
      image_url: "/images/dev-with-c-1.webp",
      live_url: "",
      github_url: "",
      tags: ["CRM Pipeline", "Campaign Analytics", "Automation"],
      showcase_config: { template: "dashboard_cards" },
      is_featured: true,
      sort_order: 2,
      is_active: true,
    },
    {
      id: "proj-3",
      title: "Nova Brand & Growth Portal",
      category: "Brand & Web Design",
      description:
        "Complete visual brand identity, high-converting marketing portal, and SEO architecture achieving 99+ Lighthouse speed.",
      image_url: "/images/dev-with-c.webp",
      live_url: "",
      github_url: "",
      tags: ["Brand Identity", "UI/UX Design", "Technical SEO"],
      showcase_config: { template: "visual_showcase" },
      is_featured: true,
      sort_order: 3,
      is_active: true,
    },
  ],
  highlights: [
    {
      id: "hl-1",
      title: "Digital Brand Identity Refresh",
      category: "Branding Identity",
      image_url: "/images/image1.webp",
      link_url: "#",
      sort_order: 1,
      is_active: true,
    },
    {
      id: "hl-2",
      title: "Annual Conference & Expo Branding",
      category: "Event Branding",
      image_url: "/images/dev-with-c.webp",
      link_url: "#",
      sort_order: 2,
      is_active: true,
    },
    {
      id: "hl-3",
      title: "Social Media Growth Campaign",
      category: "SMM",
      image_url: "/images/dev-with-c-1.webp",
      link_url: "#",
      sort_order: 3,
      is_active: true,
    },
    {
      id: "hl-4",
      title: "School Management Platform",
      category: "Web Development",
      image_url: "/images/image1.webp",
      link_url: "#",
      sort_order: 4,
      is_active: true,
    },
    {
      id: "hl-5",
      title: "E-Commerce Storefront Redesign",
      category: "Web Development",
      image_url: "/images/dev-with-c.webp",
      link_url: "#",
      sort_order: 5,
      is_active: true,
    },
    {
      id: "hl-6",
      title: "Fintech Mobile App Design",
      category: "UI/UX Design",
      image_url: "/images/dev-with-c-1.webp",
      link_url: "#",
      sort_order: 6,
      is_active: true,
    },
    {
      id: "hl-7",
      title: "Restaurant Brand Launch",
      category: "Branding Identity",
      image_url: "/images/image1.webp",
      link_url: "#",
      sort_order: 7,
      is_active: true,
    },
    {
      id: "hl-8",
      title: "Product Launch Event",
      category: "Event Branding",
      image_url: "/images/dev-with-c.webp",
      link_url: "#",
      sort_order: 8,
      is_active: true,
    },
    {
      id: "hl-9",
      title: "Content Marketing Series",
      category: "SMM",
      image_url: "/images/dev-with-c-1.webp",
      link_url: "#",
      sort_order: 9,
      is_active: true,
    },
  ],
  testimonials: [
    {
      id: "test-1",
      client_name: "Amina Warsame",
      client_role: "Founder, HornMart Digital",
      quote:
        "Jsomtech rebuilt our entire online storefront and checkout experience. Page load speed improved dramatically and our monthly online orders doubled within six weeks.",
      rating: 5,
      service_tag: "Web & App Development",
      avatar_url: "",
      sort_order: 1,
      is_active: true,
    },
    {
      id: "test-2",
      client_name: "Khalid Hassan",
      client_role: "Managing Director, EduBridge Academy",
      quote:
        "From brand identity to our custom student portal and admin dashboard, the Jsomtech team delivered clean engineering, clear communication, and zero downtime.",
      rating: 5,
      service_tag: "Cloud & Backend Systems",
      avatar_url: "",
      sort_order: 2,
      is_active: true,
    },
    {
      id: "test-3",
      client_name: "Sofia Lindqvist",
      client_role: "Head of Growth, NordPulse Media",
      quote:
        "Their SEO architecture and social media campaigns brought consistent, high-intent leads every week. They feel like a dedicated in-house product and growth team.",
      rating: 5,
      service_tag: "SEO & Growth Strategy",
      avatar_url: "",
      sort_order: 3,
      is_active: true,
    },
  ],
  products: [
    {
      id: "prod-1",
      name: "E-Madaaris Education ERP",
      tagline: "Complete School, Academy & University Management System",
      category: "Education Technology",
      description:
        "All-in-one academic platform managing student admissions, attendance, exams, grading, fee billing, parent portals, and real-time analytics.",
      features: [
        "Student & Parent Portals",
        "Automated Exams & Transcripts",
        "Fee Billing & SMS/Email Alerts",
        "Multi-Campus Role Permissions",
      ],
      image_url: "/images/image1.webp",
      demo_url: "",
      badge_text: "Flagship Platform",
      is_featured: true,
      sort_order: 1,
      is_active: true,
    },
    {
      id: "prod-2",
      name: "Jsomtech ERP & POS",
      tagline: "Inventory, Accounting, HR & Retail Operations Suite",
      category: "Business ERP",
      description:
        "Streamline stock control, multi-branch POS sales, supplier invoicing, payroll, and financial reporting in one cloud dashboard.",
      features: [
        "Real-Time Stock & Barcode POS",
        "Supplier & Customer Ledgers",
        "Staff Attendance & Payroll",
        "Instant Profit & Loss Reports",
      ],
      image_url: "/images/dev-with-c-1.webp",
      demo_url: "",
      badge_text: "Enterprise Ready",
      is_featured: true,
      sort_order: 2,
      is_active: true,
    },
    {
      id: "prod-3",
      name: "MediCore Hospital & Clinic",
      tagline: "Patient Records, Pharmacy & Appointment Management",
      category: "Healthcare Software",
      description:
        "Modern clinical platform built for hospitals, clinics, and pharmacies to coordinate patient history, lab results, prescriptions, and billing.",
      features: [
        "Electronic Medical Records (EMR)",
        "Doctor Scheduling & Queue",
        "Integrated Pharmacy Inventory",
        "Insurance & Invoice Billing",
      ],
      image_url: "/images/dev-with-c.webp",
      demo_url: "",
      badge_text: "Healthcare Suite",
      is_featured: true,
      sort_order: 3,
      is_active: true,
    },
    {
      id: "prod-4",
      name: "HoyFlow Property & Rental",
      tagline: "Real Estate, Tenant Leases & Automated Rent Collection",
      category: "Property Tech",
      description:
        "Manage apartments, commercial units, tenant contracts, maintenance tickets, and recurring rent receipts effortlessly.",
      features: [
        "Unit & Lease Tracking",
        "Automated Rent Reminders",
        "Maintenance Request Portal",
        "Owner Payout Statements",
      ],
      image_url: "/images/image1.webp",
      demo_url: "",
      badge_text: "Cloud SaaS",
      is_featured: true,
      sort_order: 4,
      is_active: true,
    },
  ],
  pricingPlans: [
    {
      id: "plan-1",
      name: "Starter Brand & Web",
      category: "Web & Branding",
      price: "$199",
      period: "starting / project",
      description:
        "Ideal for new businesses launching a professional brand identity and fast responsive website.",
      features: [
        "Custom Responsive Website (up to 5 pages)",
        "Brand Logo & Visual Style Guide",
        "Mobile & Technical SEO Setup",
        "WhatsApp & Direct Email Lead Forms",
        "30 Days Free Launch Support",
      ],
      cta_text: "Get Started",
      is_popular: false,
      sort_order: 1,
      is_active: true,
    },
    {
      id: "plan-2",
      name: "Growth Business & Digital",
      category: "Web & Marketing",
      price: "$499",
      period: "per project",
      description:
        "Full dynamic CMS website, custom admin dashboard, and growth marketing setup built to convert clients.",
      features: [
        "Dynamic Website + Full Admin CMS",
        "Custom Portfolio / Products Showcase",
        "Google Search SEO & Speed Optimization",
        "Social Media Branding & Launch Kit",
        "Domain, Cloud Hosting & SSL Setup",
        "90 Days Priority Support",
      ],
      cta_text: "Choose Growth Plan",
      is_popular: true,
      sort_order: 2,
      is_active: true,
    },
    {
      id: "plan-3",
      name: "Enterprise ERP & Custom SaaS",
      category: "Enterprise Software",
      price: "Custom",
      period: "tailored quote",
      description:
        "Dedicated software engineering, ERP deployment (School, Business, Healthcare), mobile apps, and cloud systems.",
      features: [
        "Full-Stack Custom Web & Mobile App",
        "ERP Deployment & Data Migration",
        "Role-Based Auth, APIs & Cloud Database",
        "Staff Training & Documentation",
        "Dedicated SLA & Ongoing Maintenance",
      ],
      cta_text: "Request Custom Quote",
      is_popular: false,
      sort_order: 3,
      is_active: true,
    },
  ],
  faqs: [
    {
      id: "faq-1",
      question:
        "Can I request a live demo of your ready-made software products (like Education ERP or Business POS)?",
      answer:
        'Yes! Click "Request a Demo" on any product card or message us directly on WhatsApp. Our team will schedule a live walkthrough tailored to your organization and customize modules to fit your workflow.',
      category: "Products & Demos",
      sort_order: 1,
      is_active: true,
    },
    {
      id: "faq-2",
      question:
        "How long does it take Jsomtech to design and launch a custom website or web application?",
      answer:
        "Standard business and agency websites typically launch within 1 to 2 weeks. Custom full-stack web applications, SaaS dashboards, and ERP deployments take 3 to 8 weeks depending on scope and integrations.",
      category: "Development",
      sort_order: 2,
      is_active: true,
    },
    {
      id: "faq-3",
      question:
        "Will I get an Admin Dashboard to update my own content, projects, and settings?",
      answer:
        "Absolutely. Every Jsomtech platform includes a secure, easy-to-use Admin CMS so your team can update pages, upload images, manage products/projects, and track incoming leads without touching code.",
      category: "CMS & Support",
      sort_order: 3,
      is_active: true,
    },
    {
      id: "faq-4",
      question:
        "Do you also handle domain registration, cloud hosting, branding, and digital marketing?",
      answer:
        "Yes — just like a full-service ICT partner, we cover domain setup, high-speed cloud deployment, brand identity design, SEO, and social media marketing campaigns under one roof.",
      category: "Services",
      sort_order: 4,
      is_active: true,
    },
    {
      id: "faq-5",
      question:
        "How does ongoing support and maintenance work after launch?",
      answer:
        "Every launch includes free post-launch support, security updates, and team onboarding. We also offer flexible monthly maintenance and feature-expansion retainers as your organization grows.",
      category: "CMS & Support",
      sort_order: 5,
      is_active: true,
    },
  ],
  articles: [
    {
      id: "art-1",
      title: "The Future of Digital Transformation & Smart ERP Systems in East Africa",
      slug: "future-of-digital-transformation-east-africa",
      category: "AFRICA TECH",
      language: "ENGLISH",
      excerpt:
        "Organizations across the region are moving from manual spreadsheets to unified cloud platforms — here is how modern ERP, education, and SaaS systems accelerate growth.",
      content:
        "Digital transformation is no longer reserved for multinational enterprises. Across East Africa and global emerging markets, schools, clinics, retailers, and service agencies are adopting cloud-first systems to automate billing, inventory, analytics, and customer engagement.\n\nOver the last decade, mobile connectivity and digital payments transformed everyday commerce — creating new opportunities for organizations that modernize their operations early.\n\nKey shifts accelerating growth:\n\n1. Mobile & Cloud-First Operations\nTeams no longer need expensive on-premise servers to run branch operations. Modern web platforms let managers track inventory, student attendance, and patient billing securely from any laptop or smartphone.\n- Real-time branch synchronization across locations\n- Automatic cloud backups and role-based security\n- Faster onboarding for cashiers, teachers, and reception teams\n\n2. Unified ERP Over Scattered Spreadsheets\nWhen admissions, sales, expenses, and accounting live in disconnected spreadsheets, teams waste hours retyping figures and chasing missing receipts.\n- One shared customer or student record across departments\n- Instant unpaid invoice reminders via WhatsApp and email\n- Executive profit & collection summaries generated live\n\n3. Practical Automation & Local Reliability\nAt Jsomtech, we design fast, lightweight platforms tailored around how real organizations work every day — cutting manual administrative overhead by over 60% while improving client trust.",
      cover_image_url: "/images/image1.webp",
      read_time: "4 min read",
      published_at: "Apr 28, 2026",
      is_featured: true,
      sort_order: 1,
      is_active: true,
    },
    {
      id: "art-2",
      title: "How Modern School ERP Systems Save Hours Every Week for Teachers & Admins",
      slug: "modern-school-erp-systems-guide",
      category: "EDTECH",
      language: "ENGLISH",
      excerpt:
        "From digital attendance and automated report cards to transparent parent fee portals, explore the pillars of a modern academic platform.",
      content:
        "Managing student admissions, exams, grading, and parent communications across multiple campuses quickly overwhelms paper folders or disconnected spreadsheets.\n\nPlatforms like E-Madaaris bring admissions, real-time attendance, exam transcripts, and fee invoicing into one unified dashboard.\n\n1. Instant Classroom Roll Call & Parent Alerts\nTeachers record attendance in seconds while parents automatically receive absence notices without office staff making dozens of manual phone calls.\n\n2. Automated Gradebooks & Branded Report Cards\nOnce subject teachers enter scores, class averages, rankings, and printable PDF report cards generate automatically with zero calculation errors.\n\n3. Transparent Tuition & Fee Collections\n- Automated monthly or term invoices with sibling discounts\n- Clear view of paid, partial, and overdue family balances\n- Instant digital receipts and campus-wide financial reports",
      cover_image_url: "/images/dev-with-c-1.webp",
      read_time: "3 min read",
      published_at: "Mar 18, 2026",
      is_featured: false,
      sort_order: 2,
      is_active: true,
    },
    {
      id: "art-3",
      title: "High-Converting Agency Websites: Speed, SEO & WhatsApp Lead Capture",
      slug: "high-converting-agency-websites-seo-whatsapp",
      category: "WEB GROWTH",
      language: "ENGLISH",
      excerpt:
        "Why sub-second load times, structured Google SEO schemas, and instant WhatsApp + direct email inquiries double visitor conversion rates.",
      content:
        "Most business websites lose potential clients in the first three seconds due to slow images, unclear calls to action, or buried contact information.\n\n1. Sub-Second Load Performance\nPairing static-first web architecture with compressed WebP images and clean markup keeps bounce rates low on mobile networks.\n\n2. Search Visibility & Trust Signals\n- Structured Schema.org business metadata for Google\n- Real client testimonials and visual portfolio showcases\n- Clear product demonstrations tailored to buyer questions\n\n3. Frictionless Inquiry Channels\nCombining direct inbox email routing with one-tap WhatsApp chat lets visitors reach your sales team immediately through the channel they prefer.",
      cover_image_url: "/images/dev-with-c.webp",
      read_time: "3 min read",
      published_at: "Mar 6, 2026",
      is_featured: false,
      sort_order: 3,
      is_active: true,
    },
    {
      id: "art-4",
      title: "How Generative AI & Automation Are Transforming Business Operations",
      slug: "generative-ai-automation-business-operations",
      category: "GENERATIVE AI",
      language: "ENGLISH",
      excerpt:
        "Practical ways growing companies are using AI workflows, automated customer pipelines, and cloud analytics to scale faster.",
      content:
        "Artificial intelligence and workflow automation are reshaping how modern teams market, sell, and support customers.\n\n1. Faster Customer Support & Lead Routing\nAutomated intake forms categorize client inquiries immediately and deliver complete context directly to the right team member.\n\n2. Smarter Reporting & Decision Speed\n- Automated daily summaries for sales and inventory\n- Instant anomaly detection on expenses and overdue accounts\n- Streamlined content publishing through modern Admin CMS portals\n\n3. Built for Real Team Adoption\nThe best automation stays invisible — removing repetitive busywork so your people can focus on strategy and customer relationships.",
      cover_image_url: "/images/image1.webp",
      read_time: "4 min read",
      published_at: "Feb 20, 2026",
      is_featured: false,
      sort_order: 4,
      is_active: true,
    },
  ],
  about: {
    id: 1,
    title: "We help drive your business forward faster",
    description:
      "At Jsomtech, we combine engineering precision with creative digital strategy. From custom web applications to high-impact brand campaigns, we build experiences that convert and scale.",
    image_url: "/images/dev-with-c-1.webp",
  },
  aboutCards: [
    {
      id: "abt-1",
      title: "Mission",
      description:
        "Empower businesses with reliable engineering and bold digital strategies that deliver measurable results.",
      icon_svg: `<svg xmlns="http://www.w3.org/2000/svg" width="30" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-4 h-4 sm:w-5 sm:h-5"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" /></svg>`,
      sort_order: 1,
      is_active: true,
    },
    {
      id: "abt-2",
      title: "Vision",
      description:
        "To be the trusted technology and growth partner for ambitious startups and modern brands worldwide.",
      icon_svg: `<svg xmlns="http://www.w3.org/2000/svg" width="30" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-4 h-4 sm:w-5 sm:h-5"><path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>`,
      sort_order: 2,
      is_active: true,
    },
  ],
  features: {
    id: 1,
    title: "We provide Important Features for Digital Growth",
    description_primary:
      "Every Jsomtech solution is engineered for speed, search visibility, and seamless user conversion across all devices.",
    description_secondary:
      "We back every launch with analytics, continuous optimization, and clean maintainable architecture.",
    image_url: "/images/dev-with-c.webp",
  },
  featureItems: [
    { id: "feat-1", text: "Web site Analysis & Technical Audits", sort_order: 1, is_active: true },
    { id: "feat-2", text: "Speed & Core Web Vitals Optimization", sort_order: 2, is_active: true },
    { id: "feat-3", text: "Full-Stack Supabase & Admin Management", sort_order: 3, is_active: true },
    { id: "feat-4", text: "SEO & Content Optimization", sort_order: 4, is_active: true },
  ],
  cta: {
    id: 1,
    headline_prefix: "Quick Start your",
    headline_highlight: "Strategic Digital",
    headline_suffix: "Transformation",
    description:
      "Ready to launch your next web platform, product, or marketing campaign with Jsomtech? Let us bring your vision to life.",
    button_text: "Get In Touch",
    button_link: "#contact",
  },
  footer: {
    id: 1,
    description:
      "Jsomtech is a modern technology & digital marketing studio crafting high-performing software systems, brands, and cloud platforms.",
    copyright_text: "Jsomtech. All rights reserved.",
    credits_text: "",
    credits_url: "",
    social_links: [
      { platform: "behance", url: DEFAULT_BEHANCE_URL },
      { platform: "linkedin", url: "#" },
      { platform: "facebook", url: "#" },
      { platform: "twitter", url: "#" },
    ],
    nav_groups: [
      {
        title: "Products",
        items: [
          { itemText: "Find Your System", itemLink: "/products" },
          { itemText: "E-Madaaris ERP", itemLink: "/products/e-madaaris-education-erp" },
          { itemText: "Jsomtech ERP & POS", itemLink: "/products/jsomtech-erp-pos" },
          { itemText: "MediCore & HoyFlow", itemLink: "/products" },
        ],
      },
      {
        title: "Services",
        items: [
          { itemText: "Software Solutions", itemLink: "/services" },
          { itemText: "Creative Services", itemLink: "/services" },
          { itemText: "Cloud & Hosting", itemLink: "/services" },
          { itemText: "Core Features", itemLink: "/features" },
        ],
      },
      {
        title: "Company",
        items: [
          { itemText: "Our Work", itemLink: "/projects" },
          { itemText: "About Jsomtech", itemLink: "/about-us" },
          { itemText: "Insights & Blog", itemLink: "/blog" },
          { itemText: "Behance Portfolio", itemLink: DEFAULT_BEHANCE_URL },
        ],
      },
      {
        title: "Help & Contact",
        items: [
          { itemText: "Request a Demo", itemLink: "/cta" },
          { itemText: "FAQs", itemLink: "/faq" },
          { itemText: "Client Stories", itemLink: "/testimonials" },
          { itemText: "Contact Us", itemLink: "/cta" },
        ],
      },
    ],
  },
};

export function getPreferredProductRank(name: string): number {
  const n = (name || "").toLowerCase();
  if (/e-?madaaris/.test(n)) return 1;
  if (/blood\s*bank/.test(n)) return 2;
  if (/ganacsi/.test(n)) return 3;
  if (/class\s*bank/.test(n)) return 4;
  return 100;
}

/**
 * Sorts products strictly by admin-assigned `sort_order` once clean unique
 * sequential ordering is saved in Admin. When the DB still holds un-normalized
 * duplicate `sort_order` ties, applies the default priority:
 * 1. E-Madaaris, 2. BloodBank, 3. Ganacsi Pro, 4. ClassBank, then the rest.
 */
export function sortProductsForDisplay(items: ProductItem[]): ProductItem[] {
  if (!Array.isArray(items) || items.length <= 1) return items || [];

  const orders = items.map((p) => Number(p.sort_order ?? 0));
  const hasDuplicateOrders = new Set(orders).size < orders.length;
  const hasNonPositiveOrder = orders.some((o) => !Number.isFinite(o) || o <= 0);

  if (!hasDuplicateOrders && !hasNonPositiveOrder) {
    return [...items].sort((a, b) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0));
  }

  return [...items].sort((a, b) => {
    const ra = getPreferredProductRank(a.name);
    const rb = getPreferredProductRank(b.name);
    if (ra !== rb) return ra - rb;
    const oa = Number(a.sort_order ?? 999);
    const ob = Number(b.sort_order ?? 999);
    if (oa !== ob) return oa - ob;
    return a.name.localeCompare(b.name);
  });
}

export function hashSiteData(data: FullSiteData): string {
  const str = JSON.stringify(data);
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

export const services = DEFAULT_SITE_DATA.services.map((s) => ({
  title: s.title,
  description: s.description,
  icon: s.icon_svg,
}));
