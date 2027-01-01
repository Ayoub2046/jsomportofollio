import type { ProductFloor } from "./product-tours";
import { IsoScene } from "./iso-3d-engine";
import {
  renderRoomInterior3D,
  SCENE_3D_META,
  type ResolvedScene3DTheme,
} from "./isometric-scenes-3d";

function esc(val: unknown): string {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Renders the Maareeye-grade, mathematically exact 30° 3D Animated Isometric
 * 4-Floor Cutaway Building dynamically branded with the current Project or Product's
 * name, domain interior, rooftop signboard, pulsing antenna, gliding 3D vehicle,
 * and pixel-aligned clickable 3 / 2 / 1 / G floor callouts.
 */
export function renderProjectBuilding3DHtml(
  projectName: string,
  floors: ProductFloor[],
  theme: ResolvedScene3DTheme = "enterprise_hq"
): string {
  const shortTitle =
    projectName.length > 15 ? `${projectName.slice(0, 14).trim()}…` : projectName;
  const fG = floors[0] || { code: "G", shortName: "INTAKE", title: "Intake" };
  const f1 = floors[1] || { code: "1", shortName: "WORKFLOW", title: "Workflow" };
  const f2 = floors[2] || { code: "2", shortName: "OPERATIONS", title: "Operations" };
  const f3 = floors[3] || { code: "3", shortName: "ANALYTICS", title: "Analytics" };
  const floorList = [fG, f1, f2, f3];

  const meta = SCENE_3D_META[theme] || SCENE_3D_META.enterprise_hq;

  // Exact 30° projection geometry for the 4-story cutaway tower
  const iso = new IsoScene(176, 318, 0.84);
  const W = 220;
  const D = 92;
  const FLOOR_H = 74;
  const SLAB_T = 7;

  // 1. Ground shadow & Clean Neutral Charcoal Asphalt Street Block
  let svg = "";
  svg += iso.floorShadow(-36, 42, 296, 134, -18, 0.14);
  // Neutral charcoal asphalt road
  svg += iso.box(-30, 88, -14, 280, 74, 14, {
    top: "#2a2f3d",
    front: "#130c2d",
    side: "#000000",
  });
  // Clean neutral sidewalk curb (#eef0f4 / #cfd4df)
  svg += iso.box(-26, 88, 0, 272, 20, 2.5, {
    top: "#dce0e9",
    front: "#9da4b5",
    side: "#687082",
  });
  // Crisp moving dashed white road lane line along exact 30° road axis
  svg += iso.line([-22, 136, 0.4], [240, 136, 0.4], "#ffffff", 2, `stroke-opacity="0.55" stroke-dasharray="10 10" class="wf-road-dashes"`);

  // Subtle Painted Floor G Entrance Drop-Off Bay
  svg += iso.poly(
    [
      [56, 114, 0.5],
      [120, 114, 0.5],
      [120, 146, 0.5],
      [56, 146, 0.5],
    ],
    "#eef0f4",
    `fill-opacity="0.1" stroke="#eef0f4" stroke-opacity="0.65" stroke-width="1.2" stroke-dasharray="4 3"`
  );
  const [bayPx, bayPy] = iso.pt(78, 128, 0.8);
  const [entryX, entryY] = iso.pt(-6, 134, 0.8);
  const [exitX, exitY] = iso.pt(194, 134, 0.8);
  svg += `
    <g transform="translate(${entryX},${entryY}) skewY(30)">
      <text x="0" y="0" font-size="6.5" font-weight="700" fill="#eef0f4" fill-opacity="0.7" font-family="system-ui, sans-serif">START &rarr;</text>
    </g>
    <g transform="translate(${bayPx},${bayPy}) skewY(30)">
      <text x="0" y="0" font-size="7" font-weight="700" fill="#ffffff" fill-opacity="0.9" font-family="system-ui, sans-serif">${esc(meta.bayLabel)}</text>
    </g>
    <g transform="translate(${exitX},${exitY}) skewY(30)">
      <text x="0" y="0" font-size="6.5" font-weight="700" fill="#eef0f4" fill-opacity="0.7" font-family="system-ui, sans-serif">EXIT &rarr;</text>
    </g>`;

  // Left corner potted plant on sidewalk
  svg += iso.pottedPlant(-10, 99, 2.5, 0.95);

  // 2. Back-Right Structural Column (behind floor interiors) + All 4 Stacked Cutaway Floors
  const totalH = 4 * FLOOR_H;
  svg += iso.box(W - 3, -1, 0, 6, 5, totalH, { top: "#2c3140", front: "#130c2d", side: "#000000" });

  for (let i = 0; i < 4; i++) {
    const zBase = i * FLOOR_H;
    const fl = floorList[i];
    svg += `<a href="#floor-${fl.code.toLowerCase()}" class="iso-floor-group cursor-pointer">`;
    // Clean neutral slate floor slab
    svg += iso.box(0, 0, zBase, W, D, SLAB_T, {
      top: i === 0 ? "#5a6070" : "#646b7d",
      front: "#262b38",
      side: "#130c2d",
    });
    // Left interior back wall (x = 0) — crisp neutral #eef0f4
    svg += iso.leftWallRect(0, 0, zBase + SLAB_T, D, FLOOR_H - SLAB_T, "#eef0f4");
    // Long interior back wall (y = 0) — pure white #ffffff
    svg += iso.backWallRect(0, 0, zBase + SLAB_T, W, FLOOR_H - SLAB_T, "#ffffff");
    // Clean baseboard molding
    svg += iso.backWallRect(0, 0.3, zBase + SLAB_T, W, 3.5, "#dce0e9");
    svg += iso.line([0, 0, zBase + SLAB_T], [0, 0, zBase + FLOOR_H], "#cfd4df", 1);

    // Full domain-tailored 3D interior furniture, screens, charts, vault & characters!
    svg += renderRoomInterior3D(iso, i, theme, zBase + SLAB_T, W, D, FLOOR_H - SLAB_T);

    // Right exterior architectural frame on side wall (x = W)
    svg += iso.leftWallRect(W, 12, zBase + SLAB_T + 4, D - 24, FLOOR_H - SLAB_T - 10, "#454b5c", `fill-opacity="0.18" stroke="#2c3140" stroke-width="0.9"`);
    svg += `</a>`;
  }

  // 3. Front Exterior Structural Matte Charcoal/Midnight Columns
  svg += iso.box(-3, D - 4, 0, 5, 5, totalH, { top: "#2c3140", front: "#130c2d", side: "#000000" });
  svg += iso.box(W - 3, D - 4, 0, 6, 5, totalH, { top: "#2c3140", front: "#130c2d", side: "#000000" });

  // 4. Crisp Signature #6027ff Brand Roof Slab
  const roofZ = totalH;
  svg += iso.box(-8, -6, roofZ, W + 16, D + 14, 9, {
    top: "#6027ff",
    front: "#4a1bc9",
    side: "#320f96",
  });

  // 5. Left Rooftop HVAC Box + Subtle Broadcast Antenna
  svg += iso.box(16, 22, roofZ + 9, 28, 24, 15, {
    top: "#ffffff",
    front: "#eef0f4",
    side: "#cfd4df",
  });
  const [antBx, antBy] = iso.pt(30, 34, roofZ + 24);
  const [antTx, antTy] = iso.pt(30, 34, roofZ + 56);
  svg += `<line x1="${antBx}" y1="${antBy}" x2="${antTx}" y2="${antTy}" stroke="#130c2d" stroke-width="2" />`;
  svg += `<circle cx="${antTx}" cy="${antTy}" r="3.6" fill="#6027ff" />`;
  svg += `<circle cx="${antTx}" cy="${antTy}" r="8" stroke="#6027ff" stroke-opacity="0.55" stroke-width="1.5" fill="none" class="iso-signal" />`;

  // 6. Bracket-Mounted Matte Black/Midnight 3D Monument Rooftop Signboard
  svg += iso.box(82, 32, roofZ + 9, 6, 6, 7, { top: "#2c3140", front: "#130c2d", side: "#000000" });
  svg += iso.box(170, 32, roofZ + 9, 6, 6, 7, { top: "#2c3140", front: "#130c2d", side: "#000000" });
  svg += iso.box(68, 28, roofZ + 16, 124, 11, 26, {
    top: "#2c3140",
    front: "#130c2d",
    side: "#000000",
  });
  const [signX, signY] = iso.pt(71, 39.2, roofZ + 41);
  const roofEmblemSvg =
    meta.roofIcon === "cross"
      ? `<rect x="7.5" y="6" width="3" height="9" rx="0.6" fill="#6027ff" /><rect x="4.5" y="9" width="9" height="3" rx="0.6" fill="#6027ff" />`
      : meta.roofIcon === "drop"
        ? `<path d="M9,5.5 C12,9.5 12,13.5 9,13.5 C6,13.5 6,9.5 9,5.5 Z" fill="#6027ff" />`
        : meta.roofIcon === "plane"
          ? `<path d="M5,11.5 L13.5,8 L10,13.2 L8.2,11.2 Z" fill="#6027ff" />`
          : `<circle cx="9" cy="10.5" r="3.6" fill="#6027ff" />`;
  svg += `
    <g transform="translate(${signX},${signY}) skewY(30)">
      ${roofEmblemSvg}
      <text x="17" y="13.5" font-size="8.6" font-weight="700" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif">${esc(shortTitle)}</text>
    </g>`;

  // 7. Right Potted Plant (sidewalk) FIRST, then Animated 3D Vehicle ON TOP!
  svg += iso.pottedPlant(222, 102, 2.5, 0.95);
  svg += iso.vehicle(meta.vehicle, 18, 124, 0);

  // 8. Clean Neutral Right-Side Floor Callouts (3, 2, 1, G) — widened viewBox so labels never clip!
  const callouts = [3, 2, 1, 0].map((idx) => {
    const fl = floorList[idx];
    const [dotX, dotY] = iso.pt(W + 14, D * 0.45, idx * FLOOR_H + 34);
    const lineEndX = Number((dotX + 26).toFixed(1));
    const textX = Number((lineEndX + 8).toFixed(1));
    const rawLbl = (fl.shortName || `FLOOR ${fl.code}`).trim().toUpperCase();
    const shortLbl = rawLbl.length > 20 ? `${rawLbl.slice(0, 19).trim()}…` : rawLbl;
    return `
      <a href="#floor-${fl.code.toLowerCase()}" class="group cursor-pointer">
        <circle cx="${dotX}" cy="${dotY}" r="2.6" fill="#6027ff" />
        <line x1="${dotX}" y1="${dotY}" x2="${lineEndX}" y2="${dotY}" stroke="currentColor" stroke-opacity="0.28" stroke-width="1.1" />
        <text x="${textX}" y="${Number((dotY + 3.5).toFixed(1))}" font-size="9.6" font-weight="700" letter-spacing="0.5" font-family="system-ui, -apple-system, sans-serif">
          <tspan fill="#6027ff">${esc(fl.code)}</tspan>
          <tspan dx="5" fill="currentColor" opacity="0.78">${esc(shortLbl)}</tspan>
        </text>
      </a>`;
  });

  return `
    <div class="relative w-full max-w-[600px] mx-auto select-none text-heading-1" role="img" aria-label="${esc(projectName)} — ${esc(meta.label)} 3D animated architecture">
      <svg viewBox="10 30 585 505" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto drop-shadow-[0_28px_42px_rgba(19,12,45,0.16)]">
        ${svg}
        ${callouts.join("")}
      </svg>
    </div>`;
}

/**
 * Renders a huge, Maareeye-grade zoomed-in 3D Isometric Cutaway Room Diorama
 * floating directly over the deep midnight (#130c2d) section background.
 * Shares the EXACT same 3D projection engine and floor furniture as the Hero building!
 */
export function renderIsometricRoom3DHtml(
  floor: ProductFloor,
  idx: number,
  theme: ResolvedScene3DTheme = "enterprise_hq"
): string {
  const iso = new IsoScene(170, 124, 1.38);
  const W = 220;
  const D = 92;
  const WALL_H = 66;
  const SLAB_T = 10;
  const WALL_T = 5;

  let svg = "";

  // Soft dark diamond cast shadow floating underneath the room base
  svg += iso.floorShadow(-8, 12, W + 16, D + 14, -22, 0.42);

  // Thick 3D isometric neutral architectural floor slab (ZERO purple floor wash!)
  svg += iso.box(0, 0, -SLAB_T, W, D, SLAB_T, {
    top: "#6b7285",
    front: "#3b4052",
    side: "#222634",
  });
  // Recessed neutral architectural floor tone
  svg += iso.poly(
    [
      [5, 5, 0.1],
      [W - 5, 5, 0.1],
      [W - 5, D - 5, 0.1],
      [5, D - 5, 0.1],
    ],
    "#5c6375"
  );

  // Thick L-shaped pure white & #eef0f4 architectural walls
  svg += iso.box(-WALL_T, -WALL_T, 0, WALL_T, D + WALL_T, WALL_H, {
    top: "#ffffff",
    front: "#cfd4df",
    side: "#eef0f4",
  });
  svg += iso.box(0, -WALL_T, 0, W, WALL_T, WALL_H, {
    top: "#ffffff",
    front: "#ffffff",
    side: "#cfd4df",
  });
  svg += iso.backWallRect(0, 0.2, 0, W, 3.8, "#e2e5ec");
  svg += iso.leftWallRect(0.2, 0, 0, D, 3.8, "#d5dae5");
  svg += iso.line([0, 0, 0], [0, 0, WALL_H], "#cfd4df", 1.1);

  // Full domain-matched 3D room interior!
  svg += renderRoomInterior3D(iso, idx, theme, 0, W, D, WALL_H);

  return `
    <svg viewBox="20 12 440 392" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto" aria-label="Floor ${esc(floor.code)} — ${esc(floor.title)} 3D cutaway view">
      ${svg}
    </svg>`;
}
