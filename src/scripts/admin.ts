import { deliverVisitorInquiry } from "../lib/email";
import { getSupabaseClient, getSupabaseConfig } from "../lib/supabase";
import {
  applyWhatsAppFallback,
  buildWhatsAppUrl,
  DEFAULT_ADMIN_ACCESS_HASH,
  DEFAULT_ADMIN_ACCESS_KEY,
  DEFAULT_BEHANCE_URL,
  DEFAULT_CONTACT_EMAIL,
  DEFAULT_MAINTENANCE_ETA,
  DEFAULT_MAINTENANCE_MESSAGE,
  DEFAULT_MAINTENANCE_TITLE,
  DEFAULT_OFFICE_LOCATION,
  DEFAULT_PHONE_NUMBER,
  DEFAULT_SITE_DATA,
  DEFAULT_WHATSAPP_MESSAGE,
  DEFAULT_WHATSAPP_NUMBER,
  DEFAULT_WORKING_HOURS,
  getServicePillars,
  resolvePillarIconSvg,
  sha256Hex,
  type AboutCardItem,
  type ArticleItem,
  type BrandItem,
  type FaqItem,
  type FeatureItem,
  type FooterNavGroup,
  type HighlightItem,
  type LeadItem,
  type NavItem,
  type PricingPlanItem,
  type ProductItem,
  type ProjectItem,
  type RecycleBinItem,
  type ServiceItem,
  type ServicePillar,
  type ShowcaseConfig,
  type ShowcaseTemplate,
  type SocialLink,
  type StatItem,
  type TestimonialItem,
} from "../utils/data";
import { buildDynamicDropdownNav, withRequiredNavItems } from "../utils/nav";
import { getArticleReadHref } from "../utils/articles";
import { slugifyProductName } from "../utils/product-tours";

type TabId =
  | "overview"
  | "settings"
  | "hero"
  | "brands"
  | "services"
  | "products"
  | "projects"
  | "pricing"
  | "highlights"
  | "testimonials"
  | "articles"
  | "faqs"
  | "about"
  | "features"
  | "cta_footer"
  | "security"
  | "recycle_bin";

const TAB_META: Record<TabId, { title: string; subtitle: string }> = {
  overview: {
    title: "Overview & Leads",
    subtitle: "Monitor site sections and respond to incoming visitor inquiries.",
  },
  settings: {
    title: "Site & Navbar Settings",
    subtitle: "Manage brand identity, logo, navigation links, SEO, and section headings.",
  },
  hero: {
    title: "Hero & Statistics",
    subtitle: "Customize the main hero banner, email capture copy, and key metrics.",
  },
  brands: {
    title: "Clients",
    subtitle: "Manage client logos displayed in the Clients section.",
  },
  services: {
    title: "Our Technology Solutions & Services",
    subtitle: "Manage the 3-pillar Technology Solutions cards on Home & /services, plus detailed service capabilities.",
  },
  products: {
    title: "Software Products & Platforms",
    subtitle: "Showcase ready-made software systems and built platforms with Request-a-Demo & Live Preview links.",
  },
  projects: {
    title: "Projects Portfolio",
    subtitle: "Showcase featured builds with categories, thumbnails, tags, and links.",
  },
  pricing: {
    title: "Packages & Pricing",
    subtitle: "Manage transparent pricing packages, popular tiers, and included deliverables.",
  },
  highlights: {
    title: "Highlights",
    subtitle: "Manage highlight cards, images, categories, order, and Behance/View Details links.",
  },
  testimonials: {
    title: "Client Testimonials",
    subtitle: "Add, edit, rate, or reorder verified client reviews and social proof.",
  },
  articles: {
    title: "Blog & Articles",
    subtitle: "Publish insights, tech articles, and company updates in English or Somali.",
  },
  faqs: {
    title: "Frequently Asked Questions",
    subtitle: "Manage Help Center questions and answers for demos, development, pricing, and support.",
  },
  about: {
    title: "About Us",
    subtitle: "Edit your company story, banner image, and Mission/Vision cards.",
  },
  features: {
    title: "Features",
    subtitle: "Manage feature descriptions, illustration, and checklist highlights.",
  },
  cta_footer: {
    title: "CTA & Footer",
    subtitle: "Configure the call-to-action banner, social links, and footer navigation.",
  },
  security: {
    title: "Security & Maintenance",
    subtitle: "Pause your domain during updates and cloak /admin as 404 Page Not Found for visitors.",
  },
  recycle_bin: {
    title: "Recycle Bin",
    subtitle: "Restore recently deleted products, projects, articles, leads, or empty permanently.",
  },
};

let activeTab: TabId = "overview";
let leadFilter: "all" | "new" | "contacted" | "archived" = "all";

let state: {
  settings: typeof DEFAULT_SITE_DATA.settings;
  hero: typeof DEFAULT_SITE_DATA.hero;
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
  about: typeof DEFAULT_SITE_DATA.about;
  aboutCards: AboutCardItem[];
  features: typeof DEFAULT_SITE_DATA.features;
  featureItems: FeatureItem[];
  cta: typeof DEFAULT_SITE_DATA.cta;
  footer: typeof DEFAULT_SITE_DATA.footer;
  leads: LeadItem[];
  recycleBin: RecycleBinItem[];
} = {
  ...structuredClone(DEFAULT_SITE_DATA),
  leads: [],
  recycleBin: [],
};

const notFoundView = document.getElementById("admin-not-found-view")!;
const setupView = document.getElementById("admin-setup-view")!;
const loginView = document.getElementById("admin-login-view")!;
const dashboardView = document.getElementById("admin-dashboard-view")!;
const logoutBtn = document.getElementById("admin-logout-btn")!;
const panel = document.getElementById("admin-panel")!;
const toastEl = document.getElementById("admin-toast")!;
const pageTitleEl = document.getElementById("admin-page-title")!;
const breadcrumbEl = document.getElementById("admin-breadcrumb")!;
const userEmailEl = document.getElementById("admin-user-email")!;
const leadsBadgeEl = document.getElementById("sidebar-leads-badge")!;
const trashBadgeEl = document.getElementById("sidebar-trash-badge")!;
const maintDotEl = document.getElementById("sidebar-maint-dot")!;
const sidebarEl = document.getElementById("admin-sidebar")!;
const sidebarBackdrop = document.getElementById("admin-sidebar-backdrop")!;

const RECYCLE_BIN_LS_KEY = "jsomtech_recycle_bin_v1";
const ADMIN_LOCAL_KEY_HINT = "jsomtech_owner_access_key_hint";

function readLocalRecycleBin(): RecycleBinItem[] {
  try {
    const raw = localStorage.getItem(RECYCLE_BIN_LS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalRecycleBin(items: RecycleBinItem[]) {
  try {
    localStorage.setItem(RECYCLE_BIN_LS_KEY, JSON.stringify(items.slice(0, 100)));
  } catch {}
}

async function fetchRecycleBinItems(): Promise<RecycleBinItem[]> {
  const supabase = getSupabaseClient();
  const localItems = readLocalRecycleBin();
  if (!supabase) return localItems;
  try {
    const { data, error } = await supabase
      .from("recycle_bin")
      .select("*")
      .order("deleted_at", { ascending: false })
      .limit(100);
    if (!error && Array.isArray(data)) {
      return data as RecycleBinItem[];
    }
  } catch {}
  return localItems;
}

function summarizeDeletedRow(table: string, row: Record<string, any>): { label: string; summary: string } {
  const label =
    row.name ||
    row.title ||
    row.client_name ||
    row.question ||
    row.label ||
    row.text ||
    row.email ||
    `${table} item`;
  const summary =
    row.tagline ||
    row.category ||
    row.excerpt ||
    row.description ||
    row.quote ||
    row.answer ||
    row.message ||
    row.value ||
    "";
  return {
    label: String(label).slice(0, 120),
    summary: String(summary).slice(0, 220),
  };
}

async function archiveRowToRecycleBin(table: string, id: string, row: Record<string, any>) {
  const supabase = getSupabaseClient();
  const { label, summary } = summarizeDeletedRow(table, row);
  const entry: RecycleBinItem = {
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `rb-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    source_table: table,
    source_id: id,
    item_label: label,
    item_summary: summary,
    payload: row,
    deleted_at: new Date().toISOString(),
  };

  if (supabase) {
    try {
      const { error } = await supabase.from("recycle_bin").insert({
        source_table: entry.source_table,
        source_id: entry.source_id,
        item_label: entry.item_label,
        item_summary: entry.item_summary,
        payload: entry.payload,
        deleted_at: entry.deleted_at,
      });
      if (!error) return;
    } catch {}
  }

  // Automatic zero-migration fallback so Recycle Bin works immediately before SQL migration
  const current = readLocalRecycleBin();
  writeLocalRecycleBin([entry, ...current]);
}

function updateSidebarStatusBadges() {
  const trashCount = state.recycleBin.length;
  if (trashCount > 0) {
    trashBadgeEl.textContent = String(trashCount);
    trashBadgeEl.classList.remove("hidden");
  } else {
    trashBadgeEl.classList.add("hidden");
  }
  if (state.settings.maintenance_mode) {
    maintDotEl.classList.remove("hidden");
  } else {
    maintDotEl.classList.add("hidden");
  }
  const headerPill = document.getElementById("admin-header-status-pill");
  if (headerPill) {
    if (state.settings.maintenance_mode) {
      headerPill.className =
        "hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-semibold border border-amber-500/35 bg-amber-500/15 text-amber-600 dark:text-amber-400 cursor-pointer hover:opacity-85 transition";
      headerPill.innerHTML = `<span class="w-2 h-2 rounded-full bg-amber-500"></span><span>Domain Paused</span>`;
    } else {
      headerPill.className =
        "hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-semibold border border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 cursor-pointer hover:opacity-85 transition";
      headerPill.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-500"></span><span>Site Live</span>`;
    }
  }
}

function esc(val: unknown): string {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function showToast(message: string, isError = false) {
  toastEl.innerHTML = `<span class="w-2.5 h-2.5 rounded-full ${isError ? "bg-red-500" : "bg-emerald-500"}"></span><span>${esc(message)}</span>`;
  toastEl.classList.remove("hidden", "border-red-500/50", "text-red-500", "border-primary/40");
  toastEl.classList.add("flex");
  if (isError) {
    toastEl.classList.add("border-red-500/50", "text-red-500");
  } else {
    toastEl.classList.add("border-primary/40");
  }
  setTimeout(() => {
    toastEl.classList.add("hidden");
    toastEl.classList.remove("flex");
  }, 3200);
}

const inputCls =
  "w-full px-3.5 py-2.5 rounded-xl border border-box-border bg-body text-heading-1 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition";
const labelCls = "block text-xs font-semibold uppercase tracking-wider text-heading-3 mb-1.5";
const cardCls = "rounded-2xl border border-box-border bg-box-bg p-6 sm:p-7 shadow-sm space-y-6";
const cardHeaderCls = "pb-4 border-b border-box-border flex flex-wrap items-center justify-between gap-4";
const btnPrimary =
  "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:opacity-90 transition shadow-sm shadow-primary/25 cursor-pointer";
const btnSecondary =
  "inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-box-border bg-body text-heading-1 text-xs font-semibold hover:border-primary transition cursor-pointer";
const btnDanger =
  "inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-red-500/30 text-red-500 text-xs font-semibold hover:bg-red-500/10 transition cursor-pointer";

function sectionBanner(meta: { title: string; subtitle: string }) {
  return `
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 class="text-2xl font-bold text-heading-1 tracking-tight">${esc(meta.title)}</h2>
        <p class="text-sm text-heading-3 mt-1">${esc(meta.subtitle)}</p>
      </div>
    </div>
  `;
}

function toggleMobileSidebar(open: boolean) {
  if (open) {
    sidebarEl.classList.remove("-translate-x-full");
    sidebarBackdrop.classList.remove("hidden");
  } else {
    sidebarEl.classList.add("-translate-x-full");
    sidebarBackdrop.classList.add("hidden");
  }
}

async function compressImageToWebp(file: File, folder: string): Promise<{ blob: Blob; ext: string }> {
  if (file.type === "image/svg+xml") return { blob: file, ext: "svg" };
  const maxWidth =
    folder === "hero"
      ? 960
      : folder === "brands" || folder === "branding" || folder === "testimonials"
        ? 240
        : 840;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = bitmap.width > maxWidth ? maxWidth / bitmap.width : 1;
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return { blob: file, ext: file.name.split(".").pop() || "png" };
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), "image/webp", 0.84)
    );
    if (blob && blob.size < file.size) {
      return { blob, ext: "webp" };
    }
  } catch {}
  return { blob: file, ext: file.name.split(".").pop() || "png" };
}

async function uploadImageToStorage(file: File, folder: string): Promise<string | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  const { blob, ext } = await compressImageToWebp(file, folder);
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage
    .from("site-assets")
    .upload(path, blob, {
      upsert: true,
      contentType: ext === "webp" ? "image/webp" : file.type || undefined,
      cacheControl: "31536000",
    });
  if (error) {
    showToast(`Upload failed: ${error.message}`, true);
    return null;
  }
  const { data } = supabase.storage.from("site-assets").getPublicUrl(path);
  showToast("Optimized WebP image uploaded successfully");
  return data.publicUrl;
}

async function loadAllAdminData() {
  const supabase = getSupabaseClient();
  if (!supabase) return;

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
    leadsRes,
  ] = await Promise.all([
    supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
    supabase.from("hero_section").select("*").eq("id", 1).maybeSingle(),
    supabase.from("stats").select("*").order("sort_order", { ascending: true }),
    supabase.from("brands").select("*").order("sort_order", { ascending: true }),
    supabase.from("services").select("*").order("sort_order", { ascending: true }),
    supabase.from("projects").select("*").order("sort_order", { ascending: true }),
    supabase.from("highlights").select("*").order("sort_order", { ascending: true }),
    supabase.from("testimonials").select("*").order("sort_order", { ascending: true }),
    supabase.from("products").select("*").order("sort_order", { ascending: true }),
    supabase.from("pricing_plans").select("*").order("sort_order", { ascending: true }),
    supabase.from("faqs").select("*").order("sort_order", { ascending: true }),
    supabase.from("articles").select("*").order("sort_order", { ascending: true }),
    supabase.from("about_section").select("*").eq("id", 1).maybeSingle(),
    supabase.from("about_cards").select("*").order("sort_order", { ascending: true }),
    supabase.from("features_section").select("*").eq("id", 1).maybeSingle(),
    supabase.from("feature_items").select("*").order("sort_order", { ascending: true }),
    supabase.from("cta_section").select("*").eq("id", 1).maybeSingle(),
    supabase.from("footer_section").select("*").eq("id", 1).maybeSingle(),
    supabase.from("leads").select("*").order("created_at", { ascending: false }),
  ]);

  const loadedFooter = footerRes.data || DEFAULT_SITE_DATA.footer;
  const mergedSettings = settingsRes.data
    ? { ...DEFAULT_SITE_DATA.settings, ...settingsRes.data }
    : structuredClone(DEFAULT_SITE_DATA.settings);

  const recycleBinItems = await fetchRecycleBinItems();

  state = {
    settings: applyWhatsAppFallback(settingsRes.data, mergedSettings, loadedFooter),
    hero: heroRes.data || DEFAULT_SITE_DATA.hero,
    stats: statsRes.data || [],
    brands: brandsRes.data || [],
    services: servicesRes.data || [],
    projects: projectsRes.data || [],
    highlights: (highlightsRes.data as HighlightItem[]) || [],
    testimonials: (testimonialsRes.data as TestimonialItem[]) || [],
    products: (productsRes.data as ProductItem[]) || [],
    pricingPlans: (pricingRes.data as PricingPlanItem[]) || [],
    faqs: (faqsRes.data as FaqItem[]) || [],
    articles: (articlesRes.data as ArticleItem[]) || [],
    about: aboutRes.data || DEFAULT_SITE_DATA.about,
    aboutCards: aboutCardsRes.data || [],
    features: featuresRes.data || DEFAULT_SITE_DATA.features,
    featureItems: featureItemsRes.data || [],
    cta: ctaRes.data || DEFAULT_SITE_DATA.cta,
    footer: loadedFooter,
    leads: (leadsRes.data as LeadItem[]) || [],
    recycleBin: recycleBinItems,
  };

  const unread = state.leads.filter((l) => l.status === "new").length;
  if (unread > 0) {
    leadsBadgeEl.textContent = String(unread);
    leadsBadgeEl.classList.remove("hidden");
  } else {
    leadsBadgeEl.classList.add("hidden");
  }
  updateSidebarStatusBadges();

  renderActiveTab();
}

/**
 * Safely upserts `site_settings` even if the live Supabase database has not
 * yet had newly added columns migrated via `schema.sql`, and mirrors WhatsApp
 * settings into `footer_section.social_links` as a zero-migration fallback.
 */
async function upsertSiteSettingsSafe(
  rawPayload: Record<string, unknown>
): Promise<{ error: { message: string } | null; strippedColumns?: string[] }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { error: { message: "Supabase not configured" } };

  const working: Record<string, unknown> = { ...rawPayload };
  let strippedWhatsAppColumn = false;
  let strippedSecurityColumn = false;
  const strippedColumns: string[] = [];

  for (let attempt = 0; attempt < 20; attempt++) {
    const { error } = await supabase.from("site_settings").upsert(working);
    if (!error) {
      if (strippedWhatsAppColumn && typeof rawPayload.whatsapp_number === "string") {
        await syncWhatsAppInFooterFallback(
          rawPayload.whatsapp_number,
          String(rawPayload.whatsapp_message || DEFAULT_WHATSAPP_MESSAGE)
        );
      }
      if (strippedSecurityColumn) {
        await syncSecurityInFooterFallback({
          maintenance_mode: Boolean(rawPayload.maintenance_mode ?? state.settings.maintenance_mode),
          maintenance_title: String(rawPayload.maintenance_title ?? state.settings.maintenance_title ?? DEFAULT_MAINTENANCE_TITLE),
          maintenance_message: String(rawPayload.maintenance_message ?? state.settings.maintenance_message ?? DEFAULT_MAINTENANCE_MESSAGE),
          maintenance_eta: String(rawPayload.maintenance_eta ?? state.settings.maintenance_eta ?? DEFAULT_MAINTENANCE_ETA),
          hide_admin_page:
            typeof rawPayload.hide_admin_page === "boolean"
              ? rawPayload.hide_admin_page
              : state.settings.hide_admin_page !== false,
          admin_access_hash: String(rawPayload.admin_access_hash ?? state.settings.admin_access_hash ?? DEFAULT_ADMIN_ACCESS_HASH),
        });
      }
      return { error: null, strippedColumns };
    }

    const colMatch =
      error.message.match(/Could not find the '([^']+)' column/i) ||
      error.message.match(/column "([^"]+)" of relation "site_settings" does not exist/i);

    if (colMatch?.[1] && Object.prototype.hasOwnProperty.call(working, colMatch[1])) {
      strippedColumns.push(colMatch[1]);
      if (colMatch[1] === "whatsapp_number" || colMatch[1] === "whatsapp_message") {
        strippedWhatsAppColumn = true;
      }
      if (
        colMatch[1] === "maintenance_mode" ||
        colMatch[1] === "maintenance_title" ||
        colMatch[1] === "maintenance_message" ||
        colMatch[1] === "maintenance_eta" ||
        colMatch[1] === "hide_admin_page" ||
        colMatch[1] === "admin_access_hash"
      ) {
        strippedSecurityColumn = true;
      }
      delete working[colMatch[1]];
      continue;
    }

    return { error, strippedColumns };
  }

  return { error: null, strippedColumns };
}

async function syncSecurityInFooterFallback(sec: {
  maintenance_mode: boolean;
  maintenance_title: string;
  maintenance_message: string;
  maintenance_eta: string;
  hide_admin_page: boolean;
  admin_access_hash: string;
}): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  const existingSocials = Array.isArray(state.footer.social_links)
    ? state.footer.social_links.filter((s) => s.platform !== "__jsom_security__")
    : [];

  const updatedSocials = [
    ...existingSocials,
    {
      platform: "__jsom_security__",
      url: "#",
      ...sec,
    },
  ];

  await supabase.from("footer_section").upsert({
    ...state.footer,
    id: 1,
    social_links: updatedSocials,
    updated_at: new Date().toISOString(),
  });
}

async function syncWhatsAppInFooterFallback(
  waNumber: string,
  waMessage: string
): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  const existingSocials = Array.isArray(state.footer.social_links)
    ? state.footer.social_links.filter((s) => s.platform?.toLowerCase() !== "whatsapp")
    : [];

  const waUrl = buildWhatsAppUrl(waNumber, waMessage);
  const updatedSocials: SocialLink[] = waNumber
    ? [
        ...existingSocials,
        {
          platform: "whatsapp",
          url: waUrl || "#",
          number: waNumber,
          message: waMessage,
        },
      ]
    : existingSocials;

  await supabase.from("footer_section").upsert({
    ...state.footer,
    id: 1,
    social_links: updatedSocials,
    updated_at: new Date().toISOString(),
  });
}

function renderActiveTab() {
  const meta = TAB_META[activeTab];
  pageTitleEl.textContent = meta.title;
  breadcrumbEl.textContent = meta.title;

  document.querySelectorAll<HTMLButtonElement>(".admin-tab-btn").forEach((btn) => {
    const isThis = btn.dataset.tab === activeTab;
    btn.classList.toggle("bg-[#6027ff]", isThis);
    btn.classList.toggle("text-white", isThis);
    btn.classList.toggle("shadow-md", isThis);
    btn.classList.toggle("shadow-[#6027ff]/30", isThis);
    btn.classList.toggle("text-[#eef0f4]/75", !isThis);
    btn.classList.toggle("hover:bg-white/5", !isThis);
  });

  switch (activeTab) {
    case "overview":
      renderOverview();
      break;
    case "settings":
      renderSettings();
      break;
    case "hero":
      renderHeroAndStats();
      break;
    case "brands":
      renderBrands();
      break;
    case "services":
      renderServices();
      break;
    case "products":
      renderProducts();
      break;
    case "projects":
      renderProjects();
      break;
    case "pricing":
      renderPricing();
      break;
    case "highlights":
      renderHighlights();
      break;
    case "testimonials":
      renderTestimonials();
      break;
    case "articles":
      renderArticles();
      break;
    case "faqs":
      renderFaqs();
      break;
    case "about":
      renderAbout();
      break;
    case "features":
      renderFeatures();
      break;
    case "cta_footer":
      renderCtaFooter();
      break;
    case "security":
      renderSecurityAndMaintenance();
      break;
    case "recycle_bin":
      renderRecycleBin();
      break;
  }
}

function bindImageUploaders() {
  panel.querySelectorAll<HTMLInputElement>("[data-upload-target]").forEach((fileInput) => {
    fileInput.addEventListener("change", async () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      const targetName = fileInput.dataset.uploadTarget!;
      const folder = fileInput.dataset.uploadFolder || "uploads";
      const previewId = fileInput.dataset.previewId;
      const url = await uploadImageToStorage(file, folder);
      if (url) {
        const container = fileInput.closest("form") || panel;
        const textInput = container.querySelector<HTMLInputElement>(`input[name="${targetName}"]`);
        if (textInput) textInput.value = url;
        if (previewId) {
          const img = container.querySelector<HTMLImageElement>(`[data-img-preview="${previewId}"]`);
          if (img) img.src = url;
        }
      }
      fileInput.value = "";
    });
  });

  panel.querySelectorAll<HTMLInputElement>("[data-preview-input]").forEach((inp) => {
    inp.addEventListener("input", () => {
      const previewId = inp.dataset.previewInput!;
      const container = inp.closest("form") || panel;
      const img = container.querySelector<HTMLImageElement>(`[data-img-preview="${previewId}"]`);
      if (img && inp.value.trim()) img.src = inp.value.trim();
    });
  });
}

function renderOverview() {
  const newLeadsCount = state.leads.filter((l) => l.status === "new").length;
  const contactedLeadsCount = state.leads.filter((l) => l.status === "contacted").length;
  const leadResponsePct =
    state.leads.length > 0 ? Math.round((contactedLeadsCount / state.leads.length) * 100) : 100;

  const filteredLeads =
    leadFilter === "all"
      ? state.leads
      : state.leads.filter((l) => l.status === leadFilter);

  const uniqueHubKeys = new Set<string>();
  state.products.forEach((p) => uniqueHubKeys.add(p.name.trim().toLowerCase()));
  state.projects.forEach((p) => uniqueHubKeys.add(p.title.trim().toLowerCase()));
  const totalConnectedHubNodes = uniqueHubKeys.size;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  const inventoryBars: Array<{ tab: TabId; label: string; count: number; accent: boolean }> = [
    { tab: "products", label: "Products & Systems", count: state.products.length, accent: true },
    { tab: "projects", label: "Portfolio Projects", count: state.projects.length, accent: true },
    { tab: "services", label: "Tech Solutions", count: state.services.length, accent: false },
    { tab: "articles", label: "Blog Articles", count: state.articles.length, accent: false },
    { tab: "brands", label: "Trusted Clients", count: state.brands.length, accent: false },
    { tab: "testimonials", label: "Testimonials", count: state.testimonials.length, accent: false },
    { tab: "faqs", label: "Help FAQs", count: state.faqs.length, accent: false },
  ];
  const maxBarVal = Math.max(1, ...inventoryBars.map((b) => b.count));

  const statusBadge = (st: string) => {
    if (st === "new") return "bg-primary/15 text-primary border-primary/25";
    if (st === "contacted") return "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/25";
    return "bg-body text-heading-3 border-box-border";
  };

  panel.innerHTML = `
    <!-- Executive Command Banner -->
    <div
      class="rounded-2xl bg-[#130c2d] text-white border border-white/10 p-6 sm:p-7 shadow-lg relative overflow-hidden"
      style="background-image: radial-gradient(rgba(238,240,244,0.08) 1px, transparent 1px); background-size: 20px 20px;"
    >
      <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div class="space-y-1.5">
          <div class="flex flex-wrap items-center gap-2.5">
            <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
              state.settings.maintenance_mode
                ? "bg-amber-500/20 text-amber-300 border border-amber-400/35"
                : "bg-emerald-500/20 text-emerald-300 border border-emerald-400/35"
            }">
              <span class="w-1.5 h-1.5 rounded-full ${state.settings.maintenance_mode ? "bg-amber-400" : "bg-emerald-400"}"></span>
              ${state.settings.maintenance_mode ? "Maintenance Mode Active" : "jsomtech.com Live"}
            </span>
            <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/10 text-[#eef0f4] border border-white/10">
              ${totalConnectedHubNodes} Hub Systems Connected
            </span>
          </div>
          <h2 class="text-2xl sm:text-[26px] font-extrabold tracking-tight text-white">
            ${greeting}, ${esc(state.settings.brand_name || "Jsomtech")} Admin
          </h2>
          <p class="text-xs sm:text-sm text-[#eef0f4]/70 max-w-2xl">
            Monitor live systems, update 3D showcases, control domain status, and reply to incoming client leads from one command console.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5 shrink-0">
          <button data-jump-tab="products" type="button" class="px-4 py-2.5 rounded-xl bg-[#6027ff] hover:bg-[#6027ff]/90 text-white text-xs font-semibold transition cursor-pointer shadow-md shadow-[#6027ff]/30">
            + Add System
          </button>
          <button data-jump-tab="projects" type="button" class="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold transition cursor-pointer">
            + Add Project
          </button>
          <button data-jump-tab="articles" type="button" class="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold transition cursor-pointer">
            + New Article
          </button>
          <button data-jump-tab="security" type="button" class="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold transition cursor-pointer">
            Security &amp; Pause
          </button>
        </div>
      </div>
    </div>

    <!-- Interactive KPI Metric Cards -->
    <div class="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
      <button data-jump-tab="products" class="text-left rounded-2xl border border-box-border bg-box-bg p-5 shadow-sm hover:border-primary/60 hover:-translate-y-0.5 transition-all cursor-pointer group">
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold uppercase tracking-wider text-heading-3">Products &amp; Systems</span>
          <span class="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="w-4 h-4"><path stroke-linecap="round" stroke-linejoin="round" d="M6.429 9.75L2.25 12l4.179 2.25m0-4.5l5.571 3 5.571-3m-11.142 0L2.25 7.5 12 2.25l9.75 5.25-4.179 2.25" /></svg>
          </span>
        </div>
        <div class="mt-3 flex items-baseline justify-between">
          <span class="text-3xl font-extrabold text-heading-1">${state.products.length}</span>
          <span class="text-[11px] font-semibold text-primary">3D Ready</span>
        </div>
        <div class="mt-3 h-1.5 w-full rounded-full bg-body overflow-hidden">
          <div class="h-full rounded-full bg-primary" style="width: ${Math.min(100, Math.max(20, state.products.length * 14))}%"></div>
        </div>
        <div class="mt-2 text-xs text-heading-3 group-hover:text-primary transition">Manage software suite &rarr;</div>
      </button>

      <button data-jump-tab="projects" class="text-left rounded-2xl border border-box-border bg-box-bg p-5 shadow-sm hover:border-primary/60 hover:-translate-y-0.5 transition-all cursor-pointer group">
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold uppercase tracking-wider text-heading-3">Portfolio Projects</span>
          <span class="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="w-4 h-4"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z" /></svg>
          </span>
        </div>
        <div class="mt-3 flex items-baseline justify-between">
          <span class="text-3xl font-extrabold text-heading-1">${state.projects.length}</span>
          <span class="text-[11px] font-semibold text-heading-3">Hub Synced</span>
        </div>
        <div class="mt-3 h-1.5 w-full rounded-full bg-body overflow-hidden">
          <div class="h-full rounded-full bg-[#130c2d] dark:bg-[#eef0f4]" style="width: ${Math.min(100, Math.max(20, state.projects.length * 20))}%"></div>
        </div>
        <div class="mt-2 text-xs text-heading-3 group-hover:text-primary transition">Manage portfolio &rarr;</div>
      </button>

      <button data-jump-tab="services" class="text-left rounded-2xl border border-box-border bg-box-bg p-5 shadow-sm hover:border-primary/60 hover:-translate-y-0.5 transition-all cursor-pointer group">
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold uppercase tracking-wider text-heading-3">Tech Solutions</span>
          <span class="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="w-4 h-4"><path stroke-linecap="round" stroke-linejoin="round" d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" /></svg>
          </span>
        </div>
        <div class="mt-3 flex items-baseline justify-between">
          <span class="text-3xl font-extrabold text-heading-1">${state.services.length}</span>
          <span class="text-[11px] font-semibold text-heading-3">${state.articles.length} articles</span>
        </div>
        <div class="mt-3 h-1.5 w-full rounded-full bg-body overflow-hidden">
          <div class="h-full rounded-full bg-primary/75" style="width: ${Math.min(100, Math.max(20, state.services.length * 14))}%"></div>
        </div>
        <div class="mt-2 text-xs text-heading-3 group-hover:text-primary transition">Manage offerings &rarr;</div>
      </button>

      <div class="rounded-2xl border border-primary/35 bg-box-bg p-5 shadow-sm">
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold uppercase tracking-wider text-primary">Client Leads</span>
          <span class="w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="w-4 h-4"><path stroke-linecap="round" stroke-linejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" /></svg>
          </span>
        </div>
        <div class="mt-3 flex items-baseline justify-between">
          <span class="text-3xl font-extrabold text-heading-1">${newLeadsCount}</span>
          <span class="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">${leadResponsePct}% replied</span>
        </div>
        <div class="mt-3 h-1.5 w-full rounded-full bg-body overflow-hidden">
          <div class="h-full rounded-full bg-emerald-500" style="width: ${leadResponsePct}%"></div>
        </div>
        <div class="mt-2 text-xs text-heading-3">${state.leads.length} total inquiries (${newLeadsCount} unread)</div>
      </div>
    </div>

    <!-- Interactive Workspace Analytics & Live Controls Row -->
    <div class="grid lg:grid-cols-12 gap-6">
      <!-- Left: Interactive Content Distribution Bars -->
      <div class="lg:col-span-7 ${cardCls}">
        <div class="${cardHeaderCls}">
          <div>
            <h3 class="text-base font-bold text-heading-1">Interactive Content Overview</h3>
            <p class="text-xs text-heading-3 mt-0.5">Click any bar to jump directly into that module.</p>
          </div>
          <span class="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-body border border-box-border text-heading-2">
            ${inventoryBars.reduce((acc, b) => acc + b.count, 0)} Published Records
          </span>
        </div>
        <div class="space-y-3">
          ${inventoryBars
            .map((b) => {
              const pct = Math.max(8, Math.round((b.count / maxBarVal) * 100));
              return `
                <button
                  type="button"
                  data-jump-tab="${b.tab}"
                  class="w-full text-left group space-y-1.5 p-2 -mx-2 rounded-xl hover:bg-body transition cursor-pointer"
                >
                  <div class="flex items-center justify-between text-xs">
                    <span class="font-semibold text-heading-1 group-hover:text-primary transition">${b.label}</span>
                    <span class="font-mono font-bold text-heading-2">${b.count}</span>
                  </div>
                  <div class="h-2 w-full rounded-full bg-body border border-box-border/60 overflow-hidden">
                    <div
                      class="h-full rounded-full transition-all duration-300 ${b.accent ? "bg-primary" : "bg-[#130c2d] dark:bg-[#eef0f4]/80"} group-hover:bg-primary"
                      style="width: ${pct}%"
                    ></div>
                  </div>
                </button>
              `;
            })
            .join("")}
        </div>
      </div>

      <!-- Right: Live Site Controls & Security Snapshot -->
      <div class="lg:col-span-5 ${cardCls}">
        <div class="${cardHeaderCls}">
          <div>
            <h3 class="text-base font-bold text-heading-1">Live Site Controls</h3>
            <p class="text-xs text-heading-3 mt-0.5">Instant switches for domain &amp; admin protection.</p>
          </div>
        </div>
        <div class="space-y-3">
          <div class="rounded-xl border border-box-border bg-body p-3.5 flex items-center justify-between gap-3">
            <div class="min-w-0">
              <div class="text-xs font-bold text-heading-1">Domain Maintenance Pause</div>
              <div class="text-[11px] text-heading-3 truncate">
                ${state.settings.maintenance_mode ? "Visitors see Maintenance screen" : "Public website is open & live"}
              </div>
            </div>
            <button
              id="overview-toggle-maint"
              type="button"
              class="shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                state.settings.maintenance_mode
                  ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                  : "bg-amber-500 hover:bg-amber-600 text-black"
              }"
            >
              ${state.settings.maintenance_mode ? "Resume Site" : "Pause Site"}
            </button>
          </div>

          <div class="rounded-xl border border-box-border bg-body p-3.5 flex items-center justify-between gap-3">
            <div class="min-w-0">
              <div class="text-xs font-bold text-heading-1">Stealth /admin 404 Shield</div>
              <div class="text-[11px] text-heading-3">
                ${state.settings.hide_admin_page !== false ? "Protected — visitors see 404 Not Found" : "Visible — login page shown directly"}
              </div>
            </div>
            <button data-jump-tab="security" type="button" class="${btnSecondary} shrink-0">Configure</button>
          </div>

          <div class="rounded-xl border border-box-border bg-body p-3.5 flex items-center justify-between gap-3">
            <div class="min-w-0">
              <div class="text-xs font-bold text-heading-1">Recycle Bin Recovery</div>
              <div class="text-[11px] text-heading-3">
                ${state.recycleBin.length} deleted ${state.recycleBin.length === 1 ? "item" : "items"} ready to restore
              </div>
            </div>
            <button data-jump-tab="recycle_bin" type="button" class="${btnSecondary} shrink-0">Open Bin</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Direct Email & WhatsApp Contact Configuration (2 Dedicated Cards) -->
    <div class="grid lg:grid-cols-2 gap-6">
      <form id="quick-contact-email-form" class="${cardCls}">
        <div class="${cardHeaderCls}">
          <div>
            <div class="flex items-center gap-2.5">
              <h3 class="text-lg font-bold text-heading-1">Direct Visitor Email Inbox</h3>
              <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-primary/15 text-primary border border-primary/25">Email</span>
            </div>
            <p class="text-xs text-heading-3 mt-0.5">
              Every visitor inquiry form sends directly to this email address.
            </p>
          </div>
        </div>

        <div class="space-y-4">
          <div>
            <label for="quick-receiving-email" class="${labelCls}">Receiving Email Address</label>
            <input
              id="quick-receiving-email"
              type="email"
              name="contact_email"
              required
              placeholder="${DEFAULT_CONTACT_EMAIL}"
              value="${esc(state.settings.contact_email || DEFAULT_CONTACT_EMAIL)}"
              class="${inputCls}"
            />
            ${
              state.settings.contact_email === "contact@jsomtech.com"
                ? `<div class="mt-1.5"><button type="button" id="use-default-info-email" class="text-xs text-primary font-semibold hover:underline cursor-pointer">Switch to ${DEFAULT_CONTACT_EMAIL} &rarr;</button></div>`
                : ""
            }
          </div>
          <div class="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button type="button" id="send-test-email-btn" class="${btnSecondary}">
              Send Test Email
            </button>
            <button type="submit" class="${btnPrimary}">
              Update Email
            </button>
          </div>
        </div>
        <div id="email-test-feedback" class="hidden rounded-xl border p-3.5 text-xs font-medium leading-relaxed"></div>
      </form>

      <form id="quick-whatsapp-form" class="${cardCls}">
        <div class="${cardHeaderCls}">
          <div class="flex items-center gap-3">
            <span class="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center shadow-md shadow-primary/35 shrink-0">
              <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-5 h-5">
                <path d="M12.031 2C6.508 2 2.023 6.485 2.023 12.007c0 1.766.461 3.49 1.337 5.012L2 22l5.125-1.344a9.97 9.97 0 004.906 1.292h.004c5.522 0 10.007-4.485 10.007-10.007 0-2.674-1.041-5.188-2.932-7.079A9.944 9.944 0 0012.031 2zm5.822 14.129c-.246.693-1.434 1.326-1.997 1.41-.51.076-1.155.108-1.864-.117-.43-.136-.982-.319-1.69-.624-2.976-1.284-4.918-4.279-5.067-4.478-.148-.199-1.21-1.61-1.21-3.071 0-1.461.765-2.18 1.037-2.478.272-.298.593-.373.791-.373.198 0 .395.002.568.01.182.009.426-.069.667.509.247.594.84 2.053.914 2.201.074.149.123.322.025.52-.099.198-.148.322-.296.495-.149.174-.313.388-.446.52-.148.148-.303.309-.13.606.173.297.768 1.267 1.649 2.052 1.133 1.01 2.088 1.323 2.385 1.472.297.148.47.123.643-.075.173-.198.742-.866.939-1.163.198-.297.396-.248.668-.149.272.099 1.73.816 2.027.965.297.148.494.222.569.346.074.124.074.718-.172 1.411z" />
              </svg>
            </span>
            <div>
              <h3 class="text-lg font-bold text-heading-1">WhatsApp Contact Number</h3>
              <p class="text-xs text-heading-3 mt-0.5">
                Powers the Jsomtech-colored circular floating WhatsApp button, CTA, and product demo links.
              </p>
            </div>
          </div>
        </div>

        <div class="space-y-3">
          <div class="grid sm:grid-cols-2 gap-3">
            <div>
              <label for="quick-whatsapp-number" class="${labelCls}">WhatsApp Number</label>
              <input
                id="quick-whatsapp-number"
                type="text"
                name="whatsapp_number"
                placeholder="${DEFAULT_WHATSAPP_NUMBER}"
                value="${esc(state.settings.whatsapp_number ?? DEFAULT_WHATSAPP_NUMBER)}"
                class="${inputCls}"
              />
            </div>
            <div>
              <label for="quick-whatsapp-msg" class="${labelCls}">Default Chat Greeting</label>
              <input
                id="quick-whatsapp-msg"
                type="text"
                name="whatsapp_message"
                placeholder="${DEFAULT_WHATSAPP_MESSAGE}"
                value="${esc(state.settings.whatsapp_message || DEFAULT_WHATSAPP_MESSAGE)}"
                class="${inputCls}"
              />
            </div>
          </div>
          <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span class="text-[11px] text-heading-3">Include country code (e.g. +252615868999). Clear to hide icon.</span>
            <div class="flex items-center gap-2 ml-auto">
              ${
                buildWhatsAppUrl(state.settings.whatsapp_number, state.settings.whatsapp_message)
                  ? `<a href="${esc(buildWhatsAppUrl(state.settings.whatsapp_number, state.settings.whatsapp_message))}" target="_blank" rel="noopener noreferrer" class="${btnSecondary}">Test Chat</a>`
                  : ""
              }
              <button type="submit" class="${btnPrimary}">
                Update WhatsApp
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>

    <!-- Leads Inbox -->
    <div class="${cardCls}">
      <div class="${cardHeaderCls}">
        <div>
          <h3 class="text-lg font-bold text-heading-1">Incoming Leads & Inquiries</h3>
          <p class="text-xs text-heading-3 mt-0.5">Submitted from the Hero email form and Contact modal.</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <input
            id="overview-lead-search"
            type="search"
            placeholder="Filter leads..."
            class="px-3 py-1.5 rounded-lg text-xs border border-box-border bg-body text-heading-1 outline-none focus:border-primary w-40 sm:w-48"
          />
          ${(["all", "new", "contacted", "archived"] as const)
            .map(
              (f) => `
            <button data-lead-filter="${f}" class="px-3 py-1.5 rounded-lg text-xs font-semibold capitalize border transition cursor-pointer ${
              leadFilter === f
                ? "bg-primary text-white border-primary"
                : "bg-body text-heading-2 border-box-border hover:border-primary"
            }">${f}</button>`
            )
            .join("")}
        </div>
      </div>

      ${
        filteredLeads.length === 0
          ? `<div class="py-12 text-center space-y-2">
               <p class="text-sm font-semibold text-heading-2">No leads in this view</p>
               <p class="text-xs text-heading-3">Visitor submissions from your live website will appear here automatically.</p>
             </div>`
          : `<div class="overflow-x-auto -mx-2 px-2">
              <table class="w-full text-left text-sm border-collapse">
                <thead>
                  <tr class="border-b border-box-border text-[11px] font-semibold uppercase tracking-wider text-heading-3">
                    <th class="py-3 pr-4">Contact</th>
                    <th class="py-3 pr-4">Message</th>
                    <th class="py-3 pr-4">Source</th>
                    <th class="py-3 pr-4">Status</th>
                    <th class="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-box-border">
                  ${filteredLeads
                    .map(
                      (lead) => `
                    <tr class="hover:bg-body/60 transition">
                      <td class="py-3.5 pr-4">
                        <div class="font-semibold text-heading-1">${esc(lead.email)}</div>
                        ${lead.name ? `<div class="text-xs text-heading-2 mt-0.5">${esc(lead.name)}</div>` : ""}
                        <div class="text-[11px] text-heading-3 mt-0.5">${new Date(lead.created_at).toLocaleString()}</div>
                      </td>
                      <td class="py-3.5 pr-4 max-w-sm text-xs text-heading-3 leading-relaxed">${esc(lead.message || "Email signup only")}</td>
                      <td class="py-3.5 pr-4">
                        <span class="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-body border border-box-border">${esc(lead.source)}</span>
                      </td>
                      <td class="py-3.5 pr-4">
                        <select data-lead-status="${lead.id}" class="px-2.5 py-1.5 rounded-lg border text-xs font-semibold outline-none ${statusBadge(lead.status)}">
                          <option value="new" ${lead.status === "new" ? "selected" : ""}>New</option>
                          <option value="contacted" ${lead.status === "contacted" ? "selected" : ""}>Contacted</option>
                          <option value="archived" ${lead.status === "archived" ? "selected" : ""}>Archived</option>
                        </select>
                      </td>
                      <td class="py-3.5 text-right">
                        <div class="inline-flex items-center justify-end gap-2">
                          <a href="mailto:${esc(lead.email)}?subject=${encodeURIComponent(`Re: Your inquiry to ${state.settings.brand_name || "Jsomtech"}`)}" class="${btnSecondary}">Reply</a>
                          <button data-delete-lead="${lead.id}" class="${btnDanger}">Delete</button>
                        </div>
                      </td>
                    </tr>`
                    )
                    .join("")}
                </tbody>
              </table>
            </div>`
      }
    </div>
  `;

  panel.querySelectorAll<HTMLButtonElement>("[data-jump-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeTab = btn.dataset.jumpTab as TabId;
      renderActiveTab();
    });
  });

  // Live instant search inside Leads table
  document.getElementById("overview-lead-search")?.addEventListener("input", (ev) => {
    const q = (ev.target as HTMLInputElement).value.trim().toLowerCase();
    panel.querySelectorAll<HTMLTableRowElement>("tbody tr").forEach((tr) => {
      const txt = (tr.textContent || "").toLowerCase();
      tr.style.display = !q || txt.includes(q) ? "" : "none";
    });
  });

  // 1-Click Maintenance Mode Toggle directly from Overview
  document.getElementById("overview-toggle-maint")?.addEventListener("click", async (ev) => {
    const btn = ev.currentTarget as HTMLButtonElement;
    const nextMaint = !Boolean(state.settings.maintenance_mode);
    btn.disabled = true;
    btn.textContent = "Saving...";
    const { error } = await upsertSiteSettingsSafe({
      ...state.settings,
      id: 1,
      maintenance_mode: nextMaint,
      updated_at: new Date().toISOString(),
    });
    if (error) {
      showToast(error.message, true);
      btn.disabled = false;
      return;
    }
    state.settings.maintenance_mode = nextMaint;
    showToast(nextMaint ? "Domain paused — visitors now see Maintenance screen." : "Website is live again!");
    await loadAllAdminData();
  });

  const saveContactChannels = async (
    newEmailRaw: string,
    waNumberRaw?: string,
    waMsgRaw?: string
  ): Promise<string | null> => {
    const newEmail = newEmailRaw.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
      showToast("Please enter a valid receiving email address.", true);
      return null;
    }

    const nextWaNumber =
      waNumberRaw !== undefined ? waNumberRaw.trim() : state.settings.whatsapp_number;
    const nextWaMsg =
      waMsgRaw !== undefined ? waMsgRaw.trim() : state.settings.whatsapp_message;

    const payload = {
      ...state.settings,
      id: 1,
      nav_items: withRequiredNavItems(
        Array.isArray(state.settings.nav_items) ? state.settings.nav_items : [],
        { products: state.products, services: state.services }
      ),
      contact_email: newEmail,
      whatsapp_number: nextWaNumber,
      whatsapp_message: nextWaMsg || DEFAULT_WHATSAPP_MESSAGE,
      updated_at: new Date().toISOString(),
    };

    const { error } = await upsertSiteSettingsSafe(payload);
    if (error) {
      showToast(error.message, true);
      return null;
    }
    state.settings.contact_email = newEmail;
    state.settings.whatsapp_number = nextWaNumber;
    state.settings.whatsapp_message = nextWaMsg || DEFAULT_WHATSAPP_MESSAGE;
    return newEmail;
  };

  document.getElementById("use-default-info-email")?.addEventListener("click", async () => {
    const saved = await saveContactChannels(DEFAULT_CONTACT_EMAIL);
    if (saved) {
      showToast(`Receiving email updated to ${saved}`);
      await loadAllAdminData();
    }
  });

  document.getElementById("quick-contact-email-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target as HTMLFormElement);
    const saved = await saveContactChannels(String(fd.get("contact_email") || ""));
    if (saved) {
      showToast(`Receiving email updated to ${saved}!`);
      await loadAllAdminData();
    }
  });

  document.getElementById("quick-whatsapp-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target as HTMLFormElement);
    const waNum = String(fd.get("whatsapp_number") ?? "").trim();
    const waMsg = String(fd.get("whatsapp_message") || "").trim();
    const saved = await saveContactChannels(
      state.settings.contact_email || DEFAULT_CONTACT_EMAIL,
      waNum,
      waMsg
    );
    if (saved) {
      showToast(
        waNum ? `WhatsApp number updated to ${waNum}!` : "WhatsApp buttons hidden (number cleared)."
      );
      await loadAllAdminData();
    }
  });

  document.getElementById("send-test-email-btn")?.addEventListener("click", async (e) => {
    const btn = e.currentTarget as HTMLButtonElement;
    const input = document.getElementById("quick-receiving-email") as HTMLInputElement | null;
    const feedback = document.getElementById("email-test-feedback");
    if (!input) return;

    btn.disabled = true;
    const originalLabel = btn.textContent;
    btn.textContent = "Sending...";

    try {
      const targetEmail = input.value.trim() || DEFAULT_CONTACT_EMAIL;
      if (targetEmail !== state.settings.contact_email) {
        const saved = await saveContactChannels(targetEmail);
        if (!saved) return;
      }

      const res = await deliverVisitorInquiry({
        email: targetEmail,
        name: `${state.settings.brand_name || "Jsomtech"} Admin`,
        message: `Test verification from your Admin Dashboard. Visitor inquiries are actively routed to ${targetEmail}.`,
        source: "admin_test",
        fallbackRecipient: targetEmail,
        isTest: true,
      });

      if (feedback) {
        feedback.classList.remove(
          "hidden",
          "border-red-500/40",
          "bg-red-500/10",
          "text-red-500",
          "border-emerald-500/40",
          "bg-emerald-500/10",
          "text-emerald-600",
          "dark:text-emerald-400",
          "border-primary/40",
          "bg-primary/10",
          "text-primary"
        );

        if (res.ok && res.needsActivation) {
          feedback.classList.add("border-primary/40", "bg-primary/10", "text-primary");
          feedback.textContent = `One-time verification sent to ${res.recipient}! Open ${res.recipient} and click "Activate Form" in that email — once clicked, every visitor email will arrive directly in ${res.recipient}.`;
          showToast(`Check ${res.recipient} to click Activate Form`);
        } else if (res.ok) {
          feedback.classList.add(
            "border-emerald-500/40",
            "bg-emerald-500/10",
            "text-emerald-600",
            "dark:text-emerald-400"
          );
          feedback.textContent = `Test email sent directly to ${res.recipient}! Check your inbox (and spam folder just in case).`;
          showToast(`Test email sent to ${res.recipient}`);
        } else {
          feedback.classList.add("border-red-500/40", "bg-red-500/10", "text-red-500");
          feedback.textContent = res.error || "Test email failed to send.";
          showToast(res.error || "Test email failed", true);
        }
      }
    } finally {
      btn.disabled = false;
      btn.textContent = originalLabel;
    }
  });

  panel.querySelectorAll<HTMLButtonElement>("[data-lead-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      leadFilter = btn.dataset.leadFilter as typeof leadFilter;
      renderOverview();
    });
  });

  panel.querySelectorAll<HTMLSelectElement>("[data-lead-status]").forEach((sel) => {
    sel.addEventListener("change", async () => {
      const supabase = getSupabaseClient();
      if (!supabase) return;
      const { error } = await supabase
        .from("leads")
        .update({ status: sel.value })
        .eq("id", sel.dataset.leadStatus!);
      if (error) return showToast(error.message, true);
      showToast("Lead status updated");
      await loadAllAdminData();
    });
  });

  panel.querySelectorAll<HTMLButtonElement>("[data-delete-lead]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const supabase = getSupabaseClient();
      if (!supabase) return;
      const { error } = await supabase.from("leads").delete().eq("id", btn.dataset.deleteLead!);
      if (error) return showToast(error.message, true);
      showToast("Lead deleted");
      await loadAllAdminData();
    });
  });
}

function renderSettings() {
  const s = state.settings;
  let navItems: NavItem[] = withRequiredNavItems(
    Array.isArray(s.nav_items) ? structuredClone(s.nav_items) : [],
    { products: state.products, services: state.services }
  );

  const renderNavRows = () => {
    const list = document.getElementById("nav-links-builder");
    if (!list) return;
    list.innerHTML = navItems
      .map(
        (item, idx) => `
      <div class="p-4 rounded-2xl bg-body border border-box-border space-y-3">
        <div class="grid sm:grid-cols-12 gap-3 items-center">
          <div class="sm:col-span-4">
            <label class="${labelCls}">Top Menu Label</label>
            <input data-nav-idx="${idx}" data-nav-field="text" value="${esc(item.text)}" placeholder="Label (e.g. Services)" class="${inputCls} font-semibold" />
          </div>
          <div class="sm:col-span-4">
            <label class="${labelCls}">Target URL</label>
            <input data-nav-idx="${idx}" data-nav-field="href" value="${esc(item.href)}" placeholder="Link (e.g. /services)" class="${inputCls}" />
          </div>
          <div class="sm:col-span-4 flex flex-wrap items-end justify-end gap-2 pt-4">
            <button type="button" data-add-subnav="${idx}" class="${btnSecondary}">+ Mega-Menu Link</button>
            <button type="button" data-remove-nav="${idx}" class="${btnDanger}">Remove</button>
          </div>
        </div>
        ${
          Array.isArray(item.children) && item.children.length > 0
            ? `<div class="pl-4 sm:pl-6 border-l-2 border-primary/30 space-y-2 pt-1">
                <div class="text-[11px] font-semibold uppercase tracking-wider text-primary">Mega-Menu Columns &amp; Links (${item.children.length})</div>
                ${item.children
                  .map(
                    (sub, sIdx) => `
                  <div class="grid sm:grid-cols-12 gap-2 items-center">
                    <div class="sm:col-span-3">
                      <input data-subnav-parent="${idx}" data-subnav-idx="${sIdx}" data-subnav-field="group" value="${esc(sub.group || "")}" placeholder="Column (e.g. Software)" class="${inputCls}" />
                    </div>
                    <div class="sm:col-span-3">
                      <input data-subnav-parent="${idx}" data-subnav-idx="${sIdx}" data-subnav-field="text" value="${esc(sub.text)}" placeholder="Link Title" class="${inputCls} font-medium" />
                    </div>
                    <div class="sm:col-span-3">
                      <input data-subnav-parent="${idx}" data-subnav-idx="${sIdx}" data-subnav-field="href" value="${esc(sub.href)}" placeholder="/products" class="${inputCls}" />
                    </div>
                    <div class="sm:col-span-2">
                      <select data-subnav-parent="${idx}" data-subnav-idx="${sIdx}" data-subnav-field="icon" class="${inputCls}">
                        ${["web", "erp", "code", "mobile", "brand", "marketing", "studio", "hosting", "domain", "cloud"]
                          .map((ic) => `<option value="${ic}" ${(sub.icon || "web") === ic ? "selected" : ""}>${ic}</option>`)
                          .join("")}
                      </select>
                    </div>
                    <div class="sm:col-span-1 flex justify-end">
                      <button type="button" data-remove-subnav="${idx}:${sIdx}" class="${btnDanger}">Del</button>
                    </div>
                  </div>`
                  )
                  .join("")}
              </div>`
            : ""
        }
      </div>`
      )
      .join("");

    list.querySelectorAll<HTMLInputElement>("[data-nav-field]").forEach((inp) => {
      inp.addEventListener("input", () => {
        const i = Number(inp.dataset.navIdx);
        const f = inp.dataset.navField as "text" | "href";
        if (navItems[i]) navItems[i][f] = inp.value;
      });
    });

    list.querySelectorAll<HTMLInputElement | HTMLSelectElement>("[data-subnav-field]").forEach((inp) => {
      inp.addEventListener("input", () => {
        const pIdx = Number(inp.dataset.subnavParent);
        const sIdx = Number(inp.dataset.subnavIdx);
        const f = inp.dataset.subnavField as "text" | "href" | "description" | "group" | "icon";
        if (navItems[pIdx]?.children?.[sIdx]) {
          navItems[pIdx].children![sIdx][f] = inp.value;
        }
      });
    });

    list.querySelectorAll<HTMLButtonElement>("[data-add-subnav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pIdx = Number(btn.dataset.addSubnav);
        if (!navItems[pIdx]) return;
        if (!Array.isArray(navItems[pIdx].children)) {
          navItems[pIdx].children = [];
        }
        navItems[pIdx].children!.push({
          text: "New Mega-Menu Link",
          href: navItems[pIdx].href || "/",
          group: navItems[pIdx].text || "Explore",
          icon: "web",
        });
        renderNavRows();
      });
    });

    list.querySelectorAll<HTMLButtonElement>("[data-remove-subnav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [pIdx, sIdx] = (btn.dataset.removeSubnav || "").split(":").map(Number);
        if (navItems[pIdx]?.children) {
          navItems[pIdx].children!.splice(sIdx, 1);
          if (navItems[pIdx].children!.length === 0) {
            delete navItems[pIdx].children;
          }
          renderNavRows();
        }
      });
    });

    list.querySelectorAll<HTMLButtonElement>("[data-remove-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        navItems.splice(Number(btn.dataset.removeNav), 1);
        renderNavRows();
      });
    });
  };

  panel.innerHTML = `
    ${sectionBanner(TAB_META.settings)}

    <form id="settings-form" class="space-y-6">
      <div class="${cardCls}">
        <div class="${cardHeaderCls}">
          <div>
            <h3 class="text-lg font-bold text-heading-1">Brand Identity & Logo</h3>
            <p class="text-xs text-heading-3 mt-0.5">Shown in the Navbar, Footer, and browser tab.</p>
          </div>
          <button type="submit" class="${btnPrimary}">Save All Settings</button>
        </div>

        <div class="grid md:grid-cols-12 gap-6 items-start">
          <div class="md:col-span-3 flex flex-col items-center p-5 rounded-2xl bg-body border border-box-border gap-3">
            <img data-img-preview="logo" src="${esc(s.logo_url)}" alt="Logo preview" class="w-20 h-20 rounded-full object-cover border-2 border-primary/30 shadow-md" />
            <label class="${btnSecondary} w-full">
              Upload Logo
              <input type="file" accept="image/*" data-upload-target="logo_url" data-upload-folder="branding" data-preview-id="logo" class="hidden" />
            </label>
          </div>

          <div class="md:col-span-9 grid sm:grid-cols-2 gap-4">
            <div>
              <label class="${labelCls}">Brand Name</label>
              <input name="brand_name" value="${esc(s.brand_name)}" class="${inputCls}" required />
            </div>
            <div>
              <label class="${labelCls}">Site Title</label>
              <input name="site_title" value="${esc(s.site_title)}" class="${inputCls}" required />
            </div>
            <div>
              <label class="${labelCls}">Logo Image URL</label>
              <input name="logo_url" data-preview-input="logo" value="${esc(s.logo_url)}" class="${inputCls}" required />
            </div>
            <div>
              <label class="${labelCls}">Receiving Contact Email</label>
              <input type="email" name="contact_email" required placeholder="${DEFAULT_CONTACT_EMAIL}" value="${esc(s.contact_email || DEFAULT_CONTACT_EMAIL)}" class="${inputCls}" />
              <p class="text-[11px] text-heading-3 mt-1">All visitor emails and form inquiries are sent directly to this inbox.</p>
            </div>
            <div>
              <label class="${labelCls}">WhatsApp Number</label>
              <input type="text" name="whatsapp_number" placeholder="${DEFAULT_WHATSAPP_NUMBER}" value="${esc(s.whatsapp_number ?? DEFAULT_WHATSAPP_NUMBER)}" class="${inputCls}" />
              <p class="text-[11px] text-heading-3 mt-1">Include country code (e.g. +252615...). Leave empty to hide WhatsApp buttons.</p>
            </div>
            <div>
              <label class="${labelCls}">Default WhatsApp Greeting</label>
              <input type="text" name="whatsapp_message" placeholder="${DEFAULT_WHATSAPP_MESSAGE}" value="${esc(s.whatsapp_message || DEFAULT_WHATSAPP_MESSAGE)}" class="${inputCls}" />
            </div>
            <div>
              <label class="${labelCls}">Phone Number</label>
              <input type="text" name="phone_number" placeholder="${DEFAULT_PHONE_NUMBER}" value="${esc(s.phone_number || DEFAULT_PHONE_NUMBER)}" class="${inputCls}" />
            </div>
            <div>
              <label class="${labelCls}">Working Hours</label>
              <input type="text" name="working_hours" placeholder="${DEFAULT_WORKING_HOURS}" value="${esc(s.working_hours || DEFAULT_WORKING_HOURS)}" class="${inputCls}" />
            </div>
            <div class="sm:col-span-2">
              <label class="${labelCls}">Office / Studio Location</label>
              <input type="text" name="office_location" placeholder="${DEFAULT_OFFICE_LOCATION}" value="${esc(s.office_location || DEFAULT_OFFICE_LOCATION)}" class="${inputCls}" />
              <p class="text-[11px] text-heading-3 mt-1">Displayed in the "Talk to Jsomtech" Office & Location panel so visitors see your exact address.</p>
            </div>
            <div class="sm:col-span-2">
              <label class="${labelCls}">Behance Account / Portfolio URL</label>
              <input name="behance_url" value="${esc(s.behance_url || DEFAULT_BEHANCE_URL)}" placeholder="https://www.behance.net/jsomtech" class="${inputCls}" />
              <p class="text-[11px] text-heading-3 mt-1">Featured in your Footer, Mega-Menu, Our Work header, and Highlights (GitHub is automatically hidden).</p>
            </div>
            <div class="sm:col-span-2">
              <label class="inline-flex items-center gap-2.5 text-xs font-semibold text-heading-1 cursor-pointer p-3 rounded-xl border border-box-border bg-body">
                <input type="checkbox" name="show_pricing" ${s.show_pricing ? "checked" : ""} class="accent-[#6027ff] w-4 h-4" />
                <span>Show Public Pricing Page &amp; Navigation Links (Leave unchecked to keep Pricing hidden)</span>
              </label>
            </div>
            <div class="sm:col-span-2">
              <label class="${labelCls}">SEO Meta Description</label>
              <input name="meta_description" value="${esc(s.meta_description)}" class="${inputCls}" />
            </div>
          </div>
        </div>
      </div>

      <div class="${cardCls}">
        <div class="${cardHeaderCls}">
          <div>
            <h3 class="text-lg font-bold text-heading-1">Navigation Menu, Dropdowns & Header CTA</h3>
            <p class="text-xs text-heading-3 mt-0.5">Add top-level links or click "+ Dropdown Item" on any menu link to create nested dropdown lists.</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" id="reset-dropdown-nav-btn" class="${btnSecondary}">Sync Smart Dropdowns</button>
            <button type="button" id="add-nav-item-btn" class="${btnSecondary}">+ Add Top Link</button>
          </div>
        </div>

        <div id="nav-links-builder" class="space-y-3"></div>

        <div class="grid sm:grid-cols-2 gap-4 pt-2 border-t border-box-border">
          <div>
            <label class="${labelCls}">Header CTA Button Text</label>
            <input name="nav_cta_text" value="${esc(s.nav_cta_text)}" class="${inputCls}" />
          </div>
          <div>
            <label class="${labelCls}">Header CTA Target Link</label>
            <input name="nav_cta_href" value="${esc(s.nav_cta_href)}" class="${inputCls}" />
          </div>
        </div>
      </div>

      <div class="${cardCls}">
        <div class="${cardHeaderCls}">
          <div>
            <h3 class="text-lg font-bold text-heading-1">Section Titles & Subtitles</h3>
            <p class="text-xs text-heading-3 mt-0.5">Headings for Clients, Services, and Projects sections.</p>
          </div>
          <button type="submit" class="${btnPrimary}">Save All Settings</button>
        </div>
        <div class="grid sm:grid-cols-2 gap-4">
          <div class="sm:col-span-2">
            <label class="${labelCls}">Clients Section Title</label>
            <input name="brands_title" value="${esc(s.brands_title)}" class="${inputCls}" />
          </div>
          <div>
            <label class="${labelCls}">Services Title</label>
            <input name="services_title" value="${esc(s.services_title)}" class="${inputCls}" />
          </div>
          <div>
            <label class="${labelCls}">Services Subtitle</label>
            <input name="services_subtitle" value="${esc(s.services_subtitle)}" class="${inputCls}" />
          </div>
          <div>
            <label class="${labelCls}">Projects Title</label>
            <input name="projects_title" value="${esc(s.projects_title)}" class="${inputCls}" />
          </div>
          <div>
            <label class="${labelCls}">Projects Subtitle</label>
            <input name="projects_subtitle" value="${esc(s.projects_subtitle)}" class="${inputCls}" />
          </div>
          <div>
            <label class="${labelCls}">Highlights Title</label>
            <input name="highlights_title" value="${esc(s.highlights_title || "")}" class="${inputCls}" />
          </div>
          <div>
            <label class="${labelCls}">Highlights Subtitle</label>
            <input name="highlights_subtitle" value="${esc(s.highlights_subtitle || "")}" class="${inputCls}" />
          </div>
          <div>
            <label class="${labelCls}">Testimonials Title</label>
            <input name="testimonials_title" value="${esc(s.testimonials_title || "")}" class="${inputCls}" />
          </div>
          <div>
            <label class="${labelCls}">Testimonials Subtitle</label>
            <input name="testimonials_subtitle" value="${esc(s.testimonials_subtitle || "")}" class="${inputCls}" />
          </div>
          <div>
            <label class="${labelCls}">Products Title</label>
            <input name="products_title" value="${esc(s.products_title || "")}" class="${inputCls}" />
          </div>
          <div>
            <label class="${labelCls}">Products Subtitle</label>
            <input name="products_subtitle" value="${esc(s.products_subtitle || "")}" class="${inputCls}" />
          </div>
          <div>
            <label class="${labelCls}">Pricing Title</label>
            <input name="pricing_title" value="${esc(s.pricing_title || "")}" class="${inputCls}" />
          </div>
          <div>
            <label class="${labelCls}">Pricing Subtitle</label>
            <input name="pricing_subtitle" value="${esc(s.pricing_subtitle || "")}" class="${inputCls}" />
          </div>
          <div>
            <label class="${labelCls}">FAQ Title</label>
            <input name="faq_title" value="${esc(s.faq_title || "")}" class="${inputCls}" />
          </div>
          <div>
            <label class="${labelCls}">FAQ Subtitle</label>
            <input name="faq_subtitle" value="${esc(s.faq_subtitle || "")}" class="${inputCls}" />
          </div>
        </div>
      </div>
    </form>
  `;

  renderNavRows();
  bindImageUploaders();

  document.getElementById("add-nav-item-btn")?.addEventListener("click", () => {
    navItems.push({ text: "New Link", href: "/" });
    renderNavRows();
  });

  document.getElementById("reset-dropdown-nav-btn")?.addEventListener("click", () => {
    navItems = buildDynamicDropdownNav({
      products: state.products,
      services: state.services,
      showPricing: Boolean(state.settings.show_pricing),
    });
    renderNavRows();
    showToast("Full-width Mega-Menu generated — click Save All Settings to publish!");
  });

  document.getElementById("settings-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const formEl = e.target as HTMLFormElement;
    const fd = new FormData(formEl);

    const payload = {
      id: 1,
      brand_name: String(fd.get("brand_name") || ""),
      site_title: String(fd.get("site_title") || ""),
      logo_url: String(fd.get("logo_url") || ""),
      contact_email: String(fd.get("contact_email") || "").trim() || DEFAULT_CONTACT_EMAIL,
      whatsapp_number: String(fd.get("whatsapp_number") ?? "").trim(),
      whatsapp_message: String(fd.get("whatsapp_message") || "").trim() || DEFAULT_WHATSAPP_MESSAGE,
      phone_number: String(fd.get("phone_number") || "").trim() || DEFAULT_PHONE_NUMBER,
      office_location: String(fd.get("office_location") || "").trim() || DEFAULT_OFFICE_LOCATION,
      working_hours: String(fd.get("working_hours") || "").trim() || DEFAULT_WORKING_HOURS,
      meta_description: String(fd.get("meta_description") || ""),
      nav_cta_text: String(fd.get("nav_cta_text") || ""),
      nav_cta_href: String(fd.get("nav_cta_href") || ""),
      nav_items: navItems
        .filter((n) => n.text.trim() !== "")
        .map((n) => ({
          text: n.text.trim(),
          href: n.href.trim() || "/",
          ...(Array.isArray(n.children) && n.children.filter((c) => c.text.trim() !== "").length > 0
            ? {
                children: n.children
                  .filter((c) => c.text.trim() !== "")
                  .map((c) => ({
                    text: c.text.trim(),
                    href: c.href.trim() || "/",
                    ...(c.description?.trim() ? { description: c.description.trim() } : {}),
                    ...(c.group?.trim() ? { group: c.group.trim() } : {}),
                    ...(c.icon?.trim() ? { icon: c.icon.trim() } : {}),
                  })),
              }
            : {}),
        })),
      brands_title: String(fd.get("brands_title") || ""),
      services_title: String(fd.get("services_title") || ""),
      services_subtitle: String(fd.get("services_subtitle") || ""),
      projects_title: String(fd.get("projects_title") || ""),
      projects_subtitle: String(fd.get("projects_subtitle") || ""),
      highlights_title: String(fd.get("highlights_title") || ""),
      highlights_subtitle: String(fd.get("highlights_subtitle") || ""),
      testimonials_title: String(fd.get("testimonials_title") || ""),
      testimonials_subtitle: String(fd.get("testimonials_subtitle") || ""),
      products_title: String(fd.get("products_title") || ""),
      products_subtitle: String(fd.get("products_subtitle") || ""),
      pricing_title: String(fd.get("pricing_title") || ""),
      pricing_subtitle: String(fd.get("pricing_subtitle") || ""),
      faq_title: String(fd.get("faq_title") || ""),
      faq_subtitle: String(fd.get("faq_subtitle") || ""),
      behance_url: String(fd.get("behance_url") || "").trim(),
      show_pricing: formEl.querySelector<HTMLInputElement>('input[name="show_pricing"]')?.checked ?? false,
      updated_at: new Date().toISOString(),
    };

    const { error } = await upsertSiteSettingsSafe(payload);
    if (error) return showToast(error.message, true);
    showToast("Site settings saved!");
    await loadAllAdminData();
  });
}

function renderHeroAndStats() {
  const h = state.hero;
  panel.innerHTML = `
    ${sectionBanner(TAB_META.hero)}

    <form id="hero-form" class="${cardCls}">
      <div class="${cardHeaderCls}">
        <div>
          <h3 class="text-lg font-bold text-heading-1">Hero Banner Content</h3>
          <p class="text-xs text-heading-3 mt-0.5">Main above-the-fold headline, lead form, and visual.</p>
        </div>
        <button type="submit" class="${btnPrimary}">Save Hero Section</button>
      </div>

      <div class="grid lg:grid-cols-12 gap-6 items-start">
        <div class="lg:col-span-8 space-y-4">
          <div class="grid sm:grid-cols-3 gap-4">
            <div>
              <label class="${labelCls}">Headline Prefix</label>
              <input name="headline_prefix" value="${esc(h.headline_prefix)}" class="${inputCls}" required />
            </div>
            <div>
              <label class="${labelCls}">Highlighted Word</label>
              <input name="headline_highlight" value="${esc(h.headline_highlight)}" class="${inputCls}" required />
            </div>
            <div>
              <label class="${labelCls}">Headline Suffix</label>
              <input name="headline_suffix" value="${esc(h.headline_suffix)}" class="${inputCls}" required />
            </div>
          </div>
          <div>
            <label class="${labelCls}">Description</label>
            <textarea name="description" rows="3" class="${inputCls}" required>${esc(h.description)}</textarea>
          </div>
          <div class="grid sm:grid-cols-2 gap-4">
            <div>
              <label class="${labelCls}">Email Input Placeholder</label>
              <input name="email_placeholder" value="${esc(h.email_placeholder)}" class="${inputCls}" />
            </div>
            <div>
              <label class="${labelCls}">CTA Button Label</label>
              <input name="cta_button_text" value="${esc(h.cta_button_text)}" class="${inputCls}" />
            </div>
          </div>
        </div>

        <div class="lg:col-span-4 space-y-3 p-4 rounded-2xl bg-body border border-box-border">
          <label class="${labelCls}">Hero Image</label>
          <img data-img-preview="hero" src="${esc(h.hero_image_url)}" alt="Hero preview" class="w-full aspect-[4/3] object-cover rounded-xl border border-box-border" />
          <input name="hero_image_url" data-preview-input="hero" value="${esc(h.hero_image_url)}" class="${inputCls}" />
          <label class="${btnSecondary} w-full">
            Upload New Image
            <input type="file" accept="image/*" data-upload-target="hero_image_url" data-upload-folder="hero" data-preview-id="hero" class="hidden" />
          </label>
        </div>
      </div>
    </form>

    <div class="${cardCls}">
      <div class="${cardHeaderCls}">
        <div>
          <h3 class="text-lg font-bold text-heading-1">Stats & Bento Figures ("What we have done so far")</h3>
          <p class="text-xs text-heading-3 mt-0.5">These 4 figures power BOTH the Hero stats bar and the Bento Figures showcase with animated counters.</p>
        </div>
      </div>

      <form id="add-stat-form" class="grid sm:grid-cols-12 gap-3 items-end p-4 rounded-2xl bg-body border border-box-border">
        <div class="sm:col-span-3">
          <label class="${labelCls}">Value</label>
          <input name="value" required class="${inputCls}" placeholder="50+" />
        </div>
        <div class="sm:col-span-6">
          <label class="${labelCls}">Metric Label</label>
          <input name="label" required class="${inputCls}" placeholder="Completed Projects" />
        </div>
        <div class="sm:col-span-3">
          <button type="submit" class="${btnPrimary} w-full">+ Add Stat</button>
        </div>
      </form>

      <div class="grid sm:grid-cols-2 gap-4">
        ${state.stats
          .map(
            (st) => `
          <form data-edit-stat="${st.id}" class="p-4 rounded-2xl bg-body border border-box-border space-y-3">
            <div class="grid grid-cols-3 gap-3">
              <div>
                <label class="${labelCls}">Value</label>
                <input name="value" value="${esc(st.value)}" class="${inputCls} font-bold" />
              </div>
              <div class="col-span-2">
                <label class="${labelCls}">Label</label>
                <input name="label" value="${esc(st.label)}" class="${inputCls}" />
              </div>
            </div>
            <div class="flex items-center justify-between gap-2 pt-1">
              <div class="flex items-center gap-2">
                <span class="text-xs text-heading-3">Order:</span>
                <input name="sort_order" type="number" value="${st.sort_order}" class="w-16 px-2.5 py-1.5 rounded-lg border border-box-border bg-box-bg text-xs text-heading-1" />
              </div>
              <div class="flex gap-2">
                <button type="submit" class="${btnSecondary}">Save</button>
                <button type="button" data-delete-row="stats:${st.id}" class="${btnDanger}">Delete</button>
              </div>
            </div>
          </form>`
          )
          .join("")}
      </div>
    </div>
  `;

  bindImageUploaders();
  bindDeleteButtons();

  document.getElementById("hero-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const fd = new FormData(e.target as HTMLFormElement);
    const { error } = await supabase.from("hero_section").upsert({
      id: 1,
      headline_prefix: String(fd.get("headline_prefix") || ""),
      headline_highlight: String(fd.get("headline_highlight") || ""),
      headline_suffix: String(fd.get("headline_suffix") || ""),
      description: String(fd.get("description") || ""),
      email_placeholder: String(fd.get("email_placeholder") || ""),
      cta_button_text: String(fd.get("cta_button_text") || ""),
      hero_image_url: String(fd.get("hero_image_url") || ""),
      updated_at: new Date().toISOString(),
    });
    if (error) return showToast(error.message, true);
    showToast("Hero section saved!");
    await loadAllAdminData();
  });

  document.getElementById("add-stat-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const fd = new FormData(e.target as HTMLFormElement);
    const { error } = await supabase.from("stats").insert({
      value: String(fd.get("value") || ""),
      label: String(fd.get("label") || ""),
      sort_order: state.stats.length + 1,
    });
    if (error) return showToast(error.message, true);
    showToast("Stat added!");
    await loadAllAdminData();
  });

  panel.querySelectorAll<HTMLFormElement>("[data-edit-stat]").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const supabase = getSupabaseClient();
      if (!supabase) return;
      const fd = new FormData(form);
      const { error } = await supabase
        .from("stats")
        .update({
          value: String(fd.get("value") || ""),
          label: String(fd.get("label") || ""),
          sort_order: Number(fd.get("sort_order") || 0),
        })
        .eq("id", form.dataset.editStat!);
      if (error) return showToast(error.message, true);
      showToast("Stat updated!");
      await loadAllAdminData();
    });
  });
}

function renderBrands() {
  panel.innerHTML = `
    ${sectionBanner(TAB_META.brands)}

    <div class="${cardCls}">
      <div class="${cardHeaderCls}">
        <h3 class="text-lg font-bold text-heading-1">Add Client</h3>
      </div>
      <form id="add-brand-form" class="grid sm:grid-cols-12 gap-4 items-end">
        <div class="sm:col-span-3">
          <label class="${labelCls}">Client Name</label>
          <input name="name" required class="${inputCls}" placeholder="Acme Corp" />
        </div>
        <div class="sm:col-span-4">
          <label class="${labelCls}">Logo URL</label>
          <div class="flex gap-2">
            <input name="logo_url" required class="${inputCls}" placeholder="/logos/spotify.png" />
            <label class="${btnSecondary} shrink-0">
              Upload <input type="file" accept="image/*" data-upload-target="logo_url" data-upload-folder="brands" class="hidden" />
            </label>
          </div>
        </div>
        <div class="sm:col-span-3">
          <label class="${labelCls}">Website URL</label>
          <input name="website_url" value="#" class="${inputCls}" />
        </div>
        <div class="sm:col-span-2 flex items-center justify-between gap-2 pb-2">
          <label class="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input type="checkbox" name="is_active" checked class="accent-[#6027ff]" /> Active
          </label>
          <button type="submit" class="${btnPrimary} w-full">+ Add</button>
        </div>
      </form>
    </div>

    <div class="${cardCls}">
      <div class="${cardHeaderCls}">
        <h3 class="text-lg font-bold text-heading-1">Client Logos (${state.brands.length})</h3>
      </div>
      <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        ${state.brands
          .map(
            (b) => `
          <form data-edit-brand="${b.id}" class="p-4 rounded-2xl bg-body border border-box-border space-y-3">
            <div class="h-16 rounded-xl bg-box-bg border border-box-border flex items-center justify-center p-3">
              <img data-img-preview="brand-${b.id}" src="${esc(b.logo_url)}" alt="${esc(b.name)}" class="max-h-10 w-auto object-contain" />
            </div>
            <div class="grid grid-cols-3 gap-2">
              <input name="name" value="${esc(b.name)}" class="${inputCls} col-span-2" placeholder="Name" />
              <input name="sort_order" type="number" value="${b.sort_order}" class="${inputCls}" title="Order" />
            </div>
            <div class="flex gap-2">
              <input name="logo_url" data-preview-input="brand-${b.id}" value="${esc(b.logo_url)}" class="${inputCls}" placeholder="Logo URL" />
              <label class="${btnSecondary} shrink-0">
                Up <input type="file" accept="image/*" data-upload-target="logo_url" data-upload-folder="brands" data-preview-id="brand-${b.id}" class="hidden" />
              </label>
            </div>
            <input name="website_url" value="${esc(b.website_url)}" class="${inputCls}" placeholder="Website URL" />
            <div class="flex items-center justify-between gap-2 pt-1">
              <label class="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input type="checkbox" name="is_active" ${b.is_active ? "checked" : ""} class="accent-[#6027ff]" /> Active
              </label>
              <div class="flex justify-end gap-2">
                <button type="submit" class="${btnSecondary}">Save</button>
                <button type="button" data-delete-row="brands:${b.id}" class="${btnDanger}">Delete</button>
              </div>
            </div>
          </form>`
          )
          .join("")}
      </div>
    </div>
  `;

  bindImageUploaders();
  bindDeleteButtons();

  document.getElementById("add-brand-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const form = e.target as HTMLFormElement;
    const fd = new FormData(form);
    const { error } = await supabase.from("brands").insert({
      name: String(fd.get("name") || ""),
      logo_url: String(fd.get("logo_url") || ""),
      website_url: String(fd.get("website_url") || "#"),
      sort_order: state.brands.length + 1,
      is_active: form.querySelector<HTMLInputElement>('input[name="is_active"]')?.checked ?? true,
    });
    if (error) return showToast(error.message, true);
    showToast("Client added!");
    await loadAllAdminData();
  });

  panel.querySelectorAll<HTMLFormElement>("[data-edit-brand]").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const supabase = getSupabaseClient();
      if (!supabase) return;
      const fd = new FormData(form);
      const { error } = await supabase
        .from("brands")
        .update({
          name: String(fd.get("name") || ""),
          logo_url: String(fd.get("logo_url") || ""),
          website_url: String(fd.get("website_url") || "#"),
          sort_order: Number(fd.get("sort_order") || 0),
          is_active: form.querySelector<HTMLInputElement>('input[name="is_active"]')?.checked ?? true,
        })
        .eq("id", form.dataset.editBrand!);
      if (error) return showToast(error.message, true);
      showToast("Client updated!");
      await loadAllAdminData();
    });
  });
}

function renderServices() {
  const s = state.settings;
  let pillars: ServicePillar[] = structuredClone(getServicePillars(s));

  const renderPillarCards = () => {
    const container = document.getElementById("tech-pillars-builder");
    if (!container) return;
    container.innerHTML = pillars
      .map((p, idx) => {
        const itemsText = (p.items || [])
          .map((it) => (it.href ? `${it.label} | ${it.href}` : it.label))
          .join("\n");
        const iconKey = ["creative", "software", "cloud", "ai", "shield", "analytics"].includes(
          (p.icon || "").toLowerCase()
        )
          ? p.icon.toLowerCase()
          : "software";

        return `
        <div class="p-5 rounded-2xl bg-body border border-box-border space-y-4">
          <div class="flex items-center justify-between gap-3 pb-2 border-b border-box-border">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                ${resolvePillarIconSvg(iconKey)}
              </div>
              <div>
                <div class="text-xs font-bold uppercase tracking-wider text-primary">Solution Pillar #${idx + 1}</div>
                <div class="text-sm font-bold text-heading-1">${esc(p.title || "New Solution Pillar")}</div>
              </div>
            </div>
            <button type="button" data-remove-pillar="${idx}" class="${btnDanger}">Remove</button>
          </div>

          <div class="grid sm:grid-cols-12 gap-3">
            <div class="sm:col-span-7">
              <label class="${labelCls}">Pillar Title</label>
              <input data-pillar-idx="${idx}" data-pillar-field="title" value="${esc(p.title)}" class="${inputCls} font-semibold" placeholder="Software solutions" />
            </div>
            <div class="sm:col-span-5">
              <label class="${labelCls}">3D Isometric Scene &amp; Icon</label>
              <select data-pillar-idx="${idx}" data-pillar-field="icon" class="${inputCls}">
                <option value="creative" ${iconKey === "creative" ? "selected" : ""}>3D Creative Studio &amp; Brush</option>
                <option value="software" ${iconKey === "software" ? "selected" : ""}>3D Software &amp; Mobile Apps</option>
                <option value="cloud" ${iconKey === "cloud" ? "selected" : ""}>3D Cloud &amp; Server Stack</option>
                <option value="ai" ${iconKey === "ai" ? "selected" : ""}>3D AI Prism &amp; Automation</option>
                <option value="shield" ${iconKey === "shield" ? "selected" : ""}>3D Cybersecurity Shield</option>
                <option value="analytics" ${iconKey === "analytics" ? "selected" : ""}>3D Growth &amp; Analytics</option>
              </select>
            </div>
          </div>

          <div>
            <label class="${labelCls}">Short Description</label>
            <textarea data-pillar-idx="${idx}" data-pillar-field="description" rows="2" class="${inputCls}" placeholder="Explain what this pillar covers...">${esc(p.description)}</textarea>
          </div>

          <div>
            <label class="${labelCls}">Optional Custom Header Photo (Leave blank for 3D Animated Isometric Scene)</label>
            <div class="flex gap-2">
              <input name="pillar_img_${idx}" data-pillar-idx="${idx}" data-pillar-field="image_url" value="${esc(p.image_url || "")}" placeholder="Leave empty for 3D Animated Scene" class="${inputCls}" />
              <label class="${btnSecondary} shrink-0">
                Upload <input type="file" accept="image/*" data-upload-target="pillar_img_${idx}" data-upload-folder="services" class="hidden" />
              </label>
            </div>
          </div>

          <div>
            <label class="${labelCls}">Clickable Items List (1 per line — optional: <code>Label | /page-link</code>)</label>
            <textarea data-pillar-idx="${idx}" data-pillar-field="items_text" rows="4" class="${inputCls} font-mono text-xs" placeholder="ERP &amp; Business Systems | /products&#10;Custom Software Development&#10;Mobile Apps &amp; SaaS Portals">${esc(itemsText)}</textarea>
          </div>

          <div class="grid sm:grid-cols-2 gap-3">
            <div>
              <label class="${labelCls}">Bottom Link Label</label>
              <input data-pillar-idx="${idx}" data-pillar-field="cta" value="${esc(p.cta || "")}" placeholder="Explore software solutions" class="${inputCls}" />
            </div>
            <div>
              <label class="${labelCls}">Bottom Link Target URL</label>
              <input data-pillar-idx="${idx}" data-pillar-field="cta_href" value="${esc(p.cta_href || "/services")}" placeholder="/services or /products" class="${inputCls}" />
            </div>
          </div>
        </div>`;
      })
      .join("");

    container.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>("[data-pillar-field]").forEach((el) => {
      const syncField = () => {
        const idx = Number(el.dataset.pillarIdx);
        const field = el.dataset.pillarField || "";
        const target = pillars[idx];
        if (!target) return;
        if (field === "items_text") {
          target.items = el.value
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean)
            .map((line) => {
              const [label, href] = line.split("|").map((x) => (x || "").trim());
              return {
                label: label || line,
                topic: `${target.title || "Service"}: ${label || line}`,
                ...(href ? { href } : {}),
              };
            });
        } else {
          (target as any)[field] = el.value;
        }
      };
      el.addEventListener("input", syncField);
      el.addEventListener("change", syncField);
    });

    container.querySelectorAll<HTMLButtonElement>("[data-remove-pillar]").forEach((btn) => {
      btn.addEventListener("click", () => {
        pillars.splice(Number(btn.dataset.removePillar), 1);
        renderPillarCards();
      });
    });

    bindImageUploaders();
  };

  panel.innerHTML = `
    ${sectionBanner(TAB_META.services)}

    <!-- Part 1: "Our Technology Solutions" Heading + Pillar Cards (Shown on Home & /services) -->
    <form id="tech-solutions-form" class="${cardCls}">
      <div class="${cardHeaderCls}">
        <div>
          <h3 class="text-lg font-bold text-heading-1">Our Technology Solutions (Home &amp; /services Pillars)</h3>
          <p class="text-xs text-heading-3 mt-0.5">Edit the main section heading, subtitle, and every Technology Solution card (Creative, Software, Cloud, AI, etc.).</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" id="add-pillar-btn" class="${btnSecondary}">+ Add Pillar Card</button>
          <button type="submit" class="${btnPrimary}">Save Technology Solutions</button>
        </div>
      </div>

      <div class="grid sm:grid-cols-2 gap-4 pb-4 border-b border-box-border">
        <div>
          <label class="${labelCls}">Section Heading</label>
          <input name="services_title" value="${esc(s.services_title || "Our Technology Solutions")}" class="${inputCls} font-semibold" required />
        </div>
        <div>
          <label class="${labelCls}">Section Subtitle</label>
          <input name="services_subtitle" value="${esc(s.services_subtitle || "")}" class="${inputCls}" />
        </div>
      </div>

      <div id="tech-pillars-builder" class="grid lg:grid-cols-2 gap-5 pt-2"></div>
    </form>

    <!-- Part 2: Detailed Service Capabilities Grid (/services page) -->
    <div class="${cardCls}">
      <div class="${cardHeaderCls}">
        <div>
          <h3 class="text-lg font-bold text-heading-1">Add Detailed Service Capability</h3>
          <p class="text-xs text-heading-3 mt-0.5">Appears in the Detailed Service Capabilities grid on /services and in the Contact inquiry dropdown.</p>
        </div>
      </div>
      <form id="add-service-form" class="space-y-4">
        <div class="grid sm:grid-cols-3 gap-4">
          <div class="sm:col-span-2">
            <label class="${labelCls}">Service Title</label>
            <input name="title" required class="${inputCls}" placeholder="Cloud Architecture" />
          </div>
          <div>
            <label class="${labelCls}">Sort Order</label>
            <input name="sort_order" type="number" value="${state.services.length + 1}" class="${inputCls}" />
          </div>
        </div>
        <div>
          <label class="${labelCls}">Description</label>
          <textarea name="description" rows="2" required class="${inputCls}" placeholder="Describe what this service delivers..."></textarea>
        </div>
        <div>
          <label class="${labelCls}">Icon SVG Markup</label>
          <textarea name="icon_svg" rows="2" class="${inputCls} font-mono text-xs">${esc(DEFAULT_SITE_DATA.services[0].icon_svg)}</textarea>
        </div>
        <button type="submit" class="${btnPrimary}">+ Add Service</button>
      </form>
    </div>

    <div class="${cardCls}">
      <div class="${cardHeaderCls}">
        <h3 class="text-lg font-bold text-heading-1">All Detailed Services (${state.services.length})</h3>
      </div>
      <div class="grid lg:grid-cols-2 gap-5">
        ${state.services
          .map(
            (srv) => `
          <form data-edit-service="${srv.id}" class="p-5 rounded-2xl bg-body border border-box-border space-y-4">
            <div class="flex items-center justify-between gap-3">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-box-bg border border-box-border text-primary flex items-center justify-center shrink-0">
                  ${srv.icon_svg}
                </div>
                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${srv.is_active ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "bg-box-bg text-heading-3"}">
                  ${srv.is_active ? "Visible" : "Hidden"}
                </span>
              </div>
              <label class="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input type="checkbox" name="is_active" ${srv.is_active ? "checked" : ""} class="accent-[#6027ff]" /> Active
              </label>
            </div>
            <div class="grid grid-cols-4 gap-3">
              <input name="title" value="${esc(srv.title)}" class="${inputCls} col-span-3 font-semibold" required />
              <input name="sort_order" type="number" value="${srv.sort_order}" class="${inputCls}" title="Sort Order" />
            </div>
            <textarea name="description" rows="2" class="${inputCls}" required>${esc(srv.description)}</textarea>
            <details class="text-xs">
              <summary class="cursor-pointer font-semibold text-heading-3 hover:text-primary">Edit Icon SVG</summary>
              <textarea name="icon_svg" rows="3" class="${inputCls} font-mono text-xs mt-2">${esc(srv.icon_svg)}</textarea>
            </details>
            <div class="flex justify-end gap-2 pt-2 border-t border-box-border">
              <button type="submit" class="${btnSecondary}">Save Changes</button>
              <button type="button" data-delete-row="services:${srv.id}" class="${btnDanger}">Delete</button>
            </div>
          </form>`
          )
          .join("")}
      </div>
    </div>
  `;

  renderPillarCards();
  bindDeleteButtons();

  document.getElementById("add-pillar-btn")?.addEventListener("click", () => {
    pillars.push({
      id: `pillar-${Date.now()}`,
      title: "AI & Automation",
      description: "Smart workflows, AI assistants, and automated business processes tailored to your team.",
      cta: "Explore AI solutions",
      cta_href: "/services",
      icon: "ai",
      items: [
        { label: "AI Chat & Lead Automation", topic: "AI: Lead Automation" },
        { label: "Workflow Integrations", topic: "AI: Workflow Integrations" },
      ],
    });
    renderPillarCards();
  });

  document.getElementById("tech-solutions-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const fd = new FormData(form);

    pillars.forEach((p, idx) => {
      const uploadedVal = String(fd.get(`pillar_img_${idx}`) || "").trim();
      p.image_url = uploadedVal;
    });

    const cleanedPillars = pillars
      .filter((p) => p.title.trim() !== "")
      .map((p, idx) => ({
        id: p.id || `pillar-${idx + 1}`,
        title: p.title.trim(),
        description: p.description.trim(),
        cta: (p.cta || `Explore ${p.title}`).trim(),
        cta_href: (p.cta_href || "/services").trim(),
        icon: p.icon || "software",
        ...(p.image_url?.trim() ? { image_url: p.image_url.trim() } : {}),
        items: Array.isArray(p.items) ? p.items.filter((it) => it.label.trim() !== "") : [],
      }));

    const { error, strippedColumns } = await upsertSiteSettingsSafe({
      ...state.settings,
      id: 1,
      nav_items: withRequiredNavItems(
        Array.isArray(state.settings.nav_items) ? state.settings.nav_items : [],
        {
          products: state.products,
          services: state.services,
          showPricing: Boolean(state.settings.show_pricing),
        }
      ),
      services_title: String(fd.get("services_title") || "Our Technology Solutions").trim(),
      services_subtitle: String(fd.get("services_subtitle") || "").trim(),
      service_pillars: cleanedPillars,
      updated_at: new Date().toISOString(),
    });
    if (error) return showToast(error.message, true);
    if (strippedColumns?.includes("service_pillars")) {
      showToast(
        "Heading saved! Run the 1-line SQL migration to add `service_pillars` in Supabase so pillar cards save.",
        true
      );
    } else {
      showToast("Our Technology Solutions updated!");
    }
    await loadAllAdminData();
  });

  document.getElementById("add-service-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const fd = new FormData(e.target as HTMLFormElement);
    const { error } = await supabase.from("services").insert({
      title: String(fd.get("title") || ""),
      description: String(fd.get("description") || ""),
      icon_svg: String(fd.get("icon_svg") || DEFAULT_SITE_DATA.services[0].icon_svg),
      sort_order: Number(fd.get("sort_order") || 0),
    });
    if (error) return showToast(error.message, true);
    showToast("Service added!");
    await loadAllAdminData();
  });

  panel.querySelectorAll<HTMLFormElement>("[data-edit-service]").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const supabase = getSupabaseClient();
      if (!supabase) return;
      const fd = new FormData(form);
      const { error } = await supabase
        .from("services")
        .update({
          title: String(fd.get("title") || ""),
          description: String(fd.get("description") || ""),
          icon_svg: String(fd.get("icon_svg") || ""),
          sort_order: Number(fd.get("sort_order") || 0),
          is_active: form.querySelector<HTMLInputElement>('input[name="is_active"]')?.checked ?? true,
        })
        .eq("id", form.dataset.editService!);
      if (error) return showToast(error.message, true);
      showToast("Service updated!");
      await loadAllAdminData();
    });
  });
}

function renderProjects() {
  panel.innerHTML = `
    ${sectionBanner(TAB_META.projects)}

    <div class="${cardCls}">
      <div class="${cardHeaderCls}">
        <div>
          <h3 class="text-lg font-bold text-heading-1">Add New Project</h3>
          <p class="text-xs text-heading-3 mt-0.5">Choose how visitors view this project (Dashboard + 2x2 Cards, 4-Floor Building, or Visual Case Study) and customize its unique showcase story.</p>
        </div>
      </div>
      <form id="add-project-form" class="space-y-4">
        <div class="grid sm:grid-cols-3 gap-4">
          <div>
            <label class="${labelCls}">Project Title</label>
            <input name="title" required class="${inputCls}" placeholder="Jsomtech AI Portal" />
          </div>
          <div>
            <label class="${labelCls}">Category</label>
            <input name="category" required class="${inputCls}" value="Web Application" />
          </div>
          <div>
            <label class="${labelCls}">Feature / Tech Tags (comma-separated)</label>
            <input name="tags" class="${inputCls}" placeholder="E-Commerce, Cloud Admin, Analytics" />
          </div>
        </div>
        <div>
          <label class="${labelCls}">Unique Project Description</label>
          <textarea name="description" rows="2" required class="${inputCls}" placeholder="Describe what makes this project unique and the impact delivered..."></textarea>
        </div>
        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="${labelCls}">Cover / Dashboard Screenshot URL</label>
            <div class="flex gap-2">
              <input name="image_url" value="/images/image1.webp" class="${inputCls}" />
              <label class="${btnSecondary} shrink-0">
                Upload <input type="file" accept="image/*" data-upload-target="image_url" data-upload-folder="projects" class="hidden" />
              </label>
            </div>
          </div>
          <div>
            <label class="${labelCls}">Live Website / Behance Showcase URL (Optional)</label>
            <input name="live_url" class="${inputCls}" placeholder="https://www.behance.net/gallery/... or https://..." />
          </div>
        </div>
        ${renderShowcaseDesignerFields(null, "dashboard_cards")}
        <div class="flex items-center justify-between pt-2">
          <label class="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input type="checkbox" name="is_featured" checked class="accent-[#6027ff]" /> Mark as Featured Project
          </label>
          <button type="submit" class="${btnPrimary}">+ Add Project</button>
        </div>
      </form>
    </div>

    <div class="${cardCls}">
      <div class="${cardHeaderCls}">
        <h3 class="text-lg font-bold text-heading-1">Portfolio Projects (${state.projects.length})</h3>
      </div>
      <div class="grid lg:grid-cols-2 gap-5">
        ${state.projects
          .map(
            (p) => `
          <form data-edit-project="${p.id}" class="p-5 rounded-2xl bg-body border border-box-border space-y-4">
            <div class="flex gap-4 items-center">
              <img data-img-preview="proj-${p.id}" src="${esc(p.image_url)}" alt="${esc(p.title)}" class="w-24 h-16 rounded-xl object-cover border border-box-border shrink-0" />
              <div class="flex-1 min-w-0 grid grid-cols-2 gap-2">
                <input name="title" value="${esc(p.title)}" class="${inputCls} col-span-2 font-semibold" required />
                <input name="category" value="${esc(p.category)}" class="${inputCls}" required />
                <input name="sort_order" type="number" value="${p.sort_order}" class="${inputCls}" title="Sort Order" />
              </div>
            </div>
            <textarea name="description" rows="2" class="${inputCls}" required>${esc(p.description)}</textarea>
            <div class="grid sm:grid-cols-2 gap-3">
              <div>
                <label class="${labelCls}">Tags</label>
                <input name="tags" value="${esc((p.tags || []).join(", "))}" class="${inputCls}" placeholder="Tags..." />
              </div>
              <div>
                <label class="${labelCls}">Image URL</label>
                <div class="flex gap-2">
                  <input name="image_url" data-preview-input="proj-${p.id}" value="${esc(p.image_url)}" class="${inputCls}" />
                  <label class="${btnSecondary} shrink-0">
                    Up <input type="file" accept="image/*" data-upload-target="image_url" data-upload-folder="projects" data-preview-id="proj-${p.id}" class="hidden" />
                  </label>
                </div>
              </div>
              <div class="sm:col-span-2">
                <label class="${labelCls}">Live Website / Behance URL (Optional)</label>
                <input name="live_url" value="${esc((p.live_url || "").toLowerCase().includes("github.com") ? "" : p.live_url)}" class="${inputCls}" placeholder="https://..." />
              </div>
            </div>
            ${renderShowcaseDesignerFields(p.showcase_config, "dashboard_cards")}
            <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-box-border">
              <div class="flex gap-4">
                <label class="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input type="checkbox" name="is_featured" ${p.is_featured ? "checked" : ""} class="accent-[#6027ff]" /> Featured
                </label>
                <label class="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input type="checkbox" name="is_active" ${p.is_active ? "checked" : ""} class="accent-[#6027ff]" /> Active
                </label>
              </div>
              <div class="flex flex-wrap gap-2">
                <a href="/products/view?type=project&slug=${encodeURIComponent(slugifyProductName(p.title))}" target="_blank" class="${btnSecondary}">Preview Showcase &nearr;</a>
                <button type="submit" class="${btnSecondary}">Save Changes</button>
                <button type="button" data-delete-row="projects:${p.id}" class="${btnDanger}">Delete</button>
              </div>
            </div>
          </form>`
          )
          .join("")}
      </div>
    </div>
  `;

  bindImageUploaders();
  bindDeleteButtons();

  document.getElementById("add-project-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const fd = new FormData(form);
    const tags = String(fd.get("tags") || "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const { error, strippedShowcase } = await saveTableRowSafe("projects", "insert", {
      title: String(fd.get("title") || ""),
      category: String(fd.get("category") || "Web Application"),
      description: String(fd.get("description") || ""),
      image_url: String(fd.get("image_url") || "/images/image1.webp"),
      live_url: String(fd.get("live_url") || ""),
      github_url: "",
      tags,
      showcase_config: extractShowcaseConfig(fd),
      is_featured: form.querySelector<HTMLInputElement>('input[name="is_featured"]')?.checked ?? true,
      sort_order: state.projects.length + 1,
    });
    if (error) return showToast(error.message, true);
    showToast(
      strippedShowcase
        ? "Project added! Run supabase/schema.sql once to enable custom showcase layouts."
        : "Project & showcase added!"
    );
    await loadAllAdminData();
  });

  panel.querySelectorAll<HTMLFormElement>("[data-edit-project]").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const tags = String(fd.get("tags") || "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      const { error, strippedShowcase } = await saveTableRowSafe(
        "projects",
        "update",
        {
          title: String(fd.get("title") || ""),
          category: String(fd.get("category") || ""),
          description: String(fd.get("description") || ""),
          image_url: String(fd.get("image_url") || ""),
          live_url: String(fd.get("live_url") || ""),
          github_url: "",
          tags,
          showcase_config: extractShowcaseConfig(fd),
          sort_order: Number(fd.get("sort_order") || 0),
          is_featured: form.querySelector<HTMLInputElement>('input[name="is_featured"]')?.checked ?? false,
          is_active: form.querySelector<HTMLInputElement>('input[name="is_active"]')?.checked ?? true,
        },
        form.dataset.editProject!
      );
      if (error) return showToast(error.message, true);
      showToast(
        strippedShowcase
          ? "Project saved! Run supabase/schema.sql once to persist custom showcase layouts."
          : "Project & showcase updated!"
      );
      await loadAllAdminData();
    });
  });
}

function renderHighlights() {
  const highlights = state.highlights || [];

  panel.innerHTML = `
    ${sectionBanner(TAB_META.highlights)}

    <div class="${cardCls}">
      <div class="${cardHeaderCls}">
        <h3 class="text-lg font-bold text-heading-1">Add Highlight</h3>
        <p class="text-xs text-heading-3 mt-0.5">Upload an image and link to Behance, a project page, or any URL.</p>
      </div>
      <form id="add-highlight-form" class="space-y-4">
        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="${labelCls}">Title</label>
            <input name="title" required class="${inputCls}" placeholder="Project or campaign name" />
          </div>
          <div>
            <label class="${labelCls}">Category</label>
            <input name="category" required class="${inputCls}" value="Branding Identity" placeholder="Branding Identity, Event Branding, SMM..." />
          </div>
        </div>
        <div class="grid sm:grid-cols-12 gap-4 items-end">
          <div class="sm:col-span-5">
            <label class="${labelCls}">Image URL</label>
            <div class="flex gap-2">
              <input name="image_url" value="/images/image1.webp" class="${inputCls}" />
              <label class="${btnSecondary} shrink-0">
                Upload <input type="file" accept="image/*" data-upload-target="image_url" data-upload-folder="highlights" class="hidden" />
              </label>
            </div>
          </div>
          <div class="sm:col-span-5">
            <label class="${labelCls}">View Details URL (Behance project or profile)</label>
            <input name="link_url" class="${inputCls}" placeholder="https://www.behance.net/gallery/..." />
          </div>
          <div class="sm:col-span-1">
            <label class="${labelCls}">Order</label>
            <input name="sort_order" type="number" value="${highlights.length + 1}" class="${inputCls}" />
          </div>
          <div class="sm:col-span-1 flex items-center pb-3">
            <label class="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input type="checkbox" name="is_active" checked class="accent-[#6027ff]" /> Active
            </label>
          </div>
        </div>
        <button type="submit" class="${btnPrimary}">+ Add Highlight</button>
      </form>
    </div>

    <div class="${cardCls}">
      <div class="${cardHeaderCls}">
        <h3 class="text-lg font-bold text-heading-1">All Highlights (${highlights.length})</h3>
      </div>
      <div class="grid lg:grid-cols-2 gap-5">
        ${highlights
          .map(
            (h) => `
          <form data-edit-highlight="${h.id}" class="p-5 rounded-2xl bg-body border border-box-border space-y-4">
            <div class="flex gap-4 items-center">
              <img data-img-preview="highlight-${h.id}" src="${esc(h.image_url || "/images/image1.webp")}" alt="${esc(h.title)}" class="w-24 h-16 rounded-xl object-cover border border-box-border shrink-0" />
              <div class="flex-1 min-w-0 grid grid-cols-2 gap-2">
                <input name="title" value="${esc(h.title)}" class="${inputCls} col-span-2 font-semibold" required />
                <input name="category" value="${esc(h.category)}" class="${inputCls}" required />
                <input name="sort_order" type="number" value="${h.sort_order ?? 0}" class="${inputCls}" title="Sort Order" />
              </div>
            </div>
            <div>
              <label class="${labelCls}">Image URL</label>
              <div class="flex gap-2">
                <input name="image_url" data-preview-input="highlight-${h.id}" value="${esc(h.image_url)}" class="${inputCls}" />
                <label class="${btnSecondary} shrink-0">
                  Up <input type="file" accept="image/*" data-upload-target="image_url" data-upload-folder="highlights" data-preview-id="highlight-${h.id}" class="hidden" />
                </label>
              </div>
            </div>
            <div>
              <label class="${labelCls}">View Details URL (Behance project or profile)</label>
              <input name="link_url" value="${esc(h.link_url || "")}" class="${inputCls}" placeholder="https://www.behance.net/..." />
            </div>
            <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-box-border">
              <label class="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input type="checkbox" name="is_active" ${h.is_active ? "checked" : ""} class="accent-[#6027ff]" /> Active / Visible
              </label>
              <div class="flex gap-2">
                <button type="submit" class="${btnSecondary}">Save Changes</button>
                <button type="button" data-delete-row="highlights:${h.id}" class="${btnDanger}">Delete</button>
              </div>
            </div>
          </form>`
          )
          .join("")}
      </div>
    </div>
  `;

  bindImageUploaders();
  bindDeleteButtons();

  document.getElementById("add-highlight-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const form = e.target as HTMLFormElement;
    const fd = new FormData(form);
    const { error } = await supabase.from("highlights").insert({
      title: String(fd.get("title") || ""),
      category: String(fd.get("category") || "Branding Identity"),
      image_url: String(fd.get("image_url") || "/images/image1.webp"),
      link_url: String(fd.get("link_url") || ""),
      sort_order: Number(fd.get("sort_order") || 0),
      is_active: form.querySelector<HTMLInputElement>('input[name="is_active"]')?.checked ?? true,
    });
    if (error) return showToast(error.message, true);
    showToast("Highlight added!");
    await loadAllAdminData();
  });

  panel.querySelectorAll<HTMLFormElement>("[data-edit-highlight]").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const supabase = getSupabaseClient();
      if (!supabase) return;
      const fd = new FormData(form);
      const { error } = await supabase
        .from("highlights")
        .update({
          title: String(fd.get("title") || ""),
          category: String(fd.get("category") || ""),
          image_url: String(fd.get("image_url") || ""),
          link_url: String(fd.get("link_url") || ""),
          sort_order: Number(fd.get("sort_order") || 0),
          is_active: form.querySelector<HTMLInputElement>('input[name="is_active"]')?.checked ?? true,
        })
        .eq("id", form.dataset.editHighlight!);
      if (error) return showToast(error.message, true);
      showToast("Highlight updated!");
      await loadAllAdminData();
    });
  });
}

function renderTestimonials() {
  const s = state.settings;
  panel.innerHTML = `
    ${sectionBanner(TAB_META.testimonials)}

    <form id="testimonials-header-form" class="${cardCls}">
      <div class="${cardHeaderCls}">
        <div>
          <h3 class="text-lg font-bold text-heading-1">Testimonials Section Heading</h3>
          <p class="text-xs text-heading-3 mt-0.5">Shown above client reviews on the Home page and /testimonials.</p>
        </div>
        <button type="submit" class="${btnPrimary}">Save Heading</button>
      </div>
      <div class="grid sm:grid-cols-2 gap-4">
        <div>
          <label class="${labelCls}">Section Title</label>
          <input name="testimonials_title" value="${esc(s.testimonials_title || "What Our Clients Say")}" class="${inputCls}" required />
        </div>
        <div>
          <label class="${labelCls}">Section Subtitle</label>
          <input name="testimonials_subtitle" value="${esc(s.testimonials_subtitle || "")}" class="${inputCls}" />
        </div>
      </div>
    </form>

    <div class="${cardCls}">
      <div class="${cardHeaderCls}">
        <div>
          <h3 class="text-lg font-bold text-heading-1">Add New Client Testimonial</h3>
          <p class="text-xs text-heading-3 mt-0.5">Leave Avatar blank to automatically generate a branded initials badge.</p>
        </div>
      </div>
      <form id="add-testimonial-form" class="space-y-4">
        <div class="grid sm:grid-cols-4 gap-4">
          <div>
            <label class="${labelCls}">Client Name</label>
            <input name="client_name" required class="${inputCls}" placeholder="Amina Warsame" />
          </div>
          <div>
            <label class="${labelCls}">Role & Company</label>
            <input name="client_role" class="${inputCls}" placeholder="Founder, HornMart Digital" />
          </div>
          <div>
            <label class="${labelCls}">Service Tag</label>
            <input name="service_tag" class="${inputCls}" value="Web & App Development" placeholder="Web Development" />
          </div>
          <div>
            <label class="${labelCls}">Star Rating</label>
            <select name="rating" class="${inputCls}">
              <option value="5" selected>5 Stars (★★★★★)</option>
              <option value="4">4 Stars (★★★★☆)</option>
              <option value="3">3 Stars (★★★☆☆)</option>
              <option value="2">2 Stars (★★☆☆☆)</option>
              <option value="1">1 Star (★☆☆☆☆)</option>
            </select>
          </div>
        </div>
        <div>
          <label class="${labelCls}">Client Quote / Feedback</label>
          <textarea name="quote" rows="3" required class="${inputCls}" placeholder="What results or experience did this client love about working with Jsomtech?"></textarea>
        </div>
        <div class="grid sm:grid-cols-12 gap-4 items-end">
          <div class="sm:col-span-6">
            <label class="${labelCls}">Client Photo / Avatar URL (Optional)</label>
            <div class="flex gap-2">
              <input name="avatar_url" class="${inputCls}" placeholder="https://... or upload photo" />
              <label class="${btnSecondary} shrink-0">
                Upload <input type="file" accept="image/*" data-upload-target="avatar_url" data-upload-folder="testimonials" class="hidden" />
              </label>
            </div>
          </div>
          <div class="sm:col-span-2">
            <label class="${labelCls}">Sort Order</label>
            <input name="sort_order" type="number" value="${state.testimonials.length + 1}" class="${inputCls}" />
          </div>
          <div class="sm:col-span-4 flex items-center justify-between gap-3">
            <label class="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input type="checkbox" name="is_active" checked class="accent-[#6027ff]" /> Visible
            </label>
            <button type="submit" class="${btnPrimary}">+ Add Review</button>
          </div>
        </div>
      </form>
    </div>

    <div class="${cardCls}">
      <div class="${cardHeaderCls}">
        <h3 class="text-lg font-bold text-heading-1">Published Testimonials (${state.testimonials.length})</h3>
      </div>
      ${
        state.testimonials.length === 0
          ? `<p class="text-sm text-heading-3 py-6 text-center">No testimonials yet. Add your first client review above!</p>`
          : `<div class="grid lg:grid-cols-2 gap-5">
              ${state.testimonials
                .map(
                  (t) => `
                <form data-edit-testimonial="${t.id}" class="p-5 rounded-2xl bg-body border border-box-border space-y-4">
                  <div class="grid sm:grid-cols-12 gap-3 items-center">
                    <div class="sm:col-span-6">
                      <label class="${labelCls}">Client Name</label>
                      <input name="client_name" value="${esc(t.client_name)}" class="${inputCls} font-semibold" required />
                    </div>
                    <div class="sm:col-span-6">
                      <label class="${labelCls}">Role & Company</label>
                      <input name="client_role" value="${esc(t.client_role)}" class="${inputCls}" />
                    </div>
                  </div>
                  <div class="grid sm:grid-cols-12 gap-3">
                    <div class="sm:col-span-6">
                      <label class="${labelCls}">Service Tag</label>
                      <input name="service_tag" value="${esc(t.service_tag)}" class="${inputCls}" />
                    </div>
                    <div class="sm:col-span-4">
                      <label class="${labelCls}">Rating</label>
                      <select name="rating" class="${inputCls}">
                        ${[5, 4, 3, 2, 1]
                          .map(
                            (r) =>
                              `<option value="${r}" ${Number(t.rating) === r ? "selected" : ""}>${r} Star${r > 1 ? "s" : ""}</option>`
                          )
                          .join("")}
                      </select>
                    </div>
                    <div class="sm:col-span-2">
                      <label class="${labelCls}">Order</label>
                      <input name="sort_order" type="number" value="${t.sort_order}" class="${inputCls}" />
                    </div>
                  </div>
                  <div>
                    <label class="${labelCls}">Quote</label>
                    <textarea name="quote" rows="3" class="${inputCls}" required>${esc(t.quote)}</textarea>
                  </div>
                  <div>
                    <label class="${labelCls}">Avatar URL (Optional)</label>
                    <div class="flex gap-2">
                      <input name="avatar_url" value="${esc(t.avatar_url || "")}" class="${inputCls}" placeholder="Leave empty for initials badge" />
                      <label class="${btnSecondary} shrink-0">
                        Upload <input type="file" accept="image/*" data-upload-target="avatar_url" data-upload-folder="testimonials" class="hidden" />
                      </label>
                    </div>
                  </div>
                  <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-box-border">
                    <label class="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                      <input type="checkbox" name="is_active" ${t.is_active ? "checked" : ""} class="accent-[#6027ff]" /> Active / Visible
                    </label>
                    <div class="flex gap-2">
                      <button type="submit" class="${btnSecondary}">Save Changes</button>
                      <button type="button" data-delete-row="testimonials:${t.id}" class="${btnDanger}">Delete</button>
                    </div>
                  </div>
                </form>`
                )
                .join("")}
            </div>`
      }
    </div>
  `;

  bindImageUploaders();
  bindDeleteButtons();

  document.getElementById("testimonials-header-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target as HTMLFormElement);
    const { error } = await upsertSiteSettingsSafe({
      ...state.settings,
      id: 1,
      nav_items: withRequiredNavItems(
        Array.isArray(state.settings.nav_items) ? state.settings.nav_items : [],
        { products: state.products, services: state.services }
      ),
      testimonials_title: String(fd.get("testimonials_title") || "What Our Clients Say"),
      testimonials_subtitle: String(fd.get("testimonials_subtitle") || ""),
      updated_at: new Date().toISOString(),
    });
    if (error) return showToast(error.message, true);
    showToast("Testimonials heading saved!");
    await loadAllAdminData();
  });

  document.getElementById("add-testimonial-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const form = e.target as HTMLFormElement;
    const fd = new FormData(form);
    const { error } = await supabase.from("testimonials").insert({
      client_name: String(fd.get("client_name") || "").trim(),
      client_role: String(fd.get("client_role") || "").trim(),
      quote: String(fd.get("quote") || "").trim(),
      rating: Math.min(5, Math.max(1, Number(fd.get("rating") || 5))),
      service_tag: String(fd.get("service_tag") || "").trim(),
      avatar_url: String(fd.get("avatar_url") || "").trim(),
      sort_order: Number(fd.get("sort_order") || 0),
      is_active: form.querySelector<HTMLInputElement>('input[name="is_active"]')?.checked ?? true,
    });
    if (error) return showToast(error.message, true);
    showToast("Client testimonial added!");
    await loadAllAdminData();
  });

  panel.querySelectorAll<HTMLFormElement>("[data-edit-testimonial]").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const supabase = getSupabaseClient();
      if (!supabase) return;
      const fd = new FormData(form);
      const { error } = await supabase
        .from("testimonials")
        .update({
          client_name: String(fd.get("client_name") || "").trim(),
          client_role: String(fd.get("client_role") || "").trim(),
          quote: String(fd.get("quote") || "").trim(),
          rating: Math.min(5, Math.max(1, Number(fd.get("rating") || 5))),
          service_tag: String(fd.get("service_tag") || "").trim(),
          avatar_url: String(fd.get("avatar_url") || "").trim(),
          sort_order: Number(fd.get("sort_order") || 0),
          is_active: form.querySelector<HTMLInputElement>('input[name="is_active"]')?.checked ?? true,
        })
        .eq("id", form.dataset.editTestimonial!);
      if (error) return showToast(error.message, true);
      showToast("Testimonial updated!");
      await loadAllAdminData();
    });
  });
}

function parseListField(raw: string): string[] {
  return raw
    .split(/\n|,/)
    .map((s) => s.trim())
    .filter(Boolean);
}

async function saveTableRowSafe(
  table: "products" | "projects",
  op: "insert" | "update",
  payload: Record<string, any>,
  id?: string
): Promise<{ error: any; strippedShowcase?: boolean }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { error: { message: "Supabase not connected" } };

  const exec = (data: Record<string, any>) =>
    op === "insert"
      ? supabase.from(table).insert(data)
      : supabase.from(table).update(data).eq("id", id!);

  let res = await exec(payload);
  if (
    res.error &&
    /showcase_config/i.test(String(res.error.message || "")) &&
    "showcase_config" in payload
  ) {
    const fallback = { ...payload };
    delete fallback.showcase_config;
    res = await exec(fallback);
    if (!res.error) return { error: null, strippedShowcase: true };
  }
  return { error: res.error };
}

function renderShowcaseDesignerFields(cfg?: ShowcaseConfig | null, defaultTpl: ShowcaseTemplate = "dashboard_cards"): string {
  const c = cfg || {};
  const tpl = c.template || defaultTpl;
  const vMode = c.visualMode || "auto";
  const sc3d = c.scene3d || "auto";
  const rawSpotMode = c.spotlightDisplayMode;
  const spotMode =
    rawSpotMode === "mockup" || rawSpotMode === "toggle" || rawSpotMode === "screenshot"
      ? rawSpotMode
      : "screenshot";
  const showLive = Boolean(c.showLiveLink);
  const kpisText = Array.isArray(c.spotlightKpis)
    ? c.spotlightKpis
        .map((k) => `${k.label || ""} | ${k.value || ""} | ${k.delta || ""}`)
        .join("\n")
    : "";
  const stageImgs = Array.isArray(c.stageImages) ? c.stageImages : [];
  const stagesText = Array.isArray(c.stages)
    ? c.stages
        .map((st) => `${st.title || ""} | ${st.summary || ""} | ${(st.modules || []).join(", ")}`)
        .join("\n")
    : "";
  const stepsText = Array.isArray(c.workflowSteps)
    ? c.workflowSteps.map((st) => `${st.title || ""} | ${st.description || ""}`).join("\n")
    : "";
  const faqsText = Array.isArray(c.faqs)
    ? c.faqs.map((f) => `${f.question || ""} | ${f.answer || ""}`).join("\n")
    : "";

  return `
    <div class="rounded-2xl border border-primary/25 bg-primary/5 p-4 space-y-3">
      <div class="grid sm:grid-cols-3 gap-3 items-end">
        <div>
          <label class="${labelCls} text-primary">Visitor Showcase Layout</label>
          <select name="sc_template" class="${inputCls}">
            <option value="dashboard_cards" ${tpl === "dashboard_cards" ? "selected" : ""}>Dashboard Hero + 2x2 Cards &amp; Receipt Calc (Recommended)</option>
            <option value="building_floors" ${tpl === "building_floors" ? "selected" : ""}>4-Floor Building + Sticky Elevator Walkthrough</option>
            <option value="visual_showcase" ${tpl === "visual_showcase" ? "selected" : ""}>Visual Case Study &amp; Portfolio Breakdown</option>
          </select>
        </div>
        <div>
          <label class="${labelCls} text-primary">Section Dashboard Visuals</label>
          <select name="sc_visual_mode" class="${inputCls}">
            <option value="auto" ${vMode === "auto" ? "selected" : ""}>Smart: 3D Hero + Unique Animated UIs (Recommended)</option>
            <option value="3d_isometric" ${vMode === "3d_isometric" ? "selected" : ""}>3D Animated Isometric Building &amp; Cutaway Rooms</option>
            <option value="animated" ${vMode === "animated" ? "selected" : ""}>Always Use Unique Animated Dashboards</option>
            <option value="images" ${vMode === "images" ? "selected" : ""}>Prefer Custom Uploaded Section Dashboards</option>
          </select>
        </div>
        <div>
          <label class="${labelCls} text-primary">Project / System Type (3D Building, Vehicle &amp; Dashboard)</label>
          <select name="sc_scene3d" class="${inputCls}">
            <option value="auto" ${sc3d === "auto" ? "selected" : ""}>Auto-Detect from Name &amp; Description (Recommended)</option>
            <option value="hospital_clinic" ${sc3d === "hospital_clinic" ? "selected" : ""}>Hospital &amp; Medical Clinic (Ambulance, Wards, Lab &amp; Pharmacy)</option>
            <option value="blood_donation" ${sc3d === "blood_donation" ? "selected" : ""}>Blood Donation &amp; Blood Bank (Blood Van, Donor Chairs &amp; Cold Storage)</option>
            <option value="flight_travel_agency" ${sc3d === "flight_travel_agency" ? "selected" : ""}>Flight, Ticketing &amp; Travel Agency (Jet/Shuttle, Departures &amp; Visas)</option>
            <option value="enterprise_hq" ${sc3d === "enterprise_hq" ? "selected" : ""}>Business Management &amp; ERP (Corporate HQ, Sales &amp; Accounts)</option>
            <option value="retail_pos_erp" ${sc3d === "retail_pos_erp" ? "selected" : ""}>Retail POS &amp; Warehouse Management (Delivery Van &amp; Stockroom)</option>
            <option value="school_erp" ${sc3d === "school_erp" ? "selected" : ""}>School &amp; Education ERP (School Bus, Classrooms &amp; Exams)</option>
            <option value="ict_academy" ${sc3d === "ict_academy" ? "selected" : ""}>ICT Academy &amp; Computer Lab Campus</option>
            <option value="campus_library" ${sc3d === "campus_library" ? "selected" : ""}>University Digital Library &amp; Academic Hub</option>
            <option value="contributions_fintech" ${sc3d === "contributions_fintech" ? "selected" : ""}>Student Contributions &amp; Fintech Portal</option>
            <option value="property_estate" ${sc3d === "property_estate" ? "selected" : ""}>Real Estate, Property &amp; Hotel Management</option>
            <option value="ai_portfolio_lab" ${sc3d === "ai_portfolio_lab" ? "selected" : ""}>AI, Software &amp; Creative Studio</option>
          </select>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <div>
          <label class="${labelCls}">Trust Stat (e.g. 15+)</label>
          <input name="sc_adoption_count" value="${esc(c.adoptionCount || "")}" placeholder="15+" class="${inputCls}" />
        </div>
        <div>
          <label class="${labelCls}">Trust Label</label>
          <input name="sc_adoption_label" value="${esc(c.adoptionLabel || "")}" placeholder="clients use this" class="${inputCls}" />
        </div>
      </div>

      <details class="text-xs pt-1">
        <summary class="cursor-pointer font-semibold text-primary hover:underline select-none">
          Upload Different Dashboard Per Section &amp; Customize Copy / Calc / FAQs
        </summary>
        <div class="mt-3 pt-3 border-t border-primary/20 space-y-3">
          <div class="p-3 rounded-xl bg-body/80 border border-box-border space-y-2.5">
            <div class="text-[11px] font-bold uppercase tracking-wider text-primary">
              Optional Per-Section Dashboard Screenshots (Leave blank to auto-show Unique Animated Dashboards)
            </div>
            <div class="grid sm:grid-cols-2 gap-2.5">
              ${[
                { name: "sc_stage_img_0", label: "Card 1 (G) Dashboard Image", val: stageImgs[0] || c.stages?.[0]?.imageUrl || "" },
                { name: "sc_stage_img_1", label: "Card 2 (1) Dashboard Image", val: stageImgs[1] || c.stages?.[1]?.imageUrl || "" },
                { name: "sc_stage_img_2", label: "Card 3 (2) Dashboard Image", val: stageImgs[2] || c.stages?.[2]?.imageUrl || "" },
                { name: "sc_stage_img_3", label: "Card 4 (3) Dashboard Image", val: stageImgs[3] || c.stages?.[3]?.imageUrl || "" },
              ]
                .map(
                  (slot) => `
                <div>
                  <label class="${labelCls}">${slot.label}</label>
                  <div class="flex gap-1.5">
                    <input name="${slot.name}" value="${esc(slot.val)}" placeholder="Auto animated UI if empty" class="${inputCls}" />
                    <label class="${btnSecondary} shrink-0">
                      Up <input type="file" accept="image/*" data-upload-target="${slot.name}" data-upload-folder="dashboards" class="hidden" />
                    </label>
                  </div>
                </div>`
                )
                .join("")}
            </div>
            <div>
              <label class="${labelCls}">Real Application Dashboard Image (Section 4 — 3D Browser Showcase)</label>
              <div class="flex gap-1.5 items-center">
                ${
                  c.spotlightImage
                    ? `<img src="${esc(c.spotlightImage)}" alt="Spotlight preview" class="w-12 h-9 rounded-lg object-cover border border-box-border shrink-0" />`
                    : ""
                }
                <input name="sc_spotlight_img" value="${esc(c.spotlightImage || "")}" placeholder="Auto-uses your uploaded Product/Project image (or upload a separate dashboard screenshot)" class="${inputCls}" />
                <label class="${btnSecondary} shrink-0">
                  Upload <input type="file" accept="image/*" data-upload-target="sc_spotlight_img" data-upload-folder="dashboards" class="hidden" />
                </label>
              </div>
              <p class="text-[11px] text-heading-3 mt-1">
                Leave empty to automatically display the main image uploaded on this product/project, or upload a dedicated full dashboard screenshot.
              </p>
            </div>
            <div class="grid sm:grid-cols-2 gap-2.5 pt-1">
              <div>
                <label class="${labelCls}">Spotlight Dashboard Display Mode</label>
                <select name="sc_spotlight_mode" class="${inputCls}">
                  <option value="screenshot" ${spotMode === "screenshot" ? "selected" : ""}>Real Uploaded Application Dashboard (Default)</option>
                  <option value="mockup" ${spotMode === "mockup" ? "selected" : ""}>Generated Interactive Mockup Only</option>
                  <option value="toggle" ${spotMode === "toggle" ? "selected" : ""}>Show Real Dashboard &harr; Interactive Mockup Toggle</option>
                </select>
              </div>
              <div>
                <label class="${labelCls}">Spotlight Browser Bar URL Label</label>
                <input name="sc_spotlight_url" value="${esc(c.spotlightUrl || "")}" placeholder="e.g. emadaaris.jsomtech.com" class="${inputCls}" />
              </div>
            </div>
            <label class="inline-flex items-center gap-2 text-xs font-semibold text-heading-1 cursor-pointer pt-1">
              <input type="checkbox" name="sc_show_live_link" ${showLive ? "checked" : ""} class="accent-[#6027ff] w-4 h-4" />
              <span>Show "Open Live &nearr;" button on Spotlight Dashboard (Hidden by default)</span>
            </label>
            <div class="grid sm:grid-cols-2 gap-2.5">
              <div>
                <label class="${labelCls}">Spotlight Section Description</label>
                <input name="sc_adoption_desc" value="${esc(c.adoptionDesc || "")}" placeholder="Custom description beside the dashboard..." class="${inputCls}" />
              </div>
              <div>
                <label class="${labelCls}">Custom 4 KPIs (1 per line: Label | Value | Badge)</label>
                <textarea name="sc_spotlight_kpis" rows="2" class="${inputCls} font-mono text-xs" placeholder="Active Users | 1,480 | +18%&#10;Monthly Volume | $42.8k | +24%">${esc(kpisText)}</textarea>
              </div>
            </div>
          </div>

          <div class="grid sm:grid-cols-2 gap-3">
            <div>
              <label class="${labelCls}">Hero Headline Line 1</label>
              <input name="sc_hero_prefix" value="${esc(c.heroPrefix || "")}" placeholder="Tickets, visas and trips" class="${inputCls}" />
            </div>
            <div>
              <label class="${labelCls}">Hero Accent Highlight (Violet)</label>
              <input name="sc_hero_highlight" value="${esc(c.heroHighlight || "")}" placeholder="at one desk" class="${inputCls}" />
            </div>
          </div>
          <div>
            <label class="${labelCls}">Custom Hero Subtitle</label>
            <input name="sc_hero_subtitle" value="${esc(c.heroSubtitle || "")}" placeholder="Leave blank to use main description..." class="${inputCls}" />
          </div>
          <div class="grid sm:grid-cols-4 gap-2">
            <div class="sm:col-span-2">
              <label class="${labelCls}">Calculator Title</label>
              <input name="sc_calc_title" value="${esc(c.calcTitle || "")}" placeholder="What does the team earn?" class="${inputCls}" />
            </div>
            <div>
              <label class="${labelCls}">Unit Name</label>
              <input name="sc_calc_unit" value="${esc(c.calcUnitLabel || "")}" placeholder="students / orders" class="${inputCls}" />
            </div>
            <div>
              <label class="${labelCls}">Unit Price ($)</label>
              <input name="sc_calc_price" type="number" value="${c.calcUnitPrice ?? ""}" placeholder="45" class="${inputCls}" />
            </div>
          </div>
          <div class="grid sm:grid-cols-2 gap-2">
            <div>
              <label class="${labelCls}">Optional Add-on Checkbox Label</label>
              <input name="sc_addon_label" value="${esc(c.calcAddonLabel || "")}" placeholder="Add extra service, $25 each" class="${inputCls}" />
            </div>
            <div>
              <label class="${labelCls}">Add-on Price ($)</label>
              <input name="sc_addon_price" type="number" value="${c.calcAddonPrice ?? ""}" placeholder="25" class="${inputCls}" />
            </div>
          </div>
          <div>
            <label class="${labelCls}">4 Stage Cards (1 per line: Title | Summary | Chip 1, Chip 2)</label>
            <textarea name="sc_stages" rows="3" class="${inputCls} font-mono text-xs" placeholder="Admissions Desk | Register profiles in seconds | Intake, Alerts">${esc(stagesText)}</textarea>
          </div>
          <div>
            <label class="${labelCls}">3 Workflow Steps (1 per line: Step Title | Step Description)</label>
            <textarea name="sc_steps" rows="2" class="${inputCls} font-mono text-xs" placeholder="Add customer | Save contact and requirements cleanly">${esc(stepsText)}</textarea>
          </div>
          <div>
            <label class="${labelCls}">Custom FAQs (1 per line: Question | Answer)</label>
            <textarea name="sc_faqs" rows="2" class="${inputCls} font-mono text-xs" placeholder="Does it support multiple branches? | Yes, manage unlimited branches live.">${esc(faqsText)}</textarea>
          </div>
        </div>
      </details>
    </div>
  `;
}

function extractShowcaseConfig(fd: FormData): ShowcaseConfig {
  const cfg: ShowcaseConfig = {};
  const tpl = String(fd.get("sc_template") || "").trim() as ShowcaseTemplate;
  if (tpl === "dashboard_cards" || tpl === "building_floors" || tpl === "visual_showcase") {
    cfg.template = tpl;
  }
  const vMode = String(fd.get("sc_visual_mode") || "").trim();
  if (vMode === "auto" || vMode === "animated" || vMode === "images" || vMode === "3d_isometric") {
    cfg.visualMode = vMode;
  }
  const sc3d = String(fd.get("sc_scene3d") || "").trim();
  const validScenes = [
    "auto",
    "hospital_clinic",
    "blood_donation",
    "flight_travel_agency",
    "enterprise_hq",
    "retail_pos_erp",
    "school_erp",
    "ict_academy",
    "campus_library",
    "contributions_fintech",
    "property_estate",
    "ai_portfolio_lab",
  ];
  if (validScenes.includes(sc3d)) {
    cfg.scene3d = sc3d as ShowcaseConfig["scene3d"];
  }
  const setStr = (key: keyof ShowcaseConfig, field: string) => {
    const val = String(fd.get(field) || "").trim();
    if (val) (cfg as any)[key] = val;
  };
  setStr("heroPrefix", "sc_hero_prefix");
  setStr("heroHighlight", "sc_hero_highlight");
  setStr("heroSubtitle", "sc_hero_subtitle");
  setStr("adoptionCount", "sc_adoption_count");
  setStr("adoptionLabel", "sc_adoption_label");
  setStr("adoptionDesc", "sc_adoption_desc");
  setStr("spotlightImage", "sc_spotlight_img");
  setStr("spotlightUrl", "sc_spotlight_url");
  const spotMode = String(fd.get("sc_spotlight_mode") || "").trim();
  if (spotMode === "screenshot" || spotMode === "mockup" || spotMode === "toggle") {
    cfg.spotlightDisplayMode = spotMode;
  }
  cfg.showLiveLink = fd.get("sc_show_live_link") === "on";
  const kpisRaw = String(fd.get("sc_spotlight_kpis") || "").trim();
  if (kpisRaw) {
    const kpis = kpisRaw
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 4)
      .map((line) => {
        const [label, value, delta] = line.split("|").map((p) => (p || "").trim());
        return { label: label || "Metric", value: value || "—", delta: delta || "Live" };
      });
    if (kpis.length > 0) cfg.spotlightKpis = kpis;
  }
  setStr("calcTitle", "sc_calc_title");
  setStr("calcUnitLabel", "sc_calc_unit");
  setStr("calcAddonLabel", "sc_addon_label");

  const stageImages = [0, 1, 2, 3].map((i) => String(fd.get(`sc_stage_img_${i}`) || "").trim());
  if (stageImages.some(Boolean)) {
    cfg.stageImages = stageImages;
  }

  const calcPrice = Number(fd.get("sc_calc_price"));
  if (String(fd.get("sc_calc_price") || "").trim() && !Number.isNaN(calcPrice) && calcPrice > 0) {
    cfg.calcUnitPrice = calcPrice;
  }
  const addonPrice = Number(fd.get("sc_addon_price"));
  if (String(fd.get("sc_addon_price") || "").trim() && !Number.isNaN(addonPrice) && addonPrice >= 0) {
    cfg.calcAddonPrice = addonPrice;
  }

  const stagesRaw = String(fd.get("sc_stages") || "").trim();
  if (stagesRaw) {
    const stages = stagesRaw
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 4)
      .map((line, idx) => {
        const [title, summary, mods] = line.split("|").map((p) => (p || "").trim());
        return {
          code: ["G", "1", "2", "3"][idx] || String(idx),
          title: title || `Stage ${idx + 1}`,
          summary: summary || "",
          modules: mods ? mods.split(",").map((m) => m.trim()).filter(Boolean) : [],
        };
      });
    if (stages.length > 0) cfg.stages = stages;
  }

  const stepsRaw = String(fd.get("sc_steps") || "").trim();
  if (stepsRaw) {
    const steps = stepsRaw
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 3)
      .map((line) => {
        const [title, description] = line.split("|").map((p) => (p || "").trim());
        return { title: title || "", description: description || "" };
      })
      .filter((s) => s.title);
    if (steps.length > 0) cfg.workflowSteps = steps;
  }

  const faqsRaw = String(fd.get("sc_faqs") || "").trim();
  if (faqsRaw) {
    const faqs = faqsRaw
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [question, answer] = line.split("|").map((p) => (p || "").trim());
        return { question: question || "", answer: answer || "" };
      })
      .filter((f) => f.question && f.answer);
    if (faqs.length > 0) cfg.faqs = faqs;
  }

  return cfg;
}

function renderProducts() {
  const s = state.settings;
  panel.innerHTML = `
    ${sectionBanner(TAB_META.products)}

    <form id="products-header-form" class="${cardCls}">
      <div class="${cardHeaderCls}">
        <div>
          <h3 class="text-lg font-bold text-heading-1">Products Section Heading</h3>
          <p class="text-xs text-heading-3 mt-0.5">Shown above your software platforms on the Home page and /products.</p>
        </div>
        <button type="submit" class="${btnPrimary}">Save Heading</button>
      </div>
      <div class="grid sm:grid-cols-2 gap-4">
        <div>
          <label class="${labelCls}">Section Title</label>
          <input name="products_title" value="${esc(s.products_title || "Our Software Products & Platforms")}" class="${inputCls}" required />
        </div>
        <div>
          <label class="${labelCls}">Section Subtitle</label>
          <input name="products_subtitle" value="${esc(s.products_subtitle || "")}" class="${inputCls}" />
        </div>
      </div>
    </form>

    <div class="${cardCls}">
      <div class="${cardHeaderCls}">
        <div>
          <h3 class="text-lg font-bold text-heading-1">Add Software Product / Built System</h3>
          <p class="text-xs text-heading-3 mt-0.5">Add ERP systems, SaaS apps, or platforms you have built so clients can view them and click "Request a Demo".</p>
        </div>
      </div>
      <form id="add-product-form" class="space-y-4">
        <div class="grid sm:grid-cols-4 gap-4">
          <div>
            <label class="${labelCls}">Product Name</label>
            <input name="name" required class="${inputCls}" placeholder="E-Madaaris Education ERP" />
          </div>
          <div>
            <label class="${labelCls}">Tagline</label>
            <input name="tagline" class="${inputCls}" placeholder="Complete School & University ERP" />
          </div>
          <div>
            <label class="${labelCls}">Category</label>
            <input name="category" required class="${inputCls}" value="Enterprise Software" />
          </div>
          <div>
            <label class="${labelCls}">Badge Label</label>
            <input name="badge_text" class="${inputCls}" value="Ready to Deploy" placeholder="Flagship Platform" />
          </div>
        </div>
        <div>
          <label class="${labelCls}">Description</label>
          <textarea name="description" rows="2" required class="${inputCls}" placeholder="Overview of what the platform solves..."></textarea>
        </div>
        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="${labelCls}">Key Modules / Features (comma or newline separated)</label>
            <textarea name="features" rows="2" class="${inputCls}" placeholder="Student & Parent Portals, Automated Exams, Fee Billing, Analytics"></textarea>
          </div>
          <div class="space-y-3">
            <div>
              <label class="${labelCls}">Preview Screenshot URL</label>
              <div class="flex gap-2">
                <input name="image_url" value="/images/image1.webp" class="${inputCls}" />
                <label class="${btnSecondary} shrink-0">
                  Upload <input type="file" accept="image/*" data-upload-target="image_url" data-upload-folder="products" class="hidden" />
                </label>
              </div>
            </div>
            <div class="grid grid-cols-3 gap-2">
              <div class="col-span-2">
                <label class="${labelCls}">Live Preview / Demo URL (Optional)</label>
                <input name="demo_url" class="${inputCls}" placeholder="https://..." />
              </div>
              <div>
                <label class="${labelCls}">Order</label>
                <input name="sort_order" type="number" value="${state.products.length + 1}" class="${inputCls}" />
              </div>
            </div>
          </div>
        </div>
        ${renderShowcaseDesignerFields(null, "dashboard_cards")}
        <div class="flex items-center justify-between pt-2">
          <label class="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input type="checkbox" name="is_active" checked class="accent-[#6027ff]" /> Visible on Website
          </label>
          <button type="submit" class="${btnPrimary}">+ Add Product</button>
        </div>
      </form>
    </div>

    <div class="${cardCls}">
      <div class="${cardHeaderCls}">
        <h3 class="text-lg font-bold text-heading-1">Software Products & Systems (${state.products.length})</h3>
      </div>
      ${
        state.products.length === 0
          ? `<p class="text-sm text-heading-3 py-6 text-center">No products added yet. Run schema.sql or add your first built system above!</p>`
          : `<div class="grid lg:grid-cols-2 gap-5">
              ${state.products
                .map(
                  (prod) => `
                <form data-edit-product="${prod.id}" class="p-5 rounded-2xl bg-body border border-box-border space-y-4">
                  <div class="flex gap-4 items-center">
                    <img data-img-preview="prod-${prod.id}" src="${esc(prod.image_url)}" alt="${esc(prod.name)}" class="w-24 h-16 rounded-xl object-cover border border-box-border shrink-0" />
                    <div class="flex-1 min-w-0 grid grid-cols-2 gap-2">
                      <input name="name" value="${esc(prod.name)}" class="${inputCls} col-span-2 font-semibold" required />
                      <input name="category" value="${esc(prod.category)}" class="${inputCls}" required />
                      <input name="badge_text" value="${esc(prod.badge_text)}" class="${inputCls}" placeholder="Badge" />
                    </div>
                  </div>
                  <div>
                    <label class="${labelCls}">Tagline</label>
                    <input name="tagline" value="${esc(prod.tagline)}" class="${inputCls}" />
                  </div>
                  <div>
                    <label class="${labelCls}">Description</label>
                    <textarea name="description" rows="2" class="${inputCls}" required>${esc(prod.description)}</textarea>
                  </div>
                  <div>
                    <label class="${labelCls}">Key Features (comma-separated)</label>
                    <input name="features" value="${esc((prod.features || []).join(", "))}" class="${inputCls}" />
                  </div>
                  <div class="grid sm:grid-cols-12 gap-3">
                    <div class="sm:col-span-6">
                      <label class="${labelCls}">Image URL</label>
                      <div class="flex gap-2">
                        <input name="image_url" data-preview-input="prod-${prod.id}" value="${esc(prod.image_url)}" class="${inputCls}" />
                        <label class="${btnSecondary} shrink-0">
                          Up <input type="file" accept="image/*" data-upload-target="image_url" data-upload-folder="products" data-preview-id="prod-${prod.id}" class="hidden" />
                        </label>
                      </div>
                    </div>
                    <div class="sm:col-span-4">
                      <label class="${labelCls}">Live Demo URL</label>
                      <input name="demo_url" value="${esc(prod.demo_url)}" class="${inputCls}" placeholder="https://..." />
                    </div>
                    <div class="sm:col-span-2">
                      <label class="${labelCls}">Order</label>
                      <input name="sort_order" type="number" value="${prod.sort_order}" class="${inputCls}" />
                    </div>
                  </div>
                  ${renderShowcaseDesignerFields(prod.showcase_config, "dashboard_cards")}
                  <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-box-border">
                    <label class="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                      <input type="checkbox" name="is_active" ${prod.is_active ? "checked" : ""} class="accent-[#6027ff]" /> Active / Visible
                    </label>
                    <div class="flex flex-wrap gap-2">
                      <a href="/products/view?slug=${encodeURIComponent(slugifyProductName(prod.name))}" target="_blank" class="${btnSecondary}">Preview Showcase &nearr;</a>
                      <button type="submit" class="${btnSecondary}">Save Changes</button>
                      <button type="button" data-delete-row="products:${prod.id}" class="${btnDanger}">Delete</button>
                    </div>
                  </div>
                </form>`
                )
                .join("")}
            </div>`
      }
    </div>
  `;

  bindImageUploaders();
  bindDeleteButtons();

  document.getElementById("products-header-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const fd = new FormData(e.target as HTMLFormElement);
    const { error } = await upsertSiteSettingsSafe({
      ...state.settings,
      id: 1,
      nav_items: withRequiredNavItems(
        Array.isArray(state.settings.nav_items) ? state.settings.nav_items : [],
        {
          products: state.products,
          services: state.services,
          showPricing: Boolean(state.settings.show_pricing),
        }
      ),
      products_title: String(fd.get("products_title") || ""),
      products_subtitle: String(fd.get("products_subtitle") || ""),
      updated_at: new Date().toISOString(),
    });
    if (error) return showToast(error.message, true);
    showToast("Products heading saved!");
    await loadAllAdminData();
  });

  document.getElementById("add-product-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const fd = new FormData(form);
    const { error, strippedShowcase } = await saveTableRowSafe("products", "insert", {
      name: String(fd.get("name") || "").trim(),
      tagline: String(fd.get("tagline") || "").trim(),
      category: String(fd.get("category") || "Enterprise Software").trim(),
      badge_text: String(fd.get("badge_text") || "").trim(),
      description: String(fd.get("description") || "").trim(),
      features: parseListField(String(fd.get("features") || "")),
      image_url: String(fd.get("image_url") || "/images/image1.webp").trim(),
      demo_url: String(fd.get("demo_url") || "").trim(),
      showcase_config: extractShowcaseConfig(fd),
      sort_order: Number(fd.get("sort_order") || 0),
      is_featured: true,
      is_active: form.querySelector<HTMLInputElement>('input[name="is_active"]')?.checked ?? true,
    });
    if (error) return showToast(error.message, true);
    showToast(
      strippedShowcase
        ? "Product added! Run supabase/schema.sql once to enable custom showcase layouts."
        : "Software product & showcase added!"
    );
    await loadAllAdminData();
  });

  panel.querySelectorAll<HTMLFormElement>("[data-edit-product]").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const { error, strippedShowcase } = await saveTableRowSafe(
        "products",
        "update",
        {
          name: String(fd.get("name") || "").trim(),
          tagline: String(fd.get("tagline") || "").trim(),
          category: String(fd.get("category") || "").trim(),
          badge_text: String(fd.get("badge_text") || "").trim(),
          description: String(fd.get("description") || "").trim(),
          features: parseListField(String(fd.get("features") || "")),
          image_url: String(fd.get("image_url") || "").trim(),
          demo_url: String(fd.get("demo_url") || "").trim(),
          showcase_config: extractShowcaseConfig(fd),
          sort_order: Number(fd.get("sort_order") || 0),
          is_active: form.querySelector<HTMLInputElement>('input[name="is_active"]')?.checked ?? true,
        },
        form.dataset.editProduct!
      );
      if (error) return showToast(error.message, true);
      showToast(
        strippedShowcase
          ? "Product saved! Run supabase/schema.sql once to persist custom showcase layouts."
          : "Product & showcase updated!"
      );
      await loadAllAdminData();
    });
  });
}

function renderPricing() {
  const s = state.settings;
  panel.innerHTML = `
    ${sectionBanner(TAB_META.pricing)}

    <form id="pricing-header-form" class="${cardCls}">
      <div class="${cardHeaderCls}">
        <div>
          <h3 class="text-lg font-bold text-heading-1">Pricing Section Heading</h3>
          <p class="text-xs text-heading-3 mt-0.5">Shown on /pricing above your service packages.</p>
        </div>
        <button type="submit" class="${btnPrimary}">Save Heading</button>
      </div>
      <div class="grid sm:grid-cols-2 gap-4">
        <div>
          <label class="${labelCls}">Section Title</label>
          <input name="pricing_title" value="${esc(s.pricing_title || "Transparent Packages & Pricing")}" class="${inputCls}" required />
        </div>
        <div>
          <label class="${labelCls}">Section Subtitle</label>
          <input name="pricing_subtitle" value="${esc(s.pricing_subtitle || "")}" class="${inputCls}" />
        </div>
      </div>
    </form>

    <div class="${cardCls}">
      <div class="${cardHeaderCls}">
        <h3 class="text-lg font-bold text-heading-1">Add New Pricing Package</h3>
      </div>
      <form id="add-pricing-form" class="space-y-4">
        <div class="grid sm:grid-cols-4 gap-4">
          <div>
            <label class="${labelCls}">Package Name</label>
            <input name="name" required class="${inputCls}" placeholder="Growth Business & Digital" />
          </div>
          <div>
            <label class="${labelCls}">Category</label>
            <input name="category" required class="${inputCls}" value="Web & Software" />
          </div>
          <div>
            <label class="${labelCls}">Price</label>
            <input name="price" required class="${inputCls}" placeholder="$499 or Custom" />
          </div>
          <div>
            <label class="${labelCls}">Billing Period</label>
            <input name="period" class="${inputCls}" value="per project" />
          </div>
        </div>
        <div>
          <label class="${labelCls}">Short Description</label>
          <input name="description" class="${inputCls}" placeholder="Who this package is best suited for..." />
        </div>
        <div>
          <label class="${labelCls}">Included Deliverables (one per line or comma-separated)</label>
          <textarea name="features" rows="3" required class="${inputCls}" placeholder="Dynamic Website + Admin CMS&#10;Google SEO Setup&#10;90 Days Support"></textarea>
        </div>
        <div class="grid sm:grid-cols-12 gap-4 items-end">
          <div class="sm:col-span-5">
            <label class="${labelCls}">Button Text</label>
            <input name="cta_text" value="Get Started" class="${inputCls}" />
          </div>
          <div class="sm:col-span-2">
            <label class="${labelCls}">Sort Order</label>
            <input name="sort_order" type="number" value="${state.pricingPlans.length + 1}" class="${inputCls}" />
          </div>
          <div class="sm:col-span-5 flex items-center justify-between gap-3">
            <label class="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input type="checkbox" name="is_popular" class="accent-[#6027ff]" /> Most Popular Badge
            </label>
            <button type="submit" class="${btnPrimary}">+ Add Package</button>
          </div>
        </div>
      </form>
    </div>

    <div class="${cardCls}">
      <div class="${cardHeaderCls}">
        <h3 class="text-lg font-bold text-heading-1">Pricing Packages (${state.pricingPlans.length})</h3>
      </div>
      ${
        state.pricingPlans.length === 0
          ? `<p class="text-sm text-heading-3 py-6 text-center">No pricing packages yet.</p>`
          : `<div class="grid lg:grid-cols-2 gap-5">
              ${state.pricingPlans
                .map(
                  (plan) => `
                <form data-edit-pricing="${plan.id}" class="p-5 rounded-2xl bg-body border border-box-border space-y-3">
                  <div class="grid sm:grid-cols-3 gap-2">
                    <input name="name" value="${esc(plan.name)}" class="${inputCls} sm:col-span-2 font-semibold" required />
                    <input name="category" value="${esc(plan.category)}" class="${inputCls}" required />
                  </div>
                  <div class="grid grid-cols-3 gap-2">
                    <div>
                      <label class="${labelCls}">Price</label>
                      <input name="price" value="${esc(plan.price)}" class="${inputCls}" required />
                    </div>
                    <div>
                      <label class="${labelCls}">Period</label>
                      <input name="period" value="${esc(plan.period)}" class="${inputCls}" />
                    </div>
                    <div>
                      <label class="${labelCls}">Order</label>
                      <input name="sort_order" type="number" value="${plan.sort_order}" class="${inputCls}" />
                    </div>
                  </div>
                  <div>
                    <label class="${labelCls}">Description</label>
                    <input name="description" value="${esc(plan.description)}" class="${inputCls}" />
                  </div>
                  <div>
                    <label class="${labelCls}">Deliverables (one per line)</label>
                    <textarea name="features" rows="3" class="${inputCls}">${esc((plan.features || []).join("\n"))}</textarea>
                  </div>
                  <div>
                    <label class="${labelCls}">Button Label</label>
                    <input name="cta_text" value="${esc(plan.cta_text)}" class="${inputCls}" />
                  </div>
                  <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-box-border">
                    <div class="flex items-center gap-4">
                      <label class="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                        <input type="checkbox" name="is_popular" ${plan.is_popular ? "checked" : ""} class="accent-[#6027ff]" /> Popular
                      </label>
                      <label class="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                        <input type="checkbox" name="is_active" ${plan.is_active ? "checked" : ""} class="accent-[#6027ff]" /> Visible
                      </label>
                    </div>
                    <div class="flex gap-2">
                      <button type="submit" class="${btnSecondary}">Save</button>
                      <button type="button" data-delete-row="pricing_plans:${plan.id}" class="${btnDanger}">Delete</button>
                    </div>
                  </div>
                </form>`
                )
                .join("")}
            </div>`
      }
    </div>
  `;

  bindDeleteButtons();

  document.getElementById("pricing-header-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const fd = new FormData(e.target as HTMLFormElement);
    const { error } = await supabase.from("site_settings").upsert({
      ...state.settings,
      id: 1,
      nav_items: withRequiredNavItems(
        Array.isArray(state.settings.nav_items) ? state.settings.nav_items : []
      ),
      pricing_title: String(fd.get("pricing_title") || ""),
      pricing_subtitle: String(fd.get("pricing_subtitle") || ""),
      updated_at: new Date().toISOString(),
    });
    if (error) return showToast(error.message, true);
    showToast("Pricing heading saved!");
    await loadAllAdminData();
  });

  document.getElementById("add-pricing-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const form = e.target as HTMLFormElement;
    const fd = new FormData(form);
    const { error } = await supabase.from("pricing_plans").insert({
      name: String(fd.get("name") || "").trim(),
      category: String(fd.get("category") || "Web & Software").trim(),
      price: String(fd.get("price") || "").trim(),
      period: String(fd.get("period") || "").trim(),
      description: String(fd.get("description") || "").trim(),
      features: parseListField(String(fd.get("features") || "")),
      cta_text: String(fd.get("cta_text") || "Get Started").trim(),
      is_popular: form.querySelector<HTMLInputElement>('input[name="is_popular"]')?.checked ?? false,
      sort_order: Number(fd.get("sort_order") || 0),
      is_active: true,
    });
    if (error) return showToast(error.message, true);
    showToast("Pricing package added!");
    await loadAllAdminData();
  });

  panel.querySelectorAll<HTMLFormElement>("[data-edit-pricing]").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const supabase = getSupabaseClient();
      if (!supabase) return;
      const fd = new FormData(form);
      const { error } = await supabase
        .from("pricing_plans")
        .update({
          name: String(fd.get("name") || "").trim(),
          category: String(fd.get("category") || "").trim(),
          price: String(fd.get("price") || "").trim(),
          period: String(fd.get("period") || "").trim(),
          description: String(fd.get("description") || "").trim(),
          features: parseListField(String(fd.get("features") || "")),
          cta_text: String(fd.get("cta_text") || "Get Started").trim(),
          is_popular: form.querySelector<HTMLInputElement>('input[name="is_popular"]')?.checked ?? false,
          is_active: form.querySelector<HTMLInputElement>('input[name="is_active"]')?.checked ?? true,
          sort_order: Number(fd.get("sort_order") || 0),
        })
        .eq("id", form.dataset.editPricing!);
      if (error) return showToast(error.message, true);
      showToast("Pricing package updated!");
      await loadAllAdminData();
    });
  });
}

function renderFaqs() {
  const s = state.settings;
  panel.innerHTML = `
    ${sectionBanner(TAB_META.faqs)}

    <form id="faq-header-form" class="${cardCls}">
      <div class="${cardHeaderCls}">
        <div>
          <h3 class="text-lg font-bold text-heading-1">FAQ Section Heading</h3>
          <p class="text-xs text-heading-3 mt-0.5">Shown on the Home page and /faq Help Center.</p>
        </div>
        <button type="submit" class="${btnPrimary}">Save Heading</button>
      </div>
      <div class="grid sm:grid-cols-2 gap-4">
        <div>
          <label class="${labelCls}">Section Title</label>
          <input name="faq_title" value="${esc(s.faq_title || "Frequently Asked Questions")}" class="${inputCls}" required />
        </div>
        <div>
          <label class="${labelCls}">Section Subtitle</label>
          <input name="faq_subtitle" value="${esc(s.faq_subtitle || "")}" class="${inputCls}" />
        </div>
      </div>
    </form>

    <div class="${cardCls}">
      <div class="${cardHeaderCls}">
        <h3 class="text-lg font-bold text-heading-1">Add New FAQ</h3>
      </div>
      <form id="add-faq-form" class="space-y-4">
        <div class="grid sm:grid-cols-12 gap-4">
          <div class="sm:col-span-7">
            <label class="${labelCls}">Question</label>
            <input name="question" required class="${inputCls}" placeholder="Can I request a live demo of your software platforms?" />
          </div>
          <div class="sm:col-span-3">
            <label class="${labelCls}">Category</label>
            <input name="category" value="Products & Demos" class="${inputCls}" />
          </div>
          <div class="sm:col-span-2">
            <label class="${labelCls}">Order</label>
            <input name="sort_order" type="number" value="${state.faqs.length + 1}" class="${inputCls}" />
          </div>
        </div>
        <div>
          <label class="${labelCls}">Answer</label>
          <textarea name="answer" rows="3" required class="${inputCls}" placeholder="Clear, helpful answer..."></textarea>
        </div>
        <div class="flex items-center justify-between">
          <label class="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input type="checkbox" name="is_active" checked class="accent-[#6027ff]" /> Visible
          </label>
          <button type="submit" class="${btnPrimary}">+ Add Question</button>
        </div>
      </form>
    </div>

    <div class="${cardCls}">
      <div class="${cardHeaderCls}">
        <h3 class="text-lg font-bold text-heading-1">Published FAQs (${state.faqs.length})</h3>
      </div>
      ${
        state.faqs.length === 0
          ? `<p class="text-sm text-heading-3 py-6 text-center">No FAQs added yet.</p>`
          : `<div class="space-y-4">
              ${state.faqs
                .map(
                  (f) => `
                <form data-edit-faq="${f.id}" class="p-5 rounded-2xl bg-body border border-box-border space-y-3">
                  <div class="grid sm:grid-cols-12 gap-3">
                    <div class="sm:col-span-7">
                      <label class="${labelCls}">Question</label>
                      <input name="question" value="${esc(f.question)}" class="${inputCls} font-semibold" required />
                    </div>
                    <div class="sm:col-span-3">
                      <label class="${labelCls}">Category</label>
                      <input name="category" value="${esc(f.category)}" class="${inputCls}" />
                    </div>
                    <div class="sm:col-span-2">
                      <label class="${labelCls}">Order</label>
                      <input name="sort_order" type="number" value="${f.sort_order}" class="${inputCls}" />
                    </div>
                  </div>
                  <div>
                    <label class="${labelCls}">Answer</label>
                    <textarea name="answer" rows="2" class="${inputCls}" required>${esc(f.answer)}</textarea>
                  </div>
                  <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-box-border">
                    <label class="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                      <input type="checkbox" name="is_active" ${f.is_active ? "checked" : ""} class="accent-[#6027ff]" /> Active / Visible
                    </label>
                    <div class="flex gap-2">
                      <button type="submit" class="${btnSecondary}">Save Changes</button>
                      <button type="button" data-delete-row="faqs:${f.id}" class="${btnDanger}">Delete</button>
                    </div>
                  </div>
                </form>`
                )
                .join("")}
            </div>`
      }
    </div>
  `;

  bindDeleteButtons();

  document.getElementById("faq-header-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const fd = new FormData(e.target as HTMLFormElement);
    const { error } = await supabase.from("site_settings").upsert({
      ...state.settings,
      id: 1,
      nav_items: withRequiredNavItems(
        Array.isArray(state.settings.nav_items) ? state.settings.nav_items : []
      ),
      faq_title: String(fd.get("faq_title") || ""),
      faq_subtitle: String(fd.get("faq_subtitle") || ""),
      updated_at: new Date().toISOString(),
    });
    if (error) return showToast(error.message, true);
    showToast("FAQ heading saved!");
    await loadAllAdminData();
  });

  document.getElementById("add-faq-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const form = e.target as HTMLFormElement;
    const fd = new FormData(form);
    const { error } = await supabase.from("faqs").insert({
      question: String(fd.get("question") || "").trim(),
      answer: String(fd.get("answer") || "").trim(),
      category: String(fd.get("category") || "General").trim(),
      sort_order: Number(fd.get("sort_order") || 0),
      is_active: form.querySelector<HTMLInputElement>('input[name="is_active"]')?.checked ?? true,
    });
    if (error) return showToast(error.message, true);
    showToast("FAQ added!");
    await loadAllAdminData();
  });

  panel.querySelectorAll<HTMLFormElement>("[data-edit-faq]").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const supabase = getSupabaseClient();
      if (!supabase) return;
      const fd = new FormData(form);
      const { error } = await supabase
        .from("faqs")
        .update({
          question: String(fd.get("question") || "").trim(),
          answer: String(fd.get("answer") || "").trim(),
          category: String(fd.get("category") || "").trim(),
          sort_order: Number(fd.get("sort_order") || 0),
          is_active: form.querySelector<HTMLInputElement>('input[name="is_active"]')?.checked ?? true,
        })
        .eq("id", form.dataset.editFaq!);
      if (error) return showToast(error.message, true);
      showToast("FAQ updated!");
      await loadAllAdminData();
    });
  });
}

function renderArticles() {
  const s = state.settings;
  panel.innerHTML = `
    ${sectionBanner(TAB_META.articles)}

    <form id="blog-header-form" class="${cardCls}">
      <div class="${cardHeaderCls}">
        <div>
          <h3 class="text-lg font-bold text-heading-1">Blog Section Heading</h3>
          <p class="text-xs text-heading-3 mt-0.5">Shown above Latest Articles on the Home page and /blog.</p>
        </div>
        <button type="submit" class="${btnPrimary}">Save Heading</button>
      </div>
      <div class="grid sm:grid-cols-2 gap-4">
        <div>
          <label class="${labelCls}">Section Title</label>
          <input name="blog_title" value="${esc(s.blog_title || "Latest articles")}" class="${inputCls}" required />
        </div>
        <div>
          <label class="${labelCls}">Section Subtitle</label>
          <input name="blog_subtitle" value="${esc(s.blog_subtitle || "")}" class="${inputCls}" />
        </div>
      </div>
    </form>

    <div class="${cardCls}">
      <div class="${cardHeaderCls}">
        <h3 class="text-lg font-bold text-heading-1">Publish New Article</h3>
      </div>
      <form id="add-article-form" class="space-y-4">
        <div class="grid sm:grid-cols-4 gap-4">
          <div class="sm:col-span-2">
            <label class="${labelCls}">Article Title</label>
            <input name="title" required class="${inputCls}" placeholder="How Modern ERP Systems Accelerate Growth" />
          </div>
          <div>
            <label class="${labelCls}">Category</label>
            <input name="category" required class="${inputCls}" value="TECHNOLOGY" />
          </div>
          <div>
            <label class="${labelCls}">Language</label>
            <select name="language" class="${inputCls}">
              <option value="ENGLISH">ENGLISH</option>
              <option value="SOMALI">SOMALI</option>
              <option value="ARABIC">ARABIC</option>
            </select>
          </div>
        </div>
        <div class="grid sm:grid-cols-3 gap-4">
          <div>
            <label class="${labelCls}">Cover Image URL</label>
            <div class="flex gap-2">
              <input name="cover_image_url" value="/images/image1.webp" class="${inputCls}" />
              <label class="${btnSecondary} shrink-0">
                Upload <input type="file" accept="image/*" data-upload-target="cover_image_url" data-upload-folder="blog" class="hidden" />
              </label>
            </div>
          </div>
          <div>
            <label class="${labelCls}">Published Date</label>
            <input name="published_at" value="Apr 2026" class="${inputCls}" />
          </div>
          <div>
            <label class="${labelCls}">Read Time</label>
            <input name="read_time" value="4 min read" class="${inputCls}" />
          </div>
        </div>
        <div>
          <label class="${labelCls}">Short Excerpt</label>
          <textarea name="excerpt" rows="2" required class="${inputCls}" placeholder="2-sentence preview shown on the article card..."></textarea>
        </div>
        <div>
          <label class="${labelCls}">Full Article Content</label>
          <textarea name="content" rows="6" required class="${inputCls}" placeholder="Write your full article paragraphs here...&#10;&#10;1. Section Heading (auto-styled with numbered badge)&#10;Section paragraph...&#10;- Bullet point: detail here"></textarea>
          <p class="text-[11px] text-heading-3 mt-1">Formatting tip: Start lines with <code>1. Heading</code> for numbered section pills, <code>- Item</code> for bullet lists, and <code>**bold**</code> for emphasis.</p>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div class="flex items-center gap-4">
            <label class="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input type="checkbox" name="is_featured" class="accent-[#6027ff]" /> Featured (Large Left Card)
            </label>
            <label class="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input type="checkbox" name="is_active" checked class="accent-[#6027ff]" /> Published
            </label>
          </div>
          <button type="submit" class="${btnPrimary}">+ Publish Article</button>
        </div>
      </form>
    </div>

    <div class="${cardCls}">
      <div class="${cardHeaderCls}">
        <h3 class="text-lg font-bold text-heading-1">Published Articles (${state.articles.length})</h3>
      </div>
      ${
        state.articles.length === 0
          ? `<p class="text-sm text-heading-3 py-6 text-center">No articles yet. Publish your first article above!</p>`
          : `<div class="space-y-4">
              ${state.articles
                .map(
                  (art) => `
                <form data-edit-article="${art.id}" class="p-5 rounded-2xl bg-body border border-box-border space-y-3">
                  <div class="grid sm:grid-cols-12 gap-3 items-center">
                    <div class="sm:col-span-5">
                      <label class="${labelCls}">Title</label>
                      <input name="title" value="${esc(art.title)}" class="${inputCls} font-semibold" required />
                    </div>
                    <div class="sm:col-span-3">
                      <label class="${labelCls}">Category</label>
                      <input name="category" value="${esc(art.category)}" class="${inputCls}" />
                    </div>
                    <div class="sm:col-span-2">
                      <label class="${labelCls}">Language</label>
                      <input name="language" value="${esc(art.language)}" class="${inputCls}" />
                    </div>
                    <div class="sm:col-span-2">
                      <label class="${labelCls}">Order</label>
                      <input name="sort_order" type="number" value="${art.sort_order}" class="${inputCls}" />
                    </div>
                  </div>
                  <div class="grid sm:grid-cols-3 gap-3">
                    <div>
                      <label class="${labelCls}">Cover Image</label>
                      <div class="flex gap-2">
                        <input name="cover_image_url" value="${esc(art.cover_image_url)}" class="${inputCls}" />
                        <label class="${btnSecondary} shrink-0">
                          Up <input type="file" accept="image/*" data-upload-target="cover_image_url" data-upload-folder="blog" class="hidden" />
                        </label>
                      </div>
                    </div>
                    <div>
                      <label class="${labelCls}">Date</label>
                      <input name="published_at" value="${esc(art.published_at)}" class="${inputCls}" />
                    </div>
                    <div>
                      <label class="${labelCls}">Read Time</label>
                      <input name="read_time" value="${esc(art.read_time)}" class="${inputCls}" />
                    </div>
                  </div>
                  <div>
                    <label class="${labelCls}">Excerpt</label>
                    <textarea name="excerpt" rows="2" class="${inputCls}">${esc(art.excerpt)}</textarea>
                  </div>
                  <div>
                    <label class="${labelCls}">Full Content</label>
                    <textarea name="content" rows="4" class="${inputCls}">${esc(art.content)}</textarea>
                  </div>
                  <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-box-border">
                    <div class="flex items-center gap-4">
                      <label class="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                        <input type="checkbox" name="is_featured" ${art.is_featured ? "checked" : ""} class="accent-[#6027ff]" /> Featured
                      </label>
                      <label class="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                        <input type="checkbox" name="is_active" ${art.is_active ? "checked" : ""} class="accent-[#6027ff]" /> Published
                      </label>
                    </div>
                    <div class="flex flex-wrap gap-2">
                      <a href="${esc(getArticleReadHref(art))}" target="_blank" class="${btnSecondary}">Preview Article &nearr;</a>
                      <button type="submit" class="${btnSecondary}">Save Changes</button>
                      <button type="button" data-delete-row="articles:${art.id}" class="${btnDanger}">Delete</button>
                    </div>
                  </div>
                </form>`
                )
                .join("")}
            </div>`
      }
    </div>
  `;

  bindImageUploaders();
  bindDeleteButtons();

  document.getElementById("blog-header-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target as HTMLFormElement);
    const { error } = await upsertSiteSettingsSafe({
      ...state.settings,
      id: 1,
      nav_items: withRequiredNavItems(
        Array.isArray(state.settings.nav_items) ? state.settings.nav_items : [],
        { products: state.products, services: state.services }
      ),
      blog_title: String(fd.get("blog_title") || "Latest articles"),
      blog_subtitle: String(fd.get("blog_subtitle") || ""),
      updated_at: new Date().toISOString(),
    });
    if (error) return showToast(error.message, true);
    showToast("Blog heading saved!");
    await loadAllAdminData();
  });

  document.getElementById("add-article-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const form = e.target as HTMLFormElement;
    const fd = new FormData(form);
    const title = String(fd.get("title") || "").trim();
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const { error } = await supabase.from("articles").insert({
      title,
      slug,
      category: String(fd.get("category") || "TECHNOLOGY").trim(),
      language: String(fd.get("language") || "ENGLISH").trim(),
      cover_image_url: String(fd.get("cover_image_url") || "/images/image1.webp").trim(),
      published_at: String(fd.get("published_at") || "Apr 2026").trim(),
      read_time: String(fd.get("read_time") || "4 min read").trim(),
      excerpt: String(fd.get("excerpt") || "").trim(),
      content: String(fd.get("content") || "").trim(),
      is_featured: form.querySelector<HTMLInputElement>('input[name="is_featured"]')?.checked ?? false,
      is_active: form.querySelector<HTMLInputElement>('input[name="is_active"]')?.checked ?? true,
      sort_order: state.articles.length + 1,
    });
    if (error) return showToast(error.message, true);
    showToast("Article published!");
    await loadAllAdminData();
  });

  panel.querySelectorAll<HTMLFormElement>("[data-edit-article]").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const supabase = getSupabaseClient();
      if (!supabase) return;
      const fd = new FormData(form);
      const { error } = await supabase
        .from("articles")
        .update({
          title: String(fd.get("title") || "").trim(),
          category: String(fd.get("category") || "").trim(),
          language: String(fd.get("language") || "ENGLISH").trim(),
          cover_image_url: String(fd.get("cover_image_url") || "").trim(),
          published_at: String(fd.get("published_at") || "").trim(),
          read_time: String(fd.get("read_time") || "").trim(),
          excerpt: String(fd.get("excerpt") || "").trim(),
          content: String(fd.get("content") || "").trim(),
          sort_order: Number(fd.get("sort_order") || 0),
          is_featured: form.querySelector<HTMLInputElement>('input[name="is_featured"]')?.checked ?? false,
          is_active: form.querySelector<HTMLInputElement>('input[name="is_active"]')?.checked ?? true,
        })
        .eq("id", form.dataset.editArticle!);
      if (error) return showToast(error.message, true);
      showToast("Article updated!");
      await loadAllAdminData();
    });
  });
}

function renderAbout() {
  const a = state.about;
  panel.innerHTML = `
    ${sectionBanner(TAB_META.about)}

    <form id="about-form" class="${cardCls}">
      <div class="${cardHeaderCls}">
        <h3 class="text-lg font-bold text-heading-1">About Us Content</h3>
        <button type="submit" class="${btnPrimary}">Save About Section</button>
      </div>
      <div class="grid lg:grid-cols-12 gap-6 items-start">
        <div class="lg:col-span-8 space-y-4">
          <div>
            <label class="${labelCls}">Section Title</label>
            <input name="title" value="${esc(a.title)}" class="${inputCls}" required />
          </div>
          <div>
            <label class="${labelCls}">Description</label>
            <textarea name="description" rows="4" class="${inputCls}" required>${esc(a.description)}</textarea>
          </div>
        </div>
        <div class="lg:col-span-4 space-y-3 p-4 rounded-2xl bg-body border border-box-border">
          <label class="${labelCls}">About Illustration</label>
          <img data-img-preview="about" src="${esc(a.image_url)}" alt="About preview" class="w-full aspect-[4/3] object-contain rounded-xl bg-box-bg border border-box-border p-2" />
          <input name="image_url" data-preview-input="about" value="${esc(a.image_url)}" class="${inputCls}" />
          <label class="${btnSecondary} w-full">
            Upload Image
            <input type="file" accept="image/*" data-upload-target="image_url" data-upload-folder="about" data-preview-id="about" class="hidden" />
          </label>
        </div>
      </div>
    </form>

    <div class="${cardCls}">
      <div class="${cardHeaderCls}">
        <h3 class="text-lg font-bold text-heading-1">About Info Cards (Mission, Vision, Values)</h3>
      </div>
      <form id="add-about-card-form" class="grid sm:grid-cols-12 gap-3 items-end p-4 rounded-2xl bg-body border border-box-border">
        <div class="sm:col-span-3">
          <label class="${labelCls}">Title</label>
          <input name="title" required class="${inputCls}" placeholder="Values" />
        </div>
        <div class="sm:col-span-7">
          <label class="${labelCls}">Description</label>
          <input name="description" required class="${inputCls}" placeholder="Short summary..." />
        </div>
        <div class="sm:col-span-2">
          <button type="submit" class="${btnPrimary} w-full">+ Add</button>
        </div>
      </form>
      <div class="grid sm:grid-cols-2 gap-4">
        ${state.aboutCards
          .map(
            (c) => `
          <form data-edit-about-card="${c.id}" class="p-4 rounded-2xl bg-body border border-box-border space-y-3">
            <div class="flex items-center gap-3">
              <div class="w-9 h-9 rounded-xl bg-box-bg border border-box-border text-primary flex items-center justify-center shrink-0">${c.icon_svg}</div>
              <input name="title" value="${esc(c.title)}" class="${inputCls} font-semibold" required />
            </div>
            <textarea name="description" rows="2" class="${inputCls}" required>${esc(c.description)}</textarea>
            <div class="flex gap-2 justify-end">
              <button type="submit" class="${btnSecondary}">Save</button>
              <button type="button" data-delete-row="about_cards:${c.id}" class="${btnDanger}">Delete</button>
            </div>
          </form>`
          )
          .join("")}
      </div>
    </div>
  `;

  bindImageUploaders();
  bindDeleteButtons();

  document.getElementById("about-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const fd = new FormData(e.target as HTMLFormElement);
    const { error } = await supabase.from("about_section").upsert({
      id: 1,
      title: String(fd.get("title") || ""),
      description: String(fd.get("description") || ""),
      image_url: String(fd.get("image_url") || ""),
      updated_at: new Date().toISOString(),
    });
    if (error) return showToast(error.message, true);
    showToast("About section saved!");
    await loadAllAdminData();
  });

  document.getElementById("add-about-card-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const fd = new FormData(e.target as HTMLFormElement);
    const { error } = await supabase.from("about_cards").insert({
      title: String(fd.get("title") || ""),
      description: String(fd.get("description") || ""),
      icon_svg: DEFAULT_SITE_DATA.aboutCards[0].icon_svg,
      sort_order: state.aboutCards.length + 1,
    });
    if (error) return showToast(error.message, true);
    showToast("About card added!");
    await loadAllAdminData();
  });

  panel.querySelectorAll<HTMLFormElement>("[data-edit-about-card]").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const supabase = getSupabaseClient();
      if (!supabase) return;
      const fd = new FormData(form);
      const { error } = await supabase
        .from("about_cards")
        .update({
          title: String(fd.get("title") || ""),
          description: String(fd.get("description") || ""),
        })
        .eq("id", form.dataset.editAboutCard!);
      if (error) return showToast(error.message, true);
      showToast("About card updated!");
      await loadAllAdminData();
    });
  });
}

function renderFeatures() {
  const f = state.features;
  panel.innerHTML = `
    ${sectionBanner(TAB_META.features)}

    <form id="features-form" class="${cardCls}">
      <div class="${cardHeaderCls}">
        <h3 class="text-lg font-bold text-heading-1">Features Section Copy & Visual</h3>
        <button type="submit" class="${btnPrimary}">Save Features Section</button>
      </div>
      <div class="grid lg:grid-cols-12 gap-6 items-start">
        <div class="lg:col-span-8 space-y-4">
          <div>
            <label class="${labelCls}">Title</label>
            <input name="title" value="${esc(f.title)}" class="${inputCls}" required />
          </div>
          <div>
            <label class="${labelCls}">Primary Paragraph</label>
            <textarea name="description_primary" rows="2" class="${inputCls}">${esc(f.description_primary)}</textarea>
          </div>
          <div>
            <label class="${labelCls}">Secondary Paragraph</label>
            <textarea name="description_secondary" rows="2" class="${inputCls}">${esc(f.description_secondary)}</textarea>
          </div>
        </div>
        <div class="lg:col-span-4 space-y-3 p-4 rounded-2xl bg-body border border-box-border">
          <label class="${labelCls}">Features Illustration</label>
          <img data-img-preview="features" src="${esc(f.image_url)}" alt="Features preview" class="w-full aspect-[4/3] object-contain rounded-xl bg-box-bg border border-box-border p-2" />
          <input name="image_url" data-preview-input="features" value="${esc(f.image_url)}" class="${inputCls}" />
          <label class="${btnSecondary} w-full">
            Upload Image
            <input type="file" accept="image/*" data-upload-target="image_url" data-upload-folder="features" data-preview-id="features" class="hidden" />
          </label>
        </div>
      </div>
    </form>

    <div class="${cardCls}">
      <div class="${cardHeaderCls}">
        <h3 class="text-lg font-bold text-heading-1">Checklist Highlights (${state.featureItems.length})</h3>
      </div>
      <form id="add-feature-item-form" class="flex flex-col sm:flex-row gap-3 p-4 rounded-2xl bg-body border border-box-border">
        <input name="text" required class="${inputCls} flex-1" placeholder="Add a new checkmark highlight..." />
        <button type="submit" class="${btnPrimary} shrink-0">+ Add Item</button>
      </form>
      <div class="space-y-3">
        ${state.featureItems
          .map(
            (item) => `
          <form data-edit-feature-item="${item.id}" class="flex flex-wrap sm:flex-nowrap gap-3 items-center p-3.5 rounded-2xl bg-body border border-box-border">
            <span class="w-7 h-7 rounded-full bg-primary/15 text-primary font-bold text-xs flex items-center justify-center shrink-0">&checkmark;</span>
            <input name="text" value="${esc(item.text)}" class="${inputCls} flex-1" required />
            <input name="sort_order" type="number" value="${item.sort_order}" class="${inputCls} w-20" title="Order" />
            <button type="submit" class="${btnSecondary}">Save</button>
            <button type="button" data-delete-row="feature_items:${item.id}" class="${btnDanger}">Delete</button>
          </form>`
          )
          .join("")}
      </div>
    </div>
  `;

  bindImageUploaders();
  bindDeleteButtons();

  document.getElementById("features-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const fd = new FormData(e.target as HTMLFormElement);
    const { error } = await supabase.from("features_section").upsert({
      id: 1,
      title: String(fd.get("title") || ""),
      description_primary: String(fd.get("description_primary") || ""),
      description_secondary: String(fd.get("description_secondary") || ""),
      image_url: String(fd.get("image_url") || ""),
      updated_at: new Date().toISOString(),
    });
    if (error) return showToast(error.message, true);
    showToast("Features section saved!");
    await loadAllAdminData();
  });

  document.getElementById("add-feature-item-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const fd = new FormData(e.target as HTMLFormElement);
    const { error } = await supabase.from("feature_items").insert({
      text: String(fd.get("text") || ""),
      sort_order: state.featureItems.length + 1,
    });
    if (error) return showToast(error.message, true);
    showToast("Feature item added!");
    await loadAllAdminData();
  });

  panel.querySelectorAll<HTMLFormElement>("[data-edit-feature-item]").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const supabase = getSupabaseClient();
      if (!supabase) return;
      const fd = new FormData(form);
      const { error } = await supabase
        .from("feature_items")
        .update({
          text: String(fd.get("text") || ""),
          sort_order: Number(fd.get("sort_order") || 0),
        })
        .eq("id", form.dataset.editFeatureItem!);
      if (error) return showToast(error.message, true);
      showToast("Feature item updated!");
      await loadAllAdminData();
    });
  });
}

function renderCtaFooter() {
  const c = state.cta;
  const ft = state.footer;
  const hiddenMetaLinks = Array.isArray(ft.social_links)
    ? ft.social_links.filter((s) => String(s.platform || "").startsWith("__"))
    : [];
  let socialLinks: SocialLink[] = (Array.isArray(ft.social_links) ? structuredClone(ft.social_links) : []).filter(
    (s) =>
      !String(s.platform || "").startsWith("__") &&
      s.platform.toLowerCase() !== "github" &&
      !String(s.url || "").toLowerCase().includes("github.com")
  );
  if (!socialLinks.some((s) => s.platform.toLowerCase() === "behance")) {
    socialLinks.unshift({
      platform: "behance",
      url: state.settings.behance_url || DEFAULT_BEHANCE_URL,
    });
  }
  let navGroups: FooterNavGroup[] = Array.isArray(ft.nav_groups) ? structuredClone(ft.nav_groups) : [];

  const renderSocialRows = () => {
    const el = document.getElementById("social-links-builder");
    if (!el) return;
    el.innerHTML = socialLinks
      .map(
        (s, idx) => `
      <div class="grid sm:grid-cols-12 gap-3 items-center p-3 rounded-xl bg-body border border-box-border">
        <div class="sm:col-span-4">
          <select data-social-idx="${idx}" data-social-field="platform" class="${inputCls}">
            ${["behance", "linkedin", "facebook", "twitter", "instagram", "whatsapp"]
              .map((p) => `<option value="${p}" ${s.platform.toLowerCase() === p ? "selected" : ""}>${p.toUpperCase()}</option>`)
              .join("")}
          </select>
        </div>
        <div class="sm:col-span-6">
          <input data-social-idx="${idx}" data-social-field="url" value="${esc(s.url)}" placeholder="https://www.behance.net/..." class="${inputCls}" />
        </div>
        <div class="sm:col-span-2 flex justify-end">
          <button type="button" data-remove-social="${idx}" class="${btnDanger}">Remove</button>
        </div>
      </div>`
      )
      .join("");

    el.querySelectorAll<HTMLSelectElement | HTMLInputElement>("[data-social-field]").forEach((inp) => {
      inp.addEventListener("input", () => {
        const i = Number(inp.dataset.socialIdx);
        const f = inp.dataset.socialField as "platform" | "url";
        if (socialLinks[i]) socialLinks[i][f] = inp.value;
      });
    });

    el.querySelectorAll<HTMLButtonElement>("[data-remove-social]").forEach((btn) => {
      btn.addEventListener("click", () => {
        socialLinks.splice(Number(btn.dataset.removeSocial), 1);
        renderSocialRows();
      });
    });
  };

  const renderFooterGroups = () => {
    const el = document.getElementById("footer-groups-builder");
    if (!el) return;
    el.innerHTML = navGroups
      .map(
        (grp, gIdx) => `
      <div class="p-4 rounded-2xl bg-body border border-box-border space-y-3">
        <div class="flex items-center justify-between gap-3">
          <input data-grp-title="${gIdx}" value="${esc(grp.title)}" class="${inputCls} font-semibold max-w-xs" placeholder="Column Title" />
          <button type="button" data-add-grp-item="${gIdx}" class="${btnSecondary}">+ Add Link</button>
        </div>
        <div class="space-y-2">
          ${grp.items
            .map(
              (it, iIdx) => `
            <div class="grid sm:grid-cols-12 gap-2 items-center">
              <input data-grp-idx="${gIdx}" data-item-idx="${iIdx}" data-item-field="itemText" value="${esc(it.itemText)}" class="${inputCls} sm:col-span-5" placeholder="Link Text" />
              <input data-grp-idx="${gIdx}" data-item-idx="${iIdx}" data-item-field="itemLink" value="${esc(it.itemLink)}" class="${inputCls} sm:col-span-5" placeholder="/path or #section" />
              <div class="sm:col-span-2 flex justify-end">
                <button type="button" data-remove-grp-item="${gIdx}:${iIdx}" class="${btnDanger}">Del</button>
              </div>
            </div>`
            )
            .join("")}
        </div>
      </div>`
      )
      .join("");

    el.querySelectorAll<HTMLInputElement>("[data-grp-title]").forEach((inp) => {
      inp.addEventListener("input", () => {
        const gi = Number(inp.dataset.grpTitle);
        if (navGroups[gi]) navGroups[gi].title = inp.value;
      });
    });

    el.querySelectorAll<HTMLInputElement>("[data-item-field]").forEach((inp) => {
      inp.addEventListener("input", () => {
        const gi = Number(inp.dataset.grpIdx);
        const ii = Number(inp.dataset.itemIdx);
        const f = inp.dataset.itemField as "itemText" | "itemLink";
        if (navGroups[gi]?.items[ii]) navGroups[gi].items[ii][f] = inp.value;
      });
    });

    el.querySelectorAll<HTMLButtonElement>("[data-add-grp-item]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const gi = Number(btn.dataset.addGrpItem);
        navGroups[gi]?.items.push({ itemText: "New Link", itemLink: "#" });
        renderFooterGroups();
      });
    });

    el.querySelectorAll<HTMLButtonElement>("[data-remove-grp-item]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [gi, ii] = (btn.dataset.removeGrpItem || "").split(":").map(Number);
        navGroups[gi]?.items.splice(ii, 1);
        renderFooterGroups();
      });
    });
  };

  panel.innerHTML = `
    ${sectionBanner(TAB_META.cta_footer)}

    <form id="cta-form" class="${cardCls}">
      <div class="${cardHeaderCls}">
        <div>
          <h3 class="text-lg font-bold text-heading-1">Call To Action (CTA) Banner</h3>
          <p class="text-xs text-heading-3 mt-0.5">Bottom conversion banner above the footer.</p>
        </div>
        <button type="submit" class="${btnPrimary}">Save CTA Section</button>
      </div>
      <div class="grid sm:grid-cols-3 gap-4">
        <div>
          <label class="${labelCls}">Headline Prefix</label>
          <input name="headline_prefix" value="${esc(c.headline_prefix)}" class="${inputCls}" required />
        </div>
        <div>
          <label class="${labelCls}">Highlighted Text</label>
          <input name="headline_highlight" value="${esc(c.headline_highlight)}" class="${inputCls}" required />
        </div>
        <div>
          <label class="${labelCls}">Headline Suffix</label>
          <input name="headline_suffix" value="${esc(c.headline_suffix)}" class="${inputCls}" required />
        </div>
      </div>
      <div>
        <label class="${labelCls}">Description</label>
        <textarea name="description" rows="2" class="${inputCls}">${esc(c.description)}</textarea>
      </div>
      <div class="grid sm:grid-cols-2 gap-4">
        <div>
          <label class="${labelCls}">Button Text</label>
          <input name="button_text" value="${esc(c.button_text)}" class="${inputCls}" />
        </div>
        <div>
          <label class="${labelCls}">Button Link (#contact opens inquiry modal)</label>
          <input name="button_link" value="${esc(c.button_link)}" class="${inputCls}" />
        </div>
      </div>
    </form>

    <form id="footer-form" class="${cardCls}">
      <div class="${cardHeaderCls}">
        <div>
          <h3 class="text-lg font-bold text-heading-1">Footer & Social Links</h3>
          <p class="text-xs text-heading-3 mt-0.5">Manage footer bio, copyright, social URLs, and link columns visually.</p>
        </div>
        <button type="submit" class="${btnPrimary}">Save Footer Section</button>
      </div>

      <div>
        <label class="${labelCls}">Footer Description</label>
        <textarea name="description" rows="2" class="${inputCls}">${esc(ft.description)}</textarea>
      </div>

      <div>
        <label class="${labelCls}">Copyright Text</label>
        <input name="copyright_text" value="${esc(ft.copyright_text)}" class="${inputCls}" />
        <p class="text-[11px] text-heading-3 mt-1">"Powered by" credits and GitHub links are automatically hidden on the public website for brand privacy.</p>
      </div>

      <div class="space-y-3 pt-2 border-t border-box-border">
        <div class="flex items-center justify-between">
          <label class="${labelCls} mb-0">Social Links (Behance, LinkedIn, Facebook, Twitter, Instagram)</label>
          <button type="button" id="add-social-btn" class="${btnSecondary}">+ Add Social</button>
        </div>
        <div id="social-links-builder" class="space-y-2.5"></div>
      </div>

      <div class="space-y-3 pt-2 border-t border-box-border">
        <label class="${labelCls}">Footer Navigation Columns</label>
        <div id="footer-groups-builder" class="grid md:grid-cols-2 gap-4"></div>
      </div>
    </form>
  `;

  renderSocialRows();
  renderFooterGroups();

  document.getElementById("add-social-btn")?.addEventListener("click", () => {
    socialLinks.push({ platform: "behance", url: state.settings.behance_url || DEFAULT_BEHANCE_URL });
    renderSocialRows();
  });

  document.getElementById("cta-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const fd = new FormData(e.target as HTMLFormElement);
    const { error } = await supabase.from("cta_section").upsert({
      id: 1,
      headline_prefix: String(fd.get("headline_prefix") || ""),
      headline_highlight: String(fd.get("headline_highlight") || ""),
      headline_suffix: String(fd.get("headline_suffix") || ""),
      description: String(fd.get("description") || ""),
      button_text: String(fd.get("button_text") || ""),
      button_link: String(fd.get("button_link") || "#contact"),
      updated_at: new Date().toISOString(),
    });
    if (error) return showToast(error.message, true);
    showToast("CTA section saved!");
    await loadAllAdminData();
  });

  document.getElementById("footer-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const fd = new FormData(e.target as HTMLFormElement);

    const { error } = await supabase.from("footer_section").upsert({
      id: 1,
      description: String(fd.get("description") || ""),
      copyright_text: String(fd.get("copyright_text") || ""),
      credits_text: "",
      credits_url: "",
      social_links: [
        ...socialLinks.filter(
          (s) => s.url.trim() !== "" && s.platform.toLowerCase() !== "github"
        ),
        ...hiddenMetaLinks,
      ],
      nav_groups: navGroups,
      updated_at: new Date().toISOString(),
    });
    if (error) return showToast(error.message, true);
    showToast("Footer section saved!");
    await loadAllAdminData();
  });
}

function renderSecurityAndMaintenance() {
  const s = state.settings;
  const isMaint = Boolean(s.maintenance_mode);
  const isHidden = s.hide_admin_page !== false;
  const rememberedKey = localStorage.getItem(ADMIN_LOCAL_KEY_HINT) || DEFAULT_ADMIN_ACCESS_KEY;
  const privateUrl = `${window.location.origin}/admin?key=${encodeURIComponent(rememberedKey)}`;

  panel.innerHTML = `
    ${sectionBanner(TAB_META.security)}

    <!-- Card 1: Domain Maintenance / Pause Mode -->
    <form id="security-maintenance-form" class="${cardCls}">
      <div class="${cardHeaderCls}">
        <div>
          <div class="flex items-center gap-2.5">
            <h3 class="text-lg font-bold text-heading-1">Website Maintenance &amp; Domain Pause</h3>
            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
              isMaint
                ? "bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30"
                : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
            }">
              ${isMaint ? "Paused (Maintenance Active)" : "Live & Public"}
            </span>
          </div>
          <p class="text-xs text-heading-3 mt-1">
            Pause your public domain while making updates or maintenance. Visitors see a clean maintenance screen while you can still edit &amp; preview as Admin.
          </p>
        </div>
        <button type="submit" class="${btnPrimary}">Save Maintenance Settings</button>
      </div>

      <label class="flex items-center justify-between gap-4 p-4 rounded-2xl border ${
        isMaint ? "border-amber-500/40 bg-amber-500/5" : "border-box-border bg-body"
      } cursor-pointer">
        <div>
          <div class="text-sm font-bold text-heading-1">Pause Public Website (Enable Maintenance Mode)</div>
          <div class="text-xs text-heading-3 mt-0.5">
            When turned ON, everyone visiting your domain sees the Scheduled Maintenance screen until you switch it back OFF.
          </div>
        </div>
        <input
          type="checkbox"
          name="maintenance_mode"
          ${isMaint ? "checked" : ""}
          class="w-5 h-5 accent-[#6027ff] shrink-0 cursor-pointer"
        />
      </label>

      <div class="grid sm:grid-cols-2 gap-4">
        <div>
          <label class="${labelCls}">Maintenance Headline</label>
          <input
            name="maintenance_title"
            value="${esc(s.maintenance_title || DEFAULT_MAINTENANCE_TITLE)}"
            placeholder="We're Upgrading Our Website"
            class="${inputCls}"
          />
        </div>
        <div>
          <label class="${labelCls}">Status / Expected Return Badge</label>
          <input
            name="maintenance_eta"
            value="${esc(s.maintenance_eta || DEFAULT_MAINTENANCE_ETA)}"
            placeholder="Back online in 30 minutes"
            class="${inputCls}"
          />
        </div>
      </div>

      <div>
        <label class="${labelCls}">Maintenance Message Shown to Visitors</label>
        <textarea
          name="maintenance_message"
          rows="3"
          class="${inputCls}"
          placeholder="We are updating our systems and will be right back..."
        >${esc(s.maintenance_message || DEFAULT_MAINTENANCE_MESSAGE)}</textarea>
      </div>
    </form>

    <!-- Card 2: Stealth Admin 404 Security Protection -->
    <form id="security-stealth-form" class="${cardCls}">
      <div class="${cardHeaderCls}">
        <div>
          <div class="flex items-center gap-2.5">
            <h3 class="text-lg font-bold text-heading-1">Stealth Admin Security (/admin 404 Cloak)</h3>
            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
              isHidden
                ? "bg-primary/15 text-primary border border-primary/30"
                : "bg-box-border text-heading-3"
            }">
              ${isHidden ? "Protected (Shows 404 to Visitors)" : "Standard Login Visible"}
            </span>
          </div>
          <p class="text-xs text-heading-3 mt-1">
            When visitors type <code>https://www.jsomtech.com/admin</code>, show a standard <strong>404 Page Not Found</strong> screen so nobody knows an admin portal exists. Only you can unlock it with your private key.
          </p>
        </div>
        <button type="submit" class="${btnPrimary}">Save Security Settings</button>
      </div>

      <label class="flex items-center justify-between gap-4 p-4 rounded-2xl border border-primary/25 bg-primary/5 cursor-pointer">
        <div>
          <div class="text-sm font-bold text-heading-1">Hide /admin as "404 Page Not Found" for Visitors</div>
          <div class="text-xs text-heading-3 mt-0.5">
            Recommended ON. Unauthenticated visitors will see an identical 404 page with zero login buttons or admin text.
          </div>
        </div>
        <input
          type="checkbox"
          name="hide_admin_page"
          ${isHidden ? "checked" : ""}
          class="w-5 h-5 accent-[#6027ff] shrink-0 cursor-pointer"
        />
      </label>

      <div class="grid sm:grid-cols-2 gap-4 items-end">
        <div>
          <label class="${labelCls}">Update Private Admin Access Key (Stored as SHA-256 Hash)</label>
          <input
            type="text"
            name="new_access_key"
            autocomplete="off"
            placeholder="Leave blank to keep current key (default: jsom-owner)"
            class="${inputCls} font-mono"
          />
          <p class="text-[11px] text-heading-3 mt-1">
            Your key is hashed with SHA-256 before saving — never exposed publicly in the database.
          </p>
        </div>
        <div class="p-3.5 rounded-xl bg-body border border-box-border space-y-2">
          <div class="text-[11px] font-bold uppercase tracking-wider text-primary">Your Private Admin Access Link</div>
          <div class="flex items-center gap-2">
            <input
              id="private-admin-link-input"
              type="text"
              readonly
              value="${esc(privateUrl)}"
              class="w-full px-2.5 py-1.5 rounded-lg border border-box-border bg-box-bg text-xs font-mono text-heading-1 outline-none"
            />
            <button type="button" id="copy-private-admin-link" class="${btnSecondary} shrink-0">Copy</button>
          </div>
          <p class="text-[11px] text-heading-3">
            Tip: Bookmark this link, or on the <code>/admin</code> 404 page press <strong>Ctrl + Shift + L</strong> (or tap <strong>404 Error</strong> 5 times on mobile) to enter your key.
          </p>
        </div>
      </div>
    </form>
  `;

  document.getElementById("copy-private-admin-link")?.addEventListener("click", async () => {
    const inp = document.getElementById("private-admin-link-input") as HTMLInputElement | null;
    if (!inp) return;
    try {
      await navigator.clipboard.writeText(inp.value);
      showToast("Private admin link copied!");
    } catch {
      inp.select();
      document.execCommand("copy");
      showToast("Private admin link copied!");
    }
  });

  document.getElementById("security-maintenance-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const fd = new FormData(form);
    const maintenance_mode = form.querySelector<HTMLInputElement>('input[name="maintenance_mode"]')?.checked ?? false;
    const maintenance_title = String(fd.get("maintenance_title") || DEFAULT_MAINTENANCE_TITLE).trim();
    const maintenance_eta = String(fd.get("maintenance_eta") || DEFAULT_MAINTENANCE_ETA).trim();
    const maintenance_message = String(fd.get("maintenance_message") || DEFAULT_MAINTENANCE_MESSAGE).trim();

    const { error } = await upsertSiteSettingsSafe({
      id: 1,
      maintenance_mode,
      maintenance_title,
      maintenance_eta,
      maintenance_message,
      updated_at: new Date().toISOString(),
    });
    if (error) return showToast(error.message, true);
    showToast(
      maintenance_mode
        ? "Domain paused! Public visitors now see the Maintenance screen."
        : "Website is LIVE again for all visitors!"
    );
    await loadAllAdminData();
  });

  document.getElementById("security-stealth-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const fd = new FormData(form);
    const hide_admin_page = form.querySelector<HTMLInputElement>('input[name="hide_admin_page"]')?.checked ?? true;
    const newKey = String(fd.get("new_access_key") || "").trim();
    let admin_access_hash = s.admin_access_hash || DEFAULT_ADMIN_ACCESS_HASH;

    if (newKey) {
      if (newKey.length < 4) {
        return showToast("Access key must be at least 4 characters long.", true);
      }
      admin_access_hash = await sha256Hex(newKey);
      try {
        localStorage.setItem(ADMIN_LOCAL_KEY_HINT, newKey);
      } catch {}
    }

    const { error } = await upsertSiteSettingsSafe({
      id: 1,
      hide_admin_page,
      admin_access_hash,
      updated_at: new Date().toISOString(),
    });
    if (error) return showToast(error.message, true);
    showToast(
      newKey
        ? "Security updated & new private access key saved!"
        : "Admin stealth security settings saved!"
    );
    await loadAllAdminData();
  });
}

function renderRecycleBin() {
  const items = state.recycleBin;
  const tableLabels: Record<string, string> = {
    products: "Product",
    projects: "Project",
    services: "Service",
    articles: "Article",
    highlights: "Highlight",
    testimonials: "Testimonial",
    pricing_plans: "Pricing Plan",
    faqs: "FAQ",
    brands: "Client Brand",
    stats: "Metric / Stat",
    about_cards: "About Card",
    feature_items: "Feature Item",
    leads: "Lead / Inquiry",
  };

  panel.innerHTML = `
    ${sectionBanner(TAB_META.recycle_bin)}

    <div class="${cardCls}">
      <div class="${cardHeaderCls}">
        <div>
          <h3 class="text-lg font-bold text-heading-1">Deleted Items (${items.length})</h3>
          <p class="text-xs text-heading-3 mt-0.5">
            Every item you delete from any CMS section lands here safely first so you can restore it in one click.
          </p>
        </div>
        ${
          items.length > 0
            ? `<button type="button" id="empty-recycle-bin-btn" class="${btnDanger}">Empty Recycle Bin</button>`
            : ""
        }
      </div>

      ${
        items.length === 0
          ? `
        <div class="py-14 text-center space-y-2 rounded-2xl border border-dashed border-box-border bg-body">
          <div class="text-base font-bold text-heading-1">Recycle Bin is empty</div>
          <p class="text-xs text-heading-3 max-w-sm mx-auto">
            Whenever you delete a product, project, article, lead, or card, a restorable backup copy will appear right here.
          </p>
        </div>`
          : `
        <div class="space-y-3">
          ${items
            .map((it) => {
              const badge = tableLabels[it.source_table] || it.source_table;
              const dateStr = it.deleted_at
                ? new Date(it.deleted_at).toLocaleString()
                : "";
              return `
              <div class="p-4 rounded-2xl border border-box-border bg-body flex flex-wrap items-center justify-between gap-4">
                <div class="min-w-0 flex-1 space-y-1">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary/15 text-primary">
                      ${esc(badge)}
                    </span>
                    <span class="text-sm font-bold text-heading-1 truncate">${esc(it.item_label)}</span>
                  </div>
                  ${
                    it.item_summary
                      ? `<p class="text-xs text-heading-3 line-clamp-2">${esc(it.item_summary)}</p>`
                      : ""
                  }
                  <div class="text-[11px] text-heading-3/70">Deleted ${esc(dateStr)}</div>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    data-restore-trash="${esc(it.id)}"
                    class="${btnPrimary} !py-2 !px-3.5 !text-xs"
                  >
                    Restore
                  </button>
                  <button
                    type="button"
                    data-purge-trash="${esc(it.id)}"
                    class="${btnDanger}"
                  >
                    Delete Forever
                  </button>
                </div>
              </div>`;
            })
            .join("")}
        </div>`
      }
    </div>
  `;

  const removeTrashEntry = async (trashId: string) => {
    const supabase = getSupabaseClient();
    if (supabase) {
      try {
        await supabase.from("recycle_bin").delete().eq("id", trashId);
      } catch {}
    }
    const remaining = readLocalRecycleBin().filter((i) => i.id !== trashId);
    writeLocalRecycleBin(remaining);
  };

  panel.querySelectorAll<HTMLButtonElement>("[data-restore-trash]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const supabase = getSupabaseClient();
      if (!supabase) return;
      const trashId = btn.dataset.restoreTrash || "";
      const item = state.recycleBin.find((i) => i.id === trashId);
      if (!item) return;

      const payload = { ...(item.payload || {}) };
      const { error } = await supabase.from(item.source_table).upsert(payload);
      if (error) {
        // Retry without id in case of constraint collision
        delete payload.id;
        const retry = await supabase.from(item.source_table).insert(payload);
        if (retry.error) return showToast(`Restore failed: ${retry.error.message}`, true);
      }

      await removeTrashEntry(trashId);
      showToast(`"${item.item_label}" restored!`);
      await loadAllAdminData();
    });
  });

  panel.querySelectorAll<HTMLButtonElement>("[data-purge-trash]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const trashId = btn.dataset.purgeTrash || "";
      if (!window.confirm("Permanently delete this item? This cannot be undone.")) return;
      await removeTrashEntry(trashId);
      showToast("Permanently deleted from Recycle Bin.");
      await loadAllAdminData();
    });
  });

  document.getElementById("empty-recycle-bin-btn")?.addEventListener("click", async () => {
    if (!window.confirm("Permanently empty every item in the Recycle Bin?")) return;
    const supabase = getSupabaseClient();
    if (supabase) {
      try {
        const ids = state.recycleBin.map((i) => i.id);
        if (ids.length > 0) {
          await supabase.from("recycle_bin").delete().in("id", ids);
        }
      } catch {}
    }
    writeLocalRecycleBin([]);
    showToast("Recycle Bin emptied.");
    await loadAllAdminData();
  });
}

function bindDeleteButtons() {
  panel.querySelectorAll<HTMLButtonElement>("[data-delete-row]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const supabase = getSupabaseClient();
      if (!supabase) return;
      const [table, id] = (btn.dataset.deleteRow || "").split(":");
      if (!table || !id) return;

      // Snapshot full row BEFORE deleting so it can be restored from Recycle Bin
      try {
        const { data: snapshot } = await supabase
          .from(table)
          .select("*")
          .eq("id", id)
          .maybeSingle();
        if (snapshot) {
          await archiveRowToRecycleBin(table, id, snapshot as Record<string, any>);
        }
      } catch {}

      const { error } = await supabase.from(table).delete().eq("id", id);
      if (error) return showToast(error.message, true);
      showToast("Moved to Recycle Bin! Restore anytime.");
      await loadAllAdminData();
    });
  });
}

function showNotFoundCloak() {
  document.title = "Jsomtech - Page Not Found";
  loginView.classList.add("hidden");
  loginView.classList.remove("flex");
  dashboardView.classList.add("hidden");
  dashboardView.classList.remove("flex");
  notFoundView.classList.remove("hidden");
  notFoundView.classList.add("flex");
}

function showAuthenticatedShell(email: string | undefined) {
  document.title = "Jsomtech - Admin Studio";
  notFoundView.classList.add("hidden");
  notFoundView.classList.remove("flex");
  loginView.classList.add("hidden");
  loginView.classList.remove("flex");
  dashboardView.classList.remove("hidden");
  dashboardView.classList.add("flex");
  userEmailEl.textContent = email || "Admin";
}

function showLoginShell() {
  document.title = "Jsomtech - Admin Sign In";
  notFoundView.classList.add("hidden");
  notFoundView.classList.remove("flex");
  dashboardView.classList.add("hidden");
  dashboardView.classList.remove("flex");
  loginView.classList.remove("hidden");
  loginView.classList.add("flex");
}

async function fetchAdminStealthConfig(): Promise<{ hideAdmin: boolean; accessHash: string }> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { hideAdmin: true, accessHash: DEFAULT_ADMIN_ACCESS_HASH };
  }
  try {
    const [settingsRes, footerRes] = await Promise.all([
      supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
      supabase.from("footer_section").select("*").eq("id", 1).maybeSingle(),
    ]);
    const loadedFooter = footerRes.data || DEFAULT_SITE_DATA.footer;
    const merged = settingsRes.data
      ? { ...DEFAULT_SITE_DATA.settings, ...settingsRes.data }
      : structuredClone(DEFAULT_SITE_DATA.settings);
    const resolved = applyWhatsAppFallback(settingsRes.data, merged, loadedFooter);
    return {
      hideAdmin: resolved.hide_admin_page !== false,
      accessHash: (resolved.admin_access_hash || DEFAULT_ADMIN_ACCESS_HASH).trim().toLowerCase(),
    };
  } catch {
    return { hideAdmin: true, accessHash: DEFAULT_ADMIN_ACCESS_HASH };
  }
}

async function bootstrapAdmin() {
  const { url, anonKey, configured } = getSupabaseConfig();
  if (!configured) {
    notFoundView.classList.add("hidden");
    notFoundView.classList.remove("flex");
    setupView.classList.remove("hidden");
    setupView.classList.add("flex");
    const envStatusEl = document.getElementById("admin-env-status");
    if (envStatusEl) {
      const hasUrl = Boolean(url && !url.includes("your-project-id"));
      const hasKey = Boolean(anonKey && !anonKey.includes("your-supabase-anon-key"));
      envStatusEl.innerHTML = `
        <span class="px-3 py-1 rounded-lg border ${hasUrl ? "border-emerald-500/40 text-emerald-500 bg-emerald-500/10" : "border-red-500/40 text-red-500 bg-red-500/10"}">
          PUBLIC_SUPABASE_URL: ${hasUrl ? "Set" : "Missing"}
        </span>
        <span class="px-3 py-1 rounded-lg border ${hasKey ? "border-emerald-500/40 text-emerald-500 bg-emerald-500/10" : "border-red-500/40 text-red-500 bg-red-500/10"}">
          PUBLIC_SUPABASE_ANON_KEY: ${hasKey ? "Set" : "Missing"}
        </span>
      `;
    }
    return;
  }

  const supabase = getSupabaseClient();
  if (!supabase) return;

  const stealthCfg = await fetchAdminStealthConfig();

  const verifyAccessKey = async (candidate: string): Promise<boolean> => {
    const clean = candidate.trim();
    if (!clean) return false;
    const hashed = (await sha256Hex(clean)).toLowerCase();
    return hashed === stealthCfg.accessHash;
  };

  // Wire discreet owner unlock dialog on 404 page (Ctrl+Shift+L or 5 quick taps on "404 Error")
  const gateModal = document.getElementById("admin-gate-modal");
  const gateInput = document.getElementById("admin-gate-input") as HTMLInputElement | null;
  const gateError = document.getElementById("admin-gate-error");
  const openGateModal = () => {
    if (!gateModal || notFoundView.classList.contains("hidden")) return;
    gateError?.classList.add("hidden");
    gateModal.classList.remove("hidden");
    gateModal.classList.add("flex");
    setTimeout(() => gateInput?.focus(), 40);
  };
  const closeGateModal = () => {
    gateModal?.classList.add("hidden");
    gateModal?.classList.remove("flex");
  };

  document.getElementById("admin-gate-close")?.addEventListener("click", closeGateModal);
  gateModal?.addEventListener("click", (ev) => {
    if (ev.target === gateModal) closeGateModal();
  });

  document.addEventListener("keydown", (ev) => {
    if ((ev.ctrlKey || ev.metaKey) && ev.shiftKey && ev.key.toLowerCase() === "l") {
      ev.preventDefault();
      openGateModal();
    }
  });

  let tapCount = 0;
  let tapTimer: number | undefined;
  document.getElementById("admin-stealth-trigger")?.addEventListener("click", () => {
    tapCount += 1;
    window.clearTimeout(tapTimer);
    if (tapCount >= 5) {
      tapCount = 0;
      openGateModal();
    } else {
      tapTimer = window.setTimeout(() => {
        tapCount = 0;
      }, 2500);
    }
  });

  document.getElementById("admin-gate-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const keyVal = gateInput?.value || "";
    const ok = await verifyAccessKey(keyVal);
    if (!ok) {
      if (gateError) {
        gateError.textContent = "Invalid access key.";
        gateError.classList.remove("hidden");
      }
      return;
    }
    try {
      sessionStorage.setItem("jsom_admin_unlocked", "1");
      localStorage.setItem(ADMIN_LOCAL_KEY_HINT, keyVal.trim());
    } catch {}
    closeGateModal();
    showLoginShell();
  });

  // Check active Supabase Admin session first (already logged-in owner passes straight through)
  const { data } = await supabase.auth.getSession();
  if (data.session) {
    try {
      sessionStorage.setItem("jsom_admin_unlocked", "1");
    } catch {}
    showAuthenticatedShell(data.session.user.email);
    await loadAllAdminData();
  } else {
    const params = new URLSearchParams(window.location.search);
    const urlKey = params.get("key") || "";
    let unlocked = false;

    if (urlKey) {
      unlocked = await verifyAccessKey(urlKey);
      // Immediately strip ?key= from the address bar so it never stays visible
      try {
        window.history.replaceState(null, "", window.location.pathname);
      } catch {}
      if (unlocked) {
        try {
          sessionStorage.setItem("jsom_admin_unlocked", "1");
          localStorage.setItem(ADMIN_LOCAL_KEY_HINT, urlKey.trim());
        } catch {}
      }
    } else {
      try {
        unlocked = sessionStorage.getItem("jsom_admin_unlocked") === "1";
      } catch {}
    }

    if (!stealthCfg.hideAdmin || unlocked) {
      showLoginShell();
    } else {
      showNotFoundCloak();
    }
  }

  // Login Password Show/Hide & Caps Lock Utilities
  const loginPassInput = document.getElementById("admin-login-password") as HTMLInputElement | null;
  const togglePassBtn = document.getElementById("toggle-login-password");
  const eyeOpen = document.getElementById("login-eye-open");
  const eyeClosed = document.getElementById("login-eye-closed");
  const capsWarn = document.getElementById("login-capslock-warn");

  togglePassBtn?.addEventListener("click", () => {
    if (!loginPassInput) return;
    const isPwd = loginPassInput.type === "password";
    loginPassInput.type = isPwd ? "text" : "password";
    eyeOpen?.classList.toggle("hidden", isPwd);
    eyeClosed?.classList.toggle("hidden", !isPwd);
  });

  loginPassInput?.addEventListener("keyup", (ev) => {
    if (!capsWarn) return;
    const on = typeof ev.getModifierState === "function" && ev.getModifierState("CapsLock");
    capsWarn.classList.toggle("hidden", !on);
  });

  document.getElementById("admin-login-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const errEl = document.getElementById("admin-login-error")!;
    const submitBtn = document.getElementById("admin-login-submit") as HTMLButtonElement | null;
    const submitLbl = document.getElementById("admin-login-submit-label");
    errEl.classList.add("hidden");
    if (submitBtn) submitBtn.disabled = true;
    if (submitLbl) submitLbl.textContent = "Signing in...";

    const fd = new FormData(e.target as HTMLFormElement);
    const email = String(fd.get("email") || "");
    const password = String(fd.get("password") || "");
    const { data: authData, error } = await supabase.auth.signInWithPassword({ email, password });
    if (submitBtn) submitBtn.disabled = false;
    if (submitLbl) submitLbl.textContent = "Sign In to Dashboard";
    if (error) {
      errEl.textContent = error.message;
      errEl.classList.remove("hidden");
      return;
    }
    try {
      sessionStorage.setItem("jsom_admin_unlocked", "1");
    } catch {}
    showAuthenticatedShell(authData.user?.email);
    await loadAllAdminData();
  });

  // Top Header Quick-Jump Command Search (Ctrl+K)
  const quickSearchInput = document.getElementById("admin-quick-search") as HTMLInputElement | null;
  const quickResultsBox = document.getElementById("admin-quick-results");
  const renderQuickResults = (qRaw: string) => {
    if (!quickResultsBox) return;
    const q = qRaw.trim().toLowerCase();
    if (!q) {
      quickResultsBox.classList.add("hidden");
      return;
    }
    const hits: Array<{ label: string; meta: string; tab: TabId }> = [];
    (Object.keys(TAB_META) as TabId[]).forEach((tab) => {
      const m = TAB_META[tab];
      if (m.title.toLowerCase().includes(q) || m.subtitle.toLowerCase().includes(q)) {
        hits.push({ label: m.title, meta: "Section", tab });
      }
    });
    state.products.forEach((p) => {
      if (p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)) {
        hits.push({ label: p.name, meta: "Product", tab: "products" });
      }
    });
    state.projects.forEach((p) => {
      if (p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)) {
        hits.push({ label: p.title, meta: "Project", tab: "projects" });
      }
    });
    state.articles.forEach((a) => {
      if (a.title.toLowerCase().includes(q)) {
        hits.push({ label: a.title, meta: "Article", tab: "articles" });
      }
    });

    if (hits.length === 0) {
      quickResultsBox.innerHTML = `<div class="px-3.5 py-3 text-xs text-heading-3">No matching section or item.</div>`;
    } else {
      quickResultsBox.innerHTML = hits
        .slice(0, 8)
        .map(
          (h) => `
          <button type="button" data-quick-jump="${h.tab}" class="w-full px-3.5 py-2.5 text-left hover:bg-body flex items-center justify-between gap-2 transition cursor-pointer">
            <span class="text-xs font-semibold text-heading-1 truncate">${esc(h.label)}</span>
            <span class="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-primary/10 text-primary shrink-0">${esc(h.meta)}</span>
          </button>`
        )
        .join("");
      quickResultsBox.querySelectorAll<HTMLButtonElement>("[data-quick-jump]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeTab = (btn.dataset.quickJump as TabId) || "overview";
          renderActiveTab();
          quickResultsBox.classList.add("hidden");
          if (quickSearchInput) quickSearchInput.value = "";
        });
      });
    }
    quickResultsBox.classList.remove("hidden");
  };

  quickSearchInput?.addEventListener("input", () => renderQuickResults(quickSearchInput.value));
  quickSearchInput?.addEventListener("focus", () => {
    if (quickSearchInput.value.trim()) renderQuickResults(quickSearchInput.value);
  });
  document.addEventListener("click", (ev) => {
    if (
      quickResultsBox &&
      quickSearchInput &&
      !quickResultsBox.contains(ev.target as Node) &&
      ev.target !== quickSearchInput
    ) {
      quickResultsBox.classList.add("hidden");
    }
  });
  document.addEventListener("keydown", (ev) => {
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "k" && !dashboardView.classList.contains("hidden")) {
      ev.preventDefault();
      quickSearchInput?.focus();
    } else if (ev.key === "Escape") {
      quickResultsBox?.classList.add("hidden");
    }
  });

  document.getElementById("admin-header-status-pill")?.addEventListener("click", () => {
    activeTab = "security";
    renderActiveTab();
  });

  logoutBtn.addEventListener("click", async () => {
    await supabase.auth.signOut();
    try {
      sessionStorage.removeItem("jsom_admin_unlocked");
    } catch {}
    if (state.settings.hide_admin_page !== false) {
      showNotFoundCloak();
    } else {
      showLoginShell();
    }
  });

  document.getElementById("admin-refresh-btn")?.addEventListener("click", async () => {
    await loadAllAdminData();
    showToast("Workspace data synced");
  });

  document.getElementById("admin-open-sidebar")?.addEventListener("click", () => toggleMobileSidebar(true));
  document.getElementById("admin-close-sidebar")?.addEventListener("click", () => toggleMobileSidebar(false));
  sidebarBackdrop.addEventListener("click", () => toggleMobileSidebar(false));

  document.querySelectorAll<HTMLButtonElement>(".admin-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeTab = (btn.dataset.tab as TabId) || "overview";
      toggleMobileSidebar(false);
      renderActiveTab();
    });
  });
}

bootstrapAdmin();
