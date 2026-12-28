import { deliverVisitorInquiry } from "../lib/email";
import {
  fetchFullSiteDataRest,
  isSupabaseRestConfigured,
} from "../lib/supabase-rest";
import { DEFAULT_CONTACT_EMAIL, hashSiteData, type FullSiteData } from "../utils/data";
import { resolveHighlightLink } from "../utils/highlights";
import { withRequiredNavItems } from "../utils/nav";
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
  facebook: `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="w-5 h-5" viewBox="0 0 16 16"><path d="M16 8.049c0-4.446-3.582-8.05-8-8.05C3.58 0-.002 3.603-.002 8.05c0 4.017 2.926 7.347 6.75 7.951v-5.625h-2.03V8.05H6.75V6.275c0-2.017 1.195-3.131 3.022-3.131.876 0 1.791.157 1.791.157v1.98h-1.009c-.993 0-1.303.621-1.303 1.258v1.51h2.218l-.354 2.326H9.25V16c3.824-.604 6.75-3.934 6.75-7.951z"/></svg>`,
  linkedin: `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="w-5 h-5" viewBox="0 0 16 16"><path d="M0 1.146C0 .513.526 0 1.175 0h13.65C15.474 0 16 .513 16 1.146v13.708c0 .633-.526 1.146-1.175 1.146H1.175C.526 16 0 15.487 0 14.854V1.146zm4.943 12.248V6.169H2.542v7.225h2.401zm-1.2-8.212c.837 0 1.358-.554 1.358-1.248-.015-.709-.52-1.248-1.342-1.248-.822 0-1.359.54-1.359 1.248 0 .694.521 1.248 1.327 1.248h.016zm4.908 8.212V9.359c0-.216.016-.432.08-.586.173-.431.568-.878 1.232-.878.869 0 1.216.662 1.216 1.634v3.865h2.401V9.25c0-2.22-1.184-3.252-2.764-3.252-1.274 0-1.845.7-2.165 1.193v.025h-.016a5.54 5.54 0 0 1 .016-.025V6.169h-2.4c.03.678 0 7.225 0 7.225h2.4z"/></svg>`,
  twitter: `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="w-5 h-5" viewBox="0 0 16 16"><path d="M5.026 15c6.038 0 9.341-5.003 9.341-9.334 0-.14 0-.282-.006-.422A6.685 6.685 0 0 0 16 3.542a6.658 6.658 0 0 1-1.889.518 3.301 3.301 0 0 0 1.447-1.817 6.533 6.533 0 0 1-2.087.793A3.286 3.286 0 0 0 7.875 6.03a9.325 9.325 0 0 1-6.767-3.429 3.289 3.289 0 0 0 1.018 4.382A3.323 3.323 0 0 1 .64 6.575v.045a3.288 3.288 0 0 0 2.632 3.218 3.203 3.203 0 0 1-.865.115 3.23 3.23 0 0 1-.614-.057 3.283 3.283 0 0 0 3.067 2.277A6.588 6.588 0 0 1 .78 13.58a6.32 6.32 0 0 1-.78-.045A9.344 9.344 0 0 0 5.026 15z"/></svg>`,
  github: `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="w-5 h-5" viewBox="0 0 16 16"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>`,
};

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
    about,
    aboutCards,
    features,
    featureItems,
    cta,
    footer,
  } = data;

  document.title = `${settings.brand_name} - ${settings.site_title}`;
  setText("[data-site-brand-name]", settings.brand_name);
  setSrc("[data-site-logo]", settings.logo_url);

  const liveContactEmail = (settings.contact_email || "").trim() || DEFAULT_CONTACT_EMAIL;
  setText("[data-site-contact-email]", liveContactEmail);
  document.querySelectorAll<HTMLAnchorElement>("[data-site-contact-email-link]").forEach((el) => {
    el.href = `mailto:${liveContactEmail}`;
  });
  document.querySelectorAll<HTMLElement>("[data-contact-email]").forEach((el) => {
    el.setAttribute("data-contact-email", liveContactEmail);
  });

  const navList = document.querySelector("[data-site-nav-list]");
  if (navList && Array.isArray(settings.nav_items)) {
    navList.innerHTML = withRequiredNavItems(settings.nav_items)
      .map(
        (item) =>
          `<li><a href="${escapeHtml(resolveSiteHref(item.href))}" class="duration-300 font-medium ease-linear hover:text-primary py-3">${escapeHtml(item.text)}</a></li>`
      )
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

  const statsGrid = document.querySelector("[data-stats-grid]");
  if (statsGrid && stats.length > 0) {
    statsGrid.innerHTML = stats
      .map(
        (s) =>
          `<div class="text-center"><p class="font-semibold text-xl sm:text-2xl md:text-4xl text-heading-1">${escapeHtml(s.value)}</p><p class="mt-2 text-heading-3">${escapeHtml(s.label)}</p></div>`
      )
      .join("");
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
  const servicesGrid = document.querySelector("[data-services-grid]");
  if (servicesGrid && services.length > 0) {
    servicesGrid.innerHTML = services
      .map(
        (s) =>
          `<div class="p-5 sm:p-6 lg:p-8 rounded-3xl border border-box-border bg-box-bg shadow-lg shadow-box-shadow relative overflow-hidden">
            <div class="rounded-xl bg-[#eef0f4] dark:bg-[#130c2d] p-3 text-primary w-max relative" aria-hidden="true">${s.icon_svg}</div>
            <div class="mt-6 space-y-4 relative">
              <h3 class="text-lg md:text-xl font-semibold text-heading-2">${escapeHtml(s.title)}</h3>
              <p class="md:text-lg text-heading-3">${escapeHtml(s.description)}</p>
            </div>
            <span class="absolute w-32 aspect-square -bottom-16 -right-16 bg-primary/10 rounded-full"></span>
          </div>`
      )
      .join("");
  }

  const serviceSelect = document.querySelector<HTMLSelectElement>("[data-contact-service-select]");
  if (serviceSelect && services.length > 0) {
    serviceSelect.innerHTML =
      services
        .map((s) => `<option value="${escapeHtml(s.title)}">${escapeHtml(s.title)}</option>`)
        .join("") +
      `<option value="Custom Project / Consultation">Custom Project / Consultation</option>`;
  }

  setText("[data-projects-title]", settings.projects_title);
  setText("[data-projects-subtitle]", settings.projects_subtitle);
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
      .map(
        (p) => `
      <article data-project-card data-category="${escapeHtml(p.category)}" data-animate-image class="img-reveal p-5 sm:p-6 rounded-3xl border border-box-border bg-box-bg shadow-lg shadow-box-shadow relative overflow-hidden flex flex-col group hover:-translate-y-1 transition duration-300">
        <div class="relative rounded-2xl overflow-hidden bg-[#eef0f4] dark:bg-[#130c2d] aspect-[16/10] border border-box-border">
          <img src="${escapeHtml(p.image_url || "/images/image1.webp")}" width="720" height="450" sizes="(max-width: 639px) 90vw, (max-width: 1023px) 45vw, 30vw" alt="${escapeHtml(p.title)} - ${escapeHtml(p.category)} project preview" class="w-full h-full object-cover ease-linear duration-300 group-hover:scale-105" loading="lazy" decoding="async" />
          <span class="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold bg-primary text-white shadow-sm">${escapeHtml(p.category)}</span>
          ${p.is_featured ? '<span class="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#130c2d]/85 text-[#eef0f4] backdrop-blur-sm">Featured</span>' : ""}
        </div>
        <div class="mt-6 space-y-3 relative flex-1 flex flex-col">
          <h3 class="text-lg md:text-xl font-semibold text-heading-2">${escapeHtml(p.title)}</h3>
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
          <div class="pt-4 mt-auto flex items-center gap-4 border-t border-box-border">
            ${
              p.live_url
                ? `<a href="${escapeHtml(p.live_url)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"><span>Live Demo</span><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4"><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" /></svg></a>`
                : ""
            }
            ${
              p.github_url
                ? `<a href="${escapeHtml(p.github_url)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 text-sm font-semibold text-heading-2 hover:text-primary transition"><span>GitHub</span>${socialIcons.github.replace("w-5 h-5", "w-4 h-4")}</a>`
                : ""
            }
          </div>
        </div>
        <span class="absolute w-32 aspect-square -bottom-16 -right-16 bg-primary/10 rounded-full pointer-events-none"></span>
      </article>`
      )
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
      <article data-animate-image data-animate-delay="${idx * 60}" class="img-reveal p-5 sm:p-6 rounded-3xl border border-box-border bg-box-bg shadow-lg shadow-box-shadow relative overflow-hidden flex flex-col group hover:-translate-y-1 transition duration-300">
        <div class="relative rounded-2xl overflow-hidden bg-[#eef0f4] dark:bg-[#130c2d] aspect-[4/3] border border-box-border">
          <img src="${escapeHtml(h.image_url || "/images/image1.webp")}" width="720" height="540" sizes="(max-width: 639px) 90vw, (max-width: 1023px) 45vw, 30vw" alt="${escapeHtml(h.title)} - ${escapeHtml(h.category)} highlight" class="w-full h-full object-cover ease-linear duration-300 group-hover:scale-105" loading="lazy" decoding="async" />
        </div>
        <div class="mt-5 flex-1 flex flex-col relative">
          <p class="text-primary text-sm font-semibold">${escapeHtml(h.category)}</p>
          <h3 class="mt-2 text-lg md:text-xl font-semibold text-heading-2">${escapeHtml(h.title)}</h3>
          <a href="${escapeHtml(viewDetailsUrl)}" class="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
            <span>View Details</span>
            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-4 h-4"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12h15m0 0l-6.75-6.75M19.5 12l-6.75 6.75" /></svg>
          </a>
        </div>
        <span class="absolute w-32 aspect-square -bottom-16 -right-16 bg-primary/10 rounded-full pointer-events-none"></span>
      </article>`;
      })
      .join("");
  }

  setText("[data-testimonials-title]", settings.testimonials_title);
  setText("[data-testimonials-subtitle]", settings.testimonials_subtitle);
  if (Array.isArray(testimonials) && testimonials.length > 0) {
    const avg = (
      testimonials.reduce((sum, t) => sum + (Number(t.rating) || 5), 0) /
      testimonials.length
    ).toFixed(1);
    setText("[data-testimonials-avg]", `${avg} / 5.0 Verified Client Rating`);

    const testimonialsGrid = document.querySelector("[data-testimonials-grid]");
    if (testimonialsGrid) {
      const starSvg = (filled: boolean) =>
        `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-4 h-4 ${
          filled ? "text-amber-400" : "text-heading-3/25"
        }"><path fill-rule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z" clip-rule="evenodd" /></svg>`;

      testimonialsGrid.innerHTML = testimonials
        .map((item, idx) => {
          const stars = Math.min(5, Math.max(1, Math.round(Number(item.rating) || 5)));
          const initials =
            (item.client_name || "")
              .split(/\s+/)
              .filter(Boolean)
              .slice(0, 2)
              .map((part) => part[0]?.toUpperCase() || "")
              .join("") || "JT";
          const avatarHtml = item.avatar_url
            ? `<img src="${escapeHtml(item.avatar_url)}" alt="${escapeHtml(item.client_name)}" width="44" height="44" loading="lazy" decoding="async" class="w-11 h-11 rounded-full object-cover border border-box-border shrink-0" />`
            : `<div aria-hidden="true" class="w-11 h-11 rounded-full bg-gradient-to-br from-[#6027ff] to-[#130c2d] text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-sm">${escapeHtml(initials)}</div>`;

          return `
          <article data-animate-image data-animate-delay="${idx * 70}" class="img-reveal p-6 sm:p-7 rounded-3xl border border-box-border bg-box-bg shadow-lg shadow-box-shadow relative overflow-hidden flex flex-col justify-between group hover:-translate-y-1 transition duration-300">
            <div>
              <div class="flex items-center justify-between gap-3">
                <div class="flex items-center gap-1 text-amber-400" aria-label="Rated ${stars} out of 5 stars">
                  ${[0, 1, 2, 3, 4].map((i) => starSvg(i < stars)).join("")}
                </div>
                ${
                  item.service_tag
                    ? `<span class="px-3 py-1 rounded-full text-[11px] font-semibold bg-primary/10 text-primary border border-primary/20">${escapeHtml(item.service_tag)}</span>`
                    : ""
                }
              </div>
              <blockquote class="mt-5 text-heading-2 text-sm sm:text-base leading-relaxed relative">&ldquo;${escapeHtml(item.quote)}&rdquo;</blockquote>
            </div>
            <div class="mt-6 pt-5 border-t border-box-border flex items-center gap-3.5 relative z-10">
              ${avatarHtml}
              <div class="min-w-0">
                <div class="font-semibold text-heading-1 text-sm sm:text-base truncate">${escapeHtml(item.client_name)}</div>
                ${item.client_role ? `<div class="text-xs text-heading-3 truncate mt-0.5">${escapeHtml(item.client_role)}</div>` : ""}
              </div>
            </div>
            <span class="absolute w-32 aspect-square -bottom-16 -right-16 bg-primary/10 rounded-full pointer-events-none"></span>
          </article>`;
        })
        .join("");
    }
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
  const creditsEl = document.querySelector<HTMLAnchorElement>("[data-footer-credits]");
  if (creditsEl) {
    creditsEl.textContent = footer.credits_text;
    creditsEl.href = footer.credits_url;
  }
  const socialsEl = document.querySelector("[data-footer-socials]");
  if (socialsEl && Array.isArray(footer.social_links)) {
    socialsEl.innerHTML = footer.social_links
      .map(
        (s) =>
          `<a href="${escapeHtml(s.url)}" aria-label="${escapeHtml(s.platform)} profile" ${s.url.startsWith("http") ? 'target="_blank" rel="noopener noreferrer"' : ""} class="transition hover:text-primary hover:scale-105">${socialIcons[s.platform.toLowerCase()] || socialIcons.github}<span class="sr-only">${escapeHtml(s.platform)}</span></a>`
      )
      .join("");
  }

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
  if (leftGroupsEl && Array.isArray(footer.nav_groups)) {
    leftGroupsEl.innerHTML = renderFooterGroup(footer.nav_groups.slice(0, 2));
  }
  if (rightGroupsEl && Array.isArray(footer.nav_groups)) {
    rightGroupsEl.innerHTML = renderFooterGroup(footer.nav_groups.slice(2, 4));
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

  const openModal = () => {
    if (!modal) return;
    modal.classList.remove("hidden");
    modal.classList.add("flex");
  };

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

setupForms();
scheduleBackgroundSync();
