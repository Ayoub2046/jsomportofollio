import { deliverVisitorInquiry } from "../lib/email";
import { getSupabaseClient, getSupabaseConfig } from "../lib/supabase";
import {
  DEFAULT_CONTACT_EMAIL,
  DEFAULT_SITE_DATA,
  type AboutCardItem,
  type BrandItem,
  type FeatureItem,
  type FooterNavGroup,
  type HighlightItem,
  type LeadItem,
  type NavItem,
  type ProjectItem,
  type ServiceItem,
  type SocialLink,
  type StatItem,
  type TestimonialItem,
} from "../utils/data";
import { withRequiredNavItems } from "../utils/nav";

type TabId =
  | "overview"
  | "settings"
  | "hero"
  | "brands"
  | "services"
  | "projects"
  | "highlights"
  | "testimonials"
  | "about"
  | "features"
  | "cta_footer";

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
    title: "Services",
    subtitle: "Create, edit, reorder, or toggle service offerings.",
  },
  projects: {
    title: "Projects Portfolio",
    subtitle: "Showcase featured builds with categories, thumbnails, tags, and links.",
  },
  highlights: {
    title: "Highlights",
    subtitle: "Manage highlight cards, images, categories, order, and Behance/View Details links.",
  },
  testimonials: {
    title: "Client Testimonials",
    subtitle: "Add, edit, rate, or reorder verified client reviews and social proof.",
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
  about: typeof DEFAULT_SITE_DATA.about;
  aboutCards: AboutCardItem[];
  features: typeof DEFAULT_SITE_DATA.features;
  featureItems: FeatureItem[];
  cta: typeof DEFAULT_SITE_DATA.cta;
  footer: typeof DEFAULT_SITE_DATA.footer;
  leads: LeadItem[];
} = {
  ...structuredClone(DEFAULT_SITE_DATA),
  leads: [],
};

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
const sidebarEl = document.getElementById("admin-sidebar")!;
const sidebarBackdrop = document.getElementById("admin-sidebar-backdrop")!;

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
  showToast("Optimized WebP image uploaded to Supabase Storage");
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
    supabase.from("about_section").select("*").eq("id", 1).maybeSingle(),
    supabase.from("about_cards").select("*").order("sort_order", { ascending: true }),
    supabase.from("features_section").select("*").eq("id", 1).maybeSingle(),
    supabase.from("feature_items").select("*").order("sort_order", { ascending: true }),
    supabase.from("cta_section").select("*").eq("id", 1).maybeSingle(),
    supabase.from("footer_section").select("*").eq("id", 1).maybeSingle(),
    supabase.from("leads").select("*").order("created_at", { ascending: false }),
  ]);

  state = {
    settings: settingsRes.data
      ? { ...DEFAULT_SITE_DATA.settings, ...settingsRes.data }
      : structuredClone(DEFAULT_SITE_DATA.settings),
    hero: heroRes.data || DEFAULT_SITE_DATA.hero,
    stats: statsRes.data || [],
    brands: brandsRes.data || [],
    services: servicesRes.data || [],
    projects: projectsRes.data || [],
    highlights: (highlightsRes.data as HighlightItem[]) || [],
    testimonials: (testimonialsRes.data as TestimonialItem[]) || [],
    about: aboutRes.data || DEFAULT_SITE_DATA.about,
    aboutCards: aboutCardsRes.data || [],
    features: featuresRes.data || DEFAULT_SITE_DATA.features,
    featureItems: featureItemsRes.data || [],
    cta: ctaRes.data || DEFAULT_SITE_DATA.cta,
    footer: footerRes.data || DEFAULT_SITE_DATA.footer,
    leads: (leadsRes.data as LeadItem[]) || [],
  };

  const unread = state.leads.filter((l) => l.status === "new").length;
  if (unread > 0) {
    leadsBadgeEl.textContent = String(unread);
    leadsBadgeEl.classList.remove("hidden");
  } else {
    leadsBadgeEl.classList.add("hidden");
  }

  renderActiveTab();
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
    case "projects":
      renderProjects();
      break;
    case "highlights":
      renderHighlights();
      break;
    case "testimonials":
      renderTestimonials();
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
  const filteredLeads =
    leadFilter === "all"
      ? state.leads
      : state.leads.filter((l) => l.status === leadFilter);

  const statusBadge = (st: string) => {
    if (st === "new") return "bg-primary/15 text-primary border-primary/25";
    if (st === "contacted") return "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/25";
    return "bg-body text-heading-3 border-box-border";
  };

  panel.innerHTML = `
    ${sectionBanner(TAB_META.overview)}

    <!-- KPI Metric Cards -->
    <div class="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
      <button data-jump-tab="services" class="text-left rounded-2xl border border-box-border bg-box-bg p-5 shadow-sm hover:border-primary/50 transition cursor-pointer group">
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold uppercase tracking-wider text-heading-3">Active Services</span>
          <span class="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="w-4 h-4"><path stroke-linecap="round" stroke-linejoin="round" d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" /></svg>
          </span>
        </div>
        <div class="mt-3 text-3xl font-bold text-heading-1">${state.services.length}</div>
        <div class="mt-1 text-xs text-heading-3">Manage offerings &rarr;</div>
      </button>

      <button data-jump-tab="projects" class="text-left rounded-2xl border border-box-border bg-box-bg p-5 shadow-sm hover:border-primary/50 transition cursor-pointer group">
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold uppercase tracking-wider text-heading-3">Projects</span>
          <span class="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="w-4 h-4"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z" /></svg>
          </span>
        </div>
        <div class="mt-3 text-3xl font-bold text-heading-1">${state.projects.length}</div>
        <div class="mt-1 text-xs text-heading-3">Manage portfolio &rarr;</div>
      </button>

      <button data-jump-tab="brands" class="text-left rounded-2xl border border-box-border bg-box-bg p-5 shadow-sm hover:border-primary/50 transition cursor-pointer group">
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold uppercase tracking-wider text-heading-3">Clients</span>
          <span class="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="w-4 h-4"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21" /></svg>
          </span>
        </div>
        <div class="mt-3 text-3xl font-bold text-heading-1">${state.brands.length}</div>
        <div class="mt-1 text-xs text-heading-3">Manage logos &rarr;</div>
      </button>

      <div class="rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 to-box-bg p-5 shadow-sm">
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold uppercase tracking-wider text-primary">New Leads</span>
          <span class="w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="w-4 h-4"><path stroke-linecap="round" stroke-linejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" /></svg>
          </span>
        </div>
        <div class="mt-3 text-3xl font-bold text-heading-1">${newLeadsCount}</div>
        <div class="mt-1 text-xs text-heading-3">${state.leads.length} total inquiries</div>
      </div>
    </div>

    <!-- Direct Email Delivery Configuration -->
    <form id="quick-contact-email-form" class="${cardCls}">
      <div class="${cardHeaderCls}">
        <div>
          <div class="flex items-center gap-2.5">
            <h3 class="text-lg font-bold text-heading-1">Direct Visitor Email Inbox</h3>
            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">Active</span>
          </div>
          <p class="text-xs text-heading-3 mt-0.5">
            Every visitor email from the Hero form and Contact modal is sent directly to this inbox. Update it anytime.
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" id="send-test-email-btn" class="${btnSecondary}">
            Send Test Email
          </button>
          <button type="submit" class="${btnPrimary}">
            Update Receiving Email
          </button>
        </div>
      </div>

      <div class="grid md:grid-cols-12 gap-4 items-center">
        <div class="md:col-span-7">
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
        </div>
        <div class="md:col-span-5 text-xs text-heading-3 bg-body border border-box-border rounded-xl p-3.5 leading-relaxed">
          Currently routing all visitor messages to <strong class="text-heading-1">${esc(state.settings.contact_email || DEFAULT_CONTACT_EMAIL)}</strong> and saving a backup copy below.
          ${
            state.settings.contact_email === "contact@jsomtech.com"
              ? `<div class="mt-1.5"><button type="button" id="use-default-info-email" class="text-primary font-semibold hover:underline cursor-pointer">Switch to ${DEFAULT_CONTACT_EMAIL} &rarr;</button></div>`
              : ""
          }
        </div>
      </div>
      <div id="email-test-feedback" class="hidden rounded-xl border p-3.5 text-xs font-medium leading-relaxed"></div>
    </form>

    <!-- Leads Inbox -->
    <div class="${cardCls}">
      <div class="${cardHeaderCls}">
        <div>
          <h3 class="text-lg font-bold text-heading-1">Incoming Leads & Inquiries</h3>
          <p class="text-xs text-heading-3 mt-0.5">Submitted from the Hero email form and Contact modal.</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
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

  const saveReceivingEmail = async (newEmailRaw: string): Promise<string | null> => {
    const newEmail = newEmailRaw.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
      showToast("Please enter a valid receiving email address.", true);
      return null;
    }
    const supabase = getSupabaseClient();
    if (!supabase) return null;

    const payload = {
      ...state.settings,
      id: 1,
      nav_items: withRequiredNavItems(
        Array.isArray(state.settings.nav_items) ? state.settings.nav_items : []
      ),
      contact_email: newEmail,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase.from("site_settings").upsert(payload);
    if (error) {
      showToast(error.message, true);
      return null;
    }
    state.settings.contact_email = newEmail;
    return newEmail;
  };

  document.getElementById("use-default-info-email")?.addEventListener("click", async () => {
    const saved = await saveReceivingEmail(DEFAULT_CONTACT_EMAIL);
    if (saved) {
      showToast(`Receiving email updated to ${saved}`);
      await loadAllAdminData();
    }
  });

  document.getElementById("quick-contact-email-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target as HTMLFormElement);
    const saved = await saveReceivingEmail(String(fd.get("contact_email") || ""));
    if (saved) {
      showToast(`Receiving email updated to ${saved}`);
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
        const saved = await saveReceivingEmail(targetEmail);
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
    Array.isArray(s.nav_items) ? structuredClone(s.nav_items) : []
  );

  const renderNavRows = () => {
    const list = document.getElementById("nav-links-builder");
    if (!list) return;
    list.innerHTML = navItems
      .map(
        (item, idx) => `
      <div class="grid sm:grid-cols-12 gap-3 items-center p-3 rounded-xl bg-body border border-box-border">
        <div class="sm:col-span-5">
          <input data-nav-idx="${idx}" data-nav-field="text" value="${esc(item.text)}" placeholder="Label (e.g. Projects)" class="${inputCls}" />
        </div>
        <div class="sm:col-span-5">
          <input data-nav-idx="${idx}" data-nav-field="href" value="${esc(item.href)}" placeholder="Link (e.g. #projects)" class="${inputCls}" />
        </div>
        <div class="sm:col-span-2 flex justify-end">
          <button type="button" data-remove-nav="${idx}" class="${btnDanger}">Remove</button>
        </div>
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
            <h3 class="text-lg font-bold text-heading-1">Navigation Menu & Header CTA</h3>
            <p class="text-xs text-heading-3 mt-0.5">Add, edit, or remove top navbar links without touching code.</p>
          </div>
          <button type="button" id="add-nav-item-btn" class="${btnSecondary}">+ Add Link</button>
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
          <div class="sm:col-span-2">
            <label class="${labelCls}">Behance Profile / Portfolio URL</label>
            <input name="behance_url" value="${esc(s.behance_url || "")}" class="${inputCls}" placeholder="https://www.behance.net/your-account" />
            <p class="text-[11px] text-heading-3 mt-1">Used for Highlights "View Details" when an item does not have its own link. You can also set a Behance project URL on each Highlight.</p>
          </div>
        </div>
      </div>
    </form>
  `;

  renderNavRows();
  bindImageUploaders();

  document.getElementById("add-nav-item-btn")?.addEventListener("click", () => {
    navItems.push({ text: "New Link", href: "#" });
    renderNavRows();
  });

  document.getElementById("settings-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const fd = new FormData(e.target as HTMLFormElement);

    const payload = {
      id: 1,
      brand_name: String(fd.get("brand_name") || ""),
      site_title: String(fd.get("site_title") || ""),
      logo_url: String(fd.get("logo_url") || ""),
      contact_email: String(fd.get("contact_email") || "").trim() || DEFAULT_CONTACT_EMAIL,
      meta_description: String(fd.get("meta_description") || ""),
      nav_cta_text: String(fd.get("nav_cta_text") || ""),
      nav_cta_href: String(fd.get("nav_cta_href") || ""),
      nav_items: navItems.filter((n) => n.text.trim() !== ""),
      brands_title: String(fd.get("brands_title") || ""),
      services_title: String(fd.get("services_title") || ""),
      services_subtitle: String(fd.get("services_subtitle") || ""),
      projects_title: String(fd.get("projects_title") || ""),
      projects_subtitle: String(fd.get("projects_subtitle") || ""),
      highlights_title: String(fd.get("highlights_title") || ""),
      highlights_subtitle: String(fd.get("highlights_subtitle") || ""),
      testimonials_title: String(fd.get("testimonials_title") || ""),
      testimonials_subtitle: String(fd.get("testimonials_subtitle") || ""),
      behance_url: String(fd.get("behance_url") || ""),
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase.from("site_settings").upsert(payload);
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
          <h3 class="text-lg font-bold text-heading-1">Stats / By Numbers Bar</h3>
          <p class="text-xs text-heading-3 mt-0.5">Key metrics displayed directly beneath the hero section.</p>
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
  panel.innerHTML = `
    ${sectionBanner(TAB_META.services)}

    <div class="${cardCls}">
      <div class="${cardHeaderCls}">
        <h3 class="text-lg font-bold text-heading-1">Add New Service</h3>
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
        <h3 class="text-lg font-bold text-heading-1">All Services (${state.services.length})</h3>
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

  bindDeleteButtons();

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
        <h3 class="text-lg font-bold text-heading-1">Add New Project</h3>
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
            <label class="${labelCls}">Tech Tags (comma-separated)</label>
            <input name="tags" class="${inputCls}" placeholder="Astro, Supabase, Tailwind" />
          </div>
        </div>
        <div>
          <label class="${labelCls}">Description</label>
          <textarea name="description" rows="2" required class="${inputCls}" placeholder="Key outcomes, tech stack, and client impact..."></textarea>
        </div>
        <div class="grid sm:grid-cols-3 gap-4">
          <div>
            <label class="${labelCls}">Thumbnail Image URL</label>
            <div class="flex gap-2">
              <input name="image_url" value="/images/image1.webp" class="${inputCls}" />
              <label class="${btnSecondary} shrink-0">
                Upload <input type="file" accept="image/*" data-upload-target="image_url" data-upload-folder="projects" class="hidden" />
              </label>
            </div>
          </div>
          <div>
            <label class="${labelCls}">Live Demo URL</label>
            <input name="live_url" class="${inputCls}" placeholder="https://..." />
          </div>
          <div>
            <label class="${labelCls}">GitHub URL</label>
            <input name="github_url" class="${inputCls}" placeholder="https://github.com/..." />
          </div>
        </div>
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
              <div>
                <label class="${labelCls}">Live URL</label>
                <input name="live_url" value="${esc(p.live_url)}" class="${inputCls}" placeholder="https://..." />
              </div>
              <div>
                <label class="${labelCls}">GitHub URL</label>
                <input name="github_url" value="${esc(p.github_url)}" class="${inputCls}" placeholder="https://github.com/..." />
              </div>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-box-border">
              <div class="flex gap-4">
                <label class="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input type="checkbox" name="is_featured" ${p.is_featured ? "checked" : ""} class="accent-[#6027ff]" /> Featured
                </label>
                <label class="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input type="checkbox" name="is_active" ${p.is_active ? "checked" : ""} class="accent-[#6027ff]" /> Active
                </label>
              </div>
              <div class="flex gap-2">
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
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const form = e.target as HTMLFormElement;
    const fd = new FormData(form);
    const tags = String(fd.get("tags") || "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const { error } = await supabase.from("projects").insert({
      title: String(fd.get("title") || ""),
      category: String(fd.get("category") || "Web Application"),
      description: String(fd.get("description") || ""),
      image_url: String(fd.get("image_url") || "/images/image1.webp"),
      live_url: String(fd.get("live_url") || ""),
      github_url: String(fd.get("github_url") || ""),
      tags,
      is_featured: form.querySelector<HTMLInputElement>('input[name="is_featured"]')?.checked ?? true,
      sort_order: state.projects.length + 1,
    });
    if (error) return showToast(error.message, true);
    showToast("Project added!");
    await loadAllAdminData();
  });

  panel.querySelectorAll<HTMLFormElement>("[data-edit-project]").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const supabase = getSupabaseClient();
      if (!supabase) return;
      const fd = new FormData(form);
      const tags = String(fd.get("tags") || "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      const { error } = await supabase
        .from("projects")
        .update({
          title: String(fd.get("title") || ""),
          category: String(fd.get("category") || ""),
          description: String(fd.get("description") || ""),
          image_url: String(fd.get("image_url") || ""),
          live_url: String(fd.get("live_url") || ""),
          github_url: String(fd.get("github_url") || ""),
          tags,
          sort_order: Number(fd.get("sort_order") || 0),
          is_featured: form.querySelector<HTMLInputElement>('input[name="is_featured"]')?.checked ?? false,
          is_active: form.querySelector<HTMLInputElement>('input[name="is_active"]')?.checked ?? true,
        })
        .eq("id", form.dataset.editProject!);
      if (error) return showToast(error.message, true);
      showToast("Project updated!");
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
          ? `<p class="text-sm text-heading-3 py-6 text-center">No testimonials in Supabase yet. Add your first client review above!</p>`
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
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const fd = new FormData(e.target as HTMLFormElement);
    const { error } = await supabase.from("site_settings").upsert({
      ...state.settings,
      id: 1,
      nav_items: withRequiredNavItems(
        Array.isArray(state.settings.nav_items) ? state.settings.nav_items : []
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
  let socialLinks: SocialLink[] = Array.isArray(ft.social_links) ? structuredClone(ft.social_links) : [];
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
            ${["github", "linkedin", "twitter", "facebook"]
              .map((p) => `<option value="${p}" ${s.platform.toLowerCase() === p ? "selected" : ""}>${p.toUpperCase()}</option>`)
              .join("")}
          </select>
        </div>
        <div class="sm:col-span-6">
          <input data-social-idx="${idx}" data-social-field="url" value="${esc(s.url)}" placeholder="https://..." class="${inputCls}" />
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

      <div class="grid sm:grid-cols-3 gap-4">
        <div>
          <label class="${labelCls}">Copyright Text</label>
          <input name="copyright_text" value="${esc(ft.copyright_text)}" class="${inputCls}" />
        </div>
        <div>
          <label class="${labelCls}">Credits Text</label>
          <input name="credits_text" value="${esc(ft.credits_text)}" class="${inputCls}" />
        </div>
        <div>
          <label class="${labelCls}">Credits URL</label>
          <input name="credits_url" value="${esc(ft.credits_url)}" class="${inputCls}" />
        </div>
      </div>

      <div class="space-y-3 pt-2 border-t border-box-border">
        <div class="flex items-center justify-between">
          <label class="${labelCls} mb-0">Social Links</label>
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
    socialLinks.push({ platform: "github", url: "https://github.com/" });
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
      credits_text: String(fd.get("credits_text") || ""),
      credits_url: String(fd.get("credits_url") || ""),
      social_links: socialLinks.filter((s) => s.url.trim() !== ""),
      nav_groups: navGroups,
      updated_at: new Date().toISOString(),
    });
    if (error) return showToast(error.message, true);
    showToast("Footer section saved!");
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
      const { error } = await supabase.from(table).delete().eq("id", id);
      if (error) return showToast(error.message, true);
      showToast("Item deleted!");
      await loadAllAdminData();
    });
  });
}

function showAuthenticatedShell(email: string | undefined) {
  loginView.classList.add("hidden");
  loginView.classList.remove("flex");
  dashboardView.classList.remove("hidden");
  dashboardView.classList.add("flex");
  userEmailEl.textContent = email || "Admin";
}

function showLoginShell() {
  dashboardView.classList.add("hidden");
  dashboardView.classList.remove("flex");
  loginView.classList.remove("hidden");
  loginView.classList.add("flex");
}

async function bootstrapAdmin() {
  const { url, anonKey, configured } = getSupabaseConfig();
  if (!configured) {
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

  const { data } = await supabase.auth.getSession();
  if (data.session) {
    showAuthenticatedShell(data.session.user.email);
    await loadAllAdminData();
  } else {
    showLoginShell();
  }

  document.getElementById("admin-login-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const errEl = document.getElementById("admin-login-error")!;
    errEl.classList.add("hidden");
    const fd = new FormData(e.target as HTMLFormElement);
    const email = String(fd.get("email") || "");
    const password = String(fd.get("password") || "");
    const { data: authData, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      errEl.textContent = error.message;
      errEl.classList.remove("hidden");
      return;
    }
    showAuthenticatedShell(authData.user?.email);
    await loadAllAdminData();
  });

  logoutBtn.addEventListener("click", async () => {
    await supabase.auth.signOut();
    showLoginShell();
  });

  document.getElementById("admin-refresh-btn")?.addEventListener("click", async () => {
    await loadAllAdminData();
    showToast("Data synced from Supabase");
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
