import {
  DEFAULT_BEHANCE_URL,
  DEFAULT_SITE_DATA,
  type NavItem,
  type NavSubItem,
  type ProductItem,
  type ServiceItem,
} from "./data";
import { resolveSiteHref } from "./routes";
import { slugifyProductName } from "./product-tours";

export interface MegaMenuCard {
  title: string;
  subtitle: string;
  href: string;
  external?: boolean;
  icon: "layers" | "globe" | "spark" | "chat";
}

export interface MegaMenuColumn {
  heading: string;
  items: NavSubItem[];
}

export function getNavSubIconSvg(icon?: string): string {
  const key = (icon || "").toLowerCase();
  if (key === "erp") {
    return `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.7" stroke="currentColor" class="w-4 h-4 shrink-0"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" /></svg>`;
  }
  if (key === "code") {
    return `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.7" stroke="currentColor" class="w-4 h-4 shrink-0"><path stroke-linecap="round" stroke-linejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5" /></svg>`;
  }
  if (key === "mobile") {
    return `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.7" stroke="currentColor" class="w-4 h-4 shrink-0"><path stroke-linecap="round" stroke-linejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" /></svg>`;
  }
  if (key === "brand") {
    return `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.7" stroke="currentColor" class="w-4 h-4 shrink-0"><path stroke-linecap="round" stroke-linejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" /></svg>`;
  }
  if (key === "marketing") {
    return `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.7" stroke="currentColor" class="w-4 h-4 shrink-0"><path stroke-linecap="round" stroke-linejoin="round" d="M10.34 15.84c-.688-.06-1.386-.09-2.09-.09H7.5a4.5 4.5 0 110-9h.75c.704 0 1.402-.03 2.09-.09m0 9.18c.253.962.584 1.892.985 2.783.247.55.06 1.21-.463 1.511l-.657.38c-.551.318-1.26.117-1.527-.461a20.845 20.845 0 01-1.44-4.282m3.102.069a18.03 18.03 0 01-.59-4.59c0-1.586.205-3.124.59-4.59m0 9.18a23.848 23.848 0 018.835 2.535M10.34 6.66a23.847 23.847 0 008.835-2.535" /></svg>`;
  }
  if (key === "studio") {
    return `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.7" stroke="currentColor" class="w-4 h-4 shrink-0"><path stroke-linecap="round" stroke-linejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" /><path stroke-linecap="round" stroke-linejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z" /></svg>`;
  }
  if (key === "hosting") {
    return `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.7" stroke="currentColor" class="w-4 h-4 shrink-0"><path stroke-linecap="round" stroke-linejoin="round" d="M5.25 14.25h13.5m-13.5 0a3 3 0 01-3-3m3 3a3 3 0 100 6h13.5a3 3 0 100-6m-16.5-3a3 3 0 013-3h13.5a3 3 0 013 3m-19.5 0a4.5 4.5 0 01.9-2.7L5.737 5.1a3.375 3.375 0 012.7-1.35h7.126c1.062 0 2.062.5 2.7 1.35l2.587 3.45a4.5 4.5 0 01.9 2.7" /></svg>`;
  }
  if (key === "domain") {
    return `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.7" stroke="currentColor" class="w-4 h-4 shrink-0"><path stroke-linecap="round" stroke-linejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253" /></svg>`;
  }
  if (key === "cloud") {
    return `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.7" stroke="currentColor" class="w-4 h-4 shrink-0"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 15a4.5 4.5 0 004.5 4.5H18a3.75 3.75 0 001.332-7.257 3 3 0 00-3.758-3.848 5.25 5.25 0 00-10.233 2.33A4.502 4.502 0 002.25 15z" /></svg>`;
  }
  return `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.7" stroke="currentColor" class="w-4 h-4 shrink-0"><path stroke-linecap="round" stroke-linejoin="round" d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0V12a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 12V5.25" /></svg>`;
}

export function getMegaMenuColumns(item: NavItem): MegaMenuColumn[] {
  const subs = Array.isArray(item.children) ? item.children : [];
  if (subs.length === 0) return [];

  const grouped = new Map<string, NavSubItem[]>();
  const hasExplicitGroups = subs.some((s) => Boolean(s.group && s.group.trim()));

  if (hasExplicitGroups) {
    for (const sub of subs) {
      const key = (sub.group || item.text || "Explore").trim();
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key)!.push(sub);
    }
    return Array.from(grouped.entries()).map(([heading, items]) => ({ heading, items }));
  }

  // Auto-split ungrouped links into 2 balanced columns when >= 4 items
  if (subs.length >= 4) {
    const mid = Math.ceil(subs.length / 2);
    return [
      { heading: item.text, items: subs.slice(0, mid) },
      { heading: "More", items: subs.slice(mid) },
    ];
  }

  return [{ heading: item.text, items: subs }];
}

export function getMegaMenuCards(
  item: NavItem,
  behanceUrl?: string
): MegaMenuCard[] {
  const lower = item.text.toLowerCase();
  const safeBehance = (behanceUrl || DEFAULT_BEHANCE_URL).trim();

  if (lower.includes("service")) {
    return [
      {
        title: "All services",
        subtitle: "Software, design and cloud",
        href: "/services",
        icon: "layers",
      },
      {
        title: "Behance portfolio",
        subtitle: "Explore our design showcase",
        href: safeBehance || "/projects",
        external: Boolean(safeBehance),
        icon: "globe",
      },
    ];
  }

  if (lower.includes("product")) {
    return [
      {
        title: "Find your system",
        subtitle: "Browse all Jsomtech platforms",
        href: "/products",
        icon: "layers",
      },
      {
        title: "Request a live demo",
        subtitle: "Walk through with your real data",
        href: "/cta",
        icon: "spark",
      },
    ];
  }

  return [
    {
      title: "Our work",
      subtitle: "Brands, websites & custom apps",
      href: "/projects",
      icon: "layers",
    },
    {
      title: "Talk to Jsomtech",
      subtitle: "WhatsApp, email or studio call",
      href: "/cta",
      icon: "chat",
    },
  ];
}

function isPricingEntry(text?: string, href?: string): boolean {
  const t = String(text || "").toLowerCase();
  const h = resolveSiteHref(String(href || "")).toLowerCase();
  return t.includes("pricing") || h === "/pricing" || h.startsWith("/pricing#");
}

/**
 * Normalizes navigation items into the full-width JTech-style mega-menu structure
 * (Home, Services, Products, Our Work, Resources, About, Contact) and automatically
 * hides Pricing unless `showPricing` is enabled by the Admin.
 */
export function withRequiredNavItems(
  items: NavItem[] | null | undefined,
  context?: {
    products?: ProductItem[];
    services?: ServiceItem[];
    showPricing?: boolean;
  }
): NavItem[] {
  const showPricing = Boolean(context?.showPricing);

  const raw: NavItem[] =
    Array.isArray(items) && items.length > 0
      ? items
          .filter((item) => showPricing || !isPricingEntry(item.text, item.href))
          .map((item) => ({
            text: item.text,
            href: item.href,
            ...(Array.isArray(item.children) && item.children.length > 0
              ? {
                  children: item.children
                    .filter((c) => showPricing || !isPricingEntry(c.text, c.href))
                    .map((c) => ({ ...c })),
                }
              : {}),
          }))
      : buildDynamicDropdownNav(context);

  const hasGroupedMegaMenu = raw.some(
    (item) =>
      Array.isArray(item.children) &&
      item.children.some((c) => Boolean(c.group && c.group.trim()))
  );

  // Automatically upgrade legacy flat/simple nav arrays to the clean full-width mega-menu
  if (!hasGroupedMegaMenu) {
    return buildDynamicDropdownNav(context);
  }

  return raw;
}

export function buildProductsDropdownItem(products?: ProductItem[]): NavItem {
  const list =
    Array.isArray(products) && products.length > 0
      ? products
      : DEFAULT_SITE_DATA.products;

  const iconPool = ["erp", "code", "cloud", "web", "mobile", "hosting"];
  const children: NavSubItem[] = list.slice(0, 8).map((prod, idx) => ({
    text: prod.name,
    href: `/products/view?slug=${encodeURIComponent(slugifyProductName(prod.name))}`,
    description: prod.tagline || prod.category,
    group: prod.category || "Software Systems",
    icon: iconPool[idx % iconPool.length],
  }));

  return {
    text: "Products",
    href: "/products",
    children,
  };
}

export function buildServicesDropdownItem(_services?: ServiceItem[]): NavItem {
  return {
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
  };
}

export function buildDynamicDropdownNav(context?: {
  products?: ProductItem[];
  services?: ServiceItem[];
  showPricing?: boolean;
}): NavItem[] {
  const nav: NavItem[] = [
    { text: "Home", href: "/" },
    buildServicesDropdownItem(context?.services),
    buildProductsDropdownItem(context?.products),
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
          description: "Verified 5-star reviews from our clients",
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
          description: "Trusted companies & partner organizations",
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
  ];

  if (context?.showPricing) {
    nav.splice(4, 0, { text: "Pricing", href: "/pricing" });
  }

  return nav;
}
