import { deliverVisitorInquiry } from "../lib/email";
import {
  fetchFullSiteDataRest,
  isSupabaseRestConfigured,
} from "../lib/supabase-rest";
import {
  buildWhatsAppUrl,
  DEFAULT_BEHANCE_URL,
  DEFAULT_CONTACT_EMAIL,
  getServicePillars,
  hashSiteData,
  resolvePillarIconSvg,
  type FullSiteData,
} from "../utils/data";
import { resolveHighlightLink } from "../utils/highlights";
import { getArticleReadHref } from "../utils/articles";
import { renderServicePillar3DHtml } from "../utils/isometric-services-3d";
import {
  getMegaMenuCards,
  getMegaMenuColumns,
  getNavSubIconSvg,
  withRequiredNavItems,
} from "../utils/nav";
import { projectToProductItem, slugifyProductName } from "../utils/product-tours";
import { drawAllHubConnectors, renderSystemsHubHtml } from "../utils/systems-hub";
import { resolveSiteHref } from "../utils/routes";
import { refreshImageAnimations } from "./animations";

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function setText(selector: string, value: string | undefined) {
  if (!value) return;
  document.querySelectorAll(selector).forEach((el) => {
    if (el.textContent !== value) el.textContent = value;
  });
}

function setSrc(selector: string, value: string | undefined) {
  if (!value) return;
  document.querySelectorAll<HTMLImageElement>(selector).forEach((el) => {
    if (el.getAttribute("src") !== value) el.src = value;
  });
}

const socialIcons: Record<string, string> = {
  behance: `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" class="w-5 h-5" viewBox="0 0 24 24"><path d="M8.84 10.89c1.25-.45 1.91-1.36 1.91-2.66 0-2.16-1.62-3.23-4.24-3.23H1v14h5.72c2.87 0 4.65-1.38 4.65-3.85 0-1.91-.95-3.09-2.53-3.26zM3.8 7.36h2.25c1.19 0 1.88.45 1.88 1.38 0 .97-.7 1.44-1.9 1.44H3.8V7.36zm2.46 9.28H3.8v-3.17h2.46c1.38 0 2.15.55 2.15 1.61 0 1.09-.77 1.56-2.15 1.56zM15.16 6.27h5.34V7.9h-5.34V6.27zm2.72 2.47c-3.06 0-5.13 2.13-5.13 5.26 0 3.21 2.02 5.23 5.25 5.23 2.38 0 4.13-1.08 4.78-3.08h-2.54c-.34.72-1.09 1.13-2.15 1.13-1.56 0-2.58-.86-2.72-2.46h7.56c.05-.34.08-.77.08-1.15 0-3.04-1.96-4.93-5.13-4.93zm-2.49 4.21c.19-1.33 1.1-2.21 2.45-2.21 1.34 0 2.26.86 2.39 2.21h-4.84z"/></svg>`,
  facebook: `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="w-5 h-5" viewBox="0 0 16 16"><path d="M16 8.049c0-4.446-3.582-8.05-8-8.05C3.58 0-.002 3.603-.002 8.05c0 4.017 2.926 7.347 6.75 7.951v-5.625h-2.03V8.05H6.75V6.275c0-2.017 1.195-3.131 3.022-3.131.876 0 1.791.157 1.791.157v1.98h-1.009c-.993 0-1.303.621-1.303 1.258v1.51h2.218l-.354 2.326H9.25V16c3.824-.604 6.75-3.934 6.75-7.951z"/></svg>`,
  linkedin: `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="w-5 h-5" viewBox="0 0 16 16"><path d="M0 1.146C0 .513.526 0 1.175 0h13.65C15.474 0 16 .513 16 1.146v13.708c0 .633-.526 1.146-1.175 1.146H1.175C.526 16 0 15.487 0 14.854V1.146zm4.943 12.248V6.169H2.542v7.225h2.401zm-1.2-8.212c.837 0 1.358-.554 1.358-1.248-.015-.709-.52-1.248-1.342-1.248-.822 0-1.359.54-1.359 1.248 0 .694.521 1.248 1.327 1.248h.016zm4.908 8.212V9.359c0-.216.016-.432.08-.586.173-.431.568-.878 1.232-.878.869 0 1.216.662 1.216 1.634v3.865h2.401V9.25c0-2.22-1.184-3.252-2.764-3.252-1.274 0-1.845.7-2.165 1.193v.025h-.016a5.54 5.54 0 0 1 .016-.025V6.169h-2.4c.03.678 0 7.225 0 7.225h2.4z"/></svg>`,
  twitter: `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="w-5 h-5" viewBox="0 0 16 16"><path d="M5.026 15c6.038 0 9.341-5.003 9.341-9.334 0-.14 0-.282-.006-.422A6.685 6.685 0 0 0 16 3.542a6.658 6.658 0 0 1-1.889.518 3.301 3.301 0 0 0 1.447-1.817 6.533 6.533 0 0 1-2.087.793A3.286 3.286 0 0 0 7.875 6.03a9.325 9.325 0 0 1-6.767-3.429 3.289 3.289 0 0 0 1.018 4.382A3.323 3.323 0 0 1 .64 6.575v.045a3.288 3.288 0 0 0 2.632 3.218 3.203 3.203 0 0 1-.865.115 3.23 3.23 0 0 1-.614-.057 3.283 3.283 0 0 0 3.067 2.277A6.588 6.588 0 0 1 .78 13.58a6.32 6.32 0 0 1-.78-.045A9.344 9.344 0 0 0 5.026 15z"/></svg>`,
  instagram: `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="w-5 h-5" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>`,
  whatsapp: `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="w-5 h-5" viewBox="0 0 24 24"><path d="M12.031 2C6.508 2 2.023 6.485 2.023 12.007c0 1.766.461 3.49 1.337 5.012L2 22l5.125-1.344a9.97 9.97 0 004.906 1.292h.004c5.522 0 10.007-4.485 10.007-10.007 0-2.674-1.041-5.188-2.932-7.079A9.944 9.944 0 0012.031 2zm5.822 14.129c-.246.693-1.434 1.326-1.997 1.41-.51.076-1.155.108-1.864-.117-.43-.136-.982-.319-1.69-.624-2.976-1.284-4.918-4.279-5.067-4.478-.148-.199-1.21-1.61-1.21-3.071 0-1.461.765-2.18 1.037-2.478.272-.298.593-.373.791-.373.198 0 .395.002.568.01.182.009.426-.069.667.509.247.594.84 2.053.914 2.201.074.149.123.322.025.52-.099.198-.148.322-.296.495-.149.174-.313.388-.446.52-.148.148-.303.309-.13.606.173.297.768 1.267 1.649 2.052 1.133 1.01 2.088 1.323 2.385 1.472.297.148.47.123.643-.075.173-.198.742-.866.939-1.163.198-.297.396-.248.668-.149.272.099 1.73.816 2.027.965.297.148.494.222.569.346.074.124.074.718-.172 1.411z"/></svg>`,
};

function isActiveAdminBrowser(): boolean {
  try {
    if (sessionStorage.getItem("jsom_admin_unlocked") === "1") return true;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i) || "";
      if (/^sb-.*-auth-token$/i.test(k)) {
        const raw = localStorage.getItem(k) || "";
        if (raw.includes("access_token")) return true;
      }
    }
  } catch {}
  return false;
}

function applyMaintenanceMode(settings: FullSiteData["settings"]) {
  const overlay = document.getElementById("jsom-maintenance-overlay");
  const adminBar = document.getElementById("jsom-maintenance-admin-bar");
  if (!overlay) return;

  const isMaint = Boolean(settings.maintenance_mode);
  const title = (settings.maintenance_title || "").trim() || "We're Upgrading Our Website";
  const msg =
    (settings.maintenance_message || "").trim() ||
    "Jsomtech is currently undergoing scheduled maintenance and updates. We'll be back online shortly.";
  const eta = (settings.maintenance_eta || "").trim() || "Back online shortly";
  const email = (settings.contact_email || "").trim() || DEFAULT_CONTACT_EMAIL;
  const waUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    `Hello ${settings.brand_name}! I saw your site is under maintenance and wanted to get in touch.`
  );

  setText("[data-maint-title]", title);
  setText("[data-maint-message]", msg);
  setText("[data-maint-eta]", eta);
  const waEl = overlay.querySelector<HTMLAnchorElement>("[data-maint-wa]");
  if (waEl) {
    if (waUrl) {
      waEl.href = waUrl;
      waEl.classList.remove("hidden");
      waEl.classList.add("inline-flex");
    } else {
      waEl.classList.add("hidden");
      waEl.classList.remove("inline-flex");
    }
  }
  const emailEl = overlay.querySelector<HTMLAnchorElement>("[data-maint-email]");
  if (emailEl) emailEl.href = `mailto:${email}`;

  if (!isMaint) {
    overlay.classList.add("hidden");
    overlay.classList.remove("flex");
    if (adminBar) {
      adminBar.classList.add("hidden");
      adminBar.classList.remove("flex");
    }
    document.body.classList.remove("!overflow-hidden");
    return;
  }

  if (isActiveAdminBrowser()) {
    overlay.classList.add("hidden");
    overlay.classList.remove("flex");
    if (adminBar) {
      adminBar.classList.remove("hidden");
      adminBar.classList.add("flex");
    }
    document.body.classList.remove("!overflow-hidden");
  } else {
    overlay.classList.remove("hidden");
    overlay.classList.add("flex");
    if (adminBar) {
      adminBar.classList.add("hidden");
      adminBar.classList.remove("flex");
    }
    document.body.classList.add("!overflow-hidden");
    document.title = `${settings.brand_name} - Scheduled Maintenance`;
  }
}

function applyLiveData(data: FullSiteData) {
  const {
    settings,
    hero,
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
    about,
    aboutCards,
    features,
    featureItems,
    cta,
    footer,
  } = data;

  document.title = `${settings.brand_name} - ${settings.site_title}`;
  applyMaintenanceMode(settings);
  setText("[data-site-brand-name]", settings.brand_name);
  setSrc("[data-site-logo]", settings.logo_url);

  const liveContactEmail = (settings.contact_email || "").trim() || DEFAULT_CONTACT_EMAIL;
  const liveBehanceUrl = (settings.behance_url || DEFAULT_BEHANCE_URL).trim();
  document.querySelectorAll<HTMLAnchorElement>("[data-site-behance-link]").forEach((el) => {
    if (liveBehanceUrl) el.href = liveBehanceUrl;
  });
  setText("[data-site-contact-email]", liveContactEmail);
  document.querySelectorAll<HTMLAnchorElement>("[data-site-contact-email-link]").forEach((el) => {
    el.href = `mailto:${liveContactEmail}`;
  });
  document.querySelectorAll<HTMLElement>("[data-contact-email]").forEach((el) => {
    el.setAttribute("data-contact-email", liveContactEmail);
  });

  const liveWaNumber = (settings.whatsapp_number || "").trim();
  const liveWaUrl = buildWhatsAppUrl(liveWaNumber, settings.whatsapp_message);
  setText("[data-site-whatsapp-number]", liveWaNumber);
  document.querySelectorAll<HTMLElement>("[data-whatsapp-number]").forEach((el) => {
    el.setAttribute("data-whatsapp-number", liveWaNumber);
  });
  document.querySelectorAll<HTMLAnchorElement>("[data-whatsapp-link]").forEach((el) => {
    if (liveWaUrl) {
      el.href = liveWaUrl;
      el.classList.remove("hidden");
      el.classList.add("inline-flex");
    } else {
      el.classList.add("hidden");
      el.classList.remove("inline-flex");
    }
  });
  document.querySelectorAll<HTMLElement>("[data-modal-whatsapp-btn]").forEach((el) => {
    if (liveWaUrl) {
      el.classList.remove("hidden");
      el.classList.add("inline-flex");
    } else {
      el.classList.add("hidden");
      el.classList.remove("inline-flex");
    }
  });
  document.querySelectorAll<HTMLAnchorElement>("[data-whatsapp-topic]").forEach((el) => {
    const topicMsg = el.getAttribute("data-whatsapp-topic") || settings.whatsapp_message;
    const topicUrl = buildWhatsAppUrl(liveWaNumber, topicMsg);
    if (topicUrl) {
      el.href = topicUrl;
      el.classList.remove("hidden");
    } else {
      el.classList.add("hidden");
    }
  });

  const talkSwitcher = document.querySelector<HTMLElement>("[data-talk-switcher]");
  if (talkSwitcher) {
    talkSwitcher.setAttribute("data-wa-url", liveWaUrl || "");
    talkSwitcher.setAttribute("data-wa-number", liveWaNumber || "");
    talkSwitcher.setAttribute("data-email", liveContactEmail);
    if (settings.phone_number) {
      talkSwitcher.setAttribute("data-phone", settings.phone_number);
      talkSwitcher.setAttribute(
        "data-phone-href",
        `tel:${settings.phone_number.replace(/[^\d+]/g, "")}`
      );
    }
    if (settings.office_location) {
      talkSwitcher.setAttribute("data-office", settings.office_location);
    }
    if (settings.working_hours) {
      talkSwitcher.setAttribute("data-hours", settings.working_hours);
    }
  }

  setText("[data-blog-title]", settings.blog_title);
  setText("[data-blog-subtitle]", settings.blog_subtitle);
  const blogLayout = document.querySelector("[data-blog-layout]");
  if (blogLayout && Array.isArray(articles) && articles.length > 0) {
    const featured = articles.find((a) => a.is_featured) || articles[0];
    const sideArts = articles.filter((a) => a.id !== featured.id).slice(0, 3);
    blogLayout.innerHTML = `
      <a
        href="${escapeHtml(getArticleReadHref(featured))}"
        class="lg:col-span-6 rounded-3xl border border-box-border bg-box-bg shadow-lg shadow-box-shadow overflow-hidden flex flex-col group hover:-translate-y-1 hover:border-primary/40 transition duration-300"
      >
        <div class="relative aspect-[16/10] bg-[#130c2d] overflow-hidden">
          <img src="${escapeHtml(featured.cover_image_url || "/images/image1.webp")}" alt="${escapeHtml(featured.title)}" width="760" height="475" loading="lazy" decoding="async" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
          <span class="absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-primary text-white shadow-sm">Featured</span>
        </div>
        <div class="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-4">
          <div class="space-y-3">
            <div class="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider">
              <span class="text-primary">${escapeHtml(featured.category)}</span>
              <span class="text-heading-3">${escapeHtml(featured.language || "ENGLISH")}</span>
            </div>
            <h3 class="text-xl sm:text-2xl font-bold text-heading-1 group-hover:text-primary transition">${escapeHtml(featured.title)}</h3>
            <p class="text-sm text-heading-3 leading-relaxed line-clamp-3">${escapeHtml(featured.excerpt)}</p>
          </div>
          <div class="pt-4 border-t border-box-border flex items-center justify-between text-xs font-medium text-heading-3">
            <span>${escapeHtml(featured.published_at)} &middot; ${escapeHtml(featured.read_time)}</span>
            <span class="text-primary font-semibold inline-flex items-center gap-1">Read article &rarr;</span>
          </div>
        </div>
      </a>
      <div class="lg:col-span-6 flex flex-col gap-4 justify-between">
        ${sideArts
          .map(
            (art) => `
          <a
            href="${escapeHtml(getArticleReadHref(art))}"
            class="flex-1 rounded-2xl border border-box-border bg-box-bg shadow-sm shadow-box-shadow overflow-hidden grid sm:grid-cols-12 group hover:-translate-y-0.5 hover:border-primary/40 transition duration-300"
          >
            <div class="sm:col-span-4 bg-[#130c2d] relative min-h-[140px] sm:min-h-0 overflow-hidden">
              <img src="${escapeHtml(art.cover_image_url || "/images/image1.webp")}" alt="${escapeHtml(art.title)}" width="320" height="220" loading="lazy" decoding="async" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
            </div>
            <div class="sm:col-span-8 p-4 sm:p-5 flex flex-col justify-between gap-2">
              <div class="space-y-1.5">
                <div class="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider">
                  <span class="text-primary">${escapeHtml(art.category)}</span>
                  <span class="text-heading-3">${escapeHtml(art.language || "ENGLISH")}</span>
                </div>
                <h3 class="text-base sm:text-lg font-bold text-heading-1 group-hover:text-primary transition line-clamp-2">${escapeHtml(art.title)}</h3>
              </div>
              <div class="text-xs text-heading-3 font-medium">${escapeHtml(art.published_at)} &middot; ${escapeHtml(art.read_time)}</div>
            </div>
          </a>`
          )
          .join("")}
      </div>
    `;
  }

  const navList = document.querySelector("[data-site-nav-list]");
  if (navList && Array.isArray(settings.nav_items)) {
    const navItemsLive = withRequiredNavItems(settings.nav_items, {
      products,
      services,
      showPricing: Boolean(settings.show_pricing),
    });
    navList.innerHTML = navItemsLive
      .map((item) => {
        const hasChildren = Array.isArray(item.children) && item.children.length > 0;
        if (!hasChildren) {
          return `<li class="lg:py-2"><a href="${escapeHtml(resolveSiteHref(item.href))}" class="nav-link-underline duration-300 font-medium ease-linear hover:text-primary py-2 inline-block whitespace-nowrap">${escapeHtml(item.text)}</a></li>`;
        }
        const columns = getMegaMenuColumns(item);
        const cards = getMegaMenuCards(item, liveBehanceUrl);
        const colGridCls =
          columns.length >= 3 ? "sm:grid-cols-3" : columns.length === 2 ? "sm:grid-cols-2" : "grid-cols-1";

        const colsHtml = columns
          .map(
            (col) => `
          <div class="space-y-3">
            <div class="text-[11px] font-bold uppercase tracking-widest text-heading-3/80 px-2">${escapeHtml(col.heading)}</div>
            <ul class="space-y-1">
              ${col.items
                .map(
                  (sub) => `
                <li>
                  <a href="${escapeHtml(resolveSiteHref(sub.href))}" class="group/sub flex items-start gap-2.5 px-2 py-2 rounded-xl hover:bg-primary/10 transition duration-200">
                    <span class="mt-0.5 text-heading-3 group-hover/sub:text-primary transition">${getNavSubIconSvg(sub.icon)}</span>
                    <span class="min-w-0 flex-1">
                      <span class="block text-sm font-semibold text-heading-1 group-hover/sub:text-primary transition">${escapeHtml(sub.text)}</span>
                      ${sub.description ? `<span class="block text-xs text-heading-3 mt-0.5 line-clamp-1">${escapeHtml(sub.description)}</span>` : ""}
                    </span>
                  </a>
                </li>`
                )
                .join("")}
            </ul>
          </div>`
          )
          .join("");

        const cardsHtml = cards
          .map(
            (card) => `
          <a href="${escapeHtml(card.external ? card.href : resolveSiteHref(card.href))}" ${card.external ? 'target="_blank" rel="noopener noreferrer"' : ""} class="group/card rounded-2xl border border-box-border bg-body/65 hover:border-primary/40 hover:bg-primary/5 p-4 flex items-center justify-between gap-4 transition duration-200">
            <div class="min-w-0">
              <div class="text-sm font-bold text-heading-1 group-hover/card:text-primary transition inline-flex items-center gap-1.5">
                <span>${escapeHtml(card.title)}</span><span aria-hidden="true" class="text-primary">&rarr;</span>
              </div>
              <p class="text-xs text-heading-3 mt-1">${escapeHtml(card.subtitle)}</p>
            </div>
            <span class="text-primary font-bold text-lg shrink-0">&rarr;</span>
          </a>`
          )
          .join("");

        return `
        <li class="lg:static relative group lg:py-2" data-nav-dropdown>
          <div class="flex items-center justify-between gap-1">
            <a href="${escapeHtml(resolveSiteHref(item.href))}" class="relative duration-300 font-medium ease-linear group-hover:text-primary hover:text-primary py-2 inline-flex items-center gap-1 whitespace-nowrap">
              <span>${escapeHtml(item.text)}</span>
              <span aria-hidden="true" class="hidden lg:block absolute left-1/2 -translate-x-1/2 -bottom-0.5 w-4 h-0.5 rounded-full bg-primary opacity-0 scale-x-0 group-hover:opacity-100 group-hover:scale-x-100 transition duration-200"></span>
            </a>
            <button type="button" data-dropdown-toggle aria-expanded="false" aria-label="Toggle ${escapeHtml(item.text)} submenu" class="p-1.5 -ml-0.5 rounded-lg text-heading-3 group-hover:text-primary hover:text-primary transition cursor-pointer inline-flex items-center">
              <svg data-dropdown-chevron aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.2" stroke="currentColor" class="w-3.5 h-3.5 transition-transform duration-200 lg:group-hover:rotate-180"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" /></svg>
            </button>
          </div>
          <div data-dropdown-panel class="hidden lg:block lg:absolute lg:inset-x-0 lg:top-full lg:pt-3 lg:z-50 lg:opacity-0 lg:invisible lg:translate-y-2 lg:pointer-events-none lg:group-hover:opacity-100 lg:group-hover:visible lg:group-hover:translate-y-0 lg:group-hover:pointer-events-auto lg:group-focus-within:opacity-100 lg:group-focus-within:visible lg:group-focus-within:translate-y-0 lg:group-focus-within:pointer-events-auto transition-all duration-200 ease-out">
            <div class="rounded-3xl bg-box-bg/98 backdrop-blur-xl border border-box-border shadow-2xl shadow-box-shadow p-4 lg:p-8 whitespace-normal">
              <div class="grid lg:grid-cols-12 gap-6 lg:gap-8 items-start">
                <div class="lg:col-span-8 grid gap-6 ${colGridCls}">${colsHtml}</div>
                <div class="hidden lg:flex lg:col-span-4 flex-col gap-3">${cardsHtml}</div>
              </div>
            </div>
          </div>
        </li>`;
      })
      .join("");
  }
  const navCta = document.querySelector<HTMLAnchorElement>("[data-nav-cta]");
  if (navCta) navCta.href = resolveSiteHref(settings.nav_cta_href);
  setText("[data-nav-cta-text]", settings.nav_cta_text);

  setText("[data-hero-prefix]", hero.headline_prefix);
  setText("[data-hero-highlight]", hero.headline_highlight);
  setText("[data-hero-suffix]", hero.headline_suffix);
  setText("[data-hero-description]", hero.description);
  setText("[data-hero-cta-text]", hero.cta_button_text);
  setSrc("[data-hero-image]", hero.hero_image_url);
  const emailInput = document.querySelector<HTMLInputElement>("[data-hero-email-input]");
  if (emailInput) emailInput.placeholder = hero.email_placeholder;

  const statsGrid = document.querySelector<HTMLElement>("[data-stats-grid]");
  if (statsGrid && stats.length > 0) {
    statsGrid.dataset.countersAnimated = "false";
    statsGrid.innerHTML = stats
      .map(
        (s) =>
          `<div class="text-center"><p class="font-semibold text-xl sm:text-2xl md:text-4xl text-heading-1">${escapeHtml(s.value)}</p><p class="mt-2 text-heading-3">${escapeHtml(s.label)}</p></div>`
      )
      .join("");
  }

  const figuresBento = document.querySelector<HTMLElement>("[data-figures-bento]");
  if (figuresBento && stats.length > 0) {
    const bentoStats = [
      stats[1] || stats[0],
      stats[2] || stats[1] || stats[0],
      stats[0],
      stats[3] || stats[stats.length - 1],
    ];
    bentoStats.forEach((st, idx) => {
      if (!st) return;
      const valEl = figuresBento.querySelector<HTMLElement>(`[data-figure-value="${idx}"]`);
      const lblEl = figuresBento.querySelector<HTMLElement>(`[data-figure-label="${idx}"]`);
      if (valEl) valEl.textContent = st.value;
      if (lblEl) lblEl.textContent = st.label;
    });
  }

  setText("[data-brands-title]", settings.brands_title);
  const brandsList = document.querySelector("[data-brands-list]");
  if (brandsList && brands.length > 0) {
    brandsList.innerHTML = brands
      .map(
        (b, idx) =>
          `<a href="${escapeHtml(b.website_url || "#")}" aria-label="${escapeHtml(b.name)}" ${b.website_url?.startsWith("http") ? 'target="_blank" rel="noopener noreferrer"' : ""} data-animate-image data-animate-delay="${idx * 60}" class="img-reveal p-4 sm:p-5 rounded-xl bg-box-bg border border-box-border group shadow-sm shadow-box-shadow hover:-translate-y-1 transition duration-300"><img src="${escapeHtml(b.logo_url)}" width="160" height="160" loading="lazy" decoding="async" alt="${escapeHtml(b.name)}" class="h-7 sm:h-10 w-auto ease-linear duration-300 grayscale group-hover:!grayscale-0 group-hover:scale-105" /></a>`
      )
      .join("");
  }

  setText("[data-clients-title]", settings.brands_title);
  const clientsMarquee = document.querySelector("[data-clients-marquee]");
  if (clientsMarquee && brands.length > 0) {
    const marqueeBrands = [...brands, ...brands];
    clientsMarquee.innerHTML = marqueeBrands
      .map(
        (b) =>
          `<a href="${escapeHtml(b.website_url || "#")}" aria-label="${escapeHtml(b.name)}" class="flex h-20 w-44 shrink-0 items-center justify-center rounded-2xl border border-box-border bg-body/60 px-5 hover:-translate-y-1 hover:border-primary/50 transition duration-300"><img src="${escapeHtml(b.logo_url)}" width="160" height="60" loading="lazy" decoding="async" alt="${escapeHtml(b.name)}" class="max-h-10 w-auto max-w-full object-contain transition duration-300 hover:scale-105" /></a>`
      )
      .join("");
  }
  const clientsList = document.querySelector("[data-clients-list]");
  if (clientsList && brands.length > 0) {
    clientsList.innerHTML = brands
      .map(
        (b, idx) =>
          `<a href="${escapeHtml(b.website_url || "#")}" aria-label="${escapeHtml(b.name)}" data-animate-image data-animate-delay="${idx * 60}" class="img-reveal flex min-h-[5.5rem] items-center justify-center rounded-2xl border border-box-border bg-body/60 p-4 shadow-sm shadow-box-shadow hover:-translate-y-1 hover:border-primary/50 transition duration-300"><img src="${escapeHtml(b.logo_url)}" width="160" height="60" loading="lazy" decoding="async" alt="${escapeHtml(b.name)}" class="max-h-12 w-auto max-w-full object-contain ease-linear duration-300" /></a>`
      )
      .join("");
  }

  setText("[data-services-title]", settings.services_title);
  setText("[data-services-subtitle]", settings.services_subtitle);
  const servicePillarsEl = document.querySelector<HTMLElement>("[data-service-pillars]");
  if (servicePillarsEl) {
    const livePillars = getServicePillars(settings);
    servicePillarsEl.className = `grid gap-6 ${
      livePillars.length === 2
        ? "md:grid-cols-2"
        : livePillars.length >= 4
          ? "md:grid-cols-2 lg:grid-cols-4"
          : "md:grid-cols-3"
    }`;
    servicePillarsEl.innerHTML = livePillars
      .map(
        (pillar) => `
      <div class="rounded-3xl border border-box-border bg-box-bg shadow-sm overflow-hidden flex flex-col justify-between group hover:-translate-y-1 hover:border-heading-1/30 transition duration-300">
        <div>
          ${
            pillar.image_url
              ? `<div class="h-48 bg-[#130c2d] border-b border-box-border overflow-hidden relative"><img src="${escapeHtml(pillar.image_url)}" alt="${escapeHtml(pillar.title)}" width="480" height="240" loading="lazy" decoding="async" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" /></div>`
              : `<div class="h-48 bg-[#eef0f4] dark:bg-[#130c2d] border-b border-box-border flex items-center justify-center p-3 relative overflow-hidden"><div class="w-full relative z-10 group-hover:scale-105 transition duration-500">${renderServicePillar3DHtml(pillar.icon)}</div></div>`
          }
          <div class="p-6 space-y-4">
            <div>
              <div class="w-9 h-9 rounded-xl bg-[#eef0f4] dark:bg-white/10 text-heading-1 flex items-center justify-center mb-3" aria-hidden="true">${resolvePillarIconSvg(pillar.icon)}</div>
              <h3 class="text-xl font-bold text-heading-1">${escapeHtml(pillar.title)}</h3>
              <p class="mt-2 text-sm text-heading-3 leading-relaxed">${escapeHtml(pillar.description)}</p>
            </div>
            ${
              Array.isArray(pillar.items) && pillar.items.length > 0
                ? `<ul class="divide-y divide-box-border border-y border-box-border">${pillar.items
                    .map((sub) =>
                      sub.href
                        ? `<li><a href="${escapeHtml(resolveSiteHref(sub.href))}" class="w-full py-2.5 flex items-center justify-between gap-2 text-left text-sm font-medium text-heading-2 hover:text-primary transition group/row"><span>${escapeHtml(sub.label)}</span><span aria-hidden="true" class="text-heading-3 group-hover/row:text-primary group-hover/row:translate-x-1 transition">&rarr;</span></a></li>`
                        : `<li><button type="button" data-open-inquiry data-inquiry-topic="${escapeHtml(sub.topic || `${pillar.title}: ${sub.label}`)}" class="w-full py-2.5 flex items-center justify-between gap-2 text-left text-sm font-medium text-heading-2 hover:text-primary transition cursor-pointer group/row"><span>${escapeHtml(sub.label)}</span><span aria-hidden="true" class="text-heading-3 group-hover/row:text-primary group-hover/row:translate-x-1 transition">&rarr;</span></button></li>`
                    )
                    .join("")}</ul>`
                : ""
            }
          </div>
        </div>
        <div class="px-6 pb-6">
          <a href="${escapeHtml(resolveSiteHref(pillar.cta_href || "/services"))}" class="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
            <span>${escapeHtml(pillar.cta || "Explore services")}</span>
            <span aria-hidden="true">&rarr;</span>
          </a>
        </div>
      </div>`
      )
      .join("");
  }
  const servicesGrid = document.querySelector("[data-services-grid]");
  if (servicesGrid && services.length > 0) {
    servicesGrid.innerHTML = services
      .map(
        (s) =>
          `<div class="group p-5 sm:p-6 lg:p-8 rounded-3xl border border-box-border bg-box-bg shadow-lg shadow-box-shadow relative overflow-hidden hover:-translate-y-1.5 hover:border-primary/40 transition duration-300">
            <div class="rounded-xl bg-[#eef0f4] dark:bg-[#130c2d] p-3 text-primary w-max relative group-hover:bg-primary group-hover:text-white group-hover:scale-110 group-hover:-rotate-3 transition duration-300" aria-hidden="true">${s.icon_svg}</div>
            <div class="mt-6 space-y-4 relative">
              <h3 class="text-lg md:text-xl font-semibold text-heading-2 group-hover:text-primary transition duration-300">${escapeHtml(s.title)}</h3>
              <p class="md:text-lg text-heading-3">${escapeHtml(s.description)}</p>
            </div>
            <span class="absolute w-32 aspect-square -bottom-16 -right-16 bg-primary/10 rounded-full group-hover:scale-125 transition duration-500 pointer-events-none"></span>
          </div>`
      )
      .join("");
  }

  const serviceSelect = document.querySelector<HTMLSelectElement>("[data-contact-service-select]");
  if (serviceSelect && (services.length > 0 || (products && products.length > 0))) {
    const prodGroup =
      Array.isArray(products) && products.length > 0
        ? `<optgroup label="Software Products (Request a Demo)">${products
            .map(
              (prod) =>
                `<option value="${escapeHtml(`Product Demo: ${prod.name}`)}">${escapeHtml(`Product Demo: ${prod.name}`)}</option>`
            )
            .join("")}</optgroup>`
        : "";
    const srvGroup = `<optgroup label="Agency & Engineering Services">${services
      .map((s) => `<option value="${escapeHtml(s.title)}">${escapeHtml(s.title)}</option>`)
      .join("")}<option value="Custom Project / Consultation">Custom Project / Consultation</option></optgroup>`;
    serviceSelect.innerHTML = prodGroup + srvGroup;
  }

  const featuredFirstEl = document.querySelector<HTMLElement>("[data-featured-first-project]");
  if (featuredFirstEl) {
    const firstProd =
      (Array.isArray(products) && products[0]) ||
      (Array.isArray(projects) && projects[0]
        ? projectToProductItem(projects[0])
        : null);
    if (firstProd) {
      const slug = slugifyProductName(firstProd.name);
      const href = `/products/view?slug=${encodeURIComponent(slug)}`;
      const categoryLabel = (firstProd.category || "Featured System").toUpperCase();
      const summaryText = firstProd.tagline || firstProd.description || "";
      const previewImage =
        (firstProd.showcase_config?.spotlightImage || "").trim() ||
        (firstProd.image_url || "").trim() ||
        "/images/image1.webp";

      featuredFirstEl.innerHTML = `
        <a
          href="${escapeHtml(href)}"
          class="group block rounded-2xl border border-box-border bg-white dark:bg-[#000000] shadow-sm hover:border-primary/45 hover:shadow-md transition duration-300 overflow-hidden"
        >
          <div class="grid lg:grid-cols-12 items-stretch">
            <div class="lg:col-span-5 p-7 sm:p-10 lg:p-12 flex flex-col justify-center gap-4">
              <div class="flex items-center gap-3">
                <span class="w-11 h-11 rounded-xl border border-box-border bg-[#eef0f4]/80 dark:bg-[#130c2d] text-heading-1 flex items-center justify-center shrink-0 group-hover:border-primary/40 group-hover:text-primary transition" aria-hidden="true">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.6" stroke="currentColor" class="w-5 h-5">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6.429 9.75L2.25 12l4.179 2.25m0-4.5l5.571 3 5.571-3m-11.142 0L2.25 7.5 12 2.25l9.75 5.25-4.179 2.25m0 0L21.75 12l-4.179 2.25m0 0l4.179 2.25L12 21.75 2.25 16.5l4.179-2.25m11.142 0l-5.571 3-5.571-3" />
                  </svg>
                </span>
                <span class="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
                  FEATURED &middot; ${escapeHtml(categoryLabel)}
                </span>
              </div>
              <h3 class="text-2xl sm:text-3xl font-bold text-heading-1 tracking-tight leading-snug group-hover:text-primary transition">
                ${escapeHtml(firstProd.name)}
              </h3>
              <p class="text-sm sm:text-base text-heading-3 leading-relaxed line-clamp-2">
                ${escapeHtml(summaryText)}
              </p>
              <div class="pt-1">
                <span class="inline-flex items-center gap-1.5 text-sm font-bold text-primary group-hover:gap-2.5 transition-all">
                  <span>Explore ${escapeHtml(firstProd.name)}</span>
                  <span aria-hidden="true">&rarr;</span>
                </span>
              </div>
            </div>
            <div class="lg:col-span-7 bg-[#130c2d] pt-6 px-5 sm:pt-8 sm:px-8 lg:pt-9 lg:px-9 flex items-end overflow-hidden relative">
              <div class="w-full rounded-t-2xl border-t border-x border-white/15 bg-white/[0.06] pt-3 px-3 sm:pt-4 sm:px-4 transition duration-500 group-hover:-translate-y-1">
                <div class="rounded-t-xl overflow-hidden bg-white shadow-2xl border-t border-x border-black/10">
                  <img
                    src="${escapeHtml(previewImage)}"
                    alt="${escapeHtml(firstProd.name)} application interface"
                    width="960"
                    height="600"
                    loading="lazy"
                    decoding="async"
                    class="w-full block aspect-[16/10] object-cover object-top group-hover:scale-[1.015] transition duration-500"
                  />
                </div>
              </div>
            </div>
          </div>
        </a>`;
    }
  }

  setText("[data-products-title]", settings.products_title);
  setText("[data-products-subtitle]", settings.products_subtitle);
  const productsHub = document.querySelector("[data-products-hub]");
  if (productsHub && ((Array.isArray(products) && products.length > 0) || (Array.isArray(projects) && projects.length > 0))) {
    productsHub.innerHTML = renderSystemsHubHtml(settings, products || [], projects || []);
    requestAnimationFrame(() => drawAllHubConnectors(productsHub));
  }

  const productsFilters = document.querySelector("[data-products-filters]");
  const productsGrid = document.querySelector("[data-products-grid]");
  if (productsGrid && Array.isArray(products) && products.length > 0) {
    if (productsFilters) {
      const prodCats = ["All", ...Array.from(new Set(products.map((p) => p.category)))];
      productsFilters.innerHTML =
        prodCats.length > 2
          ? prodCats
              .map(
                (cat, idx) =>
                  `<button type="button" data-product-filter="${escapeHtml(cat)}" class="px-4 py-2 rounded-full text-sm font-semibold border transition cursor-pointer ${
                    idx === 0
                      ? "bg-primary text-white border-primary"
                      : "bg-box-bg text-heading-2 border-box-border hover:border-primary"
                  }">${escapeHtml(cat)}</button>`
              )
              .join("")
          : "";
    }

    productsGrid.innerHTML = products
      .map((product, idx) => {
        const waMsg = `Hello ${settings.brand_name}! I would like to request a live demo of ${product.name}.`;
        const waLink = buildWhatsAppUrl(liveWaNumber, waMsg);
        return `
        <article id="product-${idx + 1}" data-product-card data-category="${escapeHtml(product.category)}" data-animate-image data-animate-delay="${idx * 70}" class="scroll-mt-28 img-reveal p-5 sm:p-7 rounded-3xl border border-box-border bg-box-bg shadow-lg shadow-box-shadow relative overflow-hidden flex flex-col group hover:-translate-y-1 transition duration-300">
          <div class="relative rounded-2xl overflow-hidden bg-[#eef0f4] dark:bg-[#130c2d] aspect-[16/9] border border-box-border">
            <img src="${escapeHtml(product.image_url || "/images/image1.webp")}" width="760" height="428" sizes="(max-width: 767px) 92vw, 46vw" alt="${escapeHtml(product.name)} - ${escapeHtml(product.category)} platform preview" class="w-full h-full object-cover ease-linear duration-300 group-hover:scale-105" loading="lazy" decoding="async" />
            <span class="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold bg-primary text-white shadow-sm">${escapeHtml(product.category)}</span>
            ${product.badge_text ? `<span class="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#130c2d]/85 text-[#eef0f4] backdrop-blur-sm">${escapeHtml(product.badge_text)}</span>` : ""}
          </div>
          <div class="mt-6 space-y-3 relative flex-1 flex flex-col">
            <div>
              <h3 class="text-xl md:text-2xl font-bold text-heading-1">${escapeHtml(product.name)}</h3>
              ${product.tagline ? `<p class="text-sm font-semibold text-primary mt-1">${escapeHtml(product.tagline)}</p>` : ""}
            </div>
            <p class="md:text-lg text-heading-3 text-sm md:text-base">${escapeHtml(product.description)}</p>
            ${
              Array.isArray(product.features) && product.features.length > 0
                ? `<ul class="grid sm:grid-cols-2 gap-2 pt-2 text-xs sm:text-sm text-heading-2 font-medium">${product.features
                    .map(
                      (feat) =>
                        `<li class="flex items-center gap-2"><span class="w-5 h-5 rounded-full bg-primary/15 text-primary inline-flex items-center justify-center shrink-0 text-xs font-bold" aria-hidden="true">&checkmark;</span><span class="truncate">${escapeHtml(feat)}</span></li>`
                    )
                    .join("")}</ul>`
                : ""
            }
            <div class="pt-5 mt-auto flex flex-wrap items-center gap-3 border-t border-box-border relative z-10">
              <a href="/products/view?slug=${encodeURIComponent(slugifyProductName(product.name))}" class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-primary text-white text-sm font-semibold hover:opacity-90 transition shadow-sm shadow-primary/25">
                <span>Explore &amp; Demo</span>
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12h15m0 0l-6.75-6.75M19.5 12l-6.75 6.75" /></svg>
              </a>
              ${
                waLink
                  ? `<a data-whatsapp-topic="${escapeHtml(waMsg)}" href="${escapeHtml(waLink)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full border border-primary/35 bg-primary/10 text-primary text-sm font-semibold hover:bg-primary hover:text-white transition"><span>WhatsApp</span></a>`
                  : ""
              }
              ${
                product.demo_url
                  ? `<a href="${escapeHtml(product.demo_url)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline ml-auto"><span>Live Preview</span><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4"><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" /></svg></a>`
                  : ""
              }
            </div>
          </div>
          <span class="absolute w-32 aspect-square -bottom-16 -right-16 bg-primary/10 rounded-full pointer-events-none"></span>
        </article>`;
      })
      .join("");
  }

  setText("[data-projects-title]", settings.projects_title);
  setText("[data-projects-subtitle]", settings.projects_subtitle);
  const projectsMosaic = document.querySelector("[data-projects-mosaic]");
  if (projectsMosaic && (projects.length > 0 || highlights.length > 0)) {
    const mosaicPool = [
      ...projects.map((p) => ({
        title: p.title,
        category: p.category,
        image: p.image_url || "/images/image1.webp",
        description: p.description,
        tags: (p.tags || []).join(","),
        link: p.live_url && !p.live_url.toLowerCase().includes("github.com") ? p.live_url : "",
      })),
      ...highlights.map((h) => ({
        title: h.title,
        category: h.category,
        image: h.image_url || "/images/image1.webp",
        description: `${h.category} highlight crafted by ${settings.brand_name}.`,
        tags: h.category,
        link: h.link_url && h.link_url !== "#" && !h.link_url.toLowerCase().includes("github.com") ? h.link_url : "",
      })),
    ];
    const heroTile = mosaicPool[0];
    const sideTiles = mosaicPool.slice(1, 5);
    const stripTiles = mosaicPool.slice(5, 11);
    if (heroTile) {
      projectsMosaic.innerHTML = `
        <div class="grid lg:grid-cols-12 gap-3 sm:gap-4">
          <button type="button" data-open-lightbox data-gallery-item data-gallery-group="work-mosaic" data-gallery-title="${escapeHtml(heroTile.title)}" data-gallery-category="${escapeHtml(heroTile.category)}" data-gallery-image="${escapeHtml(heroTile.image)}" data-gallery-description="${escapeHtml(heroTile.description)}" data-gallery-tags="${escapeHtml(heroTile.tags)}" data-gallery-link="${escapeHtml(heroTile.link)}" class="lg:col-span-7 group relative rounded-3xl overflow-hidden border border-box-border bg-[#130c2d] aspect-[16/10] lg:aspect-auto lg:min-h-[340px] text-left cursor-pointer shadow-lg shadow-box-shadow">
            <img src="${escapeHtml(heroTile.image)}" alt="${escapeHtml(heroTile.title)}" width="800" height="500" loading="lazy" decoding="async" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
            <div class="absolute inset-0 bg-gradient-to-t from-[#130c2d]/85 via-transparent to-transparent"></div>
            <span class="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/90 text-[#130c2d] flex items-center justify-center opacity-0 group-hover:opacity-100 transition shadow-md">&#x26F6;</span>
            <div class="absolute bottom-4 left-5 right-5 text-white">
              <span class="text-[11px] font-bold uppercase tracking-widest text-[#eef0f4]/80">${escapeHtml(heroTile.category)}</span>
              <div class="text-lg sm:text-xl font-bold mt-0.5 truncate">${escapeHtml(heroTile.title)}</div>
            </div>
          </button>
          <div class="lg:col-span-5 grid grid-cols-2 gap-3 sm:gap-4">
            ${sideTiles
              .map(
                (tile) => `
              <button type="button" data-open-lightbox data-gallery-item data-gallery-group="work-mosaic" data-gallery-title="${escapeHtml(tile.title)}" data-gallery-category="${escapeHtml(tile.category)}" data-gallery-image="${escapeHtml(tile.image)}" data-gallery-description="${escapeHtml(tile.description)}" data-gallery-tags="${escapeHtml(tile.tags)}" data-gallery-link="${escapeHtml(tile.link)}" class="group relative rounded-2xl overflow-hidden border border-box-border bg-[#130c2d] aspect-[4/3] text-left cursor-pointer shadow-sm shadow-box-shadow">
                <img src="${escapeHtml(tile.image)}" alt="${escapeHtml(tile.title)}" width="360" height="270" loading="lazy" decoding="async" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                <div class="absolute inset-0 bg-gradient-to-t from-[#130c2d]/80 via-transparent to-transparent opacity-80 group-hover:opacity-100 transition"></div>
                <span class="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/90 text-[#130c2d] text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition">&#x26F6;</span>
                <div class="absolute bottom-2.5 left-3 right-3 text-white">
                  <div class="text-xs font-bold truncate">${escapeHtml(tile.title)}</div>
                  <div class="text-[10px] text-white/75 truncate">${escapeHtml(tile.category)}</div>
                </div>
              </button>`
              )
              .join("")}
          </div>
        </div>
        ${
          stripTiles.length > 0
            ? `<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">${stripTiles
                .map(
                  (tile) => `
                <button type="button" data-open-lightbox data-gallery-item data-gallery-group="work-mosaic" data-gallery-title="${escapeHtml(tile.title)}" data-gallery-category="${escapeHtml(tile.category)}" data-gallery-image="${escapeHtml(tile.image)}" data-gallery-description="${escapeHtml(tile.description)}" data-gallery-tags="${escapeHtml(tile.tags)}" data-gallery-link="${escapeHtml(tile.link)}" class="group relative rounded-2xl overflow-hidden border border-box-border bg-[#130c2d] aspect-[4/4] text-left cursor-pointer shadow-sm shadow-box-shadow">
                  <img src="${escapeHtml(tile.image)}" alt="${escapeHtml(tile.title)}" width="240" height="240" loading="lazy" decoding="async" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                  <div class="absolute inset-0 bg-gradient-to-t from-[#130c2d]/80 via-transparent to-transparent opacity-75 group-hover:opacity-100 transition"></div>
                  <span class="absolute top-2 right-2 w-6 h-6 rounded-full bg-white/90 text-[#130c2d] text-[10px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition">&#x26F6;</span>
                  <div class="absolute bottom-2 left-2.5 right-2.5 text-white"><div class="text-[11px] font-bold truncate">${escapeHtml(tile.title)}</div></div>
                </button>`
                )
                .join("")}</div>`
            : ""
        }`;
    }
  }
  const projectsFilters = document.querySelector("[data-projects-filters]");
  const projectsGrid = document.querySelector("[data-projects-grid]");
  if (projectsFilters && projectsGrid && projects.length > 0) {
    const categories = ["All", ...Array.from(new Set(projects.map((p) => p.category)))];
    projectsFilters.innerHTML = categories
      .map(
        (cat, idx) =>
          `<button type="button" data-filter-category="${escapeHtml(cat)}" class="px-4 py-2 rounded-full text-sm font-semibold border transition cursor-pointer ${
            idx === 0
              ? "bg-primary text-white border-primary"
              : "bg-box-bg text-heading-2 border-box-border hover:border-primary"
          }">${escapeHtml(cat)}</button>`
      )
      .join("");

    projectsGrid.innerHTML = projects
      .map((p) => {
        const safeLiveUrl =
          p.live_url && !p.live_url.toLowerCase().includes("github.com") ? p.live_url : "";
        return `
      <article data-project-card data-category="${escapeHtml(p.category)}" data-animate-image data-gallery-item data-gallery-group="projects" data-gallery-title="${escapeHtml(p.title)}" data-gallery-category="${escapeHtml(p.category)}" data-gallery-image="${escapeHtml(p.image_url || "/images/image1.webp")}" data-gallery-description="${escapeHtml(p.description)}" data-gallery-tags="${escapeHtml((p.tags || []).join(","))}" data-gallery-link="${escapeHtml(safeLiveUrl)}" class="img-reveal p-5 sm:p-6 rounded-3xl border border-box-border bg-box-bg shadow-lg shadow-box-shadow relative overflow-hidden flex flex-col group hover:-translate-y-1 transition duration-300">
        <button type="button" data-open-lightbox aria-label="Preview ${escapeHtml(p.title)}" class="relative rounded-2xl overflow-hidden bg-[#eef0f4] dark:bg-[#130c2d] aspect-[16/10] border border-box-border w-full text-left cursor-pointer">
          <img src="${escapeHtml(p.image_url || "/images/image1.webp")}" width="720" height="450" sizes="(max-width: 639px) 90vw, (max-width: 1023px) 45vw, 30vw" alt="${escapeHtml(p.title)} - ${escapeHtml(p.category)} project preview" class="w-full h-full object-cover ease-linear duration-300 group-hover:scale-105" loading="lazy" decoding="async" />
          <span class="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold bg-primary text-white shadow-sm">${escapeHtml(p.category)}</span>
          <span aria-hidden="true" class="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 text-[#130c2d] text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition shadow-md">&#x26F6;</span>
          ${p.is_featured ? '<span class="absolute bottom-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#130c2d]/85 text-[#eef0f4] backdrop-blur-sm">Featured</span>' : ""}
        </button>
        <div class="mt-6 space-y-3 relative flex-1 flex flex-col">
          <h3 class="text-lg md:text-xl font-semibold text-heading-2"><a href="/products/view?type=project&slug=${encodeURIComponent(slugifyProductName(p.title))}" class="hover:text-primary transition">${escapeHtml(p.title)}</a></h3>
          <p class="md:text-lg text-heading-3 text-sm md:text-base flex-1">${escapeHtml(p.description)}</p>
          ${
            Array.isArray(p.tags) && p.tags.length > 0
              ? `<div class="flex flex-wrap gap-2 pt-2">${p.tags
                  .map(
                    (t) =>
                      `<span class="px-2.5 py-1 rounded-full text-xs font-medium bg-[#eef0f4] dark:bg-[#130c2d] text-heading-3 border border-box-border">${escapeHtml(t)}</span>`
                  )
                  .join("")}</div>`
              : ""
          }
          <div class="pt-4 mt-auto flex flex-wrap items-center gap-4 border-t border-box-border">
            ${
              safeLiveUrl
                ? `<a href="${escapeHtml(safeLiveUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"><span>Live Preview</span><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4"><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" /></svg></a>`
                : ""
            }
            <a href="/products/view?type=project&slug=${encodeURIComponent(slugifyProductName(p.title))}" class="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline ml-auto">
              <span>Explore Showcase</span>
              <span aria-hidden="true">&rarr;</span>
            </a>
            <button type="button" data-open-inquiry data-inquiry-topic="${escapeHtml(`Project Inquiry: ${p.title}`)}" class="inline-flex items-center gap-1 text-xs font-semibold text-heading-3 hover:text-primary transition cursor-pointer">
              <span>Inquire</span>
            </button>
          </div>
        </div>
        <span class="absolute w-32 aspect-square -bottom-16 -right-16 bg-primary/10 rounded-full pointer-events-none"></span>
      </article>`;
      })
      .join("");
  }

  setText("[data-highlights-title]", settings.highlights_title);
  setText("[data-highlights-subtitle]", settings.highlights_subtitle);
  const highlightsGrid = document.querySelector("[data-highlights-grid]");
  if (highlightsGrid && highlights.length > 0) {
    highlightsGrid.innerHTML = highlights
      .map((h, idx) => {
        const viewDetailsUrl = resolveHighlightLink(h.link_url, settings.behance_url);
        return `
      <article data-animate-image data-animate-delay="${idx * 60}" data-gallery-item data-gallery-group="highlights" data-gallery-title="${escapeHtml(h.title)}" data-gallery-category="${escapeHtml(h.category)}" data-gallery-image="${escapeHtml(h.image_url || "/images/image1.webp")}" data-gallery-description="${escapeHtml(`${h.category} showcase crafted by ${settings.brand_name}.`)}" data-gallery-link="${escapeHtml(viewDetailsUrl !== "#" && viewDetailsUrl !== "/cta" ? viewDetailsUrl : "")}" class="img-reveal p-5 sm:p-6 rounded-3xl border border-box-border bg-box-bg shadow-lg shadow-box-shadow relative overflow-hidden flex flex-col group hover:-translate-y-1 transition duration-300">
        <button type="button" data-open-lightbox aria-label="Preview ${escapeHtml(h.title)}" class="relative rounded-2xl overflow-hidden bg-[#eef0f4] dark:bg-[#130c2d] aspect-[4/3] border border-box-border w-full text-left cursor-pointer">
          <img src="${escapeHtml(h.image_url || "/images/image1.webp")}" width="720" height="540" sizes="(max-width: 639px) 90vw, (max-width: 1023px) 45vw, 30vw" alt="${escapeHtml(h.title)} - ${escapeHtml(h.category)} highlight" class="w-full h-full object-cover ease-linear duration-300 group-hover:scale-105" loading="lazy" decoding="async" />
        </button>
        <div class="mt-5 flex-1 flex flex-col relative">
          <p class="text-primary text-sm font-semibold">${escapeHtml(h.category)}</p>
          <h3 class="mt-2 text-lg md:text-xl font-semibold text-heading-2">${escapeHtml(h.title)}</h3>
          <div class="mt-4 flex items-center justify-between gap-3">
            <button type="button" data-open-lightbox class="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline cursor-pointer">
              <span>Preview Gallery</span>
              <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12h15m0 0l-6.75-6.75M19.5 12l-6.75 6.75" /></svg>
            </button>
            ${viewDetailsUrl && viewDetailsUrl !== "#" && viewDetailsUrl !== "/cta" ? `<a href="${escapeHtml(viewDetailsUrl)}" target="_blank" rel="noopener noreferrer" class="text-xs font-semibold text-heading-3 hover:text-primary transition">Behance &nearr;</a>` : ""}
          </div>
        </div>
        <span class="absolute w-32 aspect-square -bottom-16 -right-16 bg-primary/10 rounded-full pointer-events-none"></span>
      </article>`;
      })
      .join("");
  }

  setText("[data-testimonials-title]", settings.testimonials_title);
  setText("[data-testimonials-subtitle]", settings.testimonials_subtitle);
  if (Array.isArray(testimonials) && testimonials.length > 0) {
    const testimonialsGrid = document.querySelector("[data-testimonials-grid]");
    if (testimonialsGrid) {
      testimonialsGrid.innerHTML = testimonials
        .map((item, idx) => {
          const initials =
            (item.client_name || "")
              .split(/\s+/)
              .filter(Boolean)
              .slice(0, 2)
              .map((part) => part[0]?.toUpperCase() || "")
              .join("") || "JT";
          const cardTone =
            idx % 3 === 0
              ? "bg-[#130c2d] text-[#eef0f4] border-white/10"
              : idx % 3 === 1
                ? "bg-primary/10 dark:bg-primary/15 text-heading-1 border-primary/20"
                : "bg-primary text-white border-primary";
          const subTone =
            idx % 3 === 0
              ? "text-[#eef0f4]/75"
              : idx % 3 === 2
                ? "text-white/85"
                : "text-heading-3";
          const avatarHtml = item.avatar_url
            ? `<img src="${escapeHtml(item.avatar_url)}" alt="${escapeHtml(item.client_name)}" width="48" height="48" loading="lazy" decoding="async" class="w-12 h-12 rounded-full object-cover border border-white/20 shrink-0" />`
            : `<div class="w-12 h-12 rounded-full bg-white/15 backdrop-blur-sm font-bold text-sm flex items-center justify-center shrink-0">${escapeHtml(initials)}</div>`;

          return `
          <button type="button" data-testimonial-item="${idx}" data-t-name="${escapeHtml(item.client_name)}" data-t-role="${escapeHtml(item.client_role || "")}" data-t-quote="${escapeHtml(item.quote)}" data-t-tag="${escapeHtml(item.service_tag || "Verified Client")}" data-t-rating="${escapeHtml(String(item.rating || 5))}" data-t-avatar="${escapeHtml(item.avatar_url || "")}" class="text-left w-full p-4 sm:p-5 rounded-2xl border transition duration-200 flex items-center gap-4 cursor-pointer hover:-translate-y-0.5 ${cardTone} ${idx === 0 ? "ring-2 ring-primary ring-offset-2 ring-offset-body" : "opacity-90 hover:opacity-100"}">
            ${avatarHtml}
            <div class="min-w-0 flex-1">
              <div class="font-bold text-sm sm:text-base truncate">${escapeHtml(item.client_name)}</div>
              ${item.client_role ? `<div class="text-xs truncate ${subTone}">${escapeHtml(item.client_role)}</div>` : ""}
              <p class="text-xs mt-1.5 line-clamp-2 ${subTone}">&ldquo;${escapeHtml(item.quote)}&rdquo;</p>
            </div>
          </button>`;
        })
        .join("");
      activateTestimonialAt(0);
    }
  }

  setText("[data-pricing-title]", settings.pricing_title);
  setText("[data-pricing-subtitle]", settings.pricing_subtitle);
  const pricingGrid = document.querySelector("[data-pricing-grid]");
  if (pricingGrid && Array.isArray(pricingPlans) && pricingPlans.length > 0) {
    pricingGrid.innerHTML = pricingPlans
      .map((plan, idx) => {
        const waMsg = `Hello ${settings.brand_name}! I am interested in the "${plan.name}" (${plan.price}) package.`;
        const waLink = buildWhatsAppUrl(liveWaNumber, waMsg);
        return `
        <article data-animate-image data-animate-delay="${idx * 70}" class="img-reveal p-6 sm:p-8 rounded-3xl border bg-box-bg shadow-lg shadow-box-shadow relative overflow-hidden flex flex-col justify-between transition duration-300 hover:-translate-y-1 ${
          plan.is_popular ? "border-primary ring-2 ring-primary/20" : "border-box-border"
        }">
          ${plan.is_popular ? '<span class="absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-bold bg-primary text-white shadow-sm">Most Popular</span>' : ""}
          <div>
            <p class="text-xs font-semibold uppercase tracking-wider text-primary">${escapeHtml(plan.category)}</p>
            <h3 class="mt-2 text-xl sm:text-2xl font-bold text-heading-1">${escapeHtml(plan.name)}</h3>
            <div class="mt-4 flex items-baseline gap-2">
              <span class="text-3xl sm:text-4xl font-bold text-heading-1">${escapeHtml(plan.price)}</span>
              ${plan.period ? `<span class="text-xs sm:text-sm font-medium text-heading-3">/ ${escapeHtml(plan.period)}</span>` : ""}
            </div>
            ${plan.description ? `<p class="mt-3 text-sm text-heading-3 leading-relaxed">${escapeHtml(plan.description)}</p>` : ""}
            ${
              Array.isArray(plan.features) && plan.features.length > 0
                ? `<ul class="mt-6 pt-6 border-t border-box-border space-y-3 text-sm text-heading-2">${plan.features
                    .map(
                      (feat) =>
                        `<li class="flex items-start gap-2.5"><span class="w-5 h-5 rounded-full bg-primary/15 text-primary inline-flex items-center justify-center shrink-0 text-xs font-bold mt-0.5" aria-hidden="true">&checkmark;</span><span>${escapeHtml(feat)}</span></li>`
                    )
                    .join("")}</ul>`
                : ""
            }
          </div>
          <div class="mt-8 pt-4 space-y-2.5 relative z-10">
            <button type="button" data-open-inquiry data-inquiry-topic="${escapeHtml(`Package: ${plan.name} (${plan.price})`)}" class="w-full py-3 px-5 rounded-full text-sm font-semibold transition cursor-pointer ${
              plan.is_popular
                ? "bg-primary text-white hover:opacity-90 shadow-md shadow-primary/25"
                : "bg-[#eef0f4] dark:bg-[#130c2d] text-heading-1 border border-box-border hover:border-primary hover:bg-primary hover:text-white"
            }">${escapeHtml(plan.cta_text || "Get Started")}</button>
            ${
              waLink
                ? `<a data-whatsapp-topic="${escapeHtml(waMsg)}" href="${escapeHtml(waLink)}" target="_blank" rel="noopener noreferrer" class="w-full py-2.5 px-4 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-semibold hover:bg-primary hover:text-white transition flex items-center justify-center gap-1.5"><span>Discuss on WhatsApp</span></a>`
                : ""
            }
          </div>
          <span class="absolute w-32 aspect-square -bottom-16 -right-16 bg-primary/10 rounded-full pointer-events-none"></span>
        </article>`;
      })
      .join("");
  }

  setText("[data-faq-title]", settings.faq_title);
  setText("[data-faq-subtitle]", settings.faq_subtitle);
  const faqList = document.querySelector("[data-faq-list]");
  if (faqList && Array.isArray(faqs) && faqs.length > 0) {
    faqList.innerHTML = faqs
      .map(
        (item, idx) => `
      <details ${idx === 0 ? "open" : ""} class="group rounded-2xl border border-box-border bg-box-bg shadow-sm shadow-box-shadow p-5 sm:p-6 transition hover:border-primary/50">
        <summary class="flex items-center justify-between gap-4 cursor-pointer list-none font-semibold text-heading-1 text-base sm:text-lg">
          <span class="flex flex-wrap items-center gap-2.5">
            ${item.category ? `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-primary/10 text-primary border border-primary/20">${escapeHtml(item.category)}</span>` : ""}
            <span>${escapeHtml(item.question)}</span>
          </span>
          <span class="w-8 h-8 rounded-full bg-[#eef0f4] dark:bg-[#130c2d] text-primary flex items-center justify-center shrink-0 transition-transform duration-200 group-open:rotate-180" aria-hidden="true">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" /></svg>
          </span>
        </summary>
        <p class="mt-4 pt-4 border-t border-box-border text-sm sm:text-base text-heading-3 leading-relaxed">${escapeHtml(item.answer)}</p>
      </details>`
      )
      .join("");
  }

  setText("[data-about-title]", about.title);
  setText("[data-about-description]", about.description);
  setSrc("[data-about-image]", about.image_url);
  const aboutCardsEl = document.querySelector("[data-about-cards]");
  if (aboutCardsEl && aboutCards.length > 0) {
    aboutCardsEl.innerHTML = aboutCards
      .map(
        (c) => `
      <div class="p-5 sm:p-6 lg:p-8 rounded-3xl border border-box-border bg-box-bg shadow-lg shadow-box-shadow relative overflow-hidden">
        <div class="rounded-xl bg-[#eef0f4] dark:bg-[#130c2d] p-3 text-primary w-max relative" aria-hidden="true">${c.icon_svg}</div>
        <h3 class="md:text-xl font-semibold text-heading-2 mt-6 mb-4">${escapeHtml(c.title)}</h3>
        <p class="md:text-lg text-heading-3">${escapeHtml(c.description)}</p>
      </div>`
      )
      .join("");
  }

  setText("[data-features-title]", features.title);
  setText("[data-features-desc-1]", features.description_primary);
  setText("[data-features-desc-2]", features.description_secondary);
  setSrc("[data-features-image]", features.image_url);
  const featuresList = document.querySelector("[data-features-list]");
  if (featuresList && featureItems.length > 0) {
    featuresList.innerHTML = featureItems
      .map(
        (f) =>
          `<li><span class="font-bold bg-box-bg border border-box-border rounded-full w-8 h-8 mr-3 text-primary inline-flex justify-center items-center" aria-hidden="true">&checkmark;</span><span>${escapeHtml(f.text)}</span></li>`
      )
      .join("");
  }

  setText("[data-cta-prefix]", cta.headline_prefix);
  setText("[data-cta-highlight]", cta.headline_highlight);
  setText("[data-cta-suffix]", cta.headline_suffix);
  setText("[data-cta-description]", cta.description);
  setText("[data-cta-button-text]", cta.button_text);
  const ctaLink = document.querySelector<HTMLAnchorElement>("[data-cta-action]");
  if (ctaLink) ctaLink.href = resolveSiteHref(cta.button_link || "#contact");

  setText("[data-footer-description]", footer.description);
  setText("[data-footer-copyright]", footer.copyright_text);
  const socialsEl = document.querySelector("[data-footer-socials]");
  if (socialsEl && Array.isArray(footer.social_links)) {
    const cleanSocials = footer.social_links.filter((s) => {
      const plat = String(s.platform || "").toLowerCase();
      const url = String(s.url || "").toLowerCase();
      return !plat.startsWith("__") && plat !== "github" && !url.includes("github.com");
    });
    if (liveBehanceUrl && !cleanSocials.some((s) => s.platform.toLowerCase() === "behance")) {
      cleanSocials.unshift({ platform: "behance", url: liveBehanceUrl });
    }
    socialsEl.innerHTML = cleanSocials
      .map(
        (s) =>
          `<a href="${escapeHtml(s.url)}" aria-label="${escapeHtml(s.platform)} profile" ${s.url.startsWith("http") ? 'target="_blank" rel="noopener noreferrer"' : ""} class="transition hover:text-primary hover:scale-105">${socialIcons[s.platform.toLowerCase()] || socialIcons.behance}<span class="sr-only">${escapeHtml(s.platform)}</span></a>`
      )
      .join("");
  }

  const showPricing = Boolean(settings.show_pricing);
  const sanitizedFooterGroups = (Array.isArray(footer.nav_groups) ? footer.nav_groups : []).map(
    (g) => ({
      ...g,
      items: (g.items || []).filter((item) => {
        const label = String(item.itemText || "").toLowerCase();
        const link = String(item.itemLink || "").toLowerCase();
        if (label.includes("github") || link.includes("github.com")) return false;
        if (!showPricing && (label.includes("pricing") || link.includes("/pricing"))) return false;
        return true;
      }),
    })
  );

  const renderFooterGroup = (
    groups: { title: string; items: { itemText: string; itemLink: string }[] }[]
  ) =>
    `<div class="grid md:grid-cols-2 gap-8 h-max">${groups
      .map(
        (g) =>
          `<nav aria-label="${escapeHtml(g.title)}" class="space-y-6"><h2 class="capitalize font-semibold text-heading-1 text-xl">${escapeHtml(g.title)}</h2><ul class="space-y-3 font-medium md:text-lg text-heading-3">${g.items
            .map(
              (item) =>
                `<li><a href="${escapeHtml(resolveSiteHref(item.itemLink))}" class="transition hover:text-primary">${escapeHtml(item.itemText)}</a></li>`
            )
            .join("")}</ul></nav>`
      )
      .join("")}</div>`;

  const leftGroupsEl = document.querySelector("[data-footer-groups-left]");
  const rightGroupsEl = document.querySelector("[data-footer-groups-right]");
  if (leftGroupsEl) {
    leftGroupsEl.innerHTML = renderFooterGroup(sanitizedFooterGroups.slice(0, 2));
  }
  if (rightGroupsEl) {
    rightGroupsEl.innerHTML = renderFooterGroup(sanitizedFooterGroups.slice(2, 4));
  }
}

function setupForms() {
  const heroForm = document.querySelector<HTMLFormElement>("[data-hero-lead-form]");
  const heroStatus = document.querySelector<HTMLElement>("[data-hero-lead-status]");
  if (heroForm && heroStatus) {
    heroForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const input = heroForm.querySelector<HTMLInputElement>('input[name="email"]');
      const honey = heroForm.querySelector<HTMLInputElement>('input[name="_honey"]');
      const submitBtn = heroForm.querySelector<HTMLButtonElement>('button[type="submit"]');
      const email = input?.value.trim() || "";
      if (!email) return;

      const fallbackRecipient =
        heroForm.getAttribute("data-contact-email") || DEFAULT_CONTACT_EMAIL;

      heroStatus.classList.remove("hidden", "text-red-500", "text-primary");
      heroStatus.textContent = "Sending your request...";
      heroStatus.classList.add("text-primary");
      if (submitBtn) submitBtn.disabled = true;

      try {
        const res = await deliverVisitorInquiry({
          email,
          source: "hero_form",
          honeypot: honey?.value || "",
          fallbackRecipient,
        });
        if (res.ok) {
          heroStatus.textContent = "Thank you! Your email has been sent to our team.";
          heroForm.reset();
        } else {
          heroStatus.classList.remove("text-primary");
          heroStatus.classList.add("text-red-500");
          heroStatus.textContent = res.error || "Could not submit right now.";
        }
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  const ctaLink = document.querySelector<HTMLAnchorElement>("[data-cta-action]");
  const modal = document.getElementById("contact-modal");
  const closeBtn = document.querySelector("[data-close-contact-modal]");
  const modalForm = document.querySelector<HTMLFormElement>("[data-contact-modal-form]");
  const modalStatus = document.querySelector<HTMLElement>("[data-contact-modal-status]");

  const openModal = (topic?: string) => {
    if (!modal) return;
    if (topic) {
      const sel = modal.querySelector<HTMLSelectElement>("[data-contact-service-select]");
      if (sel) {
        let matched = Array.from(sel.options).find((o) => o.value === topic);
        if (!matched) {
          matched = new Option(topic, topic, true, true);
          sel.prepend(matched);
        }
        sel.value = topic;
      }
      const heading = modal.querySelector<HTMLElement>("[data-contact-modal-heading]");
      if (heading) {
        heading.textContent = topic.startsWith("Product Demo:")
          ? "Request a Live Product Demo"
          : "Start a Project with Jsomtech";
      }
    }
    modal.classList.remove("hidden");
    modal.classList.add("flex");
  };

  document.addEventListener("click", (e) => {
    const trigger = (e.target as HTMLElement).closest("[data-open-inquiry]") as HTMLElement | null;
    if (!trigger) return;
    e.preventDefault();
    const topic = trigger.getAttribute("data-inquiry-topic") || undefined;
    openModal(topic);
  });

  const modalWaBtn = document.querySelector<HTMLButtonElement>("[data-modal-whatsapp-btn]");
  if (modalWaBtn && modalForm) {
    modalWaBtn.addEventListener("click", () => {
      const fd = new FormData(modalForm);
      const name = String(fd.get("name") || "").trim();
      const email = String(fd.get("email") || "").trim();
      const service = String(fd.get("service") || "").trim();
      const details = String(fd.get("message") || "").trim();
      const phone = modalForm.getAttribute("data-whatsapp-number") || "";

      const lines = [
        "Hello Jsomtech!",
        service ? `Topic: ${service}` : "",
        name ? `Name: ${name}` : "",
        email ? `Email: ${email}` : "",
        details ? `Details: ${details}` : "I would like to discuss this further.",
      ].filter(Boolean);

      const url = buildWhatsAppUrl(phone, lines.join("\n"));
      if (url) {
        window.open(url, "_blank", "noopener,noreferrer");
      }
    });
  }

  if (ctaLink && modal) {
    ctaLink.addEventListener("click", (e) => {
      const href = ctaLink.getAttribute("href") || "";
      const onCtaPage = window.location.pathname.replace(/\/+$/, "") === "/cta";
      if (href === "#contact" || href === "#" || (onCtaPage && (href === "/cta" || href === "#cta"))) {
        e.preventDefault();
        openModal();
      }
    });
  }

  if (modal && window.location.hash === "#contact") {
    openModal();
  }

  const closeModal = () => {
    if (!modal) return;
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  };

  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
  }

  if (modalForm && modalStatus) {
    modalForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(modalForm);
      const name = String(fd.get("name") || "");
      const email = String(fd.get("email") || "");
      const service = String(fd.get("service") || "").trim();
      const rawMessage = String(fd.get("message") || "").trim();
      const message = service ? `[Service: ${service}]\n${rawMessage}` : rawMessage;
      const honeypot = String(fd.get("_honey") || "");
      const submitBtn = modalForm.querySelector<HTMLButtonElement>('button[type="submit"]');
      const fallbackRecipient =
        modalForm.getAttribute("data-contact-email") || DEFAULT_CONTACT_EMAIL;

      modalStatus.classList.remove("hidden", "text-red-500", "text-primary");
      modalStatus.textContent = "Sending message...";
      modalStatus.classList.add("text-primary");
      if (submitBtn) submitBtn.disabled = true;

      try {
        const res = await deliverVisitorInquiry({
          name,
          email,
          message,
          source: "cta_modal",
          honeypot,
          fallbackRecipient,
        });
        if (res.ok) {
          modalStatus.textContent = "Message sent! Jsomtech will reply to you soon.";
          modalForm.reset();
          setTimeout(closeModal, 1400);
        } else {
          modalStatus.classList.remove("text-primary");
          modalStatus.classList.add("text-red-500");
          modalStatus.textContent = res.error || "Failed to send message.";
        }
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }
}

function scheduleBackgroundSync() {
  if (!isSupabaseRestConfigured()) return;
  const runSync = async () => {
    const liveData = await fetchFullSiteDataRest();
    const buildHash = document.querySelector("main")?.getAttribute("data-site-hash");
    if (buildHash && hashSiteData(liveData) === buildHash) {
      return;
    }
    applyLiveData(liveData);
    refreshImageAnimations();
  };
  const defer = () => setTimeout(() => void runSync(), 2500);
  if (document.readyState === "complete") {
    defer();
  } else {
    window.addEventListener("load", defer, { once: true });
  }
}

let activeTestimonialIdx = 0;

function activateTestimonialAt(index: number) {
  const items = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-testimonial-item]"));
  if (items.length === 0) return;

  activeTestimonialIdx = ((index % items.length) + items.length) % items.length;
  const active = items[activeTestimonialIdx];

  items.forEach((btn, i) => {
    const isSel = i === activeTestimonialIdx;
    btn.classList.toggle("ring-2", isSel);
    btn.classList.toggle("ring-primary", isSel);
    btn.classList.toggle("ring-offset-2", isSel);
    btn.classList.toggle("ring-offset-body", isSel);
    btn.classList.toggle("opacity-90", !isSel);
  });

  const name = active.getAttribute("data-t-name") || "";
  const role = active.getAttribute("data-t-role") || "";
  const quote = active.getAttribute("data-t-quote") || "";
  const tag = active.getAttribute("data-t-tag") || "Verified Client";
  const rating = Math.min(5, Math.max(1, Number(active.getAttribute("data-t-rating") || "5")));
  const avatar = active.getAttribute("data-t-avatar") || "";

  const quoteEl = document.querySelector<HTMLElement>("[data-active-testimonial-quote]");
  const nameEl = document.querySelector<HTMLElement>("[data-active-testimonial-name]");
  const roleEl = document.querySelector<HTMLElement>("[data-active-testimonial-role]");
  const tagEl = document.querySelector<HTMLElement>("[data-active-testimonial-tag]");
  const starsEl = document.querySelector<HTMLElement>("[data-active-testimonial-stars]");
  const avatarEl = document.querySelector<HTMLElement>("[data-active-testimonial-avatar]");
  const progressEl = document.querySelector<HTMLElement>("[data-testimonial-progress]");
  const counterEl = document.querySelector<HTMLElement>("[data-testimonial-counter]");

  if (quoteEl) quoteEl.innerHTML = `&ldquo;${escapeHtml(quote)}&rdquo;`;
  if (nameEl) nameEl.textContent = name;
  if (roleEl) roleEl.textContent = role;
  if (tagEl) tagEl.textContent = tag;
  if (starsEl) {
    starsEl.innerHTML = [0, 1, 2, 3, 4]
      .map(
        (i) =>
          `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-4 h-4 ${
            i < rating ? "text-amber-400" : "text-heading-3/25"
          }"><path fill-rule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z" clip-rule="evenodd" /></svg>`
      )
      .join("");
  }
  if (avatarEl) {
    const initials =
      name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() || "")
        .join("") || "JT";
    avatarEl.innerHTML = avatar
      ? `<img src="${escapeHtml(avatar)}" alt="${escapeHtml(name)}" width="48" height="48" class="w-12 h-12 rounded-full object-cover border border-primary/30" />`
      : `<div class="w-12 h-12 rounded-full bg-gradient-to-br from-[#6027ff] to-[#130c2d] text-white font-bold text-sm flex items-center justify-center shadow-md">${escapeHtml(initials)}</div>`;
  }
  if (progressEl) {
    progressEl.style.width = `${Math.round(((activeTestimonialIdx + 1) / items.length) * 100)}%`;
  }
  if (counterEl) {
    counterEl.textContent = `${activeTestimonialIdx + 1} of ${items.length}`;
  }
}

function setupInteractiveWidgets() {
  // 1. Testimonials Master-Detail Slider
  document.addEventListener("click", (e) => {
    const target = e.target as HTMLElement;
    const itemBtn = target.closest("[data-testimonial-item]") as HTMLButtonElement | null;
    if (itemBtn) {
      activateTestimonialAt(Number(itemBtn.getAttribute("data-testimonial-item") || "0"));
      return;
    }
    if (target.closest("[data-testimonial-prev]")) {
      activateTestimonialAt(activeTestimonialIdx - 1);
      return;
    }
    if (target.closest("[data-testimonial-next]")) {
      activateTestimonialAt(activeTestimonialIdx + 1);
    }
  });

  // 2. Talk to Jsomtech 4-Channel Switcher (WhatsApp / Phone / Email / Office)
  document.addEventListener("click", (e) => {
    const tabBtn = (e.target as HTMLElement).closest("[data-talk-tab]") as HTMLButtonElement | null;
    if (!tabBtn) return;
    const switcher = tabBtn.closest<HTMLElement>("[data-talk-switcher]");
    if (!switcher) return;

    const channel = tabBtn.getAttribute("data-talk-tab") || "whatsapp";
    switcher.querySelectorAll<HTMLButtonElement>("[data-talk-tab]").forEach((btn) => {
      const isAct = btn === tabBtn;
      btn.classList.toggle("bg-primary", isAct);
      btn.classList.toggle("text-white", isAct);
      btn.classList.toggle("border-primary", isAct);
      btn.classList.toggle("shadow-md", isAct);
      btn.classList.toggle("bg-box-bg", !isAct);
      btn.classList.toggle("text-heading-1", !isAct);
      btn.classList.toggle("border-box-border", !isAct);
    });

    const badge = switcher.querySelector<HTMLElement>("[data-talk-badge]");
    const heading = switcher.querySelector<HTMLElement>("[data-talk-heading]");
    const desc = switcher.querySelector<HTMLElement>("[data-talk-desc]");
    const detail = switcher.querySelector<HTMLElement>("[data-talk-detail]");
    const action = switcher.querySelector<HTMLAnchorElement>("[data-talk-primary-action]");
    const actionLabel = switcher.querySelector<HTMLElement>("[data-talk-action-label]");

    const waUrl = switcher.getAttribute("data-wa-url") || "";
    const waNum = switcher.getAttribute("data-wa-number") || "";
    const phone = switcher.getAttribute("data-phone") || "";
    const phoneHref = switcher.getAttribute("data-phone-href") || "#contact";
    const email = switcher.getAttribute("data-email") || DEFAULT_CONTACT_EMAIL;
    const office = switcher.getAttribute("data-office") || "";
    const hours = switcher.getAttribute("data-hours") || "";

    if (channel === "whatsapp") {
      if (badge) badge.textContent = "Fastest Response";
      if (heading) heading.textContent = "Message us on WhatsApp";
      if (desc) desc.textContent = "Write when it suits you. Share your project idea, a screenshot, or request a quick live demo directly with our team.";
      if (detail) detail.textContent = waNum || email;
      if (action) {
        action.href = waUrl || "#contact";
        if (waUrl) {
          action.target = "_blank";
          action.rel = "noopener noreferrer";
        } else {
          action.removeAttribute("target");
        }
      }
      if (actionLabel) actionLabel.textContent = waUrl ? "Chat on WhatsApp" : "Send Inquiry";
    } else if (channel === "phone") {
      if (badge) badge.textContent = "Direct Call";
      if (heading) heading.textContent = "Call our team directly";
      if (desc) desc.textContent = "Prefer talking through your project scope or ERP deployment live? Give us a call during working hours.";
      if (detail) detail.textContent = `${phone}${hours ? ` · ${hours}` : ""}`;
      if (action) {
        action.href = phoneHref;
        action.removeAttribute("target");
      }
      if (actionLabel) actionLabel.textContent = "Call Now";
    } else if (channel === "email") {
      if (badge) badge.textContent = "Direct Inbox";
      if (heading) heading.textContent = "Email our project desk";
      if (desc) desc.textContent = "Send proposals, project specs, RFPs, or detailed requirements straight to our official inbox.";
      if (detail) detail.textContent = email;
      if (action) {
        action.href = `mailto:${email}`;
        action.removeAttribute("target");
      }
      if (actionLabel) actionLabel.textContent = `Email ${email}`;
    } else if (channel === "office") {
      if (badge) badge.textContent = "Visit Our Studio";
      if (heading) heading.textContent = "Meet us in person";
      if (desc) desc.textContent = office || "Visit the Jsomtech team to plan your next website, software platform, or campaign together.";
      if (detail) detail.textContent = hours || "Saturday – Thursday, 8:00 AM – 5:00 PM";
      if (action) {
        action.href = waUrl || `mailto:${email}`;
        if (waUrl) {
          action.target = "_blank";
          action.rel = "noopener noreferrer";
        }
      }
      if (actionLabel) actionLabel.textContent = "Book a Studio Visit";
    }
  });

  // 3. Full-Screen Portfolio & Highlights Lightbox Gallery
  const lightbox = document.getElementById("jsom-lightbox-modal");
  let galleryNodes: HTMLElement[] = [];
  let galleryIndex = 0;

  const renderLightbox = (idx: number) => {
    if (!lightbox || galleryNodes.length === 0) return;
    galleryIndex = ((idx % galleryNodes.length) + galleryNodes.length) % galleryNodes.length;
    const node = galleryNodes[galleryIndex];

    const title = node.getAttribute("data-gallery-title") || "Showcase";
    const category = node.getAttribute("data-gallery-category") || "PORTFOLIO";
    const image = node.getAttribute("data-gallery-image") || "/images/image1.webp";
    const description = node.getAttribute("data-gallery-description") || "";
    const tags = (node.getAttribute("data-gallery-tags") || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const extLink = node.getAttribute("data-gallery-link") || "";

    const catEl = lightbox.querySelector<HTMLElement>("[data-lightbox-category]");
    const titleEl = lightbox.querySelector<HTMLElement>("[data-lightbox-title]");
    const imgEl = lightbox.querySelector<HTMLImageElement>("[data-lightbox-image]");
    const descEl = lightbox.querySelector<HTMLElement>("[data-lightbox-description]");
    const tagsEl = lightbox.querySelector<HTMLElement>("[data-lightbox-tags]");
    const extEl = lightbox.querySelector<HTMLAnchorElement>("[data-lightbox-external]");
    const inqBtn = lightbox.querySelector<HTMLButtonElement>("[data-lightbox-inquire]");

    if (catEl) catEl.textContent = category;
    if (titleEl) titleEl.textContent = title;
    if (imgEl) {
      imgEl.src = image;
      imgEl.alt = title;
    }
    if (descEl) descEl.textContent = description;
    if (tagsEl) {
      tagsEl.innerHTML = tags
        .map(
          (t) =>
            `<span class="px-2.5 py-1 rounded-full text-xs font-medium bg-body border border-box-border text-heading-3">${escapeHtml(t)}</span>`
        )
        .join("");
    }
    if (extEl) {
      if (extLink && extLink.startsWith("http")) {
        extEl.href = extLink;
        extEl.classList.remove("hidden");
        extEl.classList.add("inline-flex");
      } else {
        extEl.classList.add("hidden");
        extEl.classList.remove("inline-flex");
      }
    }
    if (inqBtn) {
      inqBtn.setAttribute("data-inquiry-topic", `Project Inquiry: ${title}`);
    }
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.add("hidden");
    lightbox.classList.remove("flex");
    document.body.classList.remove("!overflow-y-hidden");
  };

  document.addEventListener("click", (e) => {
    const target = e.target as HTMLElement;
    const openBtn = target.closest("[data-open-lightbox]");
    if (openBtn && lightbox) {
      const card = openBtn.closest<HTMLElement>("[data-gallery-item]");
      if (!card) return;
      const group = card.getAttribute("data-gallery-group") || "all";
      galleryNodes = Array.from(
        document.querySelectorAll<HTMLElement>(`[data-gallery-item][data-gallery-group="${group}"]`)
      );
      const idx = Math.max(0, galleryNodes.indexOf(card));
      renderLightbox(idx);
      lightbox.classList.remove("hidden");
      lightbox.classList.add("flex");
      document.body.classList.add("!overflow-y-hidden");
      return;
    }

    if (target.closest("[data-lightbox-close]")) {
      closeLightbox();
      return;
    }
    if (target.closest("[data-lightbox-prev]")) {
      renderLightbox(galleryIndex - 1);
      return;
    }
    if (target.closest("[data-lightbox-next]")) {
      renderLightbox(galleryIndex + 1);
      return;
    }
    const lbInq = target.closest("[data-lightbox-inquire]") as HTMLElement | null;
    if (lbInq) {
      const topic = lbInq.getAttribute("data-inquiry-topic") || "Project Inquiry";
      closeLightbox();
      const hiddenTrigger = document.createElement("button");
      hiddenTrigger.setAttribute("data-open-inquiry", "");
      hiddenTrigger.setAttribute("data-inquiry-topic", topic);
      document.body.appendChild(hiddenTrigger);
      hiddenTrigger.click();
      hiddenTrigger.remove();
    }
  });

  // 4. Blog Article Reader Modal
  const readerModal = document.getElementById("jsom-article-modal");
  const closeReader = () => {
    if (!readerModal) return;
    readerModal.classList.add("hidden");
    readerModal.classList.remove("flex");
    document.body.classList.remove("!overflow-y-hidden");
  };

  document.addEventListener("click", (e) => {
    const target = e.target as HTMLElement;
    const card = target.closest("[data-article-card]") as HTMLElement | null;
    if (card && readerModal) {
      const title = card.getAttribute("data-article-title") || "";
      const cat = card.getAttribute("data-article-category") || "INSIGHTS";
      const lang = card.getAttribute("data-article-language") || "ENGLISH";
      const date = card.getAttribute("data-article-date") || "";
      const readTime = card.getAttribute("data-article-readtime") || "";
      const img = card.getAttribute("data-article-image") || "/images/image1.webp";
      const content = card.getAttribute("data-article-content") || "";

      const setR = (sel: string, txt: string) => {
        const el = readerModal.querySelector<HTMLElement>(sel);
        if (el) el.textContent = txt;
      };
      setR("[data-reader-title]", title);
      setR("[data-reader-category]", cat);
      setR("[data-reader-language]", lang);
      setR("[data-reader-meta]", `${date}${readTime ? ` · ${readTime}` : ""}`);

      const imgEl = readerModal.querySelector<HTMLImageElement>("[data-reader-image]");
      if (imgEl) {
        imgEl.src = img;
        imgEl.alt = title;
      }
      const bodyEl = readerModal.querySelector<HTMLElement>("[data-reader-body]");
      if (bodyEl) {
        bodyEl.innerHTML = content
          .split(/\n+/)
          .filter((p) => p.trim() !== "")
          .map((p) => `<p>${escapeHtml(p.trim())}</p>`)
          .join("");
      }
      const inq = readerModal.querySelector<HTMLElement>("[data-reader-inquire]");
      if (inq) inq.setAttribute("data-inquiry-topic", `Article Inquiry: ${title}`);

      readerModal.classList.remove("hidden");
      readerModal.classList.add("flex");
      document.body.classList.add("!overflow-y-hidden");
      return;
    }

    if (target.closest("[data-reader-close]") || target === readerModal) {
      closeReader();
      return;
    }

    const rInq = target.closest("[data-reader-inquire]") as HTMLElement | null;
    if (rInq) {
      const topic = rInq.getAttribute("data-inquiry-topic") || "Consultation";
      closeReader();
      const tmp = document.createElement("button");
      tmp.setAttribute("data-open-inquiry", "");
      tmp.setAttribute("data-inquiry-topic", topic);
      document.body.appendChild(tmp);
      tmp.click();
      tmp.remove();
    }
  });

  // Escape & Arrow keyboard shortcuts for Lightbox & Reader
  document.addEventListener("keydown", (e) => {
    if (lightbox && !lightbox.classList.contains("hidden")) {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") renderLightbox(galleryIndex - 1);
      if (e.key === "ArrowRight") renderLightbox(galleryIndex + 1);
    }
    if (readerModal && !readerModal.classList.contains("hidden") && e.key === "Escape") {
      closeReader();
    }
  });
}

setupForms();
setupInteractiveWidgets();
scheduleBackgroundSync();
