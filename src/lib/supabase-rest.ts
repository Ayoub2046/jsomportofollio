import {
  applyWhatsAppFallback,
  DEFAULT_CONTACT_EMAIL,
  DEFAULT_SITE_DATA,
  sortProductsForDisplay,
  type FullSiteData,
} from "../utils/data";

const envUrl = (import.meta.env.PUBLIC_SUPABASE_URL as string | undefined || "").trim().replace(/\/+$/, "");
const envKey = (import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string | undefined || "").trim();

export function isSupabaseRestConfigured(): boolean {
  return Boolean(
    envUrl &&
      envKey &&
      !envUrl.includes("your-project-id") &&
      !envKey.includes("your-supabase-anon-key")
  );
}

async function restGet<T>(table: string, query: string): Promise<T | null> {
  const res = await fetch(`${envUrl}/rest/v1/${table}?${query}`, {
    headers: {
      apikey: envKey,
      Authorization: `Bearer ${envKey}`,
    },
  });
  if (!res.ok) return null;
  return (await res.json()) as T;
}

export async function fetchFullSiteDataRest(): Promise<FullSiteData> {
  if (!isSupabaseRestConfigured()) return DEFAULT_SITE_DATA;
  try {
    const [
      settingsArr,
      heroArr,
      stats,
      brands,
      services,
      projects,
      highlights,
      testimonials,
      products,
      pricingPlans,
      faqs,
      articles,
      aboutArr,
      aboutCards,
      featuresArr,
      featureItems,
      ctaArr,
      footerArr,
    ] = await Promise.all([
      restGet<typeof DEFAULT_SITE_DATA.settings[]>("site_settings", "id=eq.1&select=*"),
      restGet<typeof DEFAULT_SITE_DATA.hero[]>("hero_section", "id=eq.1&select=*"),
      restGet<typeof DEFAULT_SITE_DATA.stats>("stats", "is_active=eq.true&order=sort_order.asc&select=*"),
      restGet<typeof DEFAULT_SITE_DATA.brands>("brands", "is_active=eq.true&order=sort_order.asc&select=*"),
      restGet<typeof DEFAULT_SITE_DATA.services>("services", "is_active=eq.true&order=sort_order.asc&select=*"),
      restGet<typeof DEFAULT_SITE_DATA.projects>("projects", "is_active=eq.true&order=sort_order.asc&select=*"),
      restGet<typeof DEFAULT_SITE_DATA.highlights>("highlights", "is_active=eq.true&order=sort_order.asc&select=*"),
      restGet<typeof DEFAULT_SITE_DATA.testimonials>("testimonials", "is_active=eq.true&order=sort_order.asc&select=*"),
      restGet<typeof DEFAULT_SITE_DATA.products>("products", "is_active=eq.true&order=sort_order.asc&select=*"),
      restGet<typeof DEFAULT_SITE_DATA.pricingPlans>("pricing_plans", "is_active=eq.true&order=sort_order.asc&select=*"),
      restGet<typeof DEFAULT_SITE_DATA.faqs>("faqs", "is_active=eq.true&order=sort_order.asc&select=*"),
      restGet<typeof DEFAULT_SITE_DATA.articles>("articles", "is_active=eq.true&order=sort_order.asc&select=*"),
      restGet<typeof DEFAULT_SITE_DATA.about[]>("about_section", "id=eq.1&select=*"),
      restGet<typeof DEFAULT_SITE_DATA.aboutCards>("about_cards", "is_active=eq.true&order=sort_order.asc&select=*"),
      restGet<typeof DEFAULT_SITE_DATA.features[]>("features_section", "id=eq.1&select=*"),
      restGet<typeof DEFAULT_SITE_DATA.featureItems>("feature_items", "is_active=eq.true&order=sort_order.asc&select=*"),
      restGet<typeof DEFAULT_SITE_DATA.cta[]>("cta_section", "id=eq.1&select=*"),
      restGet<typeof DEFAULT_SITE_DATA.footer[]>("footer_section", "id=eq.1&select=*"),
    ]);

    const resolvedFooter = footerArr?.[0]
      ? { ...DEFAULT_SITE_DATA.footer, ...footerArr[0] }
      : DEFAULT_SITE_DATA.footer;
    const baseSettings = settingsArr?.[0]
      ? { ...DEFAULT_SITE_DATA.settings, ...settingsArr[0] }
      : DEFAULT_SITE_DATA.settings;

    return {
      settings: applyWhatsAppFallback(settingsArr?.[0], baseSettings, resolvedFooter),
      hero: heroArr?.[0] ? { ...DEFAULT_SITE_DATA.hero, ...heroArr[0] } : DEFAULT_SITE_DATA.hero,
      stats: stats && stats.length > 0 ? stats : DEFAULT_SITE_DATA.stats,
      brands: brands && brands.length > 0 ? brands : DEFAULT_SITE_DATA.brands,
      services: services && services.length > 0 ? services : DEFAULT_SITE_DATA.services,
      projects: projects && projects.length > 0 ? projects : DEFAULT_SITE_DATA.projects,
      highlights: highlights && highlights.length > 0 ? highlights : DEFAULT_SITE_DATA.highlights,
      testimonials: testimonials && testimonials.length > 0 ? testimonials : DEFAULT_SITE_DATA.testimonials,
      products: products && products.length > 0 ? sortProductsForDisplay(products) : DEFAULT_SITE_DATA.products,
      pricingPlans: pricingPlans && pricingPlans.length > 0 ? pricingPlans : DEFAULT_SITE_DATA.pricingPlans,
      faqs: faqs && faqs.length > 0 ? faqs : DEFAULT_SITE_DATA.faqs,
      articles: articles && articles.length > 0 ? articles : DEFAULT_SITE_DATA.articles,
      about: aboutArr?.[0] ? { ...DEFAULT_SITE_DATA.about, ...aboutArr[0] } : DEFAULT_SITE_DATA.about,
      aboutCards: aboutCards && aboutCards.length > 0 ? aboutCards : DEFAULT_SITE_DATA.aboutCards,
      features: featuresArr?.[0] ? { ...DEFAULT_SITE_DATA.features, ...featuresArr[0] } : DEFAULT_SITE_DATA.features,
      featureItems: featureItems && featureItems.length > 0 ? featureItems : DEFAULT_SITE_DATA.featureItems,
      cta: ctaArr?.[0] ? { ...DEFAULT_SITE_DATA.cta, ...ctaArr[0] } : DEFAULT_SITE_DATA.cta,
      footer: resolvedFooter,
    };
  } catch {
    return DEFAULT_SITE_DATA;
  }
}

export async function fetchReceivingEmailRest(
  fallbackEmail: string = DEFAULT_CONTACT_EMAIL
): Promise<{ contactEmail: string; brandName: string }> {
  const cleanFallback = fallbackEmail.trim() || DEFAULT_CONTACT_EMAIL;
  if (!isSupabaseRestConfigured()) {
    return {
      contactEmail: cleanFallback,
      brandName: DEFAULT_SITE_DATA.settings.brand_name,
    };
  }
  try {
    const rows = await restGet<Array<{ contact_email?: string; brand_name?: string }>>(
      "site_settings",
      "id=eq.1&select=contact_email,brand_name"
    );
    const dbEmail = (rows?.[0]?.contact_email || "").trim();
    const dbBrand = (rows?.[0]?.brand_name || DEFAULT_SITE_DATA.settings.brand_name).trim();
    return {
      contactEmail: dbEmail || cleanFallback,
      brandName: dbBrand || DEFAULT_SITE_DATA.settings.brand_name,
    };
  } catch {
    return {
      contactEmail: cleanFallback,
      brandName: DEFAULT_SITE_DATA.settings.brand_name,
    };
  }
}

export async function submitLeadRest(payload: {
  email: string;
  name?: string;
  message?: string;
  source?: string;
}): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseRestConfigured()) {
    return { ok: false, error: "Supabase is not configured yet. Add your credentials in .env." };
  }
  const res = await fetch(`${envUrl}/rest/v1/leads`, {
    method: "POST",
    headers: {
      apikey: envKey,
      Authorization: `Bearer ${envKey}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify({
      email: payload.email.trim(),
      name: (payload.name || "").trim(),
      message: (payload.message || "").trim(),
      source: payload.source || "hero_form",
      status: "new",
    }),
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => res.statusText);
    return { ok: false, error: txt || "Submission failed." };
  }
  return { ok: true };
}
