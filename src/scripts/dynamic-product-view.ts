import { fetchFullSiteDataRest } from "../lib/supabase-rest";
import { buildWhatsAppUrl, DEFAULT_CONTACT_EMAIL, type ProductItem } from "../utils/data";
import {
  getProductTourContent,
  projectToProductItem,
  slugifyProductName,
  type ProductTourContent,
} from "../utils/product-tours";
import {
  renderSpotlightDashboardHtml,
  renderStageVisualHtml,
} from "../utils/animated-dashboards";
import {
  renderIsometricRoom3DHtml,
  renderProjectBuilding3DHtml,
} from "../utils/isometric-building-3d";
import {
  renderBento3DSceneHtml,
  renderBottomCtaOrbit3DHtml,
  renderTeamFeature3DIconHtml,
  renderWorkflowSkylineBannerHtml,
} from "../utils/maareeye-3d-illustrations";
import { initProductTourPage } from "./product-tour";
import { refreshImageAnimations } from "./animations";

function esc(val: unknown): string {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function stageStyle(idx: number) {
  if (idx === 0) {
    return {
      card: "bg-[#eef0f4] dark:bg-[#130c2d] border-box-border text-heading-1",
      sub: "text-heading-3",
      badge: "bg-[#130c2d] text-white",
      chip: "bg-box-bg border-box-border text-heading-2",
    };
  }
  if (idx === 1) {
    return {
      card: "bg-white dark:bg-[#000000] border-box-border text-heading-1",
      sub: "text-heading-3",
      badge: "bg-[#130c2d] text-white",
      chip: "bg-[#eef0f4] dark:bg-white/10 border-box-border text-heading-2",
    };
  }
  if (idx === 2) {
    return {
      card: "bg-[#130c2d] border-white/10 text-[#eef0f4]",
      sub: "text-[#eef0f4]/75",
      badge: "bg-[#6027ff] text-white",
      chip: "bg-white/10 border-white/15 text-white",
    };
  }
  return {
    card: "bg-[#6027ff] border-[#6027ff] text-white",
    sub: "text-white/85",
    badge: "bg-white text-[#130c2d]",
    chip: "bg-white/15 border-white/25 text-white",
  };
}

function bentoTone(tone: string) {
  if (tone === "midnight")
    return { box: "bg-[#130c2d] text-white border-white/10", sub: "text-[#eef0f4]/75" };
  if (tone === "primary")
    return { box: "bg-[#6027ff] text-white border-[#6027ff]", sub: "text-white/85" };
  if (tone === "dark")
    return { box: "bg-[#000000] text-white border-white/10", sub: "text-[#eef0f4]/75" };
  if (tone === "soft")
    return {
      box: "bg-[#eef0f4] dark:bg-[#130c2d] text-heading-1 border-box-border",
      sub: "text-heading-3",
    };
  return {
    box: "bg-white dark:bg-[#000000] text-heading-1 border-box-border",
    sub: "text-heading-3",
  };
}

function renderTopSection(
  product: ProductItem,
  tour: ProductTourContent,
  waDemoUrl: string
): string {
  const backHref = tour.itemType === "project" ? "/projects" : "/products";
  const backLabel = tour.itemType === "project" ? "Our Work" : "Products";
  const floorsTopDown = [...tour.floors].reverse();
  const useMaareeyeLayout =
    tour.template === "building_floors" ||
    (tour.visualMode !== "images" && tour.visualMode !== "animated");

  const waSvg = `<svg viewBox="0 0 24 24" class="w-4 h-4 fill-current shrink-0" aria-hidden="true"><path d="M12.03 2C6.51 2 2.04 6.47 2.04 11.99c0 1.76.46 3.48 1.33 4.99L2 22l5.16-1.35a9.96 9.96 0 004.87 1.26h.01c5.52 0 9.99-4.47 9.99-9.99S17.55 2 12.03 2zm5.82 14.16c-.25.7-1.45 1.34-2 1.42-.51.08-1.15.11-1.85-.11-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.27-5.06-4.47-.15-.2-1.21-1.61-1.21-3.07s.77-2.18 1.04-2.47c.27-.3.59-.37.79-.37h.57c.18 0 .43-.07.67.51.25.6.84 2.05.91 2.2.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.44.52-.15.15-.3.31-.13.6.17.3.77 1.27 1.65 2.05 1.13 1.01 2.09 1.32 2.39 1.47.3.15.47.12.64-.07.18-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.49.22.57.34.07.13.07.72-.18 1.42z" /></svg>`;

  if (useMaareeyeLayout) {
    return `
      <!-- SECTION 1: CLEAN STUDIO HERO + FLOATING 4-FLOOR 3D ANIMATED ISOMETRIC BUILDING -->
      <section class="relative pt-28 sm:pt-32 pb-16 md:pb-20 overflow-hidden">
        <div aria-hidden="true" class="absolute inset-0 pointer-events-none opacity-45 dark:opacity-15" style="background-image: radial-gradient(rgba(19, 12, 45, 0.12) 1px, transparent 1px); background-size: 24px 24px;"></div>
        <div class="mx-auto max-w-7xl w-full px-5 sm:px-8 md:px-14 lg:px-5 relative z-10">
          <div class="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            <div class="lg:col-span-6 space-y-5">
              <div class="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-widest text-heading-3">
                <span class="w-8 h-8 rounded-xl bg-[#130c2d] text-white inline-flex items-center justify-center text-[11px] font-bold shadow-sm">${esc(product.name.slice(0, 2).toUpperCase())}</span>
                <a href="${backHref}" class="hover:text-primary transition">${backLabel}</a>
                <span>/</span>
                <span class="text-primary">${esc(product.name)}</span>
              </div>
              <h1 class="text-4xl sm:text-5xl lg:text-[3.6rem] font-bold leading-[1.06] tracking-tight text-heading-1">
                <span class="block">${esc(tour.heroPrefix)}</span>
                <span class="block text-[#6027ff]">${esc(tour.heroHighlight)}</span>
              </h1>
              <p class="text-base sm:text-lg text-heading-3 leading-relaxed max-w-xl">${esc(tour.heroSubtitle)}</p>
              <div class="pt-2 flex flex-wrap items-center gap-4">
                ${
                  waDemoUrl
                    ? `<a href="${esc(waDemoUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-primary text-white text-sm font-semibold hover:opacity-90 transition shadow-lg shadow-primary/25">${waSvg}<span>Ask for a demo</span></a>`
                    : `<button type="button" data-open-inquiry data-inquiry-topic="${esc(`Product Demo: ${product.name}`)}" class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-white text-sm font-semibold hover:opacity-90 transition shadow-lg shadow-primary/25 cursor-pointer"><span>Ask for a demo</span><span>&rarr;</span></button>`
                }
                <a href="#inside-the-system" class="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline px-2 py-2">Take the tour &darr;</a>
              </div>
            </div>
            <div class="lg:col-span-6 flex justify-center lg:justify-end">
              <div data-parallax-wrapper data-parallax-speed="0.04" class="w-full">
                ${renderProjectBuilding3DHtml(product.name, tour.floors, tour.scene3d)}
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- SECTION 2: INSIDE THE BUILDING — GO UP ONE FLOOR AT A TIME -->
      <section id="inside-the-system" class="bg-[#130c2d] text-[#eef0f4] py-16 md:py-24 scroll-mt-16">
        <div class="mx-auto max-w-7xl w-full px-5 sm:px-8 md:px-14 lg:px-5 space-y-14">
          <div class="max-w-2xl space-y-2.5 lg:pl-24">
            <p class="inline-flex items-center gap-2 text-[#eef0f4]/75 text-xs font-bold uppercase tracking-widest">
              <span class="w-2 h-2 rounded-sm bg-[#6027ff]"></span><span>Inside the building</span>
            </p>
            <h2 class="text-3xl sm:text-4xl lg:text-[2.6rem] font-bold text-white tracking-tight">Go up one floor at a time</h2>
            <p class="text-sm sm:text-base text-[#eef0f4]/70 leading-relaxed">Each floor is a connected part of ${esc(product.name)}. They share the exact same live records, so work moves upstairs without anyone typing it twice.</p>
          </div>
          <div class="grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div class="lg:col-span-2 lg:sticky lg:top-28 flex lg:flex-col items-center gap-2.5 z-10">
              <div data-elevator-nav class="inline-flex lg:flex-col items-center gap-1.5 p-2 rounded-2xl border border-white/15 bg-[#000000]/45 backdrop-blur-md shadow-xl">
                ${floorsTopDown
                  .map(
                    (fl) =>
                      `<a href="#floor-${fl.code.toLowerCase()}" data-elevator-btn="${esc(fl.code)}" class="w-10 h-10 rounded-xl font-bold text-sm flex items-center justify-center transition duration-200 ${fl.code === "G" ? "bg-[#6027ff] text-white" : "text-[#eef0f4]/70 hover:bg-white/10 hover:text-white"}">${esc(fl.code)}</a>`
                  )
                  .join("")}
              </div>
              <span class="text-[10px] font-bold uppercase tracking-widest text-[#eef0f4]/45">Floor</span>
            </div>
            <div class="lg:col-span-10 space-y-16 md:space-y-24">
              ${tour.floors
                .map(
                  (fl, fIdx) => `
                <article id="floor-${fl.code.toLowerCase()}" data-tour-floor="${esc(fl.code)}" class="scroll-mt-28 grid md:grid-cols-12 gap-8 lg:gap-12 items-center">
                  <div class="md:col-span-6 space-y-4">
                    <p class="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#eef0f4]/70"><span class="w-1.5 h-1.5 rounded-sm bg-[#6027ff]"></span><span>${esc(fl.floorLabel)}</span></p>
                    <h3 class="text-2xl sm:text-3xl font-bold text-white leading-snug">${esc(fl.title)}</h3>
                    <p class="text-sm sm:text-base text-[#eef0f4]/70 leading-relaxed">${esc(fl.summary)}</p>
                    <div class="pt-4 divide-y divide-white/10 border-t border-white/10">
                      ${fl.modules
                        .map(
                          (m) =>
                            `<div class="py-3.5 grid sm:grid-cols-12 gap-2 sm:gap-4"><div class="sm:col-span-4 font-bold text-sm text-white">${esc(m.name)}</div><div class="sm:col-span-8 text-xs sm:text-sm text-[#eef0f4]/70 leading-relaxed">${esc(m.description)}</div></div>`
                        )
                        .join("")}
                    </div>
                  </div>
                  <div class="md:col-span-6 flex items-center justify-center">
                    <div class="w-full max-w-[440px] drop-shadow-[0_24px_32px_rgba(0,0,0,0.45)]">
                      ${renderIsometricRoom3DHtml(fl, fIdx, tour.scene3d)}
                    </div>
                  </div>
                </article>`
                )
                .join("")}
            </div>
          </div>
        </div>
      </section>`;
  }

  // Fallback when Admin explicitly selects uploaded screenshots / animated UI cards only
  return `
    <section class="relative pt-28 sm:pt-32 pb-12 overflow-hidden">
      <div class="mx-auto max-w-7xl w-full px-5 sm:px-8 md:px-14 lg:px-5 space-y-10">
        <div class="grid lg:grid-cols-12 gap-6 lg:gap-10 items-end">
          <div class="lg:col-span-6 space-y-4">
            <div class="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-widest text-heading-3">
              <span class="w-7 h-7 rounded-lg bg-primary text-white inline-flex items-center justify-center text-[11px] font-bold">${esc(product.name.slice(0, 2).toUpperCase())}</span>
              <a href="${backHref}" class="hover:text-primary transition">${backLabel}</a>
              <span>/</span>
              <span class="text-primary">${esc(product.name)}</span>
            </div>
            <h1 class="text-4xl sm:text-5xl lg:text-[3.3rem] font-bold leading-[1.08] tracking-tight text-heading-1">
              <span class="block">${esc(tour.heroPrefix)}</span>
              <span class="block text-[#6027ff]">${esc(tour.heroHighlight)}</span>
            </h1>
          </div>
          <div class="lg:col-span-6 space-y-5">
            <p class="text-base sm:text-lg text-heading-3 leading-relaxed">${esc(tour.heroSubtitle)}</p>
            <div class="flex flex-wrap items-center gap-4">
              <button type="button" data-open-inquiry data-inquiry-topic="${esc(`Product Demo: ${product.name}`)}" class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-white text-sm font-semibold hover:opacity-90 transition shadow-lg shadow-primary/25 cursor-pointer">
                <span>Ask for a demo</span><span>&rarr;</span>
              </button>
              <a href="#inside-the-system" class="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline px-1">Take the tour &darr;</a>
            </div>
          </div>
        </div>

        <div class="rounded-3xl bg-[#130c2d] border border-white/10 p-5 sm:p-8 lg:p-10 shadow-2xl">
          <div class="max-w-4xl mx-auto rounded-2xl border border-white/15 bg-black/50 p-2 sm:p-3">
            <img src="${esc(tour.dashboardImage)}" alt="${esc(product.name)} dashboard" class="w-full aspect-[16/9] object-cover rounded-xl" />
          </div>
        </div>
      </div>
    </section>

    <section id="inside-the-system" class="py-12 md:py-16 scroll-mt-20">
      <div class="mx-auto max-w-7xl w-full px-5 sm:px-8 md:px-14 lg:px-5 space-y-8">
        <div class="max-w-2xl space-y-2">
          <p class="inline-flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-widest">
            <span class="w-2 h-2 rounded-sm bg-primary"></span><span>Inside ${esc(product.name)}</span>
          </p>
          <h2 class="text-3xl sm:text-4xl font-bold text-heading-1">Follow the workflow across every team</h2>
        </div>
        <div class="grid md:grid-cols-2 gap-6">
          ${tour.floors
            .map((fl, idx) => {
              const st = stageStyle(idx);
              return `
              <article id="floor-${fl.code.toLowerCase()}" class="scroll-mt-28 group rounded-3xl border p-6 sm:p-8 flex flex-col justify-between gap-6 shadow-lg shadow-box-shadow hover:-translate-y-1 transition duration-300 ${st.card}">
                ${renderStageVisualHtml(fl, idx, product, tour.visualMode, tour.scene3d)}
                <div class="space-y-3">
                  <div class="flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-widest">
                    <span class="w-6 h-6 rounded-md inline-flex items-center justify-center font-bold ${st.badge}">${esc(fl.code)}</span>
                    <span>${esc(fl.floorLabel)}</span>
                  </div>
                  <h3 class="text-xl sm:text-2xl font-bold">${esc(fl.title)}</h3>
                  <p class="text-sm leading-relaxed ${st.sub}">${esc(fl.summary)}</p>
                </div>
                <div class="flex flex-wrap gap-2 pt-1">
                  ${fl.modules.map((m) => `<span class="px-3 py-1 rounded-full text-xs font-semibold border ${st.chip}">${esc(m.name)}</span>`).join("")}
                </div>
              </article>`;
            })
            .join("")}
        </div>
      </div>
    </section>`;
}

async function mountDynamicProductTour() {
  const root = document.getElementById("dynamic-product-tour-root");
  if (!root) return;

  const params = new URLSearchParams(window.location.search);
  const slugParam = (params.get("slug") || "").trim().toLowerCase();
  const idParam = (params.get("id") || "").trim();
  const typeParam =
    (params.get("type") || "product").trim().toLowerCase() === "project"
      ? "project"
      : "product";

  const siteData = await fetchFullSiteDataRest();
  const { settings, products, projects } = siteData;

  let product: ProductItem | undefined;
  if (typeParam === "project") {
    const matchedProj = projects.find(
      (p) => (idParam && p.id === idParam) || slugifyProductName(p.title) === slugParam
    );
    if (matchedProj) product = projectToProductItem(matchedProj);
  }
  if (!product) {
    product =
      products.find(
        (p) => (idParam && p.id === idParam) || slugifyProductName(p.name) === slugParam
      ) || products[0];
  }
  if (!product) return;

  const tour = getProductTourContent(product, typeParam);
  document.title = `${settings.brand_name} - ${product.name}`;

  const contactEmail = settings.contact_email || DEFAULT_CONTACT_EMAIL;
  const waDemoUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    `Hello ${settings.brand_name}! I would like to ask for a live demo of ${product.name}.`
  );
  const firstFaq = tour.faqs[0];
  const tf = tour.teamFeatures;

  root.innerHTML = `
    ${renderTopSection(product, tour, waDemoUrl)}

    <!-- SECTION 3: 5-CARD BENTO WITH 3D ISOMETRIC PEDESTAL SCENES -->
    <section class="py-16 md:py-20">
      <div class="mx-auto max-w-7xl w-full px-5 sm:px-8 md:px-14 lg:px-5 space-y-9">
        <div class="max-w-2xl space-y-2">
          <p class="inline-flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-widest">
            <span class="w-2 h-2 rounded-sm bg-primary"></span><span>What you can do</span>
          </p>
          <h2 class="text-3xl sm:text-4xl font-bold text-heading-1 tracking-tight">${esc(tour.bentoHeading)}</h2>
        </div>
        <div data-bento-grid class="grid md:grid-cols-3 gap-5">
          ${tour.bentoCards
            .map((card, idx) => {
              const st = bentoTone(card.tone);
              return `
              <article class="rounded-3xl border p-6 sm:p-8 flex flex-col justify-between gap-4 shadow-sm hover:-translate-y-0.5 transition duration-300 ${st.box} ${card.wide ? "md:col-span-2" : ""}">
                <div class="space-y-2 max-w-md">
                  <h3 class="text-xl font-bold">${esc(card.title)}</h3>
                  <p class="text-sm leading-relaxed ${st.sub}">${esc(card.description)}</p>
                </div>
                <div class="pt-2">
                  ${renderBento3DSceneHtml(idx, tour.scene3d)}
                </div>
              </article>`;
            })
            .join("")}
        </div>
      </div>
    </section>

    <!-- SECTION 4: FULL-WIDTH #130c2d ADOPTION STAT + CLEAN FRAMED APPLICATION DASHBOARD -->
    <section class="bg-[#130c2d] text-[#eef0f4] py-20 md:py-24">
      <div class="mx-auto max-w-7xl w-full px-5 sm:px-8 md:px-14 lg:px-5">
        <div class="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div class="lg:col-span-5 space-y-4 lg:pr-6">
            <p class="text-6xl sm:text-7xl lg:text-[84px] font-extrabold text-white tracking-tight leading-none">${esc(tour.adoptionCount.replace(/([+%]+)$/, ""))}${/[+%]+$/.test(tour.adoptionCount) ? `<span class="text-[#6027ff]">${esc(tour.adoptionCount.match(/([+%]+)$/)?.[1] || "")}</span>` : ""}</p>
            <p class="text-xl sm:text-2xl font-bold text-white leading-snug max-w-xs">${esc(tour.adoptionLabel)}</p>
            <p class="text-sm sm:text-base text-[#eef0f4]/70 leading-relaxed max-w-sm">${esc(tour.adoptionDesc)}</p>
          </div>
          <div class="lg:col-span-7">
            ${renderSpotlightDashboardHtml(product, tour)}
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 6: DEEP MIDNIGHT 3-STAGE ANIMATED ILLUSTRATED WORKFLOW -->
    <section class="bg-[#130c2d] text-[#eef0f4] py-16 md:py-20 border-t border-white/10">
      <div class="mx-auto max-w-7xl w-full px-5 sm:px-8 md:px-14 lg:px-5 space-y-10">
        <div class="max-w-2xl space-y-2.5">
          <p class="inline-flex items-center gap-2 text-[#eef0f4]/75 text-xs font-bold uppercase tracking-widest">
            <span class="w-2 h-2 rounded-sm bg-[#6027ff]"></span><span>${esc(tour.workflowEyebrow)}</span>
          </p>
          <h2 class="text-3xl sm:text-4xl font-bold text-white tracking-tight">${esc(tour.workflowTitle)}</h2>
          <p class="text-sm sm:text-base text-[#eef0f4]/70 leading-relaxed">${esc(tour.workflowSubtitle)}</p>
        </div>
        <div data-workflow-banner>
          ${renderWorkflowSkylineBannerHtml(tour.workflowSteps, tour.scene3d)}
        </div>
        <div data-workflow-steps class="grid md:grid-cols-3 gap-6 pt-2">
          ${tour.workflowSteps
            .slice(0, 3)
            .map(
              (st, idx) => `
            <article data-wf-step-card="${idx}" class="space-y-2.5 p-4 rounded-2xl border border-white/10 hover:border-[#6027ff] hover:bg-white/5 transition cursor-pointer">
              <div class="flex items-center justify-between text-[11px] font-bold uppercase tracking-widest text-[#eef0f4]/75">
                <span>Step 0${idx + 1} • ${idx === 0 ? "Start Bay" : idx === 1 ? "Dashboard Park" : "Final Report"}</span>
                <span class="text-[10px] text-white/50">Drive here &rarr;</span>
              </div>
              <h3 class="text-lg sm:text-xl font-bold text-white">${esc(st.title)}</h3>
              <p class="text-sm text-[#eef0f4]/70 leading-relaxed">${esc(st.description)}</p>
            </article>`
            )
            .join("")}
        </div>
      </div>
    </section>

    <!-- SECTION 7: WHAT YOUR TEAM CAN MANAGE — 3x2 GRID WITH LARGE 3D ISOMETRIC ICONS -->
    <section class="py-16 md:py-20">
      <div class="mx-auto max-w-7xl w-full px-5 sm:px-8 md:px-14 lg:px-5 space-y-10">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div class="space-y-2">
            <p class="inline-flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-widest">
              <span class="w-2 h-2 rounded-sm bg-primary"></span><span>System features</span>
            </p>
            <h2 class="text-3xl sm:text-4xl font-bold text-heading-1 tracking-tight">What your team can manage</h2>
          </div>
          <p class="text-sm font-medium text-heading-3">
            <span class="font-bold text-primary mr-1">${esc(tour.adoptionCount)}</span>
            <span>${esc(tour.adoptionLabel)}</span>
          </p>
        </div>
        <div data-team-features class="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
          ${tf
            .slice(0, 6)
            .map(
              (feat) => `
            <article class="group border-t border-box-border hover:border-primary pt-7 space-y-5 transition duration-300">
              <div class="py-2 group-hover:-translate-y-1 transition duration-300">
                ${renderTeamFeature3DIconHtml(feat.icon)}
              </div>
              <div class="space-y-2">
                <h3 class="text-lg font-bold text-heading-1 group-hover:text-primary transition">${esc(feat.title)}</h3>
                <p class="text-sm text-heading-3 leading-relaxed">${esc(feat.description)}</p>
              </div>
            </article>`
            )
            .join("")}
        </div>
      </div>
    </section>

    <!-- SECTION 8: SPLIT FAQ -->
    <section class="py-16 md:py-20 border-t border-box-border">
      <div class="mx-auto max-w-7xl w-full px-5 sm:px-8 md:px-14 lg:px-5 space-y-8">
        <div class="max-w-2xl space-y-2">
          <p class="inline-flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-widest">
            <span class="w-2 h-2 rounded-sm bg-primary"></span><span>FAQ</span>
          </p>
          <h2 class="text-3xl sm:text-4xl font-bold text-heading-1 tracking-tight">Frequently asked questions</h2>
        </div>
        <div data-tour-faq class="grid lg:grid-cols-12 gap-6 items-stretch">
          <div class="lg:col-span-6 space-y-2.5">
            ${tour.faqs
              .map(
                (faq, idx) => `
              <button type="button" data-tour-faq-btn="${idx}" data-faq-q="${esc(faq.question)}" data-faq-a="${esc(faq.answer)}" class="w-full text-left px-5 py-4 rounded-xl border font-semibold text-sm sm:text-base flex items-center justify-between gap-4 transition cursor-pointer ${idx === 0 ? "bg-primary text-white border-primary shadow-md" : "bg-box-bg text-heading-1 border-box-border hover:border-primary/50"}">
                <span>${esc(faq.question)}</span><span class="shrink-0">&rarr;</span>
              </button>`
              )
              .join("")}
          </div>
          <div class="lg:col-span-6 rounded-2xl bg-[#130c2d] text-[#eef0f4] p-7 sm:p-9 shadow-xl border border-white/10 flex flex-col justify-between gap-6 relative overflow-hidden">
            <div class="space-y-3 relative z-10">
              <p data-tour-faq-question class="text-xs font-bold uppercase tracking-wider text-[#eef0f4]/65">${esc(firstFaq?.question)}</p>
              <p data-tour-faq-answer class="text-lg sm:text-xl font-medium text-white leading-relaxed">${esc(firstFaq?.answer)}</p>
            </div>
            <div class="flex items-center justify-between text-xs font-semibold text-[#eef0f4]/60 pt-4 border-t border-white/10 relative z-10">
              <span data-tour-faq-counter>1 / ${tour.faqs.length}</span><span>${esc(product.name)} Help</span>
            </div>
            <span aria-hidden="true" class="absolute -bottom-8 -right-4 text-[10rem] font-bold text-white/5 leading-none select-none pointer-events-none">?</span>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 9: DEEP MIDNIGHT CTA WITH 3D ORBITING LAYERED CARDS -->
    <section class="bg-[#130c2d] text-[#eef0f4] py-16 md:py-20 relative overflow-hidden">
      <div class="mx-auto max-w-7xl w-full px-5 sm:px-8 md:px-14 lg:px-5 relative z-10">
        <div class="grid lg:grid-cols-12 gap-10 items-center">
          <div class="lg:col-span-7 space-y-5">
            <p class="inline-flex items-center gap-2 text-[#eef0f4]/75 text-xs font-bold uppercase tracking-widest">
              <span class="w-2 h-2 rounded-sm bg-[#6027ff]"></span><span>Talk to ${esc(settings.brand_name)}</span>
            </p>
            <h2 class="text-3xl sm:text-4xl lg:text-[2.7rem] font-bold text-white leading-tight tracking-tight">See ${esc(product.name)} with your own example</h2>
            <p class="text-sm sm:text-base text-[#eef0f4]/70 max-w-lg leading-relaxed">Tell us how your team handles daily operations or projects. We will walk you through the exact same steps live inside ${esc(product.name)}.</p>
            <div class="pt-2 flex flex-wrap items-center gap-3.5">
              ${waDemoUrl ? `<a href="${esc(waDemoUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-white text-sm font-semibold hover:opacity-90 transition shadow-lg shadow-primary/30"><span>Ask for a demo</span><span>&rarr;</span></a>` : `<button type="button" data-open-inquiry data-inquiry-topic="${esc(`Product Demo: ${product.name}`)}" class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-white text-sm font-semibold hover:opacity-90 transition shadow-lg shadow-primary/30 cursor-pointer"><span>Ask for a demo</span><span>&rarr;</span></button>`}
              <button type="button" data-open-inquiry data-inquiry-topic="${esc(`Custom Example Inquiry: ${product.name}`)}" class="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-white/25 bg-white/5 text-white text-sm font-semibold hover:bg-white hover:text-[#130c2d] transition cursor-pointer">Email us</button>
              <a href="mailto:${esc(contactEmail)}" class="text-xs font-semibold text-[#eef0f4]/60 hover:text-white transition hidden sm:inline">${esc(contactEmail)}</a>
            </div>
          </div>
          <div data-cta-orbit class="lg:col-span-5 flex justify-center lg:justify-end">
            ${renderBottomCtaOrbit3DHtml()}
          </div>
        </div>
      </div>
    </section>
  `;

  initProductTourPage();
  refreshImageAnimations();
}

mountDynamicProductTour();
