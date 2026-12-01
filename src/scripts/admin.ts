import { getSupabaseClient, getSupabaseConfig } from "../lib/supabase";
import {
  DEFAULT_SITE_DATA,
  type AboutCardItem,
  type BrandItem,
  type FeatureItem,
  type LeadItem,
  type ProjectItem,
  type ServiceItem,
  type StatItem,
} from "../utils/data";

type TabId =
  | "overview"
  | "settings"
  | "hero"
  | "brands"
  | "services"
  | "projects"
  | "about"
  | "features"
  | "cta_footer";

let activeTab: TabId = "overview";
let state: {
  settings: typeof DEFAULT_SITE_DATA.settings;
  hero: typeof DEFAULT_SITE_DATA.hero;
  stats: StatItem[];
  brands: BrandItem[];
  services: ServiceItem[];
  projects: ProjectItem[];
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

function esc(val: unknown): string {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function showToast(message: string, isError = false) {
  toastEl.textContent = message;
  toastEl.classList.remove("hidden", "border-red-500", "text-red-500", "border-primary");
  if (isError) {
    toastEl.classList.add("border-red-500", "text-red-500");
  } else {
    toastEl.classList.add("border-primary");
  }
  setTimeout(() => {
    toastEl.classList.add("hidden");
  }, 3200);
}

const inputCls =
  "w-full px-3.5 py-2.5 rounded-xl border border-box-border bg-body text-heading-1 text-sm outline-none focus:border-primary";
const labelCls = "block text-xs font-semibold uppercase tracking-wide text-heading-3 mb-1.5";
const cardCls = "rounded-3xl border border-box-border bg-box-bg p-6 shadow-lg shadow-box-shadow space-y-5";
const btnPrimary =
  "px-5 py-2.5 rounded-full bg-primary text-white text-sm font-semibold hover:opacity-90 transition cursor-pointer";
const btnSecondary =
  "px-4 py-2 rounded-full border border-box-border bg-body text-heading-1 text-xs font-semibold hover:border-primary transition cursor-pointer";
const btnDanger =
  "px-3.5 py-1.5 rounded-full border border-red-500/40 text-red-500 text-xs font-semibold hover:bg-red-500/10 transition cursor-pointer";

async function uploadImageToStorage(file: File, folder: string): Promise<string | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  const ext = file.name.split(".").pop() || "png";
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage
    .from("site-assets")
    .upload(path, file, { upsert: true });
  if (error) {
    showToast(`Upload failed: ${error.message}`, true);
    return null;
  }
  const { data } = supabase.storage.from("site-assets").getPublicUrl(path);
  showToast("Image uploaded to Supabase Storage");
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
    supabase.from("about_section").select("*").eq("id", 1).maybeSingle(),
    supabase.from("about_cards").select("*").order("sort_order", { ascending: true }),
    supabase.from("features_section").select("*").eq("id", 1).maybeSingle(),
    supabase.from("feature_items").select("*").order("sort_order", { ascending: true }),
    supabase.from("cta_section").select("*").eq("id", 1).maybeSingle(),
    supabase.from("footer_section").select("*").eq("id", 1).maybeSingle(),
    supabase.from("leads").select("*").order("created_at", { ascending: false }),
  ]);

  state = {
    settings: settingsRes.data || DEFAULT_SITE_DATA.settings,
    hero: heroRes.data || DEFAULT_SITE_DATA.hero,
    stats: statsRes.data || [],
    brands: brandsRes.data || [],
    services: servicesRes.data || [],
    projects: projectsRes.data || [],
    about: aboutRes.data || DEFAULT_SITE_DATA.about,
    aboutCards: aboutCardsRes.data || [],
    features: featuresRes.data || DEFAULT_SITE_DATA.features,
    featureItems: featureItemsRes.data || [],
    cta: ctaRes.data || DEFAULT_SITE_DATA.cta,
    footer: footerRes.data || DEFAULT_SITE_DATA.footer,
    leads: (leadsRes.data as LeadItem[]) || [],
  };

  renderActiveTab();
}

function renderActiveTab() {
  document.querySelectorAll<HTMLButtonElement>(".admin-tab-btn").forEach((btn) => {
    const isThis = btn.dataset.tab === activeTab;
    btn.classList.toggle("bg-primary", isThis);
    btn.classList.toggle("text-white", isThis);
    btn.classList.toggle("text-heading-2", !isThis);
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
      const url = await uploadImageToStorage(file, folder);
      if (url) {
        const textInput = fileInput
          .closest("form, div")
          ?.parentElement?.querySelector<HTMLInputElement>(`input[name="${targetName}"]`);
        if (textInput) textInput.value = url;
      }
      fileInput.value = "";
    });
  });
}

function renderOverview() {
  const newLeadsCount = state.leads.filter((l) => l.status === "new").length;
  panel.innerHTML = `
    <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="${cardCls}">
        <p class="text-xs font-semibold uppercase text-heading-3">Services</p>
        <p class="text-3xl font-bold text-heading-1">${state.services.length}</p>
      </div>
      <div class="${cardCls}">
        <p class="text-xs font-semibold uppercase text-heading-3">Projects</p>
        <p class="text-3xl font-bold text-heading-1">${state.projects.length}</p>
      </div>
      <div class="${cardCls}">
        <p class="text-xs font-semibold uppercase text-heading-3">Brands</p>
        <p class="text-3xl font-bold text-heading-1">${state.brands.length}</p>
      </div>
      <div class="${cardCls}">
        <p class="text-xs font-semibold uppercase text-heading-3">New Leads</p>
        <p class="text-3xl font-bold text-primary">${newLeadsCount}</p>
      </div>
    </div>

    <div class="${cardCls}">
      <div class="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 class="text-xl font-bold text-heading-1">Incoming Leads & Inquiries</h2>
          <p class="text-sm text-heading-3">Submitted from your Hero email box and Contact modal.</p>
        </div>
        <button id="refresh-leads-btn" class="${btnSecondary}">Refresh</button>
      </div>
      ${
        state.leads.length === 0
          ? `<p class="text-sm text-heading-3 py-6">No leads submitted yet.</p>`
          : `<div class="overflow-x-auto">
              <table class="w-full text-left text-sm border-collapse">
                <thead>
                  <tr class="border-b border-box-border text-xs uppercase text-heading-3">
                    <th class="py-3 pr-4">Contact</th>
                    <th class="py-3 pr-4">Message</th>
                    <th class="py-3 pr-4">Source</th>
                    <th class="py-3 pr-4">Status</th>
                    <th class="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-box-border">
                  ${state.leads
                    .map(
                      (lead) => `
                    <tr>
                      <td class="py-3 pr-4">
                        <div class="font-semibold text-heading-1">${esc(lead.email)}</div>
                        ${lead.name ? `<div class="text-xs text-heading-3">${esc(lead.name)}</div>` : ""}
                        <div class="text-[11px] text-heading-3">${new Date(lead.created_at).toLocaleString()}</div>
                      </td>
                      <td class="py-3 pr-4 max-w-xs text-heading-3">${esc(lead.message || "—")}</td>
                      <td class="py-3 pr-4"><span class="px-2.5 py-1 rounded-full text-xs bg-body border border-box-border">${esc(lead.source)}</span></td>
                      <td class="py-3 pr-4">
                        <select data-lead-status="${lead.id}" class="px-2.5 py-1 rounded-lg border border-box-border bg-body text-xs font-semibold">
                          <option value="new" ${lead.status === "new" ? "selected" : ""}>New</option>
                          <option value="contacted" ${lead.status === "contacted" ? "selected" : ""}>Contacted</option>
                          <option value="archived" ${lead.status === "archived" ? "selected" : ""}>Archived</option>
                        </select>
                      </td>
                      <td class="py-3 text-right">
                        <button data-delete-lead="${lead.id}" class="${btnDanger}">Delete</button>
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

  document.getElementById("refresh-leads-btn")?.addEventListener("click", loadAllAdminData);

  panel.querySelectorAll<HTMLSelectElement>("[data-lead-status]").forEach((sel) => {
    sel.addEventListener("change", async () => {
      const supabase = getSupabaseClient();
      if (!supabase) return;
      const id = sel.dataset.leadStatus!;
      const { error } = await supabase.from("leads").update({ status: sel.value }).eq("id", id);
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
  panel.innerHTML = `
    <form id="settings-form" class="${cardCls}">
      <h2 class="text-xl font-bold text-heading-1">Site Settings, Logo & Navbar</h2>
      <div class="grid sm:grid-cols-2 gap-4">
        <div>
          <label class="${labelCls}">Brand Name</label>
          <input name="brand_name" value="${esc(s.brand_name)}" class="${inputCls}" required />
        </div>
        <div>
          <label class="${labelCls}">Site Title</label>
          <input name="site_title" value="${esc(s.site_title)}" class="${inputCls}" required />
        </div>
        <div>
          <label class="${labelCls}">Logo URL</label>
          <div class="flex gap-2">
            <input name="logo_url" value="${esc(s.logo_url)}" class="${inputCls}" required />
            <label class="${btnSecondary} shrink-0 flex items-center">
              Upload <input type="file" accept="image/*" data-upload-target="logo_url" data-upload-folder="branding" class="hidden" />
            </label>
          </div>
        </div>
        <div>
          <label class="${labelCls}">Contact Email</label>
          <input name="contact_email" value="${esc(s.contact_email)}" class="${inputCls}" />
        </div>
      </div>

      <div>
        <label class="${labelCls}">SEO Meta Description</label>
        <input name="meta_description" value="${esc(s.meta_description)}" class="${inputCls}" />
      </div>

      <div class="grid sm:grid-cols-2 gap-4">
        <div>
          <label class="${labelCls}">Navbar CTA Button Text</label>
          <input name="nav_cta_text" value="${esc(s.nav_cta_text)}" class="${inputCls}" />
        </div>
        <div>
          <label class="${labelCls}">Navbar CTA Link</label>
          <input name="nav_cta_href" value="${esc(s.nav_cta_href)}" class="${inputCls}" />
        </div>
      </div>

      <div>
        <label class="${labelCls}">Navbar Menu Links (JSON array of {text, href})</label>
        <textarea name="nav_items" rows="4" class="${inputCls} font-mono text-xs">${esc(JSON.stringify(s.nav_items, null, 2))}</textarea>
      </div>

      <h3 class="text-base font-bold text-heading-1 pt-2">Section Headings</h3>
      <div class="grid sm:grid-cols-2 gap-4">
        <div>
          <label class="${labelCls}">Brands Section Title</label>
          <input name="brands_title" value="${esc(s.brands_title)}" class="${inputCls}" />
        </div>
        <div>
          <label class="${labelCls}">Services Section Title</label>
          <input name="services_title" value="${esc(s.services_title)}" class="${inputCls}" />
        </div>
        <div class="sm:col-span-2">
          <label class="${labelCls}">Services Section Subtitle</label>
          <input name="services_subtitle" value="${esc(s.services_subtitle)}" class="${inputCls}" />
        </div>
        <div>
          <label class="${labelCls}">Projects Section Title</label>
          <input name="projects_title" value="${esc(s.projects_title)}" class="${inputCls}" />
        </div>
        <div>
          <label class="${labelCls}">Projects Section Subtitle</label>
          <input name="projects_subtitle" value="${esc(s.projects_subtitle)}" class="${inputCls}" />
        </div>
      </div>

      <button type="submit" class="${btnPrimary}">Save Site Settings</button>
    </form>
  `;

  bindImageUploaders();

  document.getElementById("settings-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const fd = new FormData(e.target as HTMLFormElement);
    let navItems = s.nav_items;
    try {
      navItems = JSON.parse(String(fd.get("nav_items") || "[]"));
    } catch {
      return showToast("Invalid JSON in Navbar Menu Links", true);
    }

    const payload = {
      id: 1,
      brand_name: String(fd.get("brand_name") || ""),
      site_title: String(fd.get("site_title") || ""),
      logo_url: String(fd.get("logo_url") || ""),
      contact_email: String(fd.get("contact_email") || ""),
      meta_description: String(fd.get("meta_description") || ""),
      nav_cta_text: String(fd.get("nav_cta_text") || ""),
      nav_cta_href: String(fd.get("nav_cta_href") || ""),
      nav_items: navItems,
      brands_title: String(fd.get("brands_title") || ""),
      services_title: String(fd.get("services_title") || ""),
      services_subtitle: String(fd.get("services_subtitle") || ""),
      projects_title: String(fd.get("projects_title") || ""),
      projects_subtitle: String(fd.get("projects_subtitle") || ""),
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
    <form id="hero-form" class="${cardCls}">
      <h2 class="text-xl font-bold text-heading-1">Hero Section</h2>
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
      <div class="grid sm:grid-cols-3 gap-4">
        <div>
          <label class="${labelCls}">Email Placeholder</label>
          <input name="email_placeholder" value="${esc(h.email_placeholder)}" class="${inputCls}" />
        </div>
        <div>
          <label class="${labelCls}">Button Text</label>
          <input name="cta_button_text" value="${esc(h.cta_button_text)}" class="${inputCls}" />
        </div>
        <div>
          <label class="${labelCls}">Hero Image URL</label>
          <div class="flex gap-2">
            <input name="hero_image_url" value="${esc(h.hero_image_url)}" class="${inputCls}" />
            <label class="${btnSecondary} shrink-0 flex items-center">
              Upload <input type="file" accept="image/*" data-upload-target="hero_image_url" data-upload-folder="hero" class="hidden" />
            </label>
          </div>
        </div>
      </div>
      <button type="submit" class="${btnPrimary}">Save Hero Section</button>
    </form>

    <div class="${cardCls}">
      <h2 class="text-xl font-bold text-heading-1">Stats / By Numbers</h2>
      <form id="add-stat-form" class="grid sm:grid-cols-4 gap-3 items-end">
        <div>
          <label class="${labelCls}">Value (e.g. 200+)</label>
          <input name="value" required class="${inputCls}" placeholder="50+" />
        </div>
        <div class="sm:col-span-2">
          <label class="${labelCls}">Label</label>
          <input name="label" required class="${inputCls}" placeholder="Completed Projects" />
        </div>
        <button type="submit" class="${btnPrimary}">Add Stat</button>
      </form>

      <div class="space-y-3 pt-2">
        ${state.stats
          .map(
            (st) => `
          <form data-edit-stat="${st.id}" class="grid sm:grid-cols-5 gap-3 items-center p-3 rounded-2xl bg-body border border-box-border">
            <input name="value" value="${esc(st.value)}" class="${inputCls}" />
            <input name="label" value="${esc(st.label)}" class="${inputCls} sm:col-span-2" />
            <input name="sort_order" type="number" value="${st.sort_order}" class="${inputCls}" />
            <div class="flex gap-2 justify-end">
              <button type="submit" class="${btnSecondary}">Save</button>
              <button type="button" data-delete-row="stats:${st.id}" class="${btnDanger}">Delete</button>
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
    <div class="${cardCls}">
      <h2 class="text-xl font-bold text-heading-1">Add Trusted Brand</h2>
      <form id="add-brand-form" class="grid sm:grid-cols-4 gap-3 items-end">
        <div>
          <label class="${labelCls}">Brand Name</label>
          <input name="name" required class="${inputCls}" placeholder="Acme Corp" />
        </div>
        <div>
          <label class="${labelCls}">Logo URL</label>
          <div class="flex gap-2">
            <input name="logo_url" required class="${inputCls}" placeholder="/logos/spotify.png" />
            <label class="${btnSecondary} shrink-0 flex items-center">
              Upload <input type="file" accept="image/*" data-upload-target="logo_url" data-upload-folder="brands" class="hidden" />
            </label>
          </div>
        </div>
        <div>
          <label class="${labelCls}">Website URL</label>
          <input name="website_url" value="#" class="${inputCls}" />
        </div>
        <button type="submit" class="${btnPrimary}">Add Brand</button>
      </form>
    </div>

    <div class="${cardCls}">
      <h2 class="text-xl font-bold text-heading-1">Manage Brands (${state.brands.length})</h2>
      <div class="space-y-3">
        ${state.brands
          .map(
            (b) => `
          <form data-edit-brand="${b.id}" class="grid sm:grid-cols-6 gap-3 items-center p-3 rounded-2xl bg-body border border-box-border">
            <input name="name" value="${esc(b.name)}" class="${inputCls}" />
            <input name="logo_url" value="${esc(b.logo_url)}" class="${inputCls} sm:col-span-2" />
            <input name="website_url" value="${esc(b.website_url)}" class="${inputCls}" />
            <input name="sort_order" type="number" value="${b.sort_order}" class="${inputCls}" />
            <div class="flex gap-2 justify-end">
              <button type="submit" class="${btnSecondary}">Save</button>
              <button type="button" data-delete-row="brands:${b.id}" class="${btnDanger}">Delete</button>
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
    const fd = new FormData(e.target as HTMLFormElement);
    const { error } = await supabase.from("brands").insert({
      name: String(fd.get("name") || ""),
      logo_url: String(fd.get("logo_url") || ""),
      website_url: String(fd.get("website_url") || "#"),
      sort_order: state.brands.length + 1,
    });
    if (error) return showToast(error.message, true);
    showToast("Brand added!");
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
        })
        .eq("id", form.dataset.editBrand!);
      if (error) return showToast(error.message, true);
      showToast("Brand updated!");
      await loadAllAdminData();
    });
  });
}

function renderServices() {
  panel.innerHTML = `
    <div class="${cardCls}">
      <h2 class="text-xl font-bold text-heading-1">Add New Service</h2>
      <form id="add-service-form" class="space-y-4">
        <div class="grid sm:grid-cols-2 gap-4">
          <div>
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
          <textarea name="description" rows="2" required class="${inputCls}"></textarea>
        </div>
        <div>
          <label class="${labelCls}">Icon SVG</label>
          <textarea name="icon_svg" rows="2" class="${inputCls} font-mono text-xs">${esc(DEFAULT_SITE_DATA.services[0].icon_svg)}</textarea>
        </div>
        <button type="submit" class="${btnPrimary}">Add Service</button>
      </form>
    </div>

    <div class="${cardCls}">
      <h2 class="text-xl font-bold text-heading-1">Manage Services (${state.services.length})</h2>
      <div class="space-y-4">
        ${state.services
          .map(
            (srv) => `
          <form data-edit-service="${srv.id}" class="p-4 rounded-2xl bg-body border border-box-border space-y-3">
            <div class="grid sm:grid-cols-3 gap-3">
              <input name="title" value="${esc(srv.title)}" class="${inputCls} sm:col-span-2" required />
              <input name="sort_order" type="number" value="${srv.sort_order}" class="${inputCls}" />
            </div>
            <textarea name="description" rows="2" class="${inputCls}" required>${esc(srv.description)}</textarea>
            <textarea name="icon_svg" rows="2" class="${inputCls} font-mono text-xs">${esc(srv.icon_svg)}</textarea>
            <div class="flex items-center justify-between">
              <label class="inline-flex items-center gap-2 text-xs font-semibold">
                <input type="checkbox" name="is_active" ${srv.is_active ? "checked" : ""} /> Active
              </label>
              <div class="flex gap-2">
                <button type="submit" class="${btnSecondary}">Save Changes</button>
                <button type="button" data-delete-row="services:${srv.id}" class="${btnDanger}">Delete</button>
              </div>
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
    <div class="${cardCls}">
      <h2 class="text-xl font-bold text-heading-1">Add New Project</h2>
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
          <textarea name="description" rows="2" required class="${inputCls}"></textarea>
        </div>
        <div class="grid sm:grid-cols-3 gap-4">
          <div>
            <label class="${labelCls}">Thumbnail Image URL</label>
            <div class="flex gap-2">
              <input name="image_url" value="/images/image1.webp" class="${inputCls}" />
              <label class="${btnSecondary} shrink-0 flex items-center">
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
            <input name="github_url" class="${inputCls}" placeholder="https://github.com/Jsomtech/..." />
          </div>
        </div>
        <div class="flex items-center gap-6">
          <label class="inline-flex items-center gap-2 text-xs font-semibold">
            <input type="checkbox" name="is_featured" checked /> Featured Badge
          </label>
          <button type="submit" class="${btnPrimary}">Add Project</button>
        </div>
      </form>
    </div>

    <div class="${cardCls}">
      <h2 class="text-xl font-bold text-heading-1">Manage Projects (${state.projects.length})</h2>
      <div class="space-y-4">
        ${state.projects
          .map(
            (p) => `
          <form data-edit-project="${p.id}" class="p-4 rounded-2xl bg-body border border-box-border space-y-3">
            <div class="grid sm:grid-cols-4 gap-3">
              <input name="title" value="${esc(p.title)}" class="${inputCls}" required />
              <input name="category" value="${esc(p.category)}" class="${inputCls}" required />
              <input name="tags" value="${esc((p.tags || []).join(", "))}" class="${inputCls}" placeholder="Tags..." />
              <input name="sort_order" type="number" value="${p.sort_order}" class="${inputCls}" />
            </div>
            <textarea name="description" rows="2" class="${inputCls}" required>${esc(p.description)}</textarea>
            <div class="grid sm:grid-cols-3 gap-3">
              <div class="flex gap-2">
                <input name="image_url" value="${esc(p.image_url)}" class="${inputCls}" />
                <label class="${btnSecondary} shrink-0 flex items-center">
                  Upload <input type="file" accept="image/*" data-upload-target="image_url" data-upload-folder="projects" class="hidden" />
                </label>
              </div>
              <input name="live_url" value="${esc(p.live_url)}" class="${inputCls}" placeholder="Live URL" />
              <input name="github_url" value="${esc(p.github_url)}" class="${inputCls}" placeholder="GitHub URL" />
            </div>
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div class="flex gap-4">
                <label class="inline-flex items-center gap-2 text-xs font-semibold">
                  <input type="checkbox" name="is_featured" ${p.is_featured ? "checked" : ""} /> Featured
                </label>
                <label class="inline-flex items-center gap-2 text-xs font-semibold">
                  <input type="checkbox" name="is_active" ${p.is_active ? "checked" : ""} /> Active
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

function renderAbout() {
  const a = state.about;
  panel.innerHTML = `
    <form id="about-form" class="${cardCls}">
      <h2 class="text-xl font-bold text-heading-1">About Us Section</h2>
      <div>
        <label class="${labelCls}">Title</label>
        <input name="title" value="${esc(a.title)}" class="${inputCls}" required />
      </div>
      <div>
        <label class="${labelCls}">Description</label>
        <textarea name="description" rows="3" class="${inputCls}" required>${esc(a.description)}</textarea>
      </div>
      <div>
        <label class="${labelCls}">Image URL</label>
        <div class="flex gap-2">
          <input name="image_url" value="${esc(a.image_url)}" class="${inputCls}" />
          <label class="${btnSecondary} shrink-0 flex items-center">
            Upload <input type="file" accept="image/*" data-upload-target="image_url" data-upload-folder="about" class="hidden" />
          </label>
        </div>
      </div>
      <button type="submit" class="${btnPrimary}">Save About Section</button>
    </form>

    <div class="${cardCls}">
      <h2 class="text-xl font-bold text-heading-1">About Cards (Mission, Vision, etc.)</h2>
      <form id="add-about-card-form" class="grid sm:grid-cols-3 gap-3 items-end">
        <div>
          <label class="${labelCls}">Title</label>
          <input name="title" required class="${inputCls}" placeholder="Values" />
        </div>
        <div>
          <label class="${labelCls}">Description</label>
          <input name="description" required class="${inputCls}" />
        </div>
        <button type="submit" class="${btnPrimary}">Add Card</button>
      </form>
      <div class="space-y-3 pt-2">
        ${state.aboutCards
          .map(
            (c) => `
          <form data-edit-about-card="${c.id}" class="p-3 rounded-2xl bg-body border border-box-border space-y-2">
            <div class="grid sm:grid-cols-3 gap-3">
              <input name="title" value="${esc(c.title)}" class="${inputCls}" required />
              <input name="description" value="${esc(c.description)}" class="${inputCls} sm:col-span-2" required />
            </div>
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
    <form id="features-form" class="${cardCls}">
      <h2 class="text-xl font-bold text-heading-1">Features Section</h2>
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
      <div>
        <label class="${labelCls}">Illustration Image URL</label>
        <div class="flex gap-2">
          <input name="image_url" value="${esc(f.image_url)}" class="${inputCls}" />
          <label class="${btnSecondary} shrink-0 flex items-center">
            Upload <input type="file" accept="image/*" data-upload-target="image_url" data-upload-folder="features" class="hidden" />
          </label>
        </div>
      </div>
      <button type="submit" class="${btnPrimary}">Save Features Section</button>
    </form>

    <div class="${cardCls}">
      <h2 class="text-xl font-bold text-heading-1">Feature Checklist Items</h2>
      <form id="add-feature-item-form" class="flex gap-3">
        <input name="text" required class="${inputCls}" placeholder="New feature bullet point..." />
        <button type="submit" class="${btnPrimary} shrink-0">Add Item</button>
      </form>
      <div class="space-y-3">
        ${state.featureItems
          .map(
            (item) => `
          <form data-edit-feature-item="${item.id}" class="flex flex-wrap sm:flex-nowrap gap-3 items-center p-3 rounded-2xl bg-body border border-box-border">
            <input name="text" value="${esc(item.text)}" class="${inputCls} flex-1" required />
            <input name="sort_order" type="number" value="${item.sort_order}" class="${inputCls} w-20" />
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
  panel.innerHTML = `
    <form id="cta-form" class="${cardCls}">
      <h2 class="text-xl font-bold text-heading-1">Call To Action (CTA) Section</h2>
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
          <label class="${labelCls}">Button Link (#contact opens modal)</label>
          <input name="button_link" value="${esc(c.button_link)}" class="${inputCls}" />
        </div>
      </div>
      <button type="submit" class="${btnPrimary}">Save CTA Section</button>
    </form>

    <form id="footer-form" class="${cardCls}">
      <h2 class="text-xl font-bold text-heading-1">Footer Section</h2>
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
      <div>
        <label class="${labelCls}">Social Links (JSON)</label>
        <textarea name="social_links" rows="4" class="${inputCls} font-mono text-xs">${esc(JSON.stringify(ft.social_links, null, 2))}</textarea>
      </div>
      <div>
        <label class="${labelCls}">Footer Navigation Groups (JSON)</label>
        <textarea name="nav_groups" rows="8" class="${inputCls} font-mono text-xs">${esc(JSON.stringify(ft.nav_groups, null, 2))}</textarea>
      </div>
      <button type="submit" class="${btnPrimary}">Save Footer Section</button>
    </form>
  `;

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
    let socialLinks = ft.social_links;
    let navGroups = ft.nav_groups;
    try {
      socialLinks = JSON.parse(String(fd.get("social_links") || "[]"));
      navGroups = JSON.parse(String(fd.get("nav_groups") || "[]"));
    } catch {
      return showToast("Invalid JSON in Footer Links", true);
    }

    const { error } = await supabase.from("footer_section").upsert({
      id: 1,
      description: String(fd.get("description") || ""),
      copyright_text: String(fd.get("copyright_text") || ""),
      credits_text: String(fd.get("credits_text") || ""),
      credits_url: String(fd.get("credits_url") || ""),
      social_links: socialLinks,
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

async function bootstrapAdmin() {
  const { configured } = getSupabaseConfig();
  if (!configured) {
    setupView.classList.remove("hidden");
    return;
  }

  const supabase = getSupabaseClient();
  if (!supabase) return;

  const { data } = await supabase.auth.getSession();
  if (data.session) {
    loginView.classList.add("hidden");
    dashboardView.classList.remove("hidden");
    logoutBtn.classList.remove("hidden");
    await loadAllAdminData();
  } else {
    dashboardView.classList.add("hidden");
    logoutBtn.classList.add("hidden");
    loginView.classList.remove("hidden");
  }

  document.getElementById("admin-login-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const errEl = document.getElementById("admin-login-error")!;
    errEl.classList.add("hidden");
    const fd = new FormData(e.target as HTMLFormElement);
    const email = String(fd.get("email") || "");
    const password = String(fd.get("password") || "");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      errEl.textContent = error.message;
      errEl.classList.remove("hidden");
      return;
    }
    loginView.classList.add("hidden");
    dashboardView.classList.remove("hidden");
    logoutBtn.classList.remove("hidden");
    await loadAllAdminData();
  });

  logoutBtn.addEventListener("click", async () => {
    await supabase.auth.signOut();
    dashboardView.classList.add("hidden");
    logoutBtn.classList.add("hidden");
    loginView.classList.remove("hidden");
  });

  document.querySelectorAll<HTMLButtonElement>(".admin-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeTab = (btn.dataset.tab as TabId) || "overview";
      renderActiveTab();
    });
  });
}

bootstrapAdmin();
