import { fetchFullSiteDataRest } from "../lib/supabase-rest";
import { buildWhatsAppUrl, DEFAULT_CONTACT_EMAIL, type ProductItem } from "../utils/data";
import {
  getProductTourContent,
  projectToProductItem,
  slugifyProductName,
  type ProductTourContent,
} from "../utils/product-tours";
import { initProductTourPage } from "./product-tour";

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
      card: "bg-primary/10 dark:bg-primary/15 border-primary/20 text-heading-1",
      sub: "text-heading-3",
      badge: "bg-primary text-white",
      chip: "bg-box-bg/90 border-box-border text-heading-2",
    };
  }
  if (idx === 1) {
    return {
      card: "bg-[#8f67ff]/15 dark:bg-[#8f67ff]/20 border-[#8f67ff]/30 text-heading-1",
      sub: "text-heading-3",
      badge: "bg-[#130c2d] text-white",
      chip: "bg-box-bg/90 border-box-border text-heading-2",
    };
  }
  if (idx === 2) {
    return {
      card: "bg-[#130c2d] border-white/10 text-[#eef0f4]",
      sub: "text-[#eef0f4]/75",
      badge: "bg-primary text-white",
      chip: "bg-white/10 border-white/15 text-white",
    };
  }
  return {
    card: "bg-primary border-primary text-white",
    sub: "text-white/85",
    badge: "bg-white text-primary",
    chip: "bg-white/15 border-white/25 text-white",
  };
}

function bentoTone(tone: string) {
  if (tone === "midnight") return { box: "bg-[#130c2d] text-white border-white/10", sub: "text-[#eef0f4]/75" };
  if (tone === "primary") return { box: "bg-[#6027ff] text-white border-[#6027ff]", sub: "text-white/85" };
  if (tone === "dark") return { box: "bg-[#0d0821] text-white border-white/10", sub: "text-[#eef0f4]/75" };
  if (tone === "soft") return { box: "bg-primary/10 dark:bg-primary/20 text-heading-1 border-primary/20", sub: "text-heading-3" };
  return { box: "bg-box-bg text-heading-1 border-box-border", sub: "text-heading-3" };
}

function renderTopSection(
  product: ProductItem,
  tour: ProductTourContent,
  waDemoUrl: string
): string {
  const backHref = tour.itemType === "project" ? "/projects" : "/products";
  const backLabel = tour.itemType === "project" ? "Our Work" : "Products";
  const floorsTopDown = [...tour.floors].reverse();

  if (tour.template === "building_floors") {
    return `
      <section class="relative pt-28 sm:pt-32 pb-14 md:pb-16 overflow-hidden">
        <div class="mx-auto max-w-7xl w-full px-5 sm:px-8 md:px-14 lg:px-5">
          <div class="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            <div class="lg:col-span-6 space-y-5">
              <div class="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-widest text-heading-3">
                <span class="w-7 h-7 rounded-lg bg-[#130c2d] text-white inline-flex items-center justify-center text-[11px] font-bold">${esc(product.name.slice(0, 2).toUpperCase())}</span>
                <a href="${backHref}" class="hover:text-primary transition">${backLabel}</a>
                <span>/</span>
                <span class="text-primary">${esc(product.name)}</span>
              </div>
              <h1 class="text-4xl sm:text-5xl lg:text-[3.4rem] font-bold leading-[1.08] tracking-tight text-heading-1">
                <span class="block">${esc(tour.heroPrefix)}</span>
                <span class="block text-gradient-animate text-transparent bg-clip-text bg-gradient-to-r from-[#6027ff] via-[#8f67ff] to-[#6027ff]">${esc(tour.heroHighlight)}</span>
              </h1>
              <p class="text-base sm:text-lg text-heading-3 leading-relaxed max-w-xl">${esc(tour.heroSubtitle)}</p>
              <div class="pt-2 flex flex-wrap items-center gap-4">
                <button type="button" data-open-inquiry data-inquiry-topic="${esc(`Product Demo: ${product.name}`)}" class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-white text-sm font-semibold hover:opacity-90 transition shadow-lg shadow-primary/25 cursor-pointer">
                  <span>Ask for a demo</span><span>&rarr;</span>
                </button>
                ${waDemoUrl ? `<a href="${esc(waDemoUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-primary/35 bg-primary/10 text-primary text-sm font-semibold hover:bg-primary hover:text-white transition">WhatsApp Demo</a>` : ""}
                <a href="#inside-the-system" class="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline px-1">Take the tour &darr;</a>
              </div>
            </div>
            <div class="lg:col-span-6 flex justify-center lg:justify-end">
              <div class="w-full max-w-lg rounded-3xl border border-box-border bg-box-bg/85 p-5 sm:p-7 shadow-xl shadow-box-shadow">
                <div class="flex items-center justify-between pb-4 mb-4 border-b border-box-border">
                  <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#130c2d] text-white text-xs font-bold">
                    <span class="w-2 h-2 rounded-full bg-[#8f67ff]"></span>
                    <span>${esc(product.name)}</span>
                  </div>
                  <span class="text-[11px] font-semibold uppercase tracking-wider text-heading-3">4 Connected Floors</span>
                </div>
                <div class="space-y-2.5">
                  ${floorsTopDown
                    .map(
                      (fl, i) => `
                    <a href="#floor-${fl.code.toLowerCase()}" class="group flex items-center justify-between gap-4 p-3.5 rounded-2xl border border-box-border bg-body/75 hover:border-primary hover:bg-primary/10 transition duration-200">
                      <div class="flex items-center gap-3.5 min-w-0">
                        <span class="w-10 h-10 rounded-xl font-bold text-sm flex items-center justify-center shrink-0 transition ${i === 0 ? "bg-primary text-white" : "bg-[#130c2d] text-[#eef0f4] group-hover:bg-primary"}">${esc(fl.code)}</span>
                        <div class="min-w-0">
                          <div class="text-[11px] font-bold uppercase tracking-wider text-primary">${esc(fl.code)} &middot; ${esc(fl.shortName)}</div>
                          <div class="text-sm font-semibold text-heading-1 truncate">${esc(fl.title)}</div>
                        </div>
                      </div>
                      <span class="text-heading-3 group-hover:text-primary text-sm">&rarr;</span>
                    </a>`
                    )
                    .join("")}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="inside-the-system" class="bg-[#130c2d] text-[#eef0f4] py-16 md:py-20 scroll-mt-20">
        <div class="mx-auto max-w-7xl w-full px-5 sm:px-8 md:px-14 lg:px-5 space-y-10">
          <div class="max-w-2xl space-y-2">
            <p class="inline-flex items-center gap-2 text-[#8f67ff] text-xs font-bold uppercase tracking-widest">
              <span class="w-2 h-2 rounded-sm bg-[#6027ff]"></span><span>Inside the building</span>
            </p>
            <h2 class="text-3xl sm:text-4xl font-bold text-white">Go up one floor at a time</h2>
            <p class="text-sm sm:text-base text-[#eef0f4]/75">Each floor is a connected department inside ${esc(product.name)} sharing live records.</p>
          </div>
          <div class="grid lg:grid-cols-12 gap-8 items-start">
            <div class="lg:col-span-2 lg:sticky lg:top-28 flex lg:flex-col items-center gap-2 z-10">
              <div data-elevator-nav class="inline-flex lg:flex-col items-center gap-1.5 p-2 rounded-2xl border border-white/15 bg-black/30">
                ${floorsTopDown
                  .map(
                    (fl) =>
                      `<a href="#floor-${fl.code.toLowerCase()}" data-elevator-btn="${esc(fl.code)}" class="w-10 h-10 rounded-xl font-bold text-sm flex items-center justify-center transition ${fl.code === "G" ? "bg-[#6027ff] text-white shadow-md" : "text-[#eef0f4]/70 hover:bg-white/10 hover:text-white"}">${esc(fl.code)}</a>`
                  )
                  .join("")}
              </div>
              <span class="text-[10px] font-bold uppercase tracking-widest text-[#eef0f4]/50">Floor</span>
            </div>
            <div class="lg:col-span-10 space-y-12 md:space-y-16">
              ${tour.floors
                .map(
                  (fl, fIdx) => `
                <article id="floor-${fl.code.toLowerCase()}" data-tour-floor="${esc(fl.code)}" class="scroll-mt-28 grid md:grid-cols-12 gap-8 items-center pb-10 border-b border-white/10 last:border-b-0 last:pb-0">
                  <div class="md:col-span-7 space-y-4">
                    <p class="text-xs font-bold uppercase tracking-widest text-[#8f67ff]">${esc(fl.floorLabel)}</p>
                    <h3 class="text-2xl sm:text-3xl font-bold text-white">${esc(fl.title)}</h3>
                    <p class="text-sm sm:text-base text-[#eef0f4]/75 leading-relaxed">${esc(fl.summary)}</p>
                    <div class="pt-3 divide-y divide-white/10 border-t border-white/10">
                      ${fl.modules
                        .map(
                          (m) =>
                            `<div class="py-3.5 grid sm:grid-cols-12 gap-2 sm:gap-4"><div class="sm:col-span-4 font-bold text-sm text-white">${esc(m.name)}</div><div class="sm:col-span-8 text-xs sm:text-sm text-[#eef0f4]/75 leading-relaxed">${esc(m.description)}</div></div>`
                        )
                        .join("")}
                    </div>
                  </div>
                  <div class="md:col-span-5">
                    <div class="rounded-3xl border border-white/10 bg-white/5 p-5 space-y-3 shadow-xl">
                      <div class="flex items-center justify-between text-xs">
                        <span class="px-2.5 py-1 rounded-full bg-[#6027ff] text-white font-bold">Floor ${esc(fl.code)}</span>
                        <span class="text-[#eef0f4]/60 font-mono text-[11px]">${esc(fl.shortName)}</span>
                      </div>
                      <img src="${esc(tour.dashboardImage)}" alt="${esc(product.name)}" class="w-full aspect-[16/10] object-cover rounded-2xl border border-white/10" />
                      <div class="flex items-center justify-between text-xs text-[#eef0f4]/70 pt-1">
                        <span>Shared live workspace</span>
                        <span class="text-[#8f67ff] font-semibold">Module ${fIdx + 1} of 4</span>
                      </div>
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

  if (tour.template === "visual_showcase") {
    return `
      <section class="relative pt-28 sm:pt-32 pb-12 overflow-hidden">
        <div class="mx-auto max-w-7xl w-full px-5 sm:px-8 md:px-14 lg:px-5 space-y-8">
          <div class="grid lg:grid-cols-12 gap-6 items-end">
            <div class="lg:col-span-7 space-y-4">
              <div class="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-widest text-heading-3">
                <a href="${backHref}" class="hover:text-primary transition">${backLabel}</a>
                <span>/</span>
                <span class="text-primary">${esc(product.category)}</span>
              </div>
              <h1 class="text-4xl sm:text-5xl font-bold leading-[1.08] tracking-tight text-heading-1">
                <span class="block">${esc(tour.heroPrefix)}</span>
                <span class="block text-gradient-animate text-transparent bg-clip-text bg-gradient-to-r from-[#6027ff] via-[#8f67ff] to-[#6027ff]">${esc(tour.heroHighlight)}</span>
              </h1>
            </div>
            <div class="lg:col-span-5 space-y-4">
              <p class="text-sm sm:text-base text-heading-3 leading-relaxed">${esc(tour.heroSubtitle)}</p>
              <div class="flex flex-wrap items-center gap-3">
                <button type="button" data-open-inquiry data-inquiry-topic="${esc(`Similar Project Inquiry: ${product.name}`)}" class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-white text-sm font-semibold hover:opacity-90 transition shadow-lg shadow-primary/25 cursor-pointer">
                  <span>Start a Similar Project</span><span>&rarr;</span>
                </button>
                ${waDemoUrl ? `<a href="${esc(waDemoUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-primary/35 bg-primary/10 text-primary text-sm font-semibold hover:bg-primary hover:text-white transition">WhatsApp Us</a>` : ""}
              </div>
            </div>
          </div>

          <div class="rounded-3xl border border-box-border bg-[#130c2d] p-4 sm:p-6 shadow-2xl overflow-hidden">
            <div class="flex flex-wrap items-center justify-between gap-2 pb-4 text-xs text-[#eef0f4]/75">
              <span class="font-bold uppercase tracking-widest text-[#8f67ff]">${esc(product.name)} &middot; Case Study</span>
              <span class="px-3 py-1 rounded-full bg-white/10 text-white font-semibold">${esc(tour.adoptionCount)} ${esc(tour.adoptionLabel)}</span>
            </div>
            <img src="${esc(tour.dashboardImage)}" alt="${esc(product.name)}" class="w-full aspect-[16/9] object-cover rounded-2xl border border-white/10" />
            ${
              Array.isArray(product.features) && product.features.length > 0
                ? `<div class="flex flex-wrap gap-2 pt-4">${product.features.map((t) => `<span class="px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-white border border-white/15">${esc(t)}</span>`).join("")}</div>`
                : ""
            }
          </div>
        </div>
      </section>

      <section id="inside-the-system" class="py-12 md:py-16 scroll-mt-20">
        <div class="mx-auto max-w-7xl w-full px-5 sm:px-8 md:px-14 lg:px-5 space-y-8">
          <div class="max-w-2xl space-y-2">
            <p class="inline-flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-widest">
              <span class="w-2 h-2 rounded-sm bg-primary"></span><span>Project Breakdown</span>
            </p>
            <h2 class="text-3xl sm:text-4xl font-bold text-heading-1">How we crafted ${esc(product.name)}</h2>
          </div>
          <div class="grid md:grid-cols-2 gap-6">
            ${tour.floors
              .map((fl, idx) => {
                const st = stageStyle(idx);
                return `
                <article class="rounded-3xl border p-6 sm:p-7 space-y-4 shadow-lg shadow-box-shadow flex flex-col justify-between ${st.card}">
                  <div class="space-y-3">
                    <div class="flex items-center gap-2.5 text-xs font-bold uppercase tracking-widest">
                      <span class="w-7 h-7 rounded-lg inline-flex items-center justify-center font-bold ${st.badge}">${esc(fl.code)}</span>
                      <span>${esc(fl.floorLabel)}</span>
                    </div>
                    <h3 class="text-xl sm:text-2xl font-bold">${esc(fl.title)}</h3>
                    <p class="text-sm leading-relaxed ${st.sub}">${esc(fl.summary)}</p>
                  </div>
                  <div class="flex flex-wrap gap-2 pt-3">
                    ${fl.modules.map((m) => `<span class="px-3 py-1 rounded-full text-xs font-semibold border ${st.chip}">${esc(m.name)}</span>`).join("")}
                  </div>
                </article>`;
              })
              .join("")}
          </div>
        </div>
      </section>`;
  }

  // Default: dashboard_cards (Screenshots 4-7 Style)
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
              <span class="block text-gradient-animate text-transparent bg-clip-text bg-gradient-to-r from-[#6027ff] via-[#8f67ff] to-[#6027ff]">${esc(tour.heroHighlight)}</span>
            </h1>
          </div>
          <div class="lg:col-span-6 space-y-5">
            <p class="text-base sm:text-lg text-heading-3 leading-relaxed">${esc(tour.heroSubtitle)}</p>
            <div class="flex flex-wrap items-center gap-4">
              <button type="button" data-open-inquiry data-inquiry-topic="${esc(`Product Demo: ${product.name}`)}" class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-white text-sm font-semibold hover:opacity-90 transition shadow-lg shadow-primary/25 cursor-pointer">
                <span>Ask for a demo</span><span>&rarr;</span>
              </button>
              ${waDemoUrl ? `<a href="${esc(waDemoUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-primary/35 bg-primary/10 text-primary text-sm font-semibold hover:bg-primary hover:text-white transition">WhatsApp Demo</a>` : ""}
              <a href="#inside-the-system" class="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline px-1">Take the tour &darr;</a>
            </div>
          </div>
        </div>

        <div class="rounded-3xl bg-[#130c2d] border border-white/10 p-5 sm:p-8 lg:p-10 shadow-2xl relative overflow-hidden">
          <div class="text-center mb-5 relative z-10">
            <span class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-white">
              <span class="text-[#8f67ff] font-bold">${esc(tour.adoptionCount)}</span>
              <span>${esc(tour.adoptionLabel)}</span>
            </span>
          </div>
          <div class="relative z-10 max-w-4xl mx-auto">
            <div class="rounded-2xl border border-white/15 bg-black/50 p-2 sm:p-3 shadow-2xl">
              <div class="flex items-center gap-1.5 px-2 pb-2">
                <span class="w-2.5 h-2.5 rounded-full bg-rose-400/80"></span>
                <span class="w-2.5 h-2.5 rounded-full bg-amber-400/80"></span>
                <span class="w-2.5 h-2.5 rounded-full bg-emerald-400/80"></span>
                <span class="ml-2 text-[11px] text-white/55 font-mono truncate">${esc(tour.slug)}.jsomtech.com/dashboard</span>
              </div>
              <img src="${esc(tour.dashboardImage)}" alt="${esc(product.name)} dashboard" class="w-full aspect-[16/9] object-cover rounded-xl" />
            </div>
            <div class="hidden md:flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-box-bg border border-box-border shadow-xl absolute -bottom-4 -left-4">
              <span class="w-8 h-8 rounded-xl bg-primary text-white text-xs font-bold flex items-center justify-center">G</span>
              <div class="text-xs">
                <div class="font-bold text-heading-1">${esc(tour.floors[0]?.shortName || "CORE")}</div>
                <div class="text-[11px] text-heading-3">Live synced</div>
              </div>
            </div>
            <div class="hidden md:flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-primary text-white shadow-xl absolute -bottom-4 -right-4">
              <span class="w-8 h-8 rounded-xl bg-white/15 text-white text-xs font-bold flex items-center justify-center">3</span>
              <div class="text-xs">
                <div class="font-bold">${esc(tour.floors[3]?.shortName || "REPORTS")}</div>
                <div class="text-[11px] text-white/80">Real-time KPIs</div>
              </div>
            </div>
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
          <p class="text-sm sm:text-base text-heading-3">Every stage connects cleanly to the next so your staff never retype data.</p>
        </div>
        <div class="grid md:grid-cols-2 gap-6">
          ${tour.floors
            .map((fl, idx) => {
              const st = stageStyle(idx);
              return `
              <article class="rounded-3xl border p-6 sm:p-8 flex flex-col justify-between gap-6 shadow-lg shadow-box-shadow hover:-translate-y-1 transition duration-300 ${st.card}">
                <div class="rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 bg-[#130c2d]/20 aspect-[16/9]">
                  <img src="${esc(tour.dashboardImage)}" alt="${esc(product.name)} - ${esc(fl.shortName)}" class="w-full h-full object-cover" />
                </div>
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
  const typeParam = (params.get("type") || "product").trim().toLowerCase() === "project" ? "project" : "product";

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
  const calc = tour.calculator;
  const initialTotal = calc.defaultQty * calc.unitPrice + calc.extraFee;
  const initialVarCost = calc.defaultQty * calc.unitCost;
  const initialNet = initialTotal - initialVarCost - calc.fixedCost;
  const firstFaq = tour.faqs[0];
  const tf = tour.teamFeatures;
  const barcodeWidths = [2, 4, 1, 3, 2, 1, 4, 2, 3, 1, 2, 4, 1, 2, 3, 2, 1, 4, 2];

  root.innerHTML = `
    ${renderTopSection(product, tour, waDemoUrl)}

    <!-- 5-Card Bento -->
    <section class="py-12 md:py-16">
      <div class="mx-auto max-w-7xl w-full px-5 sm:px-8 md:px-14 lg:px-5 space-y-8">
        <div class="max-w-2xl space-y-2">
          <p class="inline-flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-widest">
            <span class="w-2 h-2 rounded-sm bg-primary"></span><span>What you can do</span>
          </p>
          <h2 class="text-3xl sm:text-4xl font-bold text-heading-1">${esc(tour.bentoHeading)}</h2>
        </div>
        <div class="grid md:grid-cols-3 gap-5">
          ${tour.bentoCards
            .map((card, idx) => {
              const st = bentoTone(card.tone);
              return `
              <article class="rounded-3xl border p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-lg shadow-box-shadow hover:-translate-y-1 transition duration-300 ${st.box} ${card.wide ? "md:col-span-2" : ""}">
                <div class="space-y-2 max-w-md">
                  <h3 class="text-xl font-bold">${esc(card.title)}</h3>
                  <p class="text-sm leading-relaxed ${st.sub}">${esc(card.description)}</p>
                </div>
                <div class="flex items-center justify-between pt-2">
                  <span class="w-8 h-8 rounded-xl bg-primary/20 text-primary font-bold text-xs flex items-center justify-center">0${idx + 1}</span>
                  <span class="text-sm font-bold opacity-70">&rarr;</span>
                </div>
              </article>`;
            })
            .join("")}
        </div>
      </div>
    </section>

    <!-- Stat + Framed Dashboard + Thermal Receipt Calculator -->
    <section class="bg-[#130c2d] text-[#eef0f4] py-16 md:py-20">
      <div class="mx-auto max-w-7xl w-full px-5 sm:px-8 md:px-14 lg:px-5 space-y-16">
        <div class="grid lg:grid-cols-12 gap-8 items-center">
          <div class="lg:col-span-4 space-y-3">
            <p class="text-5xl sm:text-6xl font-bold text-white tracking-tight">${esc(tour.adoptionCount)}</p>
            <p class="text-lg font-semibold text-white">${esc(tour.adoptionLabel)}</p>
            <p class="text-sm text-[#eef0f4]/75 leading-relaxed">${esc(tour.adoptionDesc)}</p>
          </div>
          <div class="lg:col-span-8">
            <div class="rounded-3xl border border-white/15 bg-black/40 p-2.5 sm:p-3 shadow-2xl">
              <div class="flex items-center gap-1.5 px-2.5 pb-2">
                <span class="w-2.5 h-2.5 rounded-full bg-rose-400/80"></span>
                <span class="w-2.5 h-2.5 rounded-full bg-amber-400/80"></span>
                <span class="w-2.5 h-2.5 rounded-full bg-emerald-400/80"></span>
                <span class="ml-2 text-[11px] text-white/55 font-mono truncate">${esc(tour.slug)}.jsomtech.com</span>
              </div>
              <img src="${esc(tour.dashboardImage)}" alt="${esc(product.name)}" class="w-full aspect-[16/9] object-cover rounded-2xl" />
            </div>
          </div>
        </div>

        <div data-product-calc data-calc-qty="${calc.defaultQty}" data-calc-min="${calc.minQty}" data-calc-max="${calc.maxQty}" data-calc-step="${calc.step}" data-calc-unit-price="${calc.unitPrice}" data-calc-extra-fee="${calc.extraFee}" data-calc-unit-cost="${calc.unitCost}" data-calc-fixed-cost="${calc.fixedCost}" data-calc-addon-price="${calc.addonPrice || 0}" class="pt-10 border-t border-white/10 space-y-8">
          <div class="max-w-2xl space-y-2">
            <p class="inline-flex items-center gap-2 text-[#8f67ff] text-xs font-bold uppercase tracking-widest">
              <span class="w-2 h-2 rounded-sm bg-[#6027ff]"></span><span>${esc(calc.eyebrow)}</span>
            </p>
            <h2 class="text-3xl sm:text-4xl font-bold text-white">${esc(calc.title)}</h2>
            <p class="text-sm sm:text-base text-[#eef0f4]/75 leading-relaxed">${esc(calc.description)}</p>
          </div>
          <div class="grid lg:grid-cols-12 gap-6 items-center">
            <div class="lg:col-span-7 rounded-3xl bg-white text-[#130c2d] p-7 sm:p-9 shadow-2xl space-y-6">
              <div class="flex items-center justify-between gap-4 border-b border-[#130c2d]/10 pb-4">
                <span class="text-xs font-bold uppercase tracking-widest text-primary">Interactive Simulation</span>
                <span class="text-xs font-semibold text-[#130c2d]/60">$${calc.unitPrice.toLocaleString()} / ${esc(calc.unitSingular)}</span>
              </div>
              <div class="flex items-center justify-center gap-6 sm:gap-10 py-3">
                <button type="button" data-calc-dec class="w-12 h-12 rounded-full border-2 border-[#130c2d]/15 hover:border-primary hover:bg-primary hover:text-white text-[#130c2d] text-2xl font-bold flex items-center justify-center transition cursor-pointer">&minus;</button>
                <div class="text-center min-w-[130px]">
                  <div data-calc-qty-display class="text-4xl sm:text-5xl font-bold text-[#130c2d]">${calc.defaultQty}</div>
                  <div class="text-xs font-semibold uppercase tracking-wider text-[#130c2d]/60 mt-1">${esc(calc.unitLabel)}</div>
                </div>
                <button type="button" data-calc-inc class="w-12 h-12 rounded-full border-2 border-[#130c2d]/15 hover:border-primary hover:bg-primary hover:text-white text-[#130c2d] text-2xl font-bold flex items-center justify-center transition cursor-pointer">+</button>
              </div>
              ${
                calc.addonLabel && Number(calc.addonPrice) > 0
                  ? `<div class="flex justify-center pt-1"><label class="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl border border-[#130c2d]/15 bg-[#eef0f4]/60 text-xs sm:text-sm font-semibold text-[#130c2d] cursor-pointer hover:border-primary transition"><input type="checkbox" data-calc-addon-toggle class="accent-[#6027ff] w-4 h-4" /><span>${esc(calc.addonLabel)}</span></label></div>`
                  : ""
              }
            </div>

            <div class="lg:col-span-5 flex justify-center">
              <div class="w-full max-w-sm rounded-3xl bg-white text-[#130c2d] p-6 sm:p-7 shadow-2xl border-t-8 border-[#6027ff] font-mono text-xs sm:text-sm space-y-4">
                <div class="text-center pb-3 border-b border-dashed border-[#130c2d]/20">
                  <div class="text-[11px] font-bold uppercase tracking-widest text-[#130c2d]/60">${esc(calc.exampleLabel)}</div>
                </div>
                <div class="space-y-2.5">
                  <div class="flex items-center justify-between"><span class="text-[#130c2d]/70">Base (${esc(calc.unitLabel)})</span><span data-calc-line1 class="font-bold">${calc.defaultQty} &times; $${calc.unitPrice.toLocaleString()}</span></div>
                  ${calc.extraFee > 0 ? `<div class="flex items-center justify-between"><span class="text-[#130c2d]/70">${esc(calc.extraFeeLabel)}</span><span class="font-bold">$${calc.extraFee.toLocaleString()}</span></div>` : ""}
                  <div data-calc-addon-row class="hidden flex items-center justify-between text-primary"><span>Optional add-on</span><span data-calc-addon-amt class="font-bold">$0</span></div>
                  <div class="flex items-center justify-between pt-2 border-t border-dashed border-[#130c2d]/20"><span class="font-bold">Gross invoice</span><span data-calc-total class="font-bold">$${initialTotal.toLocaleString()}</span></div>
                  <div class="flex items-center justify-between text-[#130c2d]/70"><span>${esc(calc.unitCostLabel)}</span><span data-calc-cost>-$${initialVarCost.toLocaleString()}</span></div>
                  ${calc.fixedCost > 0 ? `<div class="flex items-center justify-between text-[#130c2d]/70"><span>${esc(calc.fixedCostLabel)}</span><span>-$${calc.fixedCost.toLocaleString()}</span></div>` : ""}
                </div>
                <div class="pt-4 border-t border-dashed border-[#130c2d]/25 text-center space-y-1">
                  <div class="text-[11px] uppercase tracking-widest text-[#130c2d]/60">${esc(calc.resultLabel)}</div>
                  <div data-calc-net class="text-3xl sm:text-4xl font-bold text-[#6027ff] font-sans">$${initialNet.toLocaleString()}</div>
                  <p class="text-[11px] text-[#130c2d]/55 font-sans leading-relaxed pt-1">${esc(calc.footnote)}</p>
                </div>
                <div aria-hidden="true" class="pt-2 flex items-center justify-center gap-1 opacity-75">
                  ${barcodeWidths.map((w) => `<span class="h-7 bg-[#130c2d] inline-block" style="width:${w}px"></span>`).join("")}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 3-Panel Full-Width Illustrated Workflow Strip (Screenshot 6) -->
    <section class="py-12 md:py-16 space-y-8">
      <div class="mx-auto max-w-7xl w-full px-5 sm:px-8 md:px-14 lg:px-5 space-y-2">
        <p class="inline-flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-widest">
          <span class="w-2 h-2 rounded-sm bg-primary"></span><span>${esc(tour.workflowEyebrow)}</span>
        </p>
        <h2 class="text-3xl sm:text-4xl font-bold text-heading-1">${esc(tour.workflowTitle)}</h2>
        <p class="text-sm sm:text-base text-heading-3 max-w-2xl">${esc(tour.workflowSubtitle)}</p>
      </div>
      <div class="grid md:grid-cols-3 border-y border-box-border">
        ${tour.workflowSteps
          .slice(0, 3)
          .map((st, idx) => {
            const panelTone =
              idx === 0
                ? "bg-primary/10 dark:bg-primary/15 text-heading-1"
                : idx === 1
                  ? "bg-[#8f67ff]/15 dark:bg-[#8f67ff]/20 text-heading-1"
                  : "bg-gradient-to-br from-[#6027ff] to-[#3914a8] text-white";
            const subTone = idx === 2 ? "text-white/85" : "text-heading-3";
            const numTone = idx === 2 ? "text-white" : "text-primary";
            return `
            <article class="p-8 sm:p-10 lg:p-12 flex flex-col justify-between gap-8 min-h-[280px] ${panelTone}">
              <div class="space-y-3">
                <div class="text-4xl sm:text-5xl font-bold leading-none ${numTone}">${idx + 1}</div>
                <h3 class="text-xl sm:text-2xl font-bold">${esc(st.title)}</h3>
                <p class="text-sm sm:text-base leading-relaxed max-w-sm ${subTone}">${esc(st.description)}</p>
              </div>
              <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-widest opacity-80">
                <span class="w-6 h-6 rounded-full inline-flex items-center justify-center ${idx === 2 ? "bg-white text-primary" : "bg-primary text-white"}">&checkmark;</span>
                <span>Stage 0${idx + 1} Verified</span>
              </div>
            </article>`;
          })
          .join("")}
      </div>
    </section>

    <!-- Asymmetric 6-Card Team Features Bento -->
    <section class="py-12 md:py-16">
      <div class="mx-auto max-w-7xl w-full px-5 sm:px-8 md:px-14 lg:px-5 space-y-8">
        <div class="max-w-2xl space-y-2">
          <p class="inline-flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-widest">
            <span class="w-2 h-2 rounded-sm bg-primary"></span><span>System features</span>
          </p>
          <h2 class="text-3xl sm:text-4xl font-bold text-heading-1">What your team can manage</h2>
        </div>
        <div class="grid md:grid-cols-3 gap-5">
          <div class="md:col-span-2 grid sm:grid-cols-2 gap-5">
            ${tf[0] ? `<article class="sm:col-span-2 rounded-3xl border border-primary/20 bg-primary/10 dark:bg-primary/15 p-6 sm:p-7 flex flex-col justify-between gap-4 shadow-sm"><div class="space-y-2 max-w-lg"><h3 class="text-xl font-bold text-heading-1">${esc(tf[0].title)}</h3><p class="text-sm text-heading-3 leading-relaxed">${esc(tf[0].description)}</p></div><span class="text-xs font-bold uppercase tracking-wider text-primary">Core Module 01</span></article>` : ""}
            ${tf[2] ? `<article class="rounded-3xl border border-box-border bg-box-bg p-6 flex flex-col justify-between gap-4 shadow-sm"><div class="space-y-2"><h3 class="text-lg font-bold text-heading-1">${esc(tf[2].title)}</h3><p class="text-sm text-heading-3 leading-relaxed">${esc(tf[2].description)}</p></div><span class="text-xs font-bold uppercase tracking-wider text-primary">Core Module 03</span></article>` : ""}
            ${tf[3] ? `<article class="rounded-3xl border border-[#8f67ff]/25 bg-[#8f67ff]/15 dark:bg-[#8f67ff]/20 p-6 flex flex-col justify-between gap-4 shadow-sm"><div class="space-y-2"><h3 class="text-lg font-bold text-heading-1">${esc(tf[3].title)}</h3><p class="text-sm text-heading-3 leading-relaxed">${esc(tf[3].description)}</p></div><span class="text-xs font-bold uppercase tracking-wider text-primary">Core Module 04</span></article>` : ""}
          </div>
          ${tf[1] ? `<article class="rounded-3xl border border-white/10 bg-[#130c2d] text-[#eef0f4] p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-xl"><div class="space-y-3"><h3 class="text-xl font-bold text-white">${esc(tf[1].title)}</h3><p class="text-sm text-[#eef0f4]/75 leading-relaxed">${esc(tf[1].description)}</p></div><div class="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-2 text-xs"><div class="flex items-center justify-between text-white font-semibold"><span>Live Module</span><span class="text-[#8f67ff]">Active</span></div><div class="h-1.5 rounded-full bg-white/10 overflow-hidden"><div class="h-full w-4/5 bg-gradient-to-r from-[#6027ff] to-[#8f67ff] rounded-full"></div></div></div></article>` : ""}
          ${tf[4] ? `<article class="rounded-3xl border border-white/10 bg-[#0d0821] text-[#eef0f4] p-6 sm:p-7 flex flex-col justify-between gap-4 shadow-lg"><div class="space-y-2"><h3 class="text-lg font-bold text-white">${esc(tf[4].title)}</h3><p class="text-sm text-[#eef0f4]/75 leading-relaxed">${esc(tf[4].description)}</p></div><span class="text-xs font-bold uppercase tracking-wider text-[#8f67ff]">Core Module 05</span></article>` : ""}
          ${tf[5] ? `<article class="md:col-span-2 rounded-3xl border border-box-border bg-box-bg p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-sm"><div class="space-y-2 max-w-lg"><h3 class="text-xl font-bold text-heading-1">${esc(tf[5].title)}</h3><p class="text-sm text-heading-3 leading-relaxed">${esc(tf[5].description)}</p></div><div aria-hidden="true" class="flex items-end gap-2 shrink-0"><span class="w-3.5 h-8 rounded-t bg-primary/30"></span><span class="w-3.5 h-12 rounded-t bg-primary/55"></span><span class="w-3.5 h-16 rounded-t bg-primary/80"></span><span class="w-3.5 h-20 rounded-t bg-primary"></span></div></article>` : ""}
        </div>
      </div>
    </section>

    <!-- Split FAQ -->
    <section class="py-12 md:py-16 border-t border-box-border">
      <div class="mx-auto max-w-7xl w-full px-5 sm:px-8 md:px-14 lg:px-5 space-y-8">
        <div class="max-w-2xl space-y-2">
          <p class="inline-flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-widest">
            <span class="w-2 h-2 rounded-sm bg-primary"></span><span>FAQ</span>
          </p>
          <h2 class="text-3xl sm:text-4xl font-bold text-heading-1">Frequently asked questions</h2>
        </div>
        <div data-tour-faq class="grid lg:grid-cols-12 gap-6 items-stretch">
          <div class="lg:col-span-6 space-y-2.5">
            ${tour.faqs
              .map(
                (faq, idx) => `
              <button type="button" data-tour-faq-btn="${idx}" data-faq-q="${esc(faq.question)}" data-faq-a="${esc(faq.answer)}" class="w-full text-left px-5 py-4 rounded-2xl border font-semibold text-sm sm:text-base flex items-center justify-between gap-4 transition cursor-pointer ${idx === 0 ? "bg-primary text-white border-primary shadow-md" : "bg-box-bg text-heading-1 border-box-border hover:border-primary/50"}">
                <span>${esc(faq.question)}</span><span class="shrink-0">&rarr;</span>
              </button>`
              )
              .join("")}
          </div>
          <div class="lg:col-span-6 rounded-3xl bg-[#130c2d] text-[#eef0f4] p-7 sm:p-9 shadow-xl border border-white/10 flex flex-col justify-between gap-6 relative overflow-hidden">
            <div class="space-y-3 relative z-10">
              <p data-tour-faq-question class="text-xs font-bold uppercase tracking-wider text-[#8f67ff]">${esc(firstFaq?.question)}</p>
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

    <!-- Full-Width Brand-Colored Conversion Banner (Screenshot 7) -->
    <section class="bg-gradient-to-r from-[#6027ff] via-[#5220e0] to-[#3914a8] text-white py-16 md:py-20 relative overflow-hidden">
      <div class="mx-auto max-w-3xl w-full px-5 text-center space-y-6 relative z-10">
        <p class="inline-flex items-center gap-2 text-white/85 text-xs font-bold uppercase tracking-widest">
          <span class="w-2 h-2 rounded-sm bg-white"></span><span>Talk to ${esc(settings.brand_name)}</span>
        </p>
        <h2 class="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight">See ${esc(product.name)} with your own example</h2>
        <p class="text-sm sm:text-base text-white/85 max-w-xl mx-auto">Tell us what your team needs and we will walk you through a tailored live setup.</p>
        <div class="pt-2 flex flex-wrap justify-center gap-3.5">
          ${waDemoUrl ? `<a href="${esc(waDemoUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-primary text-sm font-bold hover:bg-[#eef0f4] transition shadow-lg">Ask for a demo</a>` : `<button type="button" data-open-inquiry data-inquiry-topic="${esc(`Product Demo: ${product.name}`)}" class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-primary text-sm font-bold hover:bg-[#eef0f4] transition shadow-lg cursor-pointer">Ask for a demo</button>`}
          <button type="button" data-open-inquiry data-inquiry-topic="${esc(`Product Demo: ${product.name}`)}" class="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/35 bg-white/10 text-white text-sm font-semibold hover:bg-white/20 transition cursor-pointer">Email us</button>
          <a href="mailto:${esc(contactEmail)}" class="inline-flex items-center gap-1.5 px-4 py-3 text-xs font-semibold text-white/80 hover:text-white transition">${esc(contactEmail)}</a>
        </div>
      </div>
    </section>
  `;

  initProductTourPage();
}

mountDynamicProductTour();
