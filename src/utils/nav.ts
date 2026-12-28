import type { NavItem } from "./data";
import { resolveSiteHref } from "./routes";

export const REQUIRED_SECTION_NAV_ITEMS: NavItem[] = [
  { text: "Clients", href: "/clients" },
  { text: "Highlights", href: "/highlights" },
  { text: "Testimonials", href: "/testimonials" },
];

function hasNavItem(items: NavItem[], required: NavItem): boolean {
  const requiredText = required.text.toLowerCase();
  const requiredHref = resolveSiteHref(required.href).toLowerCase();
  return items.some((item) => {
    const text = (item.text || "").trim().toLowerCase();
    const href = resolveSiteHref((item.href || "").trim()).toLowerCase();
    return text === requiredText || href === requiredHref;
  });
}

/** Ensure Clients + Highlights nav links exist while preserving CMS order/edits. */
export function withRequiredNavItems(items: NavItem[] | null | undefined): NavItem[] {
  const result: NavItem[] = Array.isArray(items) ? items.map((item) => ({ ...item })) : [];
  for (const required of REQUIRED_SECTION_NAV_ITEMS) {
    if (!hasNavItem(result, required)) {
      result.push({ ...required });
    }
  }
  return result;
}
