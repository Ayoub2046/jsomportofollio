import type { ProductItem, Scene3DTheme } from "./data";
import { IsoScene, type IsoColors } from "./iso-3d-engine";

export type ResolvedScene3DTheme = Exclude<Scene3DTheme, "auto">;

export interface Scene3DMeta {
  badge: string;
  label: string;
  vehicle: "car" | "bus" | "van" | "ambulance" | "blood_van" | "airport_shuttle";
  bayLabel: string;
  roofIcon: "dot" | "cross" | "drop" | "plane";
  roofTop: string;
  roofFront: string;
  roofSide: string;
}

export const SCENE_3D_META: Record<ResolvedScene3DTheme, Scene3DMeta> = {
  hospital_clinic: {
    badge: "3D Hospital & Medical Clinic",
    label: "Hospital, ER, Ward & Pharmacy Center",
    vehicle: "ambulance",
    bayLabel: "P • ER BAY",
    roofIcon: "cross",
    roofTop: "#6027ff",
    roofFront: "#4a1bd1",
    roofSide: "#36119e",
  },
  blood_donation: {
    badge: "3D Blood Donation & Blood Bank",
    label: "Blood Donation, Cold Storage & Emergency Dispatch",
    vehicle: "blood_van",
    bayLabel: "P • BLOOD VAN",
    roofIcon: "drop",
    roofTop: "#6027ff",
    roofFront: "#4a1bd1",
    roofSide: "#36119e",
  },
  flight_travel_agency: {
    badge: "3D Flight & Travel Agency",
    label: "Flight Ticketing, Visas & Travel Agency Desk",
    vehicle: "airport_shuttle",
    bayLabel: "P • TERMINAL",
    roofIcon: "plane",
    roofTop: "#6027ff",
    roofFront: "#4a1bd1",
    roofSide: "#36119e",
  },
  school_erp: {
    badge: "3D School & Campus ERP",
    label: "School & University ERP Campus",
    vehicle: "bus",
    bayLabel: "P • CAMPUS",
    roofIcon: "dot",
    roofTop: "#6027ff",
    roofFront: "#4a1bd1",
    roofSide: "#36119e",
  },
  ict_academy: {
    badge: "3D ICT Campus & Lab",
    label: "ICT Academy & Computer Lab Campus",
    vehicle: "bus",
    bayLabel: "P • CAMPUS",
    roofIcon: "dot",
    roofTop: "#6027ff",
    roofFront: "#4a1bd1",
    roofSide: "#36119e",
  },
  campus_library: {
    badge: "3D Digital University Library",
    label: "University Digital Resource Hub",
    vehicle: "bus",
    bayLabel: "P • LIBRARY",
    roofIcon: "dot",
    roofTop: "#6027ff",
    roofFront: "#4a1bd1",
    roofSide: "#36119e",
  },
  contributions_fintech: {
    badge: "3D Contributions & Audit Vault",
    label: "Student Contributions & Fintech Vault",
    vehicle: "bus",
    bayLabel: "P • PORTAL",
    roofIcon: "dot",
    roofTop: "#6027ff",
    roofFront: "#4a1bd1",
    roofSide: "#36119e",
  },
  ai_portfolio_lab: {
    badge: "3D AI, NLP & Founder Studio",
    label: "AI / ML Research & Engineering Tower",
    vehicle: "car",
    bayLabel: "P • STUDIO",
    roofIcon: "dot",
    roofTop: "#6027ff",
    roofFront: "#4a1bd1",
    roofSide: "#36119e",
  },
  retail_pos_erp: {
    badge: "3D POS & Smart Warehouse ERP",
    label: "Retail POS, Inventory & Finance ERP",
    vehicle: "van",
    bayLabel: "P • LOADING",
    roofIcon: "dot",
    roofTop: "#6027ff",
    roofFront: "#4a1bd1",
    roofSide: "#36119e",
  },
  property_estate: {
    badge: "3D Property & Suites Tower",
    label: "Real Estate & Tenant Suites Tower",
    vehicle: "car",
    bayLabel: "P • LOBBY",
    roofIcon: "dot",
    roofTop: "#6027ff",
    roofFront: "#4a1bd1",
    roofSide: "#36119e",
  },
  enterprise_hq: {
    badge: "3D Business Management HQ",
    label: "Business Management & Enterprise Operations HQ",
    vehicle: "car",
    bayLabel: "P • ENTRANCE",
    roofIcon: "dot",
    roofTop: "#6027ff",
    roofFront: "#4a1bd1",
    roofSide: "#36119e",
  },
};

export function detectScene3DTheme(
  product: Pick<ProductItem, "name" | "category" | "tagline" | "description" | "features">,
  explicitTheme?: Scene3DTheme
): ResolvedScene3DTheme {
  if (explicitTheme && explicitTheme !== "auto" && explicitTheme in SCENE_3D_META) {
    return explicitTheme;
  }

  const haystack = [
    product.name,
    product.category,
    product.tagline,
    product.description,
    ...(Array.isArray(product.features) ? product.features : []),
  ]
    .join(" ")
    .toLowerCase();

  if (/blood|donor|bloodbank|blood bank|transfusion|plasma|hematolog|abo\s*group|every drop/i.test(haystack)) {
    return "blood_donation";
  }
  if (/flight|airline|travel agency|ticketing|air ticket|visa|boarding pass|airport|umrah|hajj|tour agency|safar|aviation|pnr/i.test(haystack)) {
    return "flight_travel_agency";
  }
  if (/medicore|hospital|clinic|patient|pharmacy|health|medical|ambulance|doctor|\bemr\b|triage/i.test(haystack)) {
    return "hospital_clinic";
  }
  if (/contrput|contribut|keydso|treasur|fintech|wallet|fundrais/i.test(haystack)) {
    return "contributions_fintech";
  }
  if (/classbank|academic resource|digital learning material|course organization|library/i.test(haystack)) {
    return "campus_library";
  }
  if (/bedrock|ict campus|computer skill|coding bootcamp|tech campus/i.test(haystack)) {
    return "ict_academy";
  }
  if (/portfolio|ayuob|ai\/ml|somali nlp|caawiye|speech ai|scientific research|publication/i.test(haystack)) {
    return "ai_portfolio_lab";
  }
  if (/madaaris|school|academy|university|student|exam|tuition|education/i.test(haystack)) {
    return "school_erp";
  }
  if (/hoyflow|property|real estate|rental|tenant|apartment|lease|hotel/i.test(haystack)) {
    return "property_estate";
  }
  if (/ganacsi|point of sale|\bpos\b|inventory|carton|dozen|evc plus|zaad|retail|supermarket|wholesal/i.test(haystack)) {
    return "retail_pos_erp";
  }
  return "enterprise_hq";
}

/**
 * Draws a wall-mounted animated bar chart poster on the long back wall (y = 2)
 */
function renderChartWallBoard(iso: IsoScene, x: number, z: number, dx = 54, dz = 34): string {
  let out = iso.backWallRect(x, 1.4, z, dx, dz, "#ffffff", `stroke="#2b3040" stroke-width="1.1"`);
  const bars = [
    { off: 8, h: 11, fill: "#cfd4df", delay: "0s" },
    { off: 18, h: 18, fill: "#9aa1b3", delay: "0.25s" },
    { off: 28, h: 15, fill: "#2b3040", delay: "0.5s" },
    { off: 38, h: 24, fill: "#6027ff", delay: "0.75s" },
  ];
  for (const b of bars) {
    out += iso.backWallRect(x + b.off, 1.8, z + 5, 6.5, b.h, b.fill, `class="iso-led" style="animation-delay:${b.delay}"`);
  }
  return out;
}

/**
 * Draws a wall-mounted Kanban / Task Tracking board
 */
function renderKanbanWallBoard(iso: IsoScene, x: number, z: number, dx = 72, dz = 34): string {
  let out = iso.backWallRect(x, 1.4, z, dx, dz, "#130c2d", `stroke="#2b3040" stroke-width="1.1"`);
  out += iso.backWallRect(x + 2, 1.6, z + 2, dx - 4, dz - 4, "#ffffff");
  // Column headers & cards
  out += iso.backWallRect(x + 6, 1.9, z + 22, 18, 6, "#eef0f4");
  out += iso.backWallRect(x + 6, 1.9, z + 13, 18, 6, "#cfd4df");
  out += iso.backWallRect(x + 27, 1.9, z + 22, 18, 6, "#9aa1b3");
  out += iso.backWallRect(x + 27, 1.9, z + 12, 18, 7, "#6027ff", `class="iso-led"`);
  out += iso.backWallRect(x + 48, 1.9, z + 20, 18, 8, "#eef0f4");
  out += iso.backWallRect(x + 48, 1.9, z + 10, 18, 7, "#2b3040");
  return out;
}

/**
 * Draws a round clock mounted cleanly on the short left back wall (x = 1.6)
 */
function renderLeftWallClock(iso: IsoScene, y: number, z: number): string {
  const [cx, cy] = iso.pt(1.8, y, z);
  const r = Number((10 * iso.scale).toFixed(1));
  return `
    <g>
      <ellipse cx="${cx}" cy="${cy}" rx="${Number((r * 0.78).toFixed(1))}" ry="${r}" fill="#ffffff" stroke="#2b3040" stroke-width="${Number((1.4 * iso.scale).toFixed(1))}" />
      <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${Number((cy - r * 0.55).toFixed(1))}" stroke="#000000" stroke-width="${Number((1.4 * iso.scale).toFixed(1))}" stroke-linecap="round" />
      <line x1="${cx}" y1="${cy}" x2="${Number((cx + r * 0.42).toFixed(1))}" y2="${Number((cy + r * 0.15).toFixed(1))}" stroke="#6027ff" stroke-width="${Number((1.4 * iso.scale).toFixed(1))}" stroke-linecap="round" />
    </g>`;
}

/**
 * Draws a framed circular progress ring poster on the short left back wall
 */
function renderLeftWallBadge(
  iso: IsoScene,
  y: number,
  z: number,
  mode: "ring" | "cross" | "drop" | "plane" = "ring"
): string {
  let out = iso.leftWallRect(1.5, y - 14, z - 14, 28, 28, "#ffffff", `stroke="#cfd4df" stroke-width="1"`);
  const [cx, cy] = iso.pt(2.0, y, z);
  const s = iso.scale;
  if (mode === "cross") {
    out += `<rect x="${(cx - 2.6 * s).toFixed(1)}" y="${(cy - 8 * s).toFixed(1)}" width="${(5.2 * s).toFixed(1)}" height="${(16 * s).toFixed(1)}" rx="1" fill="#6027ff" />`;
    out += `<rect x="${(cx - 7 * s).toFixed(1)}" y="${(cy - 2.6 * s).toFixed(1)}" width="${(14 * s).toFixed(1)}" height="${(5.2 * s).toFixed(1)}" rx="1" fill="#6027ff" />`;
    return out;
  }
  if (mode === "drop") {
    out += `<path d="M${cx},${(cy - 9 * s).toFixed(1)} C${(cx + 6.5 * s).toFixed(1)},${(cy + 1 * s).toFixed(1)} ${(cx + 6.5 * s).toFixed(1)},${(cy + 8 * s).toFixed(1)} ${cx},${(cy + 8 * s).toFixed(1)} C${(cx - 6.5 * s).toFixed(1)},${(cy + 8 * s).toFixed(1)} ${(cx - 6.5 * s).toFixed(1)},${(cy + 1 * s).toFixed(1)} ${cx},${(cy - 9 * s).toFixed(1)} Z" fill="#6027ff" />`;
    return out;
  }
  if (mode === "plane") {
    out += `<path d="M${(cx - 7 * s).toFixed(1)},${(cy + 3 * s).toFixed(1)} L${(cx + 8 * s).toFixed(1)},${(cy - 5 * s).toFixed(1)} L${(cx + 2 * s).toFixed(1)},${(cy + 5 * s).toFixed(1)} L${(cx - 1 * s).toFixed(1)},${(cy + 2 * s).toFixed(1)} Z" fill="#6027ff" />`;
    return out;
  }
  const r = Number((7.5 * s).toFixed(1));
  out += `
    <ellipse cx="${cx}" cy="${cy}" rx="${Number((r * 0.75).toFixed(1))}" ry="${r}" fill="none" stroke="#130c2d" stroke-width="${Number((2.2 * s).toFixed(1))}" />
    <ellipse cx="${cx}" cy="${cy}" rx="${Number((r * 0.75).toFixed(1))}" ry="${r}" fill="none" stroke="#6027ff" stroke-width="${Number((2.2 * s).toFixed(1))}" stroke-dasharray="${(r * 2.1).toFixed(1)} ${(r * 4).toFixed(1)}" class="iso-led" />`;
  return out;
}

/**
 * Draws a wide 3D isometric library bookshelf filled with crisp neutral & accent binders
 */
function renderBookshelf(iso: IsoScene, x: number, y: number, z: number): string {
  const shelfC: IsoColors = { top: "#3c4254", front: "#232838", side: "#130c2d" };
  let out = iso.floorShadow(x + 1, y + 1, 56, 14, z + 0.3, 0.16);
  out += iso.box(x, y, z, 56, 14, 42, shelfC);
  const bookColors = ["#eef0f4", "#6027ff", "#ffffff", "#cfd4df", "#9aa1b3", "#6027ff", "#eef0f4"];
  for (let row = 0; row < 2; row++) {
    const rz = z + 6 + row * 18;
    out += iso.backWallRect(x + 3, y + 14.1, rz, 50, 14, "#0d0a1c");
    bookColors.forEach((col, i) => {
      out += iso.backWallRect(x + 5 + i * 6.8, y + 14.3, rz + 1, 5.2, 12, col);
    });
  }
  return out;
}

/**
 * Draws a matte dark server tower with clean status indicators
 */
function renderServerTower(iso: IsoScene, x: number, y: number, z: number): string {
  let out = iso.floorShadow(x + 1, y + 1, 22, 18, z + 0.3, 0.2);
  out += iso.box(x, y, z, 22, 18, 44, {
    top: "#3c4254",
    front: "#1f2433",
    side: "#130c2d",
  });
  for (let r = 0; r < 4; r++) {
    const rz = z + 6 + r * 9;
    out += iso.backWallRect(x + 3, y + 18.2, rz, 16, 4.5, "#0d0a1c");
    const [lx, ly] = iso.pt(x + 6, y + 18.5, rz + 2.2);
    out += `<circle cx="${lx}" cy="${ly}" r="${(1.7 * iso.scale).toFixed(1)}" fill="${r === 0 ? "#6027ff" : "#eef0f4"}" class="iso-led" style="animation-delay:${r * 0.3}s" />`;
  }
  return out;
}

/**
 * Draws a 3D bed (for Hospital Ward or Property Apartment Suite)
 */
function renderBed(iso: IsoScene, x: number, y: number, z: number, sheetAccent = "#6027ff"): string {
  let out = iso.floorShadow(x + 2, y + 2, 54, 34, z + 0.3, 0.16);
  // Headboard
  out += iso.box(x, y, z, 6, 34, 24, { top: "#3c4254", front: "#232838", side: "#130c2d" });
  // Mattress
  out += iso.box(x + 6, y + 1, z + 4, 48, 32, 10, { top: "#ffffff", front: "#eef0f4", side: "#cfd4df" });
  // Blanket / duvet
  out += iso.box(x + 22, y + 1, z + 5, 32, 32, 9.5, { top: "#6f3bff", front: sheetAccent, side: "#4216bd" });
  // Pillow
  out += iso.box(x + 8, y + 6, z + 14, 11, 22, 4, { top: "#ffffff", front: "#eef0f4", side: "#cfd4df" });
  return out;
}

/**
 * Unified 3D Room Interior Renderer!
 * Renders the EXACT same mathematically accurate 30° isometric room inside BOTH:
 *  - The 4-floor Hero Building (stacked floors G, 1, 2, 3)
 *  - Each zoomed-in Cutaway Room inside "Go up one floor at a time"
 */
export function renderRoomInterior3D(
  iso: IsoScene,
  floorIdx: number,
  theme: ResolvedScene3DTheme,
  z: number,
  W = 220,
  D = 92,
  _wallH = 66
): string {
  let out = "";

  // ---------------- FLOOR G (INDEX 0 — RECEPTION & LIVING VISITOR LOUNGE OFFICE) ----------------
  if (floorIdx === 0) {
    out += iso.floorRug(18, 16, 178, 66, z + 0.15, "#454b5c");
    out += iso.backWallWindow(54, 1.2, z + 20, 32, 26);
    out += iso.backWallWindow(126, 1.2, z + 20, 28, 26);
    out += iso.backWallDoor(W - 34, 1.2, z, 24, 46);
    const badgeMode =
      theme === "hospital_clinic"
        ? "cross"
        : theme === "blood_donation"
          ? "drop"
          : theme === "flight_travel_agency"
            ? "plane"
            : "ring";
    out += renderLeftWallBadge(iso, D * 0.56, z + 36, badgeMode);

    if (theme === "blood_donation") {
      // Blood Bank Donor Registration & Screening Reception
      out += iso.bloodColdFridge(8, 5, z, 30, 14, 44);
      out += iso.officeChair(66, 8, z, true);
      out += iso.person(73, 14, z + 6, "#ffffff", "#cfd4df", "#efd8c5", 0.94, "iso-manager-work");
      out += iso.receptionCounter(46, 20, z, 56, 20);
      out += iso.chatBubble(106, 24, z + 46);
      // Waiting donor lounge with sofa + coffee table + seated donor + walking donor
      out += iso.sofa(118, 18, z, 52, 22);
      out += iso.person(136, 30, z + 5, "#2b3040", "#130c2d", "#e0c2aa", 0.84);
      out += iso.coffeeTable(124, 48, z, 32, 16);
      out += iso.visitorChair(86, 62, z);
      out += iso.person(64, 56, z, "#6027ff", "#4216bd", "#efd8c5", 0.95, "iso-visitor-walk");
      out += iso.floorLamp(W - 15, D - 18, z);
      return out;
    }

    if (theme === "hospital_clinic") {
      // Hospital ER & Patient Triage Reception
      out += iso.pharmacyShelves(8, 5, z, 30, 13, 44);
      out += iso.officeChair(66, 8, z, true);
      out += iso.person(73, 14, z + 6, "#ffffff", "#cfd4df", "#efd8c5", 0.95, "iso-manager-work");
      out += iso.receptionCounter(46, 20, z, 56, 20);
      out += iso.chatBubble(106, 24, z + 46);
      out += iso.sofa(118, 18, z, 52, 22);
      out += iso.person(136, 30, z + 5, "#130c2d", "#000000", "#e0c2aa", 0.84);
      out += iso.visitorChair(86, 62, z);
      out += iso.visitorChair(124, 58, z);
      // Triage nurse / patient walking to check-in
      out += iso.person(64, 56, z, "#6027ff", "#4216bd", "#efd8c5", 0.95, "iso-visitor-walk");
      out += iso.floorLamp(W - 15, D - 18, z);
      return out;
    }

    if (theme === "flight_travel_agency") {
      // Flight & Travel Agency Check-In Lobby with Live Departures Board + Stacked Suitcases!
      out += iso.departureBoard(44, z + 20, 82, 34);
      out += iso.suitcases(10, 10, z);
      out += iso.officeChair(66, 12, z, true);
      out += iso.person(73, 18, z + 6, "#130c2d", "#000000", "#efd8c5", 0.94, "iso-manager-work");
      out += iso.receptionCounter(46, 24, z, 58, 20);
      out += iso.chatBubble(108, 26, z + 48);
      out += iso.sofa(120, 20, z, 52, 22);
      out += iso.person(138, 32, z + 5, "#2b3040", "#130c2d", "#e0c2aa", 0.84);
      out += iso.suitcases(142, 54, z);
      out += iso.person(66, 58, z, "#6027ff", "#4216bd", "#efd8c5", 0.95, "iso-visitor-walk");
      out += iso.floorLamp(W - 15, D - 18, z);
      return out;
    }

    if (theme === "ai_portfolio_lab") {
      out += iso.officeBookshelf(8, 4, z, 30, 12, 44);
      out += iso.officeChair(66, 8, z, true);
      out += iso.person(73, 14, z + 5, "#130c2d", "#000000", "#efd8c5", 0.94, "iso-manager-work");
      out += iso.deskWithMonitor(46, 20, z, 64, 24, true, "#6027ff");
      out += iso.box(84, 24, z + 23.2, 20, 3.5, 14, { top: "#2b3040", front: "#130c2d", side: "#000000" });
      out += iso.backWallRect(86, 27.7, z + 25.2, 16, 10, "#130c2d");
      out += iso.backWallRect(88, 27.9, z + 30.5, 10, 2.2, "#6027ff", `class="iso-led"`);
      out += iso.sofa(126, 18, z, 48, 22);
      out += iso.coffeeTable(132, 48, z, 34, 16);
      out += iso.visitorChair(98, 56, z);
      out += iso.person(68, 58, z, "#6027ff", "#4216bd", "#e0c2aa", 0.94, "iso-visitor-walk");
      out += iso.floorLamp(W - 14, D - 18, z);
      return out;
    }

    if (theme === "ict_academy") {
      out += renderServerTower(iso, 8, 6, z);
      out += iso.officeChair(68, 8, z, true);
      out += iso.person(75, 14, z + 6, "#130c2d", "#000000", "#efd8c5", 0.94, "iso-manager-work");
      out += iso.receptionCounter(46, 20, z, 58, 20);
      out += iso.chatBubble(108, 22, z + 45);
      out += iso.sofa(120, 18, z, 52, 22);
      out += iso.coffeeTable(126, 48, z, 32, 16);
      out += iso.visitorChair(86, 62, z);
      out += iso.person(96, 70, z + 4, "#2b3040", "#130c2d", "#e0c2aa", 0.84);
      out += iso.person(68, 56, z, "#6027ff", "#4216bd", "#efd8c5", 0.95, "iso-visitor-walk");
      out += iso.floorLamp(W - 15, D - 18, z);
      return out;
    }

    // Standard 3D Reception Office
    out += iso.officeBookshelf(8, 4, z, 30, 12, 44);
    out += iso.officeChair(66, 8, z, true);
    out += iso.person(73, 14, z + 6, "#130c2d", "#000000", "#efd8c5", 0.95, "iso-manager-work");
    out += iso.receptionCounter(44, 20, z, 58, 21);
    out += iso.chatBubble(106, 24, z + 46);
    out += iso.sofa(118, 18, z, 54, 23);
    out += iso.person(136, 30, z + 5, "#2b3040", "#130c2d", "#e0c2aa", 0.84);
    out += iso.coffeeTable(124, 49, z, 34, 16);
    out += iso.visitorChair(86, 62, z);
    out += iso.person(64, 56, z, "#6027ff", "#4216bd", "#efd8c5", 0.95, "iso-visitor-walk");
    out += iso.floorLamp(W - 15, D - 18, z);
    return out;
  }

  // ---------------- FLOOR 1 (INDEX 1 — TEAM WORKSPACE / MANAGER CONTROLLING ROOM) ----------------
  if (floorIdx === 1) {
    out += iso.floorRug(18, 18, 182, 62, z + 0.15, "#484e60");
    out += iso.backWallWindow(42, 1.2, z + 20, 28, 26);
    out += iso.backWallWindow(76, 1.2, z + 20, 28, 26);

    if (theme === "blood_donation") {
      // Blood Donation Collection Hall: 2 Reclined Blood Donor Chairs with IV Bags + Cold Storage + Patrolling Nurse!
      out += iso.bloodColdFridge(8, 6, z, 30, 14, 44);
      out += iso.bloodDonorChair(48, 24, z);
      out += iso.person(60, 34, z + 7, "#2b3040", "#130c2d", "#e0c2aa", 0.84);
      out += iso.bloodDonorChair(110, 24, z);
      out += iso.person(122, 34, z + 7, "#130c2d", "#000000", "#efd8c5", 0.84);
      // Nurse / Phlebotomist walking between donor chairs & checking blood collection bags
      out += iso.person(88, 60, z, "#ffffff", "#cfd4df", "#efd8c5", 0.96, "iso-manager-patrol");
      out += iso.visitorChair(158, 52, z);
      out += iso.floorLamp(W - 15, D - 18, z);
      return out;
    }

    if (theme === "flight_travel_agency") {
      // Flight Booking & GDS Terminal Floor: Airplane Display Centerpiece + Booking Desks + Patrolling Travel Agent!
      out += iso.officeBookshelf(6, 4, z, 28, 12, 44);
      out += iso.departureBoard(106, z + 16, 82, 34);
      out += iso.officeChair(54, 14, z, true);
      out += iso.person(61, 20, z + 5, "#130c2d", "#000000", "#efd8c5", 0.92, "iso-manager-work");
      out += iso.deskWithMonitor(38, 26, z, 56, 24, true, "#6027ff");
      out += iso.visitorChair(50, 60, z);
      out += iso.person(60, 68, z + 4, "#2b3040", "#130c2d", "#e0c2aa", 0.84);
      // Sculptural 3D Airplane Display Pedestal + patrolling travel advisor
      out += iso.airplaneDisplay(156, 48, z);
      out += iso.person(104, 56, z, "#6027ff", "#4216bd", "#efd8c5", 0.96, "iso-manager-patrol");
      out += iso.floorLamp(W - 15, D - 18, z);
      return out;
    }

    if (theme === "ai_portfolio_lab") {
      out += iso.officeBookshelf(6, 4, z, 28, 12, 44);
      out += iso.backWallRect(108, 1.4, z + 14, 86, 38, "#130c2d", `stroke="#2b3040" stroke-width="1.2"`);
      const waveH = [12, 24, 30, 20, 26, 14];
      waveH.forEach((wh, wi) => {
        out += iso.backWallRect(
          118 + wi * 11,
          1.8,
          z + 18 + (30 - wh) * 0.4,
          6,
          wh,
          wi === 2 ? "#6027ff" : "#eef0f4",
          `class="iso-led" style="animation-delay:${wi * 0.16}s"`
        );
      });
      out += iso.officeChair(56, 14, z, true);
      out += iso.person(63, 20, z + 5, "#130c2d", "#000000", "#efd8c5", 0.9, "iso-manager-work");
      out += iso.deskWithMonitor(38, 26, z, 56, 24, true, "#6027ff");
      out += iso.visitorChair(54, 60, z);
      out += iso.person(96, 56, z, "#6027ff", "#4216bd", "#e0c2aa", 0.95, "iso-manager-patrol");
      out += iso.cylinder(162, 44, z, 15, 6, "#454b5c", "#130c2d");
      out += `<g class="iso-bob">${iso.box(153, 35, z + 14, 18, 18, 18, { top: "#ffffff", front: "#6027ff", side: "#4216bd" })}</g>`;
      out += iso.floorLamp(W - 15, D - 18, z);
      return out;
    }

    if (theme === "contributions_fintech") {
      out += iso.officeBookshelf(6, 4, z, 28, 12, 44);
      out += iso.officeChair(54, 12, z, true);
      out += iso.person(61, 18, z + 5, "#130c2d", "#000000", "#efd8c5", 0.9, "iso-manager-work");
      out += iso.deskWithMonitor(38, 24, z, 54, 24, true, "#6027ff");
      out += iso.visitorChair(46, 58, z);
      out += iso.person(55, 65, z + 4, "#2b3040", "#130c2d", "#e0c2aa", 0.84);
      out += iso.person(88, 56, z, "#6027ff", "#4216bd", "#efd8c5", 0.96, "iso-manager-patrol");
      out += iso.floorShadow(116, 22, 28, 12, z + 0.3, 0.2);
      out += iso.box(114, 18, z + 4, 30, 8, 44, { top: "#2b3040", front: "#130c2d", side: "#000000" });
      out += iso.backWallRect(118, 26.2, z + 9, 22, 34, "#ffffff");
      out += iso.backWallRect(121, 26.5, z + 28, 16, 8, "#6027ff", `class="iso-led"`);
      out += iso.backWallRect(121, 26.5, z + 16, 12, 4, "#cfd4df");
      out += `<g class="iso-bob">${iso.coinStack(168, 36, z, 5, 8)}</g>`;
      out += iso.floorLamp(W - 15, D - 18, z);
      return out;
    }

    if (theme === "school_erp" || theme === "ict_academy") {
      out += iso.officeBookshelf(6, 4, z, 28, 12, 44);
      out += iso.backWallRect(108, 1.4, z + 16, 76, 36, "#130c2d", `stroke="#2b3040" stroke-width="1.2"`);
      out += iso.backWallRect(116, 1.8, z + 38, 44, 3.5, "#ffffff", `class="iso-led"`);
      out += iso.backWallRect(116, 1.8, z + 29, 32, 3, "#cfd4df");
      out += iso.backWallRect(116, 1.8, z + 21, 52, 2.5, "#6027ff");
      out += iso.person(108, 24, z, "#6027ff", "#4216bd", "#efd8c5", 0.96, "iso-manager-patrol");
      out += iso.deskWithMonitor(36, 32, z, 44, 20, theme === "ict_academy", "#6027ff");
      out += iso.officeChair(48, 56, z, false);
      out += iso.person(55, 62, z + 4, "#130c2d", "#000000", "#e0c2aa", 0.86, "iso-manager-work");
      out += iso.deskWithMonitor(94, 46, z, 44, 20, theme === "ict_academy", "#6027ff");
      out += iso.officeChair(106, 68, z, false);
      out += iso.person(113, 74, z + 4, "#2b3040", "#130c2d", "#efd8c5", 0.86);
      out += iso.floorLamp(W - 15, D - 18, z);
      return out;
    }

    if (theme === "retail_pos_erp") {
      out += iso.officeBookshelf(6, 4, z, 26, 12, 42);
      out += renderKanbanWallBoard(iso, 104, z + 16, 64, 32);
      out += iso.officeChair(52, 12, z, true);
      out += iso.person(59, 18, z + 5, "#130c2d", "#000000", "#efd8c5", 0.9, "iso-manager-work");
      out += iso.deskWithMonitor(36, 24, z, 52, 22, true, "#6027ff");
      out += iso.person(74, 58, z, "#6027ff", "#4216bd", "#e0c2aa", 0.96, "iso-manager-patrol");
      out += iso.cargoBoxes(120, 28, z);
      out += iso.cargoBoxes(162, 40, z);
      out += iso.floorLamp(16, D - 18, z);
      return out;
    }

    if (theme === "hospital_clinic") {
      out += iso.backWallRect(108, 1.4, z + 18, 66, 32, "#130c2d", `stroke="#2b3040" stroke-width="1.2"`);
      const [e1x, e1y] = iso.pt(114, 1.8, z + 33);
      const [e2x, e2y] = iso.pt(128, 1.8, z + 33);
      const [e3x, e3y] = iso.pt(136, 1.8, z + 45);
      const [e4x, e4y] = iso.pt(144, 1.8, z + 22);
      const [e5x, e5y] = iso.pt(152, 1.8, z + 33);
      const [e6x, e6y] = iso.pt(166, 1.8, z + 33);
      out += `<polyline points="${e1x},${e1y} ${e2x},${e2y} ${e3x},${e3y} ${e4x},${e4y} ${e5x},${e5y} ${e6x},${e6y}" stroke="#6027ff" stroke-width="${(2.2 * iso.scale).toFixed(1)}" fill="none" class="iso-led" />`;
      out += renderBed(iso, 26, 22, z, "#6027ff");
      out += iso.visitorChair(44, 62, z);
      out += iso.person(108, 48, z, "#ffffff", "#cfd4df", "#efd8c5", 0.95, "iso-manager-patrol");
      out += iso.floorLamp(W - 15, D - 18, z);
      return out;
    }

    if (theme === "property_estate") {
      out += iso.officeBookshelf(6, 4, z, 26, 12, 42);
      out += renderBed(iso, 38, 18, z, "#6027ff");
      out += iso.sofa(118, 22, z, 52, 24);
      out += iso.coffeeTable(126, 52, z, 32, 16);
      out += iso.person(88, 58, z, "#130c2d", "#000000", "#efd8c5", 0.94, "iso-manager-patrol");
      out += iso.floorLamp(W - 15, D - 18, z);
      return out;
    }

    // Standard Floor 1 Living Office
    out += iso.officeBookshelf(6, 4, z, 28, 12, 44);
    out += iso.officeChair(56, 12, z, true);
    out += iso.person(63, 18, z + 5, "#130c2d", "#000000", "#efd8c5", 0.92, "iso-manager-work");
    out += iso.deskWithMonitor(40, 24, z, 56, 24, true, "#6027ff");
    out += iso.visitorChair(50, 58, z);
    out += iso.person(60, 66, z + 4, "#2b3040", "#130c2d", "#e0c2aa", 0.84);
    out += iso.person(96, 54, z, "#6027ff", "#4216bd", "#efd8c5", 0.96, "iso-manager-patrol");
    // Standing Presentation Board
    out += iso.box(122, 16, z + 8, 40, 4, 34, { top: "#eef0f4", front: "#ffffff", side: "#cfd4df" });
    out += iso.backWallRect(124, 20.2, z + 35, 36, 6, "#130c2d");
    out += iso.backWallRect(126, 20.2, z + 26, 26, 3, "#6027ff");
    out += iso.backWallRect(126, 20.2, z + 19, 30, 3, "#cfd4df");
    // Signed contract poster on far right wall
    out += iso.backWallRect(W - 42, 1.4, z + 16, 28, 32, "#ffffff", `stroke="#cfd4df" stroke-width="1"`);
    out += iso.backWallRect(W - 37, 1.7, z + 38, 18, 2.5, "#130c2d");
    out += iso.backWallRect(W - 37, 1.7, z + 31, 14, 2.5, "#6027ff");
    out += iso.floorLamp(W - 15, D - 18, z);
    return out;
  }

  // ---------------- FLOOR 2 (INDEX 2 — OPERATIONS / LAB / LIBRARY WITH MOVING MANAGER) ----------------
  if (floorIdx === 2) {
    out += iso.floorRug(18, 18, 180, 62, z + 0.15, "#454b5c");
    out += renderLeftWallClock(iso, D * 0.44, z + 42);

    if (theme === "blood_donation") {
      // Blood Bank Inventory & ABO Screening Lab: Dual Cold-Storage Fridges + Diagnostic Microscope Bench + Lab Specialist!
      out += iso.bloodColdFridge(16, 6, z, 34, 15, 46);
      out += iso.bloodColdFridge(58, 6, z, 34, 15, 46);
      out += renderChartWallBoard(iso, 114, z + 16, 62, 34);
      out += iso.labBench(104, 28, z, 60, 22);
      out += iso.person(74, 56, z, "#ffffff", "#cfd4df", "#efd8c5", 0.96, "iso-manager-patrol");
      out += iso.cargoBoxes(162, 48, z);
      out += iso.floorLamp(W - 15, D - 18, z);
      return out;
    }

    if (theme === "hospital_clinic") {
      // Hospital Pharmacy & Diagnostic Laboratory Floor
      out += iso.pharmacyShelves(14, 6, z, 46, 14, 46);
      out += iso.pharmacyShelves(68, 6, z, 42, 14, 46);
      out += iso.labBench(118, 26, z, 60, 22);
      out += iso.officeChair(136, 52, z, false);
      out += iso.person(78, 56, z, "#ffffff", "#cfd4df", "#e0c2aa", 0.96, "iso-manager-patrol");
      out += iso.visitorChair(32, 56, z);
      out += iso.floorLamp(W - 15, D - 18, z);
      return out;
    }

    if (theme === "flight_travel_agency") {
      // Visa, Hotels & Tour Packages Office: Itinerary Kanban + Passport Bookshelf + Visa Officer + Suitcases
      out += iso.officeBookshelf(10, 4, z, 28, 12, 44);
      out += renderKanbanWallBoard(iso, 50, z + 18, 82, 34);
      out += iso.officeChair(70, 18, z, true);
      out += iso.person(77, 24, z + 4, "#130c2d", "#000000", "#efd8c5", 0.88, "iso-manager-work");
      out += iso.deskWithMonitor(54, 28, z, 62, 22, true, "#6027ff");
      out += iso.visitorChair(46, 58, z);
      out += iso.suitcases(154, 34, z);
      out += iso.person(102, 60, z, "#6027ff", "#4216bd", "#e0c2aa", 0.96, "iso-manager-patrol");
      out += iso.floorLamp(16, D - 18, z);
      return out;
    }

    if (theme === "campus_library") {
      out += renderBookshelf(iso, 22, 6, z);
      out += renderBookshelf(iso, 114, 6, z);
      out += iso.officeChair(64, 30, z, true);
      out += iso.person(71, 36, z + 4, "#130c2d", "#000000", "#efd8c5", 0.88, "iso-manager-work");
      out += iso.deskWithMonitor(46, 40, z, 54, 22, true, "#6027ff");
      out += iso.visitorChair(116, 58, z);
      out += iso.person(98, 54, z, "#6027ff", "#4216bd", "#e0c2aa", 0.96, "iso-manager-patrol");
      out += iso.floorLamp(W - 16, D - 18, z);
      return out;
    }

    if (theme === "ict_academy") {
      out += iso.backWallWindow(34, 1.2, z + 22, 32, 24);
      out += iso.backWallWindow(128, 1.2, z + 22, 32, 24);
      out += iso.deskWithMonitor(18, 22, z, 48, 22, true, "#6027ff");
      out += iso.officeChair(34, 48, z, false);
      out += iso.person(41, 54, z + 4, "#130c2d", "#000000", "#e0c2aa", 0.86, "iso-manager-work");
      out += iso.deskWithMonitor(76, 22, z, 48, 22, true, "#6027ff");
      out += iso.officeChair(92, 48, z, false);
      out += iso.deskWithMonitor(134, 22, z, 48, 22, true, "#130c2d");
      out += iso.officeChair(150, 48, z, false);
      out += iso.person(157, 54, z + 4, "#2b3040", "#130c2d", "#efd8c5", 0.86, "iso-manager-work");
      out += iso.person(76, 66, z, "#6027ff", "#4216bd", "#efd8c5", 0.95, "iso-manager-patrol");
      out += iso.floorLamp(W - 15, D - 18, z);
      return out;
    }

    if (theme === "ai_portfolio_lab") {
      out += iso.officeBookshelf(6, 4, z, 26, 12, 42);
      out += iso.backWallRect(40, 1.4, z + 14, 64, 36, "#ffffff", `stroke="#cfd4df" stroke-width="1.2"`);
      out += iso.backWallRect(48, 1.8, z + 39, 44, 3.5, "#130c2d");
      out += iso.backWallRect(48, 1.8, z + 31, 36, 3, "#6027ff");
      out += iso.backWallRect(48, 1.8, z + 23, 40, 2.5, "#cfd4df");
      out += iso.box(122, 22, z, 16, 16, 22, { top: "#eef0f4", front: "#cfd4df", side: "#9aa1b3" });
      out += iso.box(144, 22, z, 16, 16, 34, { top: "#3c4254", front: "#232838", side: "#130c2d" });
      out += iso.box(166, 22, z, 16, 16, 44, { top: "#6f3bff", front: "#6027ff", side: "#4216bd" });
      out += iso.visitorChair(44, 58, z);
      out += iso.person(82, 56, z, "#6027ff", "#4216bd", "#efd8c5", 0.96, "iso-manager-patrol");
      out += iso.floorLamp(W - 15, D - 18, z);
      return out;
    }

    if (theme === "property_estate") {
      out += iso.backWallWindow(34, 1.2, z + 20, 34, 26);
      out += iso.backWallWindow(126, 1.2, z + 20, 34, 26);
      out += iso.sofa(28, 20, z, 58, 24);
      out += iso.coffeeTable(40, 50, z, 34, 16);
      out += iso.visitorChair(110, 32, z);
      out += iso.person(90, 56, z, "#130c2d", "#000000", "#efd8c5", 0.94, "iso-manager-patrol");
      out += iso.floorLamp(W - 15, D - 18, z);
      return out;
    }

    // Standard Floor 2 Operations Office
    out += iso.officeBookshelf(10, 4, z, 28, 12, 42);
    out += renderKanbanWallBoard(iso, 50, z + 18, 82, 34);
    out += iso.officeChair(70, 18, z, true);
    out += iso.person(77, 24, z + 4, "#130c2d", "#000000", "#efd8c5", 0.88, "iso-manager-work");
    out += iso.deskWithMonitor(54, 28, z, 62, 22, true, "#6027ff");
    out += iso.box(92, 34, z + 19.5, 16, 12, 6, { top: "#eef0f4", front: "#cfd4df", side: "#9aa1b3" });
    out += iso.visitorChair(46, 58, z);
    out += iso.person(98, 60, z, "#6027ff", "#4216bd", "#e0c2aa", 0.96, "iso-manager-patrol");
    out += iso.cargoBoxes(154, 30, z);
    out += iso.floorLamp(16, D - 18, z);
    return out;
  }

  // ---------------- FLOOR 3 (TOP FLOOR — EXECUTIVE MANAGER'S OFFICE, VAULT & VISITOR SEATING) ----------------
  out += iso.floorRug(20, 18, 178, 62, z + 0.15, "#484e60");

  if (theme === "ai_portfolio_lab") {
    out += iso.officeBookshelf(8, 4, z, 28, 12, 44);
    out += renderChartWallBoard(iso, 76, z + 16, 62, 34);
    out += iso.officeChair(56, 14, z, true);
    out += iso.person(63, 20, z + 5, "#130c2d", "#000000", "#efd8c5", 0.9, "iso-manager-work");
    out += iso.deskWithMonitor(42, 26, z, 54, 24, true, "#6027ff");
    out += iso.visitorChair(54, 60, z);
    out += `<g class="iso-bob">${iso.box(112, 34, z + 18, 22, 22, 22, { top: "#ffffff", front: "#6027ff", side: "#4216bd" })}</g>`;
    out += iso.person(100, 58, z, "#6027ff", "#4216bd", "#e0c2aa", 0.96, "iso-manager-patrol");
    out += iso.filingCabinet(W - 36, 12, z, 24, 20, 34);
    out += iso.pottedPlant(W - 24, 22, z + 34, 0.55);
    out += iso.floorLamp(W - 15, D - 18, z);
    return out;
  }

  if (theme === "blood_donation") {
    // Floor 3 Blood Bank: Emergency Hospital Requests & Cold-Chain Dispatch Command
    out += iso.bloodColdFridge(12, 10, z, 32, 15, 44);
    out += renderChartWallBoard(iso, 74, z + 16, 66, 36);
    out += iso.officeChair(76, 14, z, true);
    out += iso.person(83, 20, z + 5, "#ffffff", "#cfd4df", "#efd8c5", 0.9, "iso-manager-work");
    out += iso.deskWithMonitor(58, 26, z, 62, 24, true, "#6027ff");
    out += iso.cargoBoxes(146, 28, z);
    out += iso.visitorChair(56, 60, z);
    out += iso.person(110, 58, z, "#6027ff", "#4216bd", "#e0c2aa", 0.96, "iso-manager-patrol");
    out += iso.filingCabinet(W - 36, 12, z, 24, 20, 34);
    out += iso.floorLamp(W - 15, D - 18, z);
    return out;
  }

  if (theme === "campus_library" || theme === "hospital_clinic") {
    out += renderServerTower(iso, 14, 10, z);
    out += renderChartWallBoard(iso, 76, z + 16, 64, 34);
    out += iso.officeChair(76, 14, z, true);
    out += iso.person(83, 20, z + 5, "#130c2d", "#000000", "#efd8c5", 0.9, "iso-manager-work");
    out += iso.deskWithMonitor(60, 26, z, 58, 24, true, "#6027ff");
    out += iso.coinStack(104, 36, z + 19.5, 4, 6);
    out += iso.visitorChair(62, 60, z);
    out += iso.person(102, 58, z, "#6027ff", "#4216bd", "#e0c2aa", 0.95, "iso-manager-patrol");
    out += iso.filingCabinet(W - 36, 12, z, 24, 20, 34);
    out += iso.pottedPlant(W - 24, 22, z + 34, 0.55);
    out += iso.floorLamp(W - 15, D - 18, z);
    return out;
  }

  // Standard Executive Office Floor 3
  out += iso.vaultSafe(12, 12, z, 32);
  out += renderChartWallBoard(iso, 82, z + 16, 66, 36);
  out += iso.officeChair(76, 14, z, true);
  out += iso.person(83, 20, z + 5, "#130c2d", "#000000", "#efd8c5", 0.9, "iso-manager-work");
  out += iso.deskWithMonitor(58, 26, z, 64, 24, true, "#6027ff");
  out += iso.coinStack(96, 37, z + 19.5, 5, 6);
  out += iso.coinStack(111, 39, z + 19.5, 4, 6);
  out += iso.visitorChair(56, 60, z);
  out += iso.person(66, 68, z + 4, "#2b3040", "#130c2d", "#e0c2aa", 0.84);
  out += iso.coffeeTable(84, 62, z, 28, 14);
  out += iso.person(118, 56, z, "#6027ff", "#4216bd", "#efd8c5", 0.96, "iso-manager-patrol");
  out += iso.filingCabinet(W - 36, 12, z, 24, 20, 34);
  out += iso.pottedPlant(W - 24, 22, z + 34, 0.55);
  out += iso.floorLamp(W - 15, D - 18, z);
  return out;
}
