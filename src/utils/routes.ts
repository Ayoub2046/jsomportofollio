export const SECTION_ROUTES: Record<string, string> = {
  "#clients": "/clients",
  "#services": "/services",
  "#projects": "/projects",
  "#products": "/products",
  "#pricing": "/pricing",
  "#faq": "/faq",
  "#blog": "/blog",
  "#highlights": "/highlights",
  "#testimonials": "/testimonials",
  "#about-us": "/about-us",
  "#features": "/features",
  "#cta": "/cta",
};

export const SECTION_PATHS = [
  "/clients",
  "/services",
  "/projects",
  "/products",
  "/pricing",
  "/faq",
  "/blog",
  "/highlights",
  "/testimonials",
  "/about-us",
  "/features",
  "/cta",
];

/** Convert old in-page section anchors to standalone section routes. */
export function resolveSiteHref(href: string | null | undefined): string {
  if (!href) return href || "";
  const value = href.trim();
  if (value === "" || value === "#" || value === "/#") return "/";
  if (SECTION_ROUTES[value]) return SECTION_ROUTES[value];

  // Support anchors such as /#services as well as plain #services.
  if (value.startsWith("/#")) {
    const anchor = `#${value.slice(2)}`;
    if (SECTION_ROUTES[anchor]) return SECTION_ROUTES[anchor];
  }

  return value;
}
