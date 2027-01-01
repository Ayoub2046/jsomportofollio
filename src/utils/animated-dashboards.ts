import type { ProductItem, ShowcaseVisualMode } from "./data";
import type { ProductFloor, ProductTourContent } from "./product-tours";
import { renderIsometricRoom3DHtml } from "./isometric-building-3d";
import type { ResolvedScene3DTheme } from "./isometric-scenes-3d";

function esc(val: unknown): string {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Renders either a custom uploaded screenshot for a stage OR a clean,
 * crisp mini-dashboard using J Som Tech's exact 4-color brand palette
 * (#ffffff, #eef0f4, #130c2d, #000000, #6027ff).
 */
export function renderStageVisualHtml(
  floor: ProductFloor,
  idx: number,
  product: ProductItem,
  visualMode: ShowcaseVisualMode = "auto",
  scene3d: ResolvedScene3DTheme = "enterprise_hq"
): string {
  const customImg = (floor.imageUrl || "").trim();
  const useCustomImage =
    visualMode !== "animated" &&
    visualMode !== "3d_isometric" &&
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

  if (visualMode === "3d_isometric") {
    return `
      <div class="rounded-2xl overflow-hidden border border-white/10 bg-[#130c2d] p-3 aspect-[16/10] flex items-center justify-center">
        ${renderIsometricRoom3DHtml(floor, idx, scene3d)}
      </div>`;
  }

  const mod1 = floor.modules[0]?.name || floor.shortName || "Primary Module";
  const mod2 = floor.modules[1]?.name || "Live Automation";
  const mod3 = floor.modules[2]?.name || "Instant Sync";
  const domain = `${product.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.jsomtech.com`;

  // Stage 0 (G): Clean White Intake Board
  if (idx === 0) {
    return `
      <div class="rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#130c2d] text-[#130c2d] dark:text-[#eef0f4] p-4 shadow-sm aspect-[16/10] flex flex-col justify-between overflow-hidden relative">
        <div class="flex items-center justify-between gap-2 pb-2.5 border-b border-black/10 dark:border-white/10">
          <div class="flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-black/20 dark:bg-white/25"></span>
            <span class="w-2 h-2 rounded-full bg-black/20 dark:bg-white/25"></span>
            <span class="w-2 h-2 rounded-full bg-black/20 dark:bg-white/25"></span>
            <span class="ml-1.5 text-[10px] font-bold uppercase tracking-wider text-[#130c2d] dark:text-white truncate">${esc(floor.shortName)}</span>
          </div>
          <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#eef0f4] dark:bg-white/10 text-[#130c2d] dark:text-white text-[10px] font-semibold">
            <span class="w-1.5 h-1.5 rounded-full bg-[#6027ff]"></span>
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
            <div class="dash-row-pulse flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#eef0f4] dark:bg-white/5 border border-black/5 dark:border-white/10" style="animation-delay:${row.delay}">
              <div class="flex items-center gap-2.5 min-w-0">
                <span class="w-6 h-6 rounded-lg bg-[#130c2d] text-white text-[10px] font-bold flex items-center justify-center shrink-0">${row.code}</span>
                <div class="min-w-0">
                  <div class="text-[11px] font-bold truncate">${esc(row.title)}</div>
                  <div class="text-[9px] opacity-65 truncate">${row.meta}</div>
                </div>
              </div>
              <span class="px-2 py-0.5 rounded-full bg-white dark:bg-white/10 text-[#6027ff] dark:text-[#eef0f4] text-[9px] font-bold shrink-0 border border-black/5 dark:border-white/10">${row.pill}</span>
            </div>`
            )
            .join("")}
        </div>

        <div class="flex items-center justify-between text-[10px] opacity-70 pt-2 border-t border-black/10 dark:border-white/10">
          <span class="font-mono truncate">${esc(domain)}</span>
          <span class="font-bold text-[#6027ff] dark:text-white">100% Synced</span>
        </div>
      </div>`;
  }

  // Stage 1 (1): Clean Workflow Matrix Board
  if (idx === 1) {
    return `
      <div class="rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#130c2d] text-[#130c2d] dark:text-[#eef0f4] p-4 shadow-sm aspect-[16/10] flex flex-col justify-between overflow-hidden relative">
        <div class="flex items-center justify-between gap-2 pb-2 border-b border-black/10 dark:border-white/10">
          <div class="flex items-center gap-2 min-w-0">
            <span class="px-2 py-0.5 rounded-md bg-[#130c2d] text-white text-[10px] font-bold">${esc(floor.code)}</span>
            <span class="text-[11px] font-bold truncate">${esc(mod1)}</span>
          </div>
          <span class="text-[10px] font-bold text-[#6027ff]">96% On-Track</span>
        </div>

        <div class="space-y-2.5 my-auto py-1">
          <div class="grid grid-cols-3 gap-2 text-center">
            <div class="rounded-xl bg-[#eef0f4] dark:bg-white/10 p-2">
              <div class="text-sm font-bold text-[#000000] dark:text-white">24</div>
              <div class="text-[9px] opacity-70 truncate">${esc(mod1)}</div>
            </div>
            <div class="rounded-xl bg-[#eef0f4] dark:bg-white/10 p-2">
              <div class="text-sm font-bold text-[#000000] dark:text-white">18</div>
              <div class="text-[9px] opacity-70 truncate">${esc(mod2)}</div>
            </div>
            <div class="rounded-xl bg-[#130c2d] text-white p-2">
              <div class="text-sm font-bold text-white">99%</div>
              <div class="text-[9px] opacity-75">Accuracy</div>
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
                  <span class="text-[#130c2d] dark:text-[#eef0f4]">${bar.pct}</span>
                </div>
                <div class="h-1.5 rounded-full bg-[#eef0f4] dark:bg-white/10 overflow-hidden">
                  <div class="dash-progress-fill h-full rounded-full bg-[#6027ff]" style="width:${bar.pct};animation-delay:${bar.delay}"></div>
                </div>
              </div>`
              )
              .join("")}
          </div>
        </div>

        <div class="flex items-center justify-between text-[10px] opacity-70 pt-1.5 border-t border-black/10 dark:border-white/10">
          <span>Automated check-ins</span>
          <span class="text-[#6027ff] font-semibold">&checkmark; Updated live</span>
        </div>
      </div>`;
  }

  // Stage 2 (2): Billing & Financial Ledger
  if (idx === 2) {
    return `
      <div class="rounded-2xl border border-white/12 bg-[#000000] text-[#eef0f4] p-4 shadow-md aspect-[16/10] flex flex-col justify-between overflow-hidden relative">
        <div class="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
          <span class="text-[10px] font-bold uppercase tracking-widest text-[#eef0f4]/75">${esc(floor.shortName)} LEDGER</span>
          <span class="px-2 py-0.5 rounded-full bg-[#6027ff] text-white text-[9px] font-bold">Auto-Reconciled</span>
        </div>

        <div class="grid grid-cols-2 gap-2.5 my-2">
          <div class="rounded-xl bg-[#130c2d] border border-white/10 p-2.5">
            <div class="text-[9px] uppercase tracking-wider text-[#eef0f4]/60">Processed</div>
            <div class="text-base sm:text-lg font-bold text-white mt-0.5">$18,450</div>
            <div class="text-[9px] text-[#eef0f4]/75 font-semibold mt-0.5">+22% this month</div>
          </div>
          <div class="rounded-xl bg-[#130c2d] border border-white/10 p-2.5">
            <div class="text-[9px] uppercase tracking-wider text-[#eef0f4]/60">Verified Rate</div>
            <div class="text-base sm:text-lg font-bold text-white mt-0.5">98.6%</div>
            <div class="text-[9px] text-[#eef0f4]/75 font-semibold mt-0.5">Zero double entry</div>
          </div>
        </div>

        <div class="space-y-1.5">
          ${[
            { ref: "INV-409", name: mod1, amt: "$1,240", delay: "0s" },
            { ref: "INV-410", name: mod2, amt: "$860", delay: "0.7s" },
          ]
            .map(
              (tx) => `
            <div class="dash-row-pulse flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#130c2d] border border-white/10 text-[10px]" style="animation-delay:${tx.delay}">
              <span class="font-mono text-[#eef0f4]/70">${tx.ref}</span>
              <span class="truncate px-2 text-white">${esc(tx.name)}</span>
              <span class="font-bold text-white shrink-0">${tx.amt} &checkmark;</span>
            </div>`
            )
            .join("")}
        </div>
      </div>`;
  }

  // Stage 3 (3): Smart Analytics Bar Chart (clean white card inside #6027ff or dark card)
  const bars = [42, 65, 54, 78, 68, 92, 85];
  return `
    <div class="rounded-2xl border border-black/10 bg-white text-[#130c2d] p-4 shadow-md aspect-[16/10] flex flex-col justify-between overflow-hidden relative">
      <div class="flex items-center justify-between gap-2 pb-2 border-b border-black/10">
        <div class="min-w-0">
          <div class="text-[10px] font-bold uppercase tracking-widest text-[#130c2d]/55 truncate">${esc(floor.shortName)} INSIGHTS</div>
          <div class="text-xs font-bold text-[#000000] truncate">${esc(mod1)}</div>
        </div>
        <span class="px-2.5 py-1 rounded-full bg-[#130c2d] text-white text-[10px] font-bold shrink-0">+34.2%</span>
      </div>

      <div class="flex items-end justify-between gap-2 h-24 px-2 pt-3 pb-1">
        ${bars
          .map(
            (h, bIdx) => `
          <div class="flex-1 h-full flex flex-col justify-end items-center gap-1">
            <div class="dash-bar-wave w-full rounded-t-md ${bIdx === 5 ? "bg-[#6027ff]" : "bg-[#130c2d]"}" style="height:${h}%;animation-delay:${(bIdx * 0.14).toFixed(2)}s"></div>
          </div>`
          )
          .join("")}
      </div>

      <div class="grid grid-cols-2 gap-2 pt-2 border-t border-black/10 text-[10px]">
        <div class="flex items-center justify-between bg-[#eef0f4] rounded-lg px-2.5 py-1.5">
          <span class="text-[#130c2d]/70 truncate">${esc(mod1)}</span>
          <span class="font-bold text-[#6027ff]">Live</span>
        </div>
        <div class="flex items-center justify-between bg-[#eef0f4] rounded-lg px-2.5 py-1.5">
          <span class="text-[#130c2d]/70 truncate">${esc(mod2)}</span>
          <span class="font-bold text-[#000000]">24/7</span>
        </div>
      </div>
    </div>`;
}

/**
 * Renders the Executive Spotlight Interactive SaaS App (Section 4):
 * Designed as an authentic, crisp LIGHT-MODE white software interface
 * (#ffffff canvas, #eef0f4 sidebar & chrome, #000000 & #130c2d sharp typography,
 * restrained #6027ff primary active state) — looks like a real production app,
 * NOT a dark neon AI dashboard.
 */
function isCustomUploadedScreenshot(url: string): boolean {
  const clean = (url || "").trim();
  if (!clean) return false;
  if (/^\/images\/(image1|dev-with-c|dev-with-c-1|jsomtech-logo)\./i.test(clean)) return false;
  return true;
}

export function renderSpotlightDashboardHtml(
  product: ProductItem,
  tour: ProductTourContent
): string {
  const customSpot = (tour.spotlightImage || "").trim();
  const productUpload = (product.image_url || tour.dashboardImage || "").trim();
  const realScreenshot = isCustomUploadedScreenshot(customSpot)
    ? customSpot
    : isCustomUploadedScreenshot(productUpload)
      ? productUpload
      : "";
  const hasRealScreenshot = Boolean(realScreenshot);
  const liveUrl = (product.demo_url || "").trim();
  const displayMode = tour.spotlightDisplayMode || "screenshot";
  const wantMockupOnly = displayMode === "mockup";
  const showModeToggle = displayMode === "toggle" && hasRealScreenshot;
  const screenshotOnly = hasRealScreenshot && !wantMockupOnly && !showModeToggle;
  const showRealFirst = screenshotOnly || showModeToggle;
  const showLiveBtn = Boolean(tour.showLiveLink && liveUrl);

  // Clean minimalist dark bezel showcase (zero browser bars / zero bottom chrome) for real uploaded dashboards
  if (screenshotOnly) {
    return `
      <div
        data-interactive-dashboard
        data-real-dash-3d
        class="rounded-[22px] border border-white/15 bg-white/[0.04] p-3 sm:p-4 shadow-2xl transition-transform duration-300 ease-out will-change-transform"
      >
        <div class="relative rounded-xl overflow-hidden bg-white shadow-xl group">
          <img
            src="${esc(realScreenshot)}"
            alt="${esc(product.name)} application dashboard"
            width="1280"
            height="780"
            loading="lazy"
            decoding="async"
            data-dash-zoom-open
            data-zoom-src="${esc(realScreenshot)}"
            data-zoom-title="${esc(product.name)}"
            class="w-full block aspect-[16/10] object-cover object-top cursor-zoom-in group-hover:scale-[1.01] transition duration-500"
          />
          ${
            showLiveBtn
              ? `<a href="${esc(liveUrl)}" target="_blank" rel="noopener noreferrer" class="absolute bottom-3 right-3 px-4 py-1.5 rounded-full bg-[#6027ff] text-white text-xs font-bold shadow-lg opacity-0 group-hover:opacity-100 transition">Open Live &nearr;</a>`
              : ""
          }
        </div>
      </div>`;
  }
  const isZustContributions =
    tour.scene3d === "contributions_fintech" ||
    /contrput|keydso|zust.*contrib/i.test(`${product.name} ${product.description}`);
  const isBloodBank = !isZustContributions && tour.scene3d === "blood_donation";
  const isHospital = !isZustContributions && tour.scene3d === "hospital_clinic";
  const isFlightAgency = !isZustContributions && tour.scene3d === "flight_travel_agency";

  const appUrlLabel =
    (tour.spotlightUrl || "").trim() ||
    (liveUrl
      ? liveUrl.replace(/^https?:\/\//i, "").replace(/\/$/, "")
      : isZustContributions
        ? "classbank.zustbaidoa.net/student-portal"
        : isBloodBank
          ? `${tour.slug}.jsomtech.com/blood-bank`
          : isHospital
            ? `${tour.slug}.jsomtech.com/hospital-emr`
            : isFlightAgency
              ? `${tour.slug}.jsomtech.com/agency-desk`
              : `${tour.slug}.jsomtech.com/dashboard`);

  const brandBadge = isZustContributions
    ? "ZUST • BAIDOA PORTAL"
    : isBloodBank
      ? `${product.name} • BLOOD BANK`
      : isHospital
        ? `${product.name} • CLINICAL EMR`
        : isFlightAgency
          ? `${product.name} • TRAVEL DESK`
          : product.name;

  const tabs = isZustContributions
    ? [
        { id: "overview", code: "●", label: "Semester Overview" },
        { id: "balance", code: "G", label: "My Balance & Pass" },
        { id: "expenses", code: "1", label: "Handouts & Exams" },
        { id: "private", code: "2", label: "Confidential Line" },
        { id: "audit", code: "3", label: "Verified Ledger" },
      ]
    : [
        { id: "overview", code: "●", label: "Overview" },
        ...tour.floors.map((fl, i) => ({
          id: `floor_${i}`,
          code: fl.code,
          label: fl.shortName,
        })),
      ];

  const defaultKpis = isZustContributions
    ? [
        { label: "Class Fund Balance", value: "$1,840", delta: "100% Clear", detail: "Transparent ZUST Baidoa semester pool" },
        { label: "Students Cleared", value: "42 / 48", delta: "87.5% Paid", detail: "Zero public WhatsApp shaming" },
        { label: "Handouts & Exams", value: "$620", delta: "Itemized", detail: "Every receipt logged with proof" },
        { label: "PDF Passes Ready", value: "42 Passes", delta: "Verified ✓", detail: "Instant printable semester clearance" },
      ]
    : isBloodBank
      ? [
          { label: "Available Blood Units", value: "486 Units", delta: "8 ABO Types", detail: "Cold-chain verified inventory across all groups" },
          { label: "Registered Donors", value: "1,240", delta: "+38 this wk", detail: "Verified eligible donors by blood group" },
          { label: "Hospital Requests", value: "6 Active", delta: "Priority", detail: "Real-time emergency hospital dispatch queue" },
          { label: "Cold Storage Temp", value: "-4.0°C", delta: "Safe ✓", detail: "24/7 monitored blood bank refrigeration" },
        ]
      : isHospital
        ? [
            { label: "Patients Today", value: "148", delta: "+12%", detail: "Outpatient & ER check-ins synced live" },
            { label: "Wards & Beds", value: "42 / 50", delta: "84% Full", detail: "Real-time bed allocation & nurse shift status" },
            { label: "Lab Results Ready", value: "96", delta: "Verified ✓", detail: "Diagnostic reports linked straight to EMR" },
            { label: "Pharmacy Stock", value: "99.2%", delta: "Safe", detail: "Zero expired batches across dispensary shelves" },
          ]
        : isFlightAgency
          ? [
              { label: "Tickets Issued", value: "312", delta: "+22%", detail: "Confirmed airline PNRs issued this month" },
              { label: "Active Visas", value: "64 Pax", delta: "Tracked", detail: "Tourist, business & Umrah visa workflow" },
              { label: "Departures Today", value: "18 Flights", delta: "On Time", detail: "Live passenger check-in & boarding alerts" },
              { label: "Agency Margin", value: "$18.4k", delta: "+19%", detail: "Auto-reconciled airline commissions & tours" },
            ]
          : [
              { label: tour.floors[0]?.shortName || "Records", value: "1,480", delta: "+18%", detail: tour.floors[0]?.title || "Live directory synced" },
              { label: tour.floors[1]?.shortName || "Active Flow", value: "96.4%", delta: "Live", detail: tour.floors[1]?.title || "Automated workflow active" },
              { label: tour.floors[2]?.shortName || "Volume", value: "$42.8k", delta: "+24%", detail: tour.floors[2]?.title || "Tracked transparently" },
              { label: tour.floors[3]?.shortName || "Uptime", value: "99.9%", delta: "Cloud", detail: tour.floors[3]?.title || "Encrypted cloud reporting" },
            ];

  const kpis =
    Array.isArray(tour.spotlightKpis) && tour.spotlightKpis.length > 0
      ? tour.spotlightKpis.slice(0, 4).map((k, idx) => ({
          label: k.label || defaultKpis[idx]?.label || "Metric",
          value: k.value || defaultKpis[idx]?.value || "100%",
          delta: k.delta || defaultKpis[idx]?.delta || "Live",
          detail: k.label || "",
        }))
      : defaultKpis;

  const chartHeading = isZustContributions
    ? "Semester Contributions"
    : isBloodBank
      ? "Live Blood Units by Group (ABO)"
      : isHospital
        ? "Patient Flow by Department"
        : isFlightAgency
          ? "Top Flight Routes & Bookings"
          : "Performance Overview";

  const feedHeading = isZustContributions
    ? "Verified Class Records"
    : isBloodBank
      ? "Live Blood Dispatch Feed"
      : isHospital
        ? "Clinical Activity Feed"
        : isFlightAgency
          ? "Recent PNRs & Visas"
          : "Live Activity";

  const bars = isZustContributions
    ? [
        { label: "Wk 1", pct: 34, val: "$180", sub: "14 students" },
        { label: "Wk 2", pct: 52, val: "$265", sub: "21 students" },
        { label: "Wk 3", pct: 46, val: "$220", sub: "18 students" },
        { label: "Wk 4", pct: 74, val: "$340", sub: "29 students" },
        { label: "Wk 5", pct: 66, val: "$295", sub: "24 students" },
        { label: "Wk 6", pct: 86, val: "$390", sub: "35 students" },
        { label: "Wk 7", pct: 78, val: "$360", sub: "38 students" },
        { label: "Wk 8", pct: 95, val: "$445", sub: "42 cleared" },
      ]
    : isBloodBank
      ? [
          { label: "O+", pct: 94, val: "142 Units", sub: "Healthy Stock" },
          { label: "O-", pct: 42, val: "28 Units", sub: "Urgent Donor Need" },
          { label: "A+", pct: 82, val: "110 Units", sub: "Healthy Stock" },
          { label: "A-", pct: 48, val: "34 Units", sub: "Watch Level" },
          { label: "B+", pct: 72, val: "86 Units", sub: "Healthy Stock" },
          { label: "B-", pct: 38, val: "22 Units", sub: "Call Donors" },
          { label: "AB+", pct: 60, val: "44 Units", sub: "Normal Stock" },
          { label: "AB-", pct: 30, val: "20 Units", sub: "Rare Reserve" },
        ]
      : isHospital
        ? [
            { label: "ER", pct: 86, val: "34 Cases", sub: "Avg wait 6m" },
            { label: "OPD", pct: 95, val: "62 Visits", sub: "5 Doctors" },
            { label: "Lab", pct: 78, val: "48 Tests", sub: "All verified" },
            { label: "Pharm", pct: 88, val: "54 Rx", sub: "Dispensed" },
            { label: "Ward", pct: 72, val: "42 Beds", sub: "84% active" },
            { label: "Peds", pct: 64, val: "24 Kids", sub: "On schedule" },
            { label: "Mat", pct: 58, val: "16 Care", sub: "24/7 duty" },
            { label: "Bill", pct: 92, val: "$6.8k", sub: "Reconciled" },
          ]
        : isFlightAgency
          ? [
              { label: "DXB", pct: 95, val: "84 Tix", sub: "$420 avg" },
              { label: "IST", pct: 82, val: "62 Tix", sub: "$580 avg" },
              { label: "NBO", pct: 88, val: "76 Tix", sub: "$290 avg" },
              { label: "JED", pct: 76, val: "54 Tix", sub: "Umrah Pkg" },
              { label: "DOH", pct: 64, val: "38 Tix", sub: "$510 avg" },
              { label: "ADD", pct: 58, val: "32 Tix", sub: "$310 avg" },
              { label: "HGA", pct: 70, val: "46 Tix", sub: "Domestic" },
              { label: "KLA", pct: 46, val: "24 Tix", sub: "Regional" },
            ]
          : [
              { label: "Jan", pct: 40, val: "$12.4k", sub: "On track" },
              { label: "Feb", pct: 56, val: "$16.8k", sub: "+14% MoM" },
              { label: "Mar", pct: 48, val: "$15.1k", sub: "Steady" },
              { label: "Apr", pct: 72, val: "$23.9k", sub: "+21% MoM" },
              { label: "May", pct: 65, val: "$21.6k", sub: "Verified" },
              { label: "Jun", pct: 84, val: "$31.2k", sub: "+28% MoM" },
              { label: "Jul", pct: 79, val: "$29.5k", sub: "Synced" },
              { label: "Aug", pct: 96, val: "$42.8k", sub: "Record high" },
            ];

  const activityRows = isZustContributions
    ? [
        { code: "✓", title: "Software Eng Handouts", meta: "Itemized • $12.00 Paid", status: "Receipt #Z-408", note: "Verified by Class Rep • Zero group sharing" },
        { code: "✓", title: "Midterm Exam Printing", meta: "Itemized • $8.00 Paid", status: "Receipt #Z-412", note: "Allocated to Faculty Print Center" },
        { code: "PDF", title: "Semester 6 Clearance Pass", meta: "Printable Official Pass", status: "Verified ✓", note: "QR-signed ZUST Baidoa student pass ready" },
      ]
    : isBloodBank
      ? [
          { code: "O-", title: "Emergency Request • Central Hospital", meta: "4 Units O- • Cold-Chain Van", status: "Dispatched ✓", note: "Verified ABO match • Cold van departed 4m ago at -4°C" },
          { code: "A+", title: "Donor Screening Batch #18", meta: "14 New Donors Cleared", status: "In Storage", note: "All 14 units passed lab screening and logged into Cold Unit B" },
          { code: "O+", title: "Hospital Restock Delivery", meta: "12 Units O+ • Maternity Ward", status: "Delivered ✓", note: "Signed digitally by Hospital Blood Coordinator" },
        ]
      : isHospital
        ? [
            { code: "ER", title: "Patient #PT-408 Checked In", meta: "Vitals Logged • Triage Priority", status: "With Doctor", note: "BP, SpO2 & history synced to Dr. Halima's consultation screen" },
            { code: "LAB", title: "CBC & Malaria Panel Ready", meta: "Verified by Lab Tech", status: "Linked EMR ✓", note: "Diagnostic report attached automatically to patient record" },
            { code: "RX", title: "Prescription Dispensed", meta: "Pharmacy Counter #2", status: "Settled ✓", note: "Batch expiry checked & added to combined patient receipt" },
          ]
        : isFlightAgency
          ? [
              { code: "PNR", title: "Ticket #JS-8421 • MGQ → DXB", meta: "Return Flight + 30kg Bag", status: "Issued ✓", note: "E-ticket PDF sent via WhatsApp with boarding reminder" },
              { code: "VSA", title: "Umrah & Business Visa Batch", meta: "14 Passports Approved", status: "Ready ✓", note: "Visa copies attached to group itinerary & hotel voucher" },
              { code: "AIR", title: "Airline BSP Settlement", meta: "Daily Fare Reconciliation", status: "Balanced ✓", note: "Commission & agency margin auto-posted to profit ledger" },
            ]
          : tour.floors.slice(0, 3).map((fl) => ({
              code: fl.code,
              title: fl.modules[0]?.name || fl.title,
              meta: fl.shortName,
              status: "Synced ✓",
              note: fl.summary,
            }));

  const secondaryPanelsHtml = isZustContributions
    ? `
      <!-- TAB: MY BALANCE & PDF PASS -->
      <div data-dash-panel="balance" class="hidden space-y-3">
        <div class="rounded-2xl bg-[#eef0f4] border border-black/10 p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div class="text-[10px] font-bold uppercase tracking-wider text-[#6027ff]">ZUST Baidoa • Personal Student Status</div>
            <div class="text-lg font-bold text-[#000000] mt-0.5">Semester Balance: $0.00 Remaining</div>
            <div class="text-xs text-[#130c2d]/70 mt-0.5">BSc Computer Science • Cohort CS-2026 • 100% Confidential</div>
          </div>
          <button type="button" data-dash-action="pass-preview" class="px-3.5 py-2 rounded-xl bg-[#6027ff] hover:opacity-90 text-white text-xs font-bold transition cursor-pointer">
            Print PDF Pass ✓
          </button>
        </div>
        <div data-dash-toast class="hidden rounded-xl bg-[#130c2d] text-white px-3.5 py-2.5 text-xs font-medium"></div>
        <div class="grid sm:grid-cols-3 gap-2.5">
          <div class="rounded-xl bg-white border border-black/10 p-3 hover:border-[#6027ff] transition">
            <div class="text-[10px] text-[#130c2d]/60">Course Handouts</div>
            <div class="text-sm font-bold text-[#000000] mt-1">$12.00 Paid</div>
            <span class="text-[10px] text-[#6027ff] font-semibold">Verified ✓</span>
          </div>
          <div class="rounded-xl bg-white border border-black/10 p-3 hover:border-[#6027ff] transition">
            <div class="text-[10px] text-[#130c2d]/60">Exam Printing Pool</div>
            <div class="text-sm font-bold text-[#000000] mt-1">$8.00 Paid</div>
            <span class="text-[10px] text-[#6027ff] font-semibold">Verified ✓</span>
          </div>
          <div class="rounded-xl bg-white border border-black/10 p-3 hover:border-[#6027ff] transition">
            <div class="text-[10px] text-[#130c2d]/60">Lab & Practical Fee</div>
            <div class="text-sm font-bold text-[#000000] mt-1">$5.00 Paid</div>
            <span class="text-[10px] text-[#6027ff] font-semibold">Verified ✓</span>
          </div>
        </div>
      </div>

      <!-- TAB: ITEMIZED HANDOUTS & EXAMS -->
      <div data-dash-panel="expenses" class="hidden space-y-3">
        <div class="flex items-center justify-between text-xs text-[#130c2d]">
          <span class="font-bold text-[#000000]">Itemized Semester Expense Breakdown</span>
          <span class="px-2.5 py-0.5 rounded-full bg-[#130c2d] text-white text-[10px] font-bold">Total: $620.00</span>
        </div>
        ${[
          { name: "Course Handouts & Lecture Copies", amt: "$240.00", pct: 82, tag: "6 Courses" },
          { name: "Midterm & Final Exam Papers", amt: "$185.00", pct: 64, tag: "Verified Receipt" },
          { name: "ICT Lab Manuals & Supplies", amt: "$115.00", pct: 44, tag: "Lab Dept" },
          { name: "Transparent Class Reserve", amt: "$80.00", pct: 28, tag: "Carried Forward" },
        ]
          .map(
            (ex) => `
          <div class="rounded-xl bg-[#eef0f4]/60 border border-black/10 p-3 space-y-1.5 hover:border-[#6027ff] transition">
            <div class="flex items-center justify-between text-xs">
              <span class="font-semibold text-[#000000]">${ex.name}</span>
              <span class="font-bold text-[#130c2d]">${ex.amt}</span>
            </div>
            <div class="h-1.5 rounded-full bg-black/10 overflow-hidden">
              <div class="h-full rounded-full bg-[#6027ff]" style="width:${ex.pct}%"></div>
            </div>
            <div class="text-[10px] text-[#130c2d]/60">${ex.tag}</div>
          </div>`
          )
          .join("")}
      </div>

      <!-- TAB: 100% CONFIDENTIAL PRIVATE LINE -->
      <div data-dash-panel="private" class="hidden space-y-3">
        <div class="rounded-2xl bg-[#eef0f4]/70 border border-black/10 p-3.5 space-y-2.5">
          <div class="flex items-center justify-between text-[11px]">
            <span class="font-bold text-[#000000]">100% Private Student-to-Class-Rep Line</span>
            <span class="text-[#6027ff] font-semibold">End-to-End Private</span>
          </div>
          <div class="space-y-2 text-xs">
            <div class="rounded-xl bg-white border border-black/10 text-[#130c2d] p-2.5 max-w-[85%]">
              "Salam Class Rep, I just paid my $12 handout contribution via EVC Plus — can you confirm my PDF pass?"
            </div>
            <div class="rounded-xl bg-[#130c2d] text-white p-2.5 max-w-[85%] ml-auto">
              "Wa alaykum salam! Logged privately (#Z-408). Your printable PDF semester pass is unlocked now ✓"
            </div>
          </div>
          <div class="flex items-center gap-2 pt-1">
            <button type="button" data-dash-action="send-private-ping" class="px-3.5 py-2 rounded-xl bg-[#6027ff] hover:opacity-90 text-white text-xs font-bold transition cursor-pointer">
              Test Private Receipt Confirmation &rarr;
            </button>
          </div>
        </div>
        <div data-dash-private-toast class="hidden rounded-xl bg-[#130c2d] text-white px-3.5 py-2.5 text-xs font-medium"></div>
      </div>

      <!-- TAB: VERIFIED AUDIT LEDGER -->
      <div data-dash-panel="audit" class="hidden space-y-2.5">
        <div class="flex items-center justify-between text-xs">
          <span class="font-bold text-[#000000]">Tamper-Evident Audit Log</span>
          <span class="text-[#6027ff] font-semibold">Zero Missing Records</span>
        </div>
        ${[
          { id: "#Z-412", item: "Midterm Printing Approved", by: "Class Treasurer", time: "2m ago", amt: "$185" },
          { id: "#Z-411", item: "Student Pass #CS-042 Issued", by: "Auto-Verified", time: "14m ago", amt: "Cleared" },
          { id: "#Z-410", item: "Handout Batch #04 Logged", by: "ZUST Rep", time: "1h ago", amt: "$240" },
          { id: "#Z-409", item: "Weekly Balance Reconciled", by: "Audit Engine", time: "Today", amt: "100% Match" },
        ]
          .map(
            (row) => `
          <div class="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#eef0f4]/60 border border-black/10 hover:border-[#6027ff] text-xs transition">
            <div class="min-w-0">
              <div class="font-semibold text-[#000000] truncate"><span class="text-[#6027ff] mr-1.5 font-mono">${row.id}</span>${row.item}</div>
              <div class="text-[10px] text-[#130c2d]/60">${row.by} • ${row.time}</div>
            </div>
            <span class="px-2 py-0.5 rounded-md bg-white border border-black/10 text-[#130c2d] text-[10px] font-bold shrink-0">${row.amt}</span>
          </div>`
          )
          .join("")}
      </div>`
    : tour.floors
        .map(
          (fl, idx) => `
      <div data-dash-panel="floor_${idx}" class="hidden space-y-3">
        <div class="rounded-2xl bg-[#eef0f4] border border-black/10 p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div class="text-[10px] font-bold uppercase tracking-wider text-[#6027ff]">${esc(fl.floorLabel)}</div>
            <div class="text-base sm:text-lg font-bold text-[#000000] mt-0.5">${esc(fl.title)}</div>
            <div class="text-xs text-[#130c2d]/70 mt-1">${esc(fl.summary)}</div>
          </div>
          <a href="#floor-${fl.code.toLowerCase()}" class="px-3.5 py-2 rounded-xl bg-[#6027ff] text-white text-xs font-bold hover:opacity-90 transition shrink-0">
            Jump to Floor ${esc(fl.code)} &uarr;
          </a>
        </div>
        <div class="grid sm:grid-cols-2 gap-2.5">
          ${fl.modules
            .map(
              (m) => `
            <div class="rounded-xl bg-white border border-black/10 p-3.5 hover:border-[#6027ff] transition">
              <div class="text-xs font-bold text-[#000000] flex items-center justify-between">
                <span>${esc(m.name)}</span>
                <span class="text-[#6027ff]">Active ✓</span>
              </div>
              <p class="text-[11px] text-[#130c2d]/65 mt-1 leading-relaxed">${esc(m.description)}</p>
            </div>`
            )
            .join("")}
        </div>
      </div>`
        )
        .join("");

  return `
    <div
      data-interactive-dashboard
      ${showRealFirst ? "data-real-dash-3d" : ""}
      class="rounded-2xl border border-white/15 bg-white text-[#130c2d] shadow-2xl overflow-hidden transition-transform duration-300 ease-out will-change-transform"
    >
      <!-- Clean Neutral Browser Chrome -->
      <div class="flex flex-wrap items-center justify-between gap-2.5 px-4 py-3 bg-[#eef0f4] border-b border-black/10">
        <div class="flex items-center gap-1.5 min-w-0">
          <span class="w-2.5 h-2.5 rounded-full bg-black/20"></span>
          <span class="w-2.5 h-2.5 rounded-full bg-black/20"></span>
          <span class="w-2.5 h-2.5 rounded-full bg-black/20"></span>
          <span class="ml-2 text-[11px] text-[#130c2d]/70 font-mono truncate">${esc(appUrlLabel)}</span>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          ${
            showModeToggle
              ? `
            <div class="inline-flex items-center p-0.5 rounded-full bg-white border border-black/10 text-[10px] font-bold">
              <button type="button" data-dash-mode="screenshot" class="px-2.5 py-1 rounded-full bg-[#6027ff] text-white transition cursor-pointer">Real Dashboard</button>
              <button type="button" data-dash-mode="live" class="px-2.5 py-1 rounded-full text-[#130c2d]/70 hover:text-[#000000] transition cursor-pointer">Interactive Preview</button>
            </div>`
              : ""
          }
          ${
            hasRealScreenshot && showRealFirst
              ? `<button type="button" data-dash-zoom-open data-zoom-src="${esc(realScreenshot)}" data-zoom-title="${esc(product.name)}" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white hover:bg-[#130c2d] hover:text-white border border-black/10 text-[10px] font-bold text-[#130c2d] transition cursor-pointer" title="View full-resolution dashboard">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-3 h-3"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" /></svg>
                  Full View
                </button>`
              : ""
          }
          ${
            showLiveBtn
              ? `<a href="${esc(liveUrl)}" target="_blank" rel="noopener noreferrer" class="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#130c2d] text-[10px] font-bold text-white hover:bg-[#6027ff] transition">Open Live &nearr;</a>`
              : `<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white border border-black/10 text-[10px] font-bold text-[#130c2d]"><span class="w-1.5 h-1.5 rounded-full bg-[#6027ff]"></span>Live App</span>`
          }
        </div>
      </div>

      <!-- MODE A: GENERATED INTERACTIVE SAAS WORKSPACE (Only when mockup mode or toggle clicked) -->
      <div data-dash-view="live" class="${showRealFirst ? "hidden " : ""}grid sm:grid-cols-12 gap-3 p-3 sm:p-4 bg-white">
        <!-- Neutral #eef0f4 App Sidebar -->
        <div class="sm:col-span-3 flex flex-col justify-between rounded-xl bg-[#eef0f4] border border-black/8 p-2.5 space-y-3">
          <div class="flex sm:flex-col gap-1 overflow-x-auto sm:overflow-visible pb-1 sm:pb-0">
            <div class="hidden sm:block text-[10px] font-bold uppercase tracking-widest text-[#130c2d]/55 px-2 pb-1 truncate">
              ${esc(brandBadge)}
            </div>
            ${tabs
              .map(
                (t, tIdx) => `
              <button
                type="button"
                data-dash-tab="${esc(t.id)}"
                class="shrink-0 sm:w-full px-2.5 py-2 rounded-lg text-left text-[11px] font-semibold flex items-center gap-2 transition cursor-pointer ${
                  tIdx === 0
                    ? "bg-[#6027ff] text-white"
                    : "text-[#130c2d]/75 hover:bg-white hover:text-[#000000]"
                }"
              >
                <span class="w-4 h-4 rounded bg-black/10 text-[9px] font-bold flex items-center justify-center shrink-0">${esc(t.code)}</span>
                <span class="truncate">${esc(t.label)}</span>
              </button>`
              )
              .join("")}
          </div>
          <div class="hidden sm:block rounded-lg bg-white border border-black/8 p-2.5 text-[10px] text-[#130c2d]">
            <div class="font-bold text-[#000000]">${isZustContributions ? "100% Private Portal" : "Cloud Synced"}</div>
            <div class="text-[#130c2d]/65 mt-0.5">${isZustContributions ? "Zero WhatsApp shaming" : "Select any workspace tab"}</div>
          </div>
        </div>

        <!-- Main White Workspace -->
        <div class="sm:col-span-9 min-h-[258px]">
          <!-- OVERVIEW PANEL -->
          <div data-dash-panel="overview" class="space-y-3">
            <!-- 4 Clean White KPI Cards -->
            <div class="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              ${kpis
                .map(
                  (k) => `
                <div class="group rounded-xl bg-white border border-black/10 hover:border-[#6027ff] p-3 transition duration-200 cursor-default" title="${esc(k.detail)}">
                  <div class="text-[10px] font-medium text-[#130c2d]/60 truncate">${esc(k.label)}</div>
                  <div data-dash-counter="${esc(k.value)}" class="text-base sm:text-lg font-bold text-[#000000] mt-1">${esc(k.value)}</div>
                  <span class="inline-block mt-1 px-1.5 py-0.5 rounded bg-[#eef0f4] text-[#130c2d] text-[9px] font-bold">${esc(k.delta)}</span>
                </div>`
                )
                .join("")}
            </div>

            <!-- Interactive Chart + Clickable Activity Feed -->
            <div class="grid lg:grid-cols-12 gap-3">
              <div class="lg:col-span-7 rounded-xl bg-[#eef0f4]/55 border border-black/10 p-3.5 flex flex-col justify-between">
                <div class="flex items-center justify-between text-[11px] pb-2 gap-2">
                  <span class="font-bold text-[#000000]">${esc(chartHeading)}</span>
                  <span data-dash-chart-readout class="text-[#130c2d] font-semibold text-[10px] px-2 py-0.5 rounded-full bg-white border border-black/10">
                    Hover any bar
                  </span>
                </div>
                <div class="flex items-end gap-2 h-28 pt-3" data-dash-bars>
                  ${bars
                    .map(
                      (b, bIdx) => `
                    <button
                      type="button"
                      data-dash-bar
                      data-bar-label="${esc(b.label)}"
                      data-bar-val="${esc(b.val)}"
                      data-bar-sub="${esc(b.sub)}"
                      aria-label="${esc(`${b.label}: ${b.val} (${b.sub})`)}"
                      class="group flex-1 h-full flex flex-col items-center justify-end gap-1 cursor-pointer focus:outline-none"
                    >
                      <span
                        data-bar-fill
                        data-target-height="${b.pct}%"
                        class="w-full rounded-t-md ${
                          bIdx === bars.length - 1
                            ? "bg-[#6027ff]"
                            : "bg-[#130c2d]/80 group-hover:bg-[#6027ff]"
                        } transition-all duration-300 ease-out"
                        style="height:${b.pct}%;transition-delay:${bIdx * 40}ms"
                      ></span>
                      <span class="text-[8px] font-mono text-[#130c2d]/55 group-hover:text-[#000000] transition">${esc(b.label)}</span>
                    </button>`
                    )
                    .join("")}
                </div>
              </div>

              <div class="lg:col-span-5 rounded-xl bg-[#eef0f4]/55 border border-black/10 p-3.5 space-y-2">
                <div class="flex items-center justify-between text-[11px] pb-1">
                  <span class="font-bold text-[#000000]">${esc(feedHeading)}</span>
                  <span class="text-[9px] text-[#6027ff] font-semibold">Click row</span>
                </div>
                ${activityRows
                  .map(
                    (row, rIdx) => `
                  <button
                    type="button"
                    data-dash-activity-row
                    data-row-note="${esc(row.note)}"
                    class="w-full text-left flex items-center justify-between gap-2 p-2 rounded-lg bg-white hover:border-[#6027ff] border text-[10px] transition cursor-pointer ${rIdx === 0 ? "border-[#6027ff]" : "border-black/10"}"
                  >
                    <div class="flex items-center gap-2 min-w-0">
                      <span class="w-5 h-5 rounded bg-[#130c2d] text-white font-bold flex items-center justify-center shrink-0 text-[9px]">${esc(row.code)}</span>
                      <div class="min-w-0">
                        <div class="truncate text-[#000000] font-semibold">${esc(row.title)}</div>
                        <div class="truncate text-[9px] text-[#130c2d]/60">${esc(row.meta)}</div>
                      </div>
                    </div>
                    <span class="text-[#6027ff] font-bold shrink-0 text-[9px]">${esc(row.status)}</span>
                  </button>`
                  )
                  .join("")}
                <div data-dash-row-detail class="text-[10px] text-[#130c2d] bg-white border border-black/10 rounded-lg px-2.5 py-1.5 leading-snug">
                  ${esc(activityRows[0]?.note || "")}
                </div>
              </div>
            </div>
          </div>

          ${secondaryPanelsHtml}
        </div>
      </div>

      <!-- MODE B: REAL UPLOADED APPLICATION / PROJECT DASHBOARD -->
      ${
        hasRealScreenshot && (showRealFirst || showModeToggle)
          ? `
        <div data-dash-view="screenshot" class="${showRealFirst ? "" : "hidden "}bg-[#eef0f4]">
          <div class="relative overflow-hidden group bg-white">
            <img
              src="${esc(realScreenshot)}"
              alt="${esc(product.name)} real application dashboard"
              width="1200"
              height="720"
              loading="lazy"
              decoding="async"
              data-dash-zoom-open
              data-zoom-src="${esc(realScreenshot)}"
              data-zoom-title="${esc(product.name)}"
              class="w-full block aspect-[16/10] object-cover object-top cursor-zoom-in group-hover:scale-[1.015] transition duration-500"
            />
            <div class="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/35 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition duration-300"></div>
            <div class="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 opacity-0 group-hover:opacity-100 transition duration-300">
              <button
                type="button"
                data-dash-zoom-open
                data-zoom-src="${esc(realScreenshot)}"
                data-zoom-title="${esc(product.name)}"
                class="px-3.5 py-1.5 rounded-full bg-white/95 text-[#130c2d] text-[11px] font-bold shadow-lg hover:bg-[#6027ff] hover:text-white transition cursor-pointer"
              >
                Click to inspect full dashboard &nearr;
              </button>
              ${
                showLiveBtn
                  ? `<a href="${esc(liveUrl)}" target="_blank" rel="noopener noreferrer" class="px-4 py-1.5 rounded-full bg-[#6027ff] text-white text-[11px] font-bold shadow-lg hover:opacity-90 transition">Launch ${esc(product.name)} &nearr;</a>`
                  : ""
              }
            </div>
          </div>

          <!-- Interactive Module Strip linking straight to each 3D Building Floor -->
          <div class="px-4 py-3 bg-[#eef0f4] border-t border-black/10 flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-1.5">
              ${tour.floors
                .map(
                  (fl) => `
                <a
                  href="#floor-${esc(fl.code.toLowerCase())}"
                  class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white hover:bg-[#6027ff] hover:text-white border border-black/10 text-[10px] font-bold text-[#130c2d] transition"
                >
                  <span class="w-4 h-4 rounded bg-[#130c2d] text-white text-[9px] flex items-center justify-center">${esc(fl.code)}</span>
                  <span>${esc(fl.shortName)}</span>
                </a>`
                )
                .join("")}
            </div>
            <span class="text-[10px] font-semibold text-[#130c2d]/60">${esc(product.name)} &middot; Real Interface</span>
          </div>
        </div>`
          : ""
      }
    </div>`;
}

/**
 * Renders a distinct compact visual widget inside Bento cards
 */
export function renderBentoMiniVisualHtml(idx: number, title: string): string {
  if (idx === 0) {
    return `
      <div class="rounded-2xl bg-white/5 border border-white/10 p-3.5 flex items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="px-2.5 py-1 rounded-lg bg-[#6027ff] text-white text-[10px] font-bold">Capture</span>
          <span class="w-6 h-0.5 bg-white/30 rounded-full"></span>
          <span class="px-2.5 py-1 rounded-lg bg-white/10 text-white text-[10px] font-bold">Process</span>
          <span class="w-6 h-0.5 bg-white/30 rounded-full"></span>
          <span class="px-2.5 py-1 rounded-lg bg-white text-[#130c2d] text-[10px] font-bold">Report &checkmark;</span>
        </div>
      </div>`;
  }
  if (idx === 1) {
    return `
      <div class="rounded-2xl bg-white dark:bg-[#130c2d] border border-black/10 p-3 space-y-1.5 text-[10px]">
        <div class="flex items-center justify-between font-semibold">
          <span class="truncate">${esc(title)}</span>
          <span class="px-2 py-0.5 rounded-full bg-[#6027ff] text-white font-bold">Verified</span>
        </div>
        <div class="h-1.5 rounded-full bg-[#eef0f4] overflow-hidden">
          <div class="dash-progress-fill h-full w-4/5 rounded-full bg-[#6027ff]"></div>
        </div>
      </div>`;
  }
  if (idx === 2) {
    return `
      <div class="grid grid-cols-3 gap-1.5 text-center text-[10px]">
        <div class="rounded-xl bg-[#eef0f4] text-[#130c2d] font-bold py-2">Live</div>
        <div class="rounded-xl bg-[#eef0f4] text-[#130c2d] font-bold py-2">Synced</div>
        <div class="rounded-xl bg-[#6027ff] text-white font-bold py-2">100%</div>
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
            `<div class="dash-bar-wave flex-1 rounded-t ${i === miniBars.length - 1 ? "bg-[#6027ff]" : "bg-[#eef0f4]/80"}" style="height:${h}%;animation-delay:${(i * 0.16).toFixed(2)}s"></div>`
        )
        .join("")}
    </div>`;
}
