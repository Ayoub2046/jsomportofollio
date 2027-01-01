import type { ProductItem, ProjectItem, SiteSettings } from "./data";
import { renderIsometricRoom3DHtml } from "./isometric-building-3d";
import { detectScene3DTheme, type ResolvedScene3DTheme } from "./isometric-scenes-3d";
import { projectToProductItem, slugifyProductName } from "./product-tours";

function esc(val: unknown): string {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export interface HubSystemEntry {
  id: string;
  name: string;
  tagline: string;
  href: string;
  scene3d: ResolvedScene3DTheme;
  itemType: "product" | "project";
}

/**
 * Combines all active Products + any active Projects not already listed in Products
 * so EVERY new Product OR Project the Admin creates automatically gets its own
 * 3D isometric card & curved connection wire to the central Jsomtech hub.
 */
export function buildHubSystemEntries(
  products: ProductItem[],
  projects: ProjectItem[] = []
): HubSystemEntry[] {
  const entries: HubSystemEntry[] = [];
  const seenSlugs = new Set<string>();

  for (const prod of products || []) {
    if (prod.is_active === false) continue;
    const slug = slugifyProductName(prod.name);
    if (seenSlugs.has(slug)) continue;
    seenSlugs.add(slug);
    entries.push({
      id: prod.id,
      name: prod.name,
      tagline: prod.tagline || prod.description || prod.category || "Custom digital system",
      href: `/products/view?slug=${encodeURIComponent(slug)}`,
      scene3d: detectScene3DTheme(prod, prod.showcase_config?.scene3d),
      itemType: "product",
    });
  }

  for (const proj of projects || []) {
    if (proj.is_active === false) continue;
    const slug = slugifyProductName(proj.title);
    if (seenSlugs.has(slug)) continue;
    seenSlugs.add(slug);
    const asProd = projectToProductItem(proj);
    entries.push({
      id: proj.id,
      name: proj.title,
      tagline: proj.description || proj.category || "Custom project",
      href: `/products/view?type=project&slug=${encodeURIComponent(slug)}`,
      scene3d: detectScene3DTheme(asProd, proj.showcase_config?.scene3d),
      itemType: "project",
    });
  }

  return entries;
}

/** Pick the most visually iconic floor interior for each System Type card */
function pickIconicRoomFloor(theme: ResolvedScene3DTheme): number {
  switch (theme) {
    case "blood_donation":
      return 2; // Dual Blood Cold-Storage Fridges + ABO Lab Bench
    case "hospital_clinic":
      return 1; // Hospital Bed + ECG Monitor + Doctor
    case "flight_travel_agency":
      return 0; // Airport Departures Board + Travel Desk + Suitcases
    case "school_erp":
    case "ict_academy":
      return 1; // Classroom / ICT Computer Lab + Teacher
    case "campus_library":
      return 2; // Dual Tall Library Bookshelves + Study Desk
    case "contributions_fintech":
      return 1; // Mobile PWA Portal + Coin Ledger
    case "retail_pos_erp":
      return 1; // Warehouse Cartons + Kanban + Desk
    case "property_estate":
      return 1; // Furnished Apartment Suite
    case "ai_portfolio_lab":
      return 1; // AI Speech Waveform Lab + Hologram Cube
    default:
      return 0; // Executive Reception & Lounge
  }
}

/** Strict J Som Tech 4-color brand palette card tones (no AI pastel/lavender wash) */
function hubCardTone(idx: number) {
  const palette = [
    { card: "bg-[#130c2d] text-white border-white/10", sub: "text-[#eef0f4]/75", arrow: "text-white" },
    { card: "bg-[#eef0f4] dark:bg-[#130c2d] text-heading-1 border-box-border", sub: "text-heading-3", arrow: "text-[#130c2d] dark:text-white" },
    { card: "bg-[#6027ff] text-white border-[#6027ff]", sub: "text-white/85", arrow: "text-white" },
    { card: "bg-white dark:bg-[#000000] text-heading-1 border-box-border", sub: "text-heading-3", arrow: "text-[#130c2d] dark:text-white" },
    { card: "bg-[#000000] text-white border-white/10", sub: "text-[#eef0f4]/75", arrow: "text-white" },
    { card: "bg-[#eef0f4] dark:bg-[#130c2d] text-heading-1 border-box-border", sub: "text-heading-3", arrow: "text-[#130c2d] dark:text-white" },
    { card: "bg-white dark:bg-[#000000] text-heading-1 border-box-border", sub: "text-heading-3", arrow: "text-[#130c2d] dark:text-white" },
    { card: "bg-[#130c2d] text-white border-white/10", sub: "text-[#eef0f4]/75", arrow: "text-white" },
    { card: "bg-[#6027ff] text-white border-[#6027ff]", sub: "text-white/85", arrow: "text-white" },
  ];
  return palette[idx % palette.length];
}

/**
 * Computes balanced 4-column perimeter grid placements around the central
 * Jsomtech hub (lg:col-start-2 lg:col-span-2 lg:row-start-2) for ANY count N >= 1!
 */
function getCardPlacement(idx: number, total: number): { cls: string; wide: boolean } {
  if (total <= 4) {
    if (idx === 0) return { cls: "lg:col-start-1 lg:col-span-2 lg:row-start-1", wide: true };
    if (idx === 1) return { cls: "lg:col-start-3 lg:col-span-2 lg:row-start-1", wide: true };
    if (idx === 2) return { cls: "lg:col-start-1 lg:col-span-2 lg:row-start-3", wide: true };
    return { cls: "lg:col-start-3 lg:col-span-2 lg:row-start-3", wide: true };
  }

  if (total === 5) {
    if (idx === 0) return { cls: "lg:col-start-1 lg:col-span-2 lg:row-start-1", wide: true };
    if (idx === 1) return { cls: "lg:col-start-3 lg:row-start-1", wide: false };
    if (idx === 2) return { cls: "lg:col-start-4 lg:row-start-1", wide: false };
    if (idx === 3) return { cls: "lg:col-start-1 lg:row-start-2", wide: false };
    return { cls: "lg:col-start-4 lg:row-start-2", wide: false };
  }

  if (total === 6) {
    if (idx === 0) return { cls: "lg:col-start-1 lg:col-span-2 lg:row-start-1", wide: true };
    if (idx === 1) return { cls: "lg:col-start-3 lg:col-span-2 lg:row-start-1", wide: true };
    if (idx === 2) return { cls: "lg:col-start-1 lg:row-start-2", wide: false };
    if (idx === 3) return { cls: "lg:col-start-4 lg:row-start-2", wide: false };
    if (idx === 4) return { cls: "lg:col-start-1 lg:col-span-2 lg:row-start-3", wide: true };
    return { cls: "lg:col-start-3 lg:col-span-2 lg:row-start-3", wide: true };
  }

  if (total === 7) {
    if (idx === 0) return { cls: "lg:col-start-1 lg:col-span-2 lg:row-start-1", wide: true };
    if (idx === 1) return { cls: "lg:col-start-3 lg:row-start-1", wide: false };
    if (idx === 2) return { cls: "lg:col-start-4 lg:row-start-1", wide: false };
    if (idx === 3) return { cls: "lg:col-start-1 lg:row-start-2", wide: false };
    if (idx === 4) return { cls: "lg:col-start-4 lg:row-start-2", wide: false };
    if (idx === 5) return { cls: "lg:col-start-1 lg:col-span-2 lg:row-start-3", wide: true };
    return { cls: "lg:col-start-3 lg:col-span-2 lg:row-start-3", wide: true };
  }

  if (total === 8) {
    if (idx === 0) return { cls: "lg:col-start-1 lg:col-span-2 lg:row-start-1", wide: true };
    if (idx === 1) return { cls: "lg:col-start-3 lg:row-start-1", wide: false };
    if (idx === 2) return { cls: "lg:col-start-4 lg:row-start-1", wide: false };
    if (idx === 3) return { cls: "lg:col-start-1 lg:row-start-2", wide: false };
    if (idx === 4) return { cls: "lg:col-start-4 lg:row-start-2", wide: false };
    if (idx === 5) return { cls: "lg:col-start-1 lg:col-span-2 lg:row-start-3", wide: true };
    if (idx === 6) return { cls: "lg:col-start-3 lg:row-start-3", wide: false };
    return { cls: "lg:col-start-4 lg:row-start-3", wide: false };
  }

  // N >= 9: Exact 9-card perimeter ring (Row 1: Wide + 2; Row 2: Left + Center Hub + Right; Row 3: 4 cards; Row 4+: unlimited auto-connected rows!)
  if (idx === 0) return { cls: "lg:col-start-1 lg:col-span-2 lg:row-start-1", wide: true };
  if (idx === 1) return { cls: "lg:col-start-3 lg:row-start-1", wide: false };
  if (idx === 2) return { cls: "lg:col-start-4 lg:row-start-1", wide: false };
  if (idx === 3) return { cls: "lg:col-start-1 lg:row-start-2", wide: false };
  if (idx === 4) return { cls: "lg:col-start-4 lg:row-start-2", wide: false };
  return { cls: "", wide: false };
}

/**
 * Renders the complete dynamic 3D "Find your system" Perimeter Ring HTML
 * matching the architectural JTech radial hub — scaling automatically for ANY
 * number of products & projects added in Admin!
 */
export function renderSystemsHubHtml(
  settings: Pick<SiteSettings, "brand_name" | "logo_url">,
  products: ProductItem[],
  projects: ProjectItem[] = []
): string {
  const entries = buildHubSystemEntries(products, projects);
  if (entries.length === 0) return "";

  const total = entries.length;
  const cardsHtml = entries
    .map((entry, idx) => {
      const tone = hubCardTone(idx);
      const { cls, wide } = getCardPlacement(idx, total);
      const floorIdx = pickIconicRoomFloor(entry.scene3d);
      const roomSvg = renderIsometricRoom3DHtml(
        {
          code: String(floorIdx),
          floorLabel: entry.name,
          shortName: entry.name,
          title: entry.name,
          summary: entry.tagline,
          modules: [],
        },
        floorIdx,
        entry.scene3d
      );

      if (wide) {
        return `
          <a
            href="${esc(entry.href)}"
            data-hub-card="${idx}"
            class="group relative z-10 rounded-2xl border p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 hover:-translate-y-1 transition duration-300 shadow-sm ${tone.card} ${cls}"
          >
            <div class="w-full sm:w-[54%] max-w-[260px] shrink-0 group-hover:scale-[1.03] transition duration-300 pointer-events-none">
              ${roomSvg}
            </div>
            <div class="min-w-0 flex-1 space-y-2 text-left w-full">
              <div class="flex items-center justify-between gap-2">
                <h3 class="font-bold text-lg sm:text-xl leading-snug">${esc(entry.name)}</h3>
                <span aria-hidden="true" class="font-bold text-base group-hover:translate-x-1 transition shrink-0 ${tone.arrow}">&rarr;</span>
              </div>
              <p class="text-xs sm:text-sm leading-relaxed line-clamp-3 ${tone.sub}">${esc(entry.tagline)}</p>
            </div>
          </a>`;
      }

      return `
        <a
          href="${esc(entry.href)}"
          data-hub-card="${idx}"
          class="group relative z-10 rounded-2xl border p-5 flex flex-col justify-between gap-3 hover:-translate-y-1 transition duration-300 shadow-sm ${tone.card} ${cls}"
        >
          <div class="w-full max-w-[220px] mx-auto group-hover:scale-[1.04] transition duration-300 pointer-events-none">
            ${roomSvg}
          </div>
          <div class="space-y-1.5 pt-1">
            <div class="flex items-center justify-between gap-2">
              <h3 class="font-bold text-base leading-snug truncate">${esc(entry.name)}</h3>
              <span aria-hidden="true" class="font-bold text-sm group-hover:translate-x-1 transition shrink-0 ${tone.arrow}">&rarr;</span>
            </div>
            <p class="text-xs leading-relaxed line-clamp-2 ${tone.sub}">${esc(entry.tagline)}</p>
          </div>
        </a>`;
    })
    .join("");

  return `
    <div
      data-products-hub-grid
      class="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-7 items-stretch"
    >
      <!-- Dynamic SVG Curved Wires Layer (auto-measures & connects EVERY card to center hub!) -->
      <svg
        data-hub-wires
        aria-hidden="true"
        class="hidden lg:block absolute inset-0 w-full h-full pointer-events-none z-0 overflow-visible"
      ></svg>

      <!-- Center Jsomtech Circular Logo Hub -->
      <div
        data-hub-center-slot
        class="hidden lg:flex lg:col-start-2 lg:col-span-2 lg:row-start-2 items-center justify-center min-h-[210px] relative z-10 pointer-events-none"
      >
        <div
          data-hub-center
          class="w-36 h-36 rounded-full bg-white dark:bg-[#130c2d] border border-black/10 dark:border-white/15 shadow-[0_18px_48px_rgba(19,12,45,0.14)] flex flex-col items-center justify-center gap-1.5 pointer-events-auto"
        >
          <img
            src="${esc(settings.logo_url || "/images/jsomtech-logo.webp")}"
            alt="${esc(settings.brand_name)}"
            width="56"
            height="56"
            class="w-14 h-14 rounded-full object-cover border border-black/10"
          />
          <span class="text-[10px] font-bold tracking-widest text-[#130c2d] dark:text-white uppercase">
            ${esc(settings.brand_name)}
          </span>
        </div>
      </div>

      ${cardsHtml}
    </div>`;
}

/**
 * Dynamically measures the center Jsomtech circle and EVERY [data-hub-card]
 * around it and draws smooth curved cubic Bézier connections + terminal dots
 * for ALL cards (supports 4, 6, 8, 9, 10, 12, 16+ projects effortlessly!).
 */
export function drawAllHubConnectors(root: ParentNode = document) {
  const grids = Array.from(root.querySelectorAll<HTMLElement>("[data-products-hub-grid]"));
  grids.forEach((grid) => {
    const svg = grid.querySelector<SVGSVGElement>("[data-hub-wires]");
    const centerEl = grid.querySelector<HTMLElement>("[data-hub-center]");
    if (!svg || !centerEl) return;

    const gRect = grid.getBoundingClientRect();
    if (gRect.width < 100 || window.innerWidth < 1024) {
      svg.innerHTML = "";
      return;
    }

    const cRect = centerEl.getBoundingClientRect();
    if (cRect.width === 0 || cRect.height === 0) {
      svg.innerHTML = "";
      return;
    }

    const cx = cRect.left - gRect.left + cRect.width / 2;
    const cy = cRect.top - gRect.top + cRect.height / 2;
    const r = cRect.width / 2;

    svg.setAttribute("viewBox", `0 0 ${gRect.width.toFixed(1)} ${gRect.height.toFixed(1)}`);

    const cards = Array.from(grid.querySelectorAll<HTMLElement>("[data-hub-card]"));
    const paths: string[] = [];

    cards.forEach((card) => {
      const b = card.getBoundingClientRect();
      const left = b.left - gRect.left;
      const right = b.right - gRect.left;
      const top = b.top - gRect.top;
      const bottom = b.bottom - gRect.top;
      const midX = (left + right) / 2;
      const midY = (top + bottom) / 2;

      let tx = midX;
      let ty = midY;
      let d = "";

      const verticalDelta = midY - cy;
      const horizDelta = midX - cx;

      // Flanking cards on Row 2 (same vertical band as center hub -> clean horizontal wire!)
      if (Math.abs(verticalDelta) < cRect.height * 0.65) {
        tx = horizDelta < 0 ? right : left;
        ty = cy;
        const sx = horizDelta < 0 ? cx - r : cx + r;
        const sy = cy;
        d = `M ${sx.toFixed(1)} ${sy.toFixed(1)} L ${tx.toFixed(1)} ${ty.toFixed(1)}`;
      } else if (verticalDelta < 0) {
        // Row 1 cards ABOVE the hub -> smooth organic curve from upper hemisphere of circle to bottom edge of card!
        const isFarCorner = Math.abs(horizDelta) > gRect.width * 0.3;
        tx = isFarCorner ? (horizDelta < 0 ? right - 24 : left + 18) : midX;
        ty = bottom;
        const angle = Math.atan2(ty - cy, tx - cx);
        const sx = cx + Math.cos(angle) * r;
        const sy = cy + Math.sin(angle) * r;
        const ctrlY = sy + (ty - sy) * 0.52;
        d = `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${sx.toFixed(1)} ${ctrlY.toFixed(1)}, ${tx.toFixed(1)} ${ctrlY.toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`;
      } else {
        // Row 3+ cards BELOW the hub -> smooth organic curve from lower hemisphere of circle to top edge of card!
        const isFarCorner = Math.abs(horizDelta) > gRect.width * 0.3;
        tx = isFarCorner ? (horizDelta < 0 ? right - 18 : left + 18) : midX;
        ty = top;
        const angle = Math.atan2(ty - cy, tx - cx);
        const sx = cx + Math.cos(angle) * r;
        const sy = cy + Math.sin(angle) * r;
        const ctrlY = sy + (ty - sy) * 0.52;
        d = `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${sx.toFixed(1)} ${ctrlY.toFixed(1)}, ${tx.toFixed(1)} ${ctrlY.toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`;
      }

      paths.push(
        `<path d="${d}" fill="none" stroke="#6027ff" stroke-opacity="0.52" stroke-width="1.65" stroke-linecap="round" />` +
          `<circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="3.2" fill="#6027ff" />`
      );
    });

    svg.innerHTML = paths.join("");
  });
}
