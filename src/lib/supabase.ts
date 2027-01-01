import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  applyWhatsAppFallback,
  DEFAULT_SITE_DATA,
  sortProductsForDisplay,
  type FullSiteData,
} from "../utils/data";

const envUrl = import.meta.env.PUBLIC_SUPABASE_URL as string | undefined;
const envKey = import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string | undefined;

export function getSupabaseConfig(): { url: string; anonKey: string; configured: boolean } {
  const url = (envUrl || "").trim();
  const anonKey = (envKey || "").trim();
  const isPlaceholder =
    !url ||
    !anonKey ||
    url.includes("your-project-id") ||
    anonKey.includes("your-supabase-anon-key");

  return {
    url,
    anonKey,
    configured: !isPlaceholder,
  };
}

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  const { url, anonKey, configured } = getSupabaseConfig();
  if (!configured) return null;
  if (!cachedClient) {
    cachedClient = createClient(url, anonKey);
  }
  return cachedClient;
}

let cachedBuildDataPromise: Promise<FullSiteData> | null = null;

export async function fetchFullSiteData(): Promise<FullSiteData> {
  if (import.meta.env.SSR && import.meta.env.PROD) {
    if (!cachedBuildDataPromise) {
      cachedBuildDataPromise = fetchFullSiteDataUncached();
    }
    return cachedBuildDataPromise;
  }
  return fetchFullSiteDataUncached();
}

async function fetchFullSiteDataUncached(): Promise<FullSiteData> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return DEFAULT_SITE_DATA;
  }

  try {
    const [
      settingsRes,
      heroRes,
      statsRes,
      brandsRes,
      servicesRes,
      projectsRes,
      highlightsRes,
      testimonialsRes,
      productsRes,
      pricingRes,
      faqsRes,
      articlesRes,
      aboutRes,
      aboutCardsRes,
      featuresRes,
      featureItemsRes,
      ctaRes,
      footerRes,
    ] = await Promise.all([
      supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
      supabase.from("hero_section").select("*").eq("id", 1).maybeSingle(),
      supabase
        .from("stats")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("brands")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("services")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("projects")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("highlights")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("testimonials")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("products")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("pricing_plans")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("faqs")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("articles")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
      supabase.from("about_section").select("*").eq("id", 1).maybeSingle(),
      supabase
        .from("about_cards")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
      supabase.from("features_section").select("*").eq("id", 1).maybeSingle(),
      supabase
        .from("feature_items")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
      supabase.from("cta_section").select("*").eq("id", 1).maybeSingle(),
      supabase.from("footer_section").select("*").eq("id", 1).maybeSingle(),
    ]);

    const resolvedFooter = footerRes.data
      ? { ...DEFAULT_SITE_DATA.footer, ...footerRes.data }
      : DEFAULT_SITE_DATA.footer;
    const baseSettings = settingsRes.data
      ? { ...DEFAULT_SITE_DATA.settings, ...settingsRes.data }
      : DEFAULT_SITE_DATA.settings;

    return {
      settings: applyWhatsAppFallback(settingsRes.data, baseSettings, resolvedFooter),
      hero: heroRes.data
        ? { ...DEFAULT_SITE_DATA.hero, ...heroRes.data }
        : DEFAULT_SITE_DATA.hero,
      stats:
        statsRes.data && statsRes.data.length > 0
          ? statsRes.data
          : DEFAULT_SITE_DATA.stats,
      brands:
        brandsRes.data && brandsRes.data.length > 0
          ? brandsRes.data
          : DEFAULT_SITE_DATA.brands,
      services:
        servicesRes.data && servicesRes.data.length > 0
          ? servicesRes.data
          : DEFAULT_SITE_DATA.services,
      projects:
        projectsRes.data && projectsRes.data.length > 0
          ? projectsRes.data
          : DEFAULT_SITE_DATA.projects,
      highlights:
        highlightsRes.data && highlightsRes.data.length > 0
          ? highlightsRes.data
          : DEFAULT_SITE_DATA.highlights,
      testimonials:
        testimonialsRes.data && testimonialsRes.data.length > 0
          ? testimonialsRes.data
          : DEFAULT_SITE_DATA.testimonials,
      products:
        productsRes.data && productsRes.data.length > 0
          ? sortProductsForDisplay(productsRes.data)
          : DEFAULT_SITE_DATA.products,
      pricingPlans:
        pricingRes.data && pricingRes.data.length > 0
          ? pricingRes.data
          : DEFAULT_SITE_DATA.pricingPlans,
      faqs:
        faqsRes.data && faqsRes.data.length > 0
          ? faqsRes.data
          : DEFAULT_SITE_DATA.faqs,
      articles:
        articlesRes.data && articlesRes.data.length > 0
          ? articlesRes.data
          : DEFAULT_SITE_DATA.articles,
      about: aboutRes.data
        ? { ...DEFAULT_SITE_DATA.about, ...aboutRes.data }
        : DEFAULT_SITE_DATA.about,
      aboutCards:
        aboutCardsRes.data && aboutCardsRes.data.length > 0
          ? aboutCardsRes.data
          : DEFAULT_SITE_DATA.aboutCards,
      features: featuresRes.data
        ? { ...DEFAULT_SITE_DATA.features, ...featuresRes.data }
        : DEFAULT_SITE_DATA.features,
      featureItems:
        featureItemsRes.data && featureItemsRes.data.length > 0
          ? featureItemsRes.data
          : DEFAULT_SITE_DATA.featureItems,
      cta: ctaRes.data
        ? { ...DEFAULT_SITE_DATA.cta, ...ctaRes.data }
        : DEFAULT_SITE_DATA.cta,
      footer: resolvedFooter,
    };
  } catch (err) {
    console.warn("Supabase fetch failed, using defaults:", err);
    return DEFAULT_SITE_DATA;
  }
}

export async function submitLead(payload: {
  email: string;
  name?: string;
  message?: string;
  source?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return {
      ok: false,
      error: "Supabase is not configured yet. Add your credentials in .env.",
    };
  }

  const { error } = await supabase.from("leads").insert({
    email: payload.email.trim(),
    name: (payload.name || "").trim(),
    message: (payload.message || "").trim(),
    source: payload.source || "hero_form",
    status: "new",
  });

  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}
