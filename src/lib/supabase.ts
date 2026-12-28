import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { DEFAULT_SITE_DATA, type FullSiteData } from "../utils/data";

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

export async function fetchFullSiteData(): Promise<FullSiteData> {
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

    return {
      settings: settingsRes.data
        ? { ...DEFAULT_SITE_DATA.settings, ...settingsRes.data }
        : DEFAULT_SITE_DATA.settings,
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
      footer: footerRes.data
        ? { ...DEFAULT_SITE_DATA.footer, ...footerRes.data }
        : DEFAULT_SITE_DATA.footer,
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
