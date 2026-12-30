import type { ProductItem } from "./data";
import type { ProductFloor, ProductTourContent } from "./product-tours";

function esc(val: unknown): string {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Renders either a custom uploaded screenshot for a stage OR a unique,
 * live-animated mini-dashboard tailored to that stage index (0..3).
 */
export function renderStageVisualHtml(
  floor: ProductFloor,
  idx: number,
  product: ProductItem,
  visualMode: "auto" | "animated" | "images" = "auto"
): string {
  const customImg = (floor.imageUrl || "").trim();
  const useCustomImage =
    visualMode !== "animated" &&
    Boolean(customImg) &&
    customImg !== (product.image_url || "").trim();

  if (useCustomImage) {
    return `
      <div class="rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 bg-[#130c2d] aspect-[16/10] shadow-inner">
        <img
          src="${esc(customImg)}"
          alt="${esc(product.name)} - ${esc(floor.title)}"
          width="640"
          height="400"
          loading="lazy"
          decoding="async"
          class="w-full h-full object-cover group-hover:scale-105 transition duration-500"
        />
      </div>`;
  }

  const mod1 = floor.modules[0]?.name || floor.shortName || "Primary Module";
  const mod2 = floor.modules[1]?.name || "Live Automation";
  const mod3 = floor.modules[2]?.name || "Instant Sync";
  const domain = `${product.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.jsomtech.com`;

  // Stage 0 (G): Live Directory & Intake Board
  if (idx === 0) {
    return `
      <div class="rounded-2xl border border-primary/20 bg-white dark:bg-[#0f0a24] text-[#130c2d] dark:text-[#eef0f4] p-4 shadow-md aspect-[16/10] flex flex-col justify-between overflow-hidden relative">
        <div class="flex items-center justify-between gap-2 pb-2.5 border-b border-black/10 dark:border-white/10">
          <div class="flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-rose-400"></span>
            <span class="w-2 h-2 rounded-full bg-amber-400"></span>
            <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span class="ml-1.5 text-[10px] font-bold uppercase tracking-wider text-primary truncate">${esc(floor.shortName)}</span>
          </div>
          <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold">
            <span class="w-1.5 h-1.5 rounded-full bg-primary animate-ping"></span>
            Live Intake
          </span>
        </div>

        <div class="space-y-2 my-auto py-1">
          ${[
            { code: "01", title: mod1, meta: "New record verified", pill: "Active", delay: "0s" },
            { code: "02", title: mod2, meta: "Auto-assigned to team", pill: "Synced", delay: "0.6s" },
            { code: "03", title: `${floor.shortName} Queue`, meta: "WhatsApp alert sent", pill: "Ready", delay: "1.2s" },
          ]
            .map(
              (row) => `
            <div class="dash-row-pulse flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#eef0f4]/80 dark:bg-white/5 border border-black/5 dark:border-white/10" style="animation-delay:${row.delay}">
              <div class="flex items-center gap-2.5 min-w-0">
                <span class="w-6 h-6 rounded-lg bg-primary text-white text-[10px] font-bold flex items-center justify-center shrink-0">${row.code}</span>
                <div class="min-w-0">
                  <div class="text-[11px] font-bold truncate">${esc(row.title)}</div>
                  <div class="text-[9px] opacity-65 truncate">${row.meta}</div>
                </div>
              </div>
              <span class="px-2 py-0.5 rounded-full bg-primary/15 text-primary text-[9px] font-bold shrink-0">${row.pill}</span>
            </div>`
            )
            .join("")}
        </div>

        <div class="flex items-center justify-between text-[10px] opacity-70 pt-2 border-t border-black/10 dark:border-white/10">
          <span class="font-mono truncate">${esc(domain)}</span>
          <span class="font-bold text-primary">100% Synced</span>
        </div>
      </div>`;
  }

  // Stage 1 (1): Workflow, Schedule & Matrix Board
  if (idx === 1) {
    return `
      <div class="rounded-2xl border border-[#8f67ff]/30 bg-white dark:bg-[#0f0a24] text-[#130c2d] dark:text-[#eef0f4] p-4 shadow-md aspect-[16/10] flex flex-col justify-between overflow-hidden relative">
        <div class="flex items-center justify-between gap-2 pb-2 border-b border-black/10 dark:border-white/10">
          <div class="flex items-center gap-2 min-w-0">
            <span class="px-2 py-0.5 rounded-md bg-[#130c2d] text-white text-[10px] font-bold">${esc(floor.code)}</span>
            <span class="text-[11px] font-bold truncate">${esc(mod1)}</span>
          </div>
          <span class="text-[10px] font-bold text-primary">96% On-Track</span>
        </div>

        <div class="space-y-2.5 my-auto py-1">
          <div class="grid grid-cols-3 gap-2 text-center">
            <div class="rounded-xl bg-primary/10 dark:bg-primary/20 p-2">
              <div class="text-sm font-bold text-primary">24</div>
              <div class="text-[9px] opacity-75 truncate">${esc(mod1)}</div>
            </div>
            <div class="rounded-xl bg-[#eef0f4] dark:bg-white/10 p-2">
              <div class="text-sm font-bold">18</div>
              <div class="text-[9px] opacity-75 truncate">${esc(mod2)}</div>
            </div>
            <div class="rounded-xl bg-[#130c2d] text-white p-2">
              <div class="text-sm font-bold text-[#8f67ff]">99%</div>
              <div class="text-[9px] opacity-80">Accuracy</div>
            </div>
          </div>

          <div class="space-y-1.5">
            ${[
              { label: mod1, pct: "88%", delay: "0s" },
              { label: mod2, pct: "94%", delay: "0.4s" },
              { label: mod3, pct: "79%", delay: "0.8s" },
            ]
              .map(
                (bar) => `
              <div class="space-y-1">
                <div class="flex justify-between text-[10px] font-semibold">
                  <span class="truncate">${esc(bar.label)}</span>
                  <span class="text-primary">${bar.pct}</span>
                </div>
                <div class="h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                  <div class="dash-progress-fill h-full rounded-full bg-gradient-to-r from-[#6027ff] to-[#8f67ff]" style="width:${bar.pct};animation-delay:${bar.delay}"></div>
                </div>
              </div>`
              )
              .join("")}
          </div>
        </div>

        <div class="flex items-center justify-between text-[10px] opacity-70 pt-1.5 border-t border-black/10 dark:border-white/10">
          <span>Automated check-ins</span>
          <span class="text-primary font-semibold">&checkmark; Updated live</span>
        </div>
      </div>`;
  }

  // Stage 2 (2): Billing, Invoices & Financial Ledger
  if (idx === 2) {
    return `
      <div class="rounded-2xl border border-white/15 bg-[#0b061d] text-[#eef0f4] p-4 shadow-lg aspect-[16/10] flex flex-col justify-between overflow-hidden relative">
        <div class="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
          <span class="text-[10px] font-bold uppercase tracking-widest text-[#8f67ff]">${esc(floor.shortName)} LEDGER</span>
          <span class="px-2 py-0.5 rounded-full bg-primary/25 text-[#c7b3ff] text-[9px] font-bold">Auto-Reconciled</span>
        </div>

        <div class="grid grid-cols-2 gap-2.5 my-2">
          <div class="rounded-xl bg-white/5 border border-white/10 p-2.5">
            <div class="text-[9px] uppercase tracking-wider text-white/60">Processed</div>
            <div class="text-base sm:text-lg font-bold text-white mt-0.5">$18,450</div>
            <div class="text-[9px] text-[#8f67ff] font-semibold mt-0.5">+22% this month</div>
          </div>
          <div class="rounded-xl bg-primary/20 border border-primary/40 p-2.5">
            <div class="text-[9px] uppercase tracking-wider text-white/75">Verified Rate</div>
            <div class="text-base sm:text-lg font-bold text-white mt-0.5">98.6%</div>
            <div class="text-[9px] text-white/80 font-semibold mt-0.5">Zero double entry</div>
          </div>
        </div>

        <div class="space-y-1.5">
          ${[
            { ref: "INV-409", name: mod1, amt: "$1,240", delay: "0s" },
            { ref: "INV-410", name: mod2, amt: "$860", delay: "0.7s" },
          ]
            .map(
              (tx) => `
            <div class="dash-row-pulse flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-[10px]" style="animation-delay:${tx.delay}">
              <span class="font-mono text-[#8f67ff]">${tx.ref}</span>
              <span class="truncate px-2 text-white/85">${esc(tx.name)}</span>
              <span class="font-bold text-white shrink-0">${tx.amt} &checkmark;</span>
            </div>`
            )
            .join("")}
        </div>
      </div>`;
  }

  // Stage 3 (3): Smart Analytics & Animated Bar Chart
  const bars = [42, 65, 54, 78, 68, 92, 85];
  return `
    <div class="rounded-2xl border border-white/25 bg-[#130c2d] text-white p-4 shadow-lg aspect-[16/10] flex flex-col justify-between overflow-hidden relative">
      <div class="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
        <div class="min-w-0">
          <div class="text-[10px] font-bold uppercase tracking-widest text-[#8f67ff] truncate">${esc(floor.shortName)} INSIGHTS</div>
          <div class="text-xs font-bold text-white truncate">${esc(mod1)}</div>
        </div>
        <span class="px-2.5 py-1 rounded-full bg-primary text-white text-[10px] font-bold shrink-0">+34.2%</span>
      </div>

      <div class="flex items-end justify-between gap-2 h-24 px-2 pt-3 pb-1">
        ${bars
          .map(
            (h, bIdx) => `
          <div class="flex-1 h-full flex flex-col justify-end items-center gap-1">
            <div class="dash-bar-wave w-full rounded-t-md bg-gradient-to-t from-[#6027ff] to-[#b79dff]" style="height:${h}%;animation-delay:${(bIdx * 0.14).toFixed(2)}s"></div>
          </div>`
          )
          .join("")}
      </div>

      <div class="grid grid-cols-2 gap-2 pt-2 border-t border-white/10 text-[10px]">
        <div class="flex items-center justify-between bg-white/5 rounded-lg px-2.5 py-1.5">
          <span class="text-white/65 truncate">${esc(mod1)}</span>
          <span class="font-bold text-[#b79dff]">Live</span>
        </div>
        <div class="flex items-center justify-between bg-white/5 rounded-lg px-2.5 py-1.5">
          <span class="text-white/65 truncate">${esc(mod2)}</span>
          <span class="font-bold text-white">24/7</span>
        </div>
      </div>
    </div>`;
}

/**
 * Renders the Executive Spotlight visual (Section 4): uses custom uploaded Spotlight
 * Dashboard if provided, otherwise renders a rich, full-size multi-panel animated
 * Command Center dashboard tailored to this specific product/project!
 */
export function renderSpotlightDashboardHtml(
  product: ProductItem,
  tour: ProductTourContent
): string {
  const customSpot = (tour.spotlightImage || "").trim();
  const useCustomSpot =
    tour.visualMode !== "animated" &&
    Boolean(customSpot) &&
    customSpot !== (tour.dashboardImage || "").trim();

  if (useCustomSpot) {
    return `
      <div class="rounded-3xl border border-white/15 bg-black/40 p-2.5 sm:p-3 shadow-2xl">
        <div class="flex items-center gap-1.5 px-2.5 pb-2">
          <span class="w-2.5 h-2.5 rounded-full bg-rose-400/80"></span>
          <span class="w-2.5 h-2.5 rounded-full bg-amber-400/80"></span>
          <span class="w-2.5 h-2.5 rounded-full bg-emerald-400/80"></span>
          <span class="ml-2 text-[11px] text-white/55 font-mono truncate">${esc(tour.slug)}.jsomtech.com/analytics</span>
        </div>
        <img
          src="${esc(customSpot)}"
          alt="${esc(product.name)} executive dashboard"
          width="920"
          height="540"
          loading="lazy"
          decoding="async"
          class="w-full aspect-[16/9] object-cover rounded-2xl"
        />
      </div>`;
  }

  const chartHeights = [38, 52, 46, 68, 60, 79, 72, 90, 84, 96];
  const stageLabels = tour.floors.map((f) => f.shortName);
  const kpis = [
    { label: stageLabels[0] || "Records", value: "1,480", delta: "+18%" },
    { label: stageLabels[1] || "Active Flow", value: "96.4%", delta: "Live" },
    { label: stageLabels[2] || "Monthly Volume", value: "$42.8k", delta: "+24%" },
    { label: stageLabels[3] || "Uptime", value: "99.9%", delta: "Cloud" },
  ];

  return `
    <div class="rounded-3xl border border-white/15 bg-[#0b061d] p-3 sm:p-4 shadow-2xl overflow-hidden">
      <!-- Window Chrome -->
      <div class="flex items-center justify-between gap-3 px-2.5 pb-3 border-b border-white/10">
        <div class="flex items-center gap-1.5 min-w-0">
          <span class="w-2.5 h-2.5 rounded-full bg-rose-400/85"></span>
          <span class="w-2.5 h-2.5 rounded-full bg-amber-400/85"></span>
          <span class="w-2.5 h-2.5 rounded-full bg-emerald-400/85"></span>
          <span class="ml-2 text-[11px] text-white/60 font-mono truncate">${esc(tour.slug)}.jsomtech.com/control-center</span>
        </div>
        <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary/25 border border-primary/40 text-[10px] font-bold text-[#c7b3ff] shrink-0">
          <span class="w-1.5 h-1.5 rounded-full bg-[#8f67ff] animate-ping"></span>
          Live Telemetry
        </span>
      </div>

      <!-- Multi-Panel Animated Command Dashboard -->
      <div class="grid sm:grid-cols-12 gap-3 pt-3">
        <!-- Mini App Sidebar -->
        <div class="hidden sm:flex sm:col-span-3 flex-col justify-between rounded-2xl bg-white/5 border border-white/10 p-3 space-y-3">
          <div class="space-y-1.5">
            <div class="text-[10px] font-bold uppercase tracking-widest text-white/50 px-2 pb-1">${esc(product.name)}</div>
            <div class="px-2.5 py-2 rounded-xl bg-primary text-white text-xs font-bold flex items-center justify-between">
              <span>Overview</span>
              <span class="w-1.5 h-1.5 rounded-full bg-white"></span>
            </div>
            ${tour.floors
              .map(
                (fl) => `
              <div class="px-2.5 py-1.5 rounded-xl text-white/75 text-[11px] font-medium flex items-center gap-2 hover:bg-white/5">
                <span class="w-4 h-4 rounded bg-white/10 text-[9px] font-bold flex items-center justify-center text-[#8f67ff]">${esc(fl.code)}</span>
                <span class="truncate">${esc(fl.shortName)}</span>
              </div>`
              )
              .join("")}
          </div>
          <div class="rounded-xl bg-primary/15 border border-primary/30 p-2.5 text-[10px] text-white/80">
            <div class="font-bold text-white">Multi-Branch Ready</div>
            <div class="opacity-75 mt-0.5">All teams synced live</div>
          </div>
        </div>

        <!-- Main Telemetry Area -->
        <div class="sm:col-span-9 space-y-3">
          <!-- 4 Animated KPI Tiles -->
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            ${kpis
              .map(
                (k, kIdx) => `
              <div class="dash-row-pulse rounded-2xl bg-white/5 border border-white/10 p-3" style="animation-delay:${(kIdx * 0.35).toFixed(2)}s">
                <div class="text-[10px] text-white/60 truncate">${esc(k.label)}</div>
                <div class="text-base sm:text-lg font-bold text-white mt-1">${k.value}</div>
                <span class="inline-block mt-1 px-1.5 py-0.5 rounded bg-primary/25 text-[#c7b3ff] text-[9px] font-bold">${k.delta}</span>
              </div>`
              )
              .join("")}
          </div>

          <!-- Chart + Live Module Feed -->
          <div class="grid lg:grid-cols-12 gap-3">
            <div class="lg:col-span-7 rounded-2xl bg-white/5 border border-white/10 p-3.5 flex flex-col justify-between">
              <div class="flex items-center justify-between text-[11px] pb-2">
                <span class="font-bold text-white">Performance Overview</span>
                <span class="text-[#8f67ff] font-semibold">Real-Time</span>
              </div>
              <div class="flex items-end gap-1.5 h-28 pt-2">
                ${chartHeights
                  .map(
                    (h, cIdx) => `
                  <div class="flex-1 h-full flex items-end">
                    <div class="dash-bar-wave w-full rounded-t bg-gradient-to-t from-[#6027ff] via-[#8f67ff] to-[#c7b3ff]" style="height:${h}%;animation-delay:${(cIdx * 0.12).toFixed(2)}s"></div>
                  </div>`
                  )
                  .join("")}
              </div>
            </div>

            <div class="lg:col-span-5 rounded-2xl bg-white/5 border border-white/10 p-3.5 space-y-2">
              <div class="text-[11px] font-bold text-white pb-1">Live Activity</div>
              ${tour.floors
                .slice(0, 3)
                .map(
                  (fl, aIdx) => `
                <div class="dash-row-pulse flex items-center justify-between gap-2 p-2 rounded-xl bg-white/5 border border-white/5 text-[10px]" style="animation-delay:${(aIdx * 0.5).toFixed(2)}s">
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="w-5 h-5 rounded-md bg-primary/30 text-[#c7b3ff] font-bold flex items-center justify-center shrink-0">${esc(fl.code)}</span>
                    <span class="truncate text-white/90 font-medium">${esc(fl.modules[0]?.name || fl.title)}</span>
                  </div>
                  <span class="text-[#8f67ff] font-bold shrink-0">&checkmark;</span>
                </div>`
                )
                .join("")}
            </div>
          </div>
        </div>
      </div>
    </div>`;
}

/**
 * Renders a distinct compact animated visual widget inside each of the 5 Bento cards
 * so the Bento grid looks vibrant and interactive instead of sparse text boxes.
 */
export function renderBentoMiniVisualHtml(idx: number, title: string): string {
  if (idx === 0) {
    return `
      <div class="rounded-2xl bg-white/5 border border-white/10 p-3.5 flex items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="px-2.5 py-1 rounded-lg bg-primary text-white text-[10px] font-bold">Capture</span>
          <span class="w-6 h-0.5 bg-gradient-to-r from-[#6027ff] to-[#8f67ff] rounded-full"></span>
          <span class="px-2.5 py-1 rounded-lg bg-white/10 text-white text-[10px] font-bold">Process</span>
          <span class="w-6 h-0.5 bg-gradient-to-r from-[#8f67ff] to-white/60 rounded-full"></span>
          <span class="px-2.5 py-1 rounded-lg bg-white/15 text-[#c7b3ff] text-[10px] font-bold">Report &checkmark;</span>
        </div>
        <span class="w-2 h-2 rounded-full bg-[#8f67ff] animate-ping shrink-0"></span>
      </div>`;
  }
  if (idx === 1) {
    return `
      <div class="rounded-2xl bg-white/80 dark:bg-[#130c2d]/70 border border-primary/20 p-3 space-y-1.5 text-[10px]">
        <div class="flex items-center justify-between font-semibold">
          <span class="truncate">${esc(title)}</span>
          <span class="px-2 py-0.5 rounded-full bg-primary text-white font-bold">Verified</span>
        </div>
        <div class="h-1.5 rounded-full bg-primary/15 overflow-hidden">
          <div class="dash-progress-fill h-full w-4/5 rounded-full bg-primary"></div>
        </div>
      </div>`;
  }
  if (idx === 2) {
    return `
      <div class="grid grid-cols-3 gap-1.5 text-center text-[10px]">
        <div class="rounded-xl bg-primary/10 text-primary font-bold py-2">Live</div>
        <div class="rounded-xl bg-primary/10 text-primary font-bold py-2">Synced</div>
        <div class="rounded-xl bg-primary text-white font-bold py-2">100%</div>
      </div>`;
  }
  if (idx === 3) {
    return `
      <div class="rounded-2xl bg-white/15 border border-white/20 p-3 flex items-center justify-between text-[11px] text-white">
        <span class="font-semibold">Auto-alerts enabled</span>
        <span class="w-9 h-5 rounded-full bg-white/30 p-0.5 flex justify-end items-center">
          <span class="w-4 h-4 rounded-full bg-white shadow"></span>
        </span>
      </div>`;
  }
  const miniBars = [35, 62, 48, 84, 72, 95];
  return `
    <div class="rounded-2xl bg-white/5 border border-white/10 p-3 flex items-end gap-1.5 h-16">
      ${miniBars
        .map(
          (h, i) =>
            `<div class="dash-bar-wave flex-1 rounded-t bg-gradient-to-t from-[#6027ff] to-[#b79dff]" style="height:${h}%;animation-delay:${(i * 0.16).toFixed(2)}s"></div>`
        )
        .join("")}
    </div>`;
}
