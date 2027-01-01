/**
 * True 30° Mathematical 3D Isometric SVG Engine for J Som Tech
 *
 * Strict 4-color brand discipline:
 *  - #6027ff (brand accent — restrained focal highlights only)
 *  - #130c2d (deep midnight structural darks)
 *  - #000000 (true crisp black contrast)
 *  - #eef0f4 + #ffffff + neutral cool slate grays (architectural surfaces)
 *  - Natural warm skin tones (#efd8c5 / #e0c2aa) on 3D people
 *
 * Coordinate system (right-handed isometric):
 *  - +x : Down-Right along the long back wall  (cos 30°, sin 30°)
 *  - +y : Down-Left  along the short left wall (-cos 30°, sin 30°)
 *  - +z : Straight Up                          (0, -1)
 */

const COS30 = 0.8660254;
const SIN30 = 0.5;

export interface IsoColors {
  top: string;
  /** Front-left face (+y, parallel to long x-axis) */
  front: string;
  /** Front-right face (+x, parallel to short y-axis) */
  side: string;
  stroke?: string;
  strokeWidth?: number;
}

export class IsoScene {
  readonly ox: number;
  readonly oy: number;
  readonly scale: number;

  constructor(ox: number, oy: number, scale = 1) {
    this.ox = ox;
    this.oy = oy;
    this.scale = scale;
  }

  pt(x: number, y: number, z = 0): [number, number] {
    const sx = this.ox + (x - y) * COS30 * this.scale;
    const sy = this.oy + (x + y) * SIN30 * this.scale - z * this.scale;
    return [Number(sx.toFixed(1)), Number(sy.toFixed(1))];
  }

  pts(coords: Array<[number, number, number]>): string {
    return coords.map(([x, y, z]) => this.pt(x, y, z).join(",")).join(" ");
  }

  poly(
    coords: Array<[number, number, number]>,
    fill: string,
    extra = ""
  ): string {
    return `<polygon points="${this.pts(coords)}" fill="${fill}" ${extra} />`;
  }

  line(
    a: [number, number, number],
    b: [number, number, number],
    stroke: string,
    width = 1.5,
    extra = ""
  ): string {
    const [x1, y1] = this.pt(a[0], a[1], a[2]);
    const [x2, y2] = this.pt(b[0], b[1], b[2]);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}" ${extra} />`;
  }

  /** Extruded 3D box with exact 3-face isometric lighting */
  box(
    x: number,
    y: number,
    z: number,
    dx: number,
    dy: number,
    dz: number,
    c: IsoColors
  ): string {
    const st = c.stroke
      ? `stroke="${c.stroke}" stroke-width="${c.strokeWidth ?? 0.6}" stroke-linejoin="round"`
      : "";
    const top = this.poly(
      [
        [x, y, z + dz],
        [x + dx, y, z + dz],
        [x + dx, y + dy, z + dz],
        [x, y + dy, z + dz],
      ],
      c.top,
      st
    );
    const front = this.poly(
      [
        [x, y + dy, z + dz],
        [x + dx, y + dy, z + dz],
        [x + dx, y + dy, z],
        [x, y + dy, z],
      ],
      c.front,
      st
    );
    const side = this.poly(
      [
        [x + dx, y, z + dz],
        [x + dx, y + dy, z + dz],
        [x + dx, y + dy, z],
        [x + dx, y, z],
      ],
      c.side,
      st
    );
    return `${front}${side}${top}`;
  }

  /** Flat cast floor shadow on plane z */
  floorShadow(
    x: number,
    y: number,
    dx: number,
    dy: number,
    z = 0.2,
    opacity = 0.16
  ): string {
    return this.poly(
      [
        [x, y, z],
        [x + dx, y, z],
        [x + dx, y + dy, z],
        [x, y + dy, z],
      ],
      "#000000",
      `fill-opacity="${opacity}"`
    );
  }

  /** Flush rectangular panel mounted on the long back wall (constant y) */
  backWallRect(
    x: number,
    y: number,
    z: number,
    dx: number,
    dz: number,
    fill: string,
    extra = ""
  ): string {
    return this.poly(
      [
        [x, y, z + dz],
        [x + dx, y, z + dz],
        [x + dx, y, z],
        [x, y, z],
      ],
      fill,
      extra
    );
  }

  /** Flush rectangular panel mounted on the short left wall (constant x) */
  leftWallRect(
    x: number,
    y: number,
    z: number,
    dy: number,
    dz: number,
    fill: string,
    extra = ""
  ): string {
    return this.poly(
      [
        [x, y, z + dz],
        [x, y + dy, z + dz],
        [x, y + dy, z],
        [x, y, z],
      ],
      fill,
      extra
    );
  }

  /** True 3D isometric vertical cylinder (coins, planters, stools, databases) */
  cylinder(
    cx: number,
    cy: number,
    z: number,
    r: number,
    h: number,
    topFill: string,
    sideFill: string,
    rimStroke = ""
  ): string {
    const [bx, by] = this.pt(cx, cy, z);
    const [tx, ty] = this.pt(cx, cy, z + h);
    const rx = Number((r * COS30 * 1.15 * this.scale).toFixed(1));
    const ry = Number((r * SIN30 * 1.15 * this.scale).toFixed(1));
    const st = rimStroke ? `stroke="${rimStroke}" stroke-width="0.6"` : "";
    return `
      <path d="M${tx - rx},${ty} L${bx - rx},${by} A${rx},${ry} 0 0 0 ${bx + rx},${by} L${tx + rx},${ty} Z" fill="${sideFill}" ${st} />
      <ellipse cx="${tx}" cy="${ty}" rx="${rx}" ry="${ry}" fill="${topFill}" ${st} />`;
  }

  /** Sleek studio 3D capsule person with natural warm skin tone, floor shadow & optional movement animation */
  person(
    x: number,
    y: number,
    z: number,
    shirtLight: string,
    shirtDark: string,
    headFill = "#efd8c5",
    personScale = 1,
    animClass = ""
  ): string {
    const s = personScale * this.scale;
    const [fx, fy] = this.pt(x, y, z);
    const bodyW = Number((6.2 * s).toFixed(1));
    const bodyH = Number((18 * s).toFixed(1));
    const headR = Number((5.2 * s).toFixed(1));
    const headY = Number((fy - bodyH - headR - 1.5 * s).toFixed(1));
    const cls = animClass ? `class="${animClass}"` : "";
    return `
      <g ${cls}>
        <ellipse cx="${fx}" cy="${Number((fy + 1 * s).toFixed(1))}" rx="${Number((8.5 * s).toFixed(1))}" ry="${Number((4.5 * s).toFixed(1))}" fill="#000000" fill-opacity="0.22" />
        <path d="M${fx - bodyW},${fy - 2 * s} L${fx - bodyW},${fy - bodyH + 4 * s} Q${fx - bodyW},${fy - bodyH} ${fx},${fy - bodyH} Q${fx + bodyW},${fy - bodyH} ${fx + bodyW},${fy - bodyH + 4 * s} L${fx + bodyW},${fy - 2 * s} Q${fx},${fy + 2 * s} ${fx - bodyW},${fy - 2 * s} Z" fill="${shirtLight}" />
        <path d="M${fx},${fy - bodyH} Q${fx + bodyW},${fy - bodyH} ${fx + bodyW},${fy - bodyH + 4 * s} L${fx + bodyW},${fy - 2 * s} Q${fx + bodyW * 0.4},${fy + 1.2 * s} ${fx},${fy + 1.2 * s} Z" fill="${shirtDark}" fill-opacity="0.45" />
        <circle cx="${fx}" cy="${headY}" r="${headR}" fill="${headFill}" />
        <circle cx="${Number((fx - headR * 0.25).toFixed(1))}" cy="${Number((headY - headR * 0.25).toFixed(1))}" r="${Number((headR * 0.32).toFixed(1))}" fill="#ffffff" fill-opacity="0.32" />
      </g>`;
  }

  /** Architectural neutral slate area rug defining an office/lounge zone on the floor */
  floorRug(x: number, y: number, dx: number, dy: number, z = 0.2, fill = "#454b5c"): string {
    return `
      ${this.poly(
        [
          [x, y, z],
          [x + dx, y, z],
          [x + dx, y + dy, z],
          [x, y + dy, z],
        ],
        fill,
        `stroke="#eef0f4" stroke-opacity="0.2" stroke-width="0.9"`
      )}`;
  }

  /** 3D Executive Swivel Office Chair (matte midnight & charcoal slate) */
  officeChair(x: number, y: number, z: number, facingFront = true): string {
    let out = this.floorShadow(x + 1, y + 1, 14, 14, z + 0.3, 0.18);
    // Base & stem
    out += this.cylinder(x + 7, y + 7, z, 5.5, 2, "#2b3040", "#000000");
    out += this.cylinder(x + 7, y + 7, z + 2, 1.8, 7, "#9aa1b3", "#454b5c");
    // Seat cushion
    out += this.box(x + 1, y + 1, z + 9, 13, 13, 3.2, {
      top: "#2b3040",
      front: "#130c2d",
      side: "#000000",
    });
    // Backrest
    if (facingFront) {
      out += this.box(x + 1, y, z + 12, 13, 3.2, 13, {
        top: "#3a4052",
        front: "#130c2d",
        side: "#000000",
      });
    } else {
      out += this.box(x + 1, y + 11, z + 12, 13, 3.2, 12, {
        top: "#3a4052",
        front: "#130c2d",
        side: "#000000",
      });
    }
    return out;
  }

  /** 3D Modern Visitor Lounge Armchair (crisp #eef0f4 neutral upholstery + matte #130c2d legs) */
  visitorChair(x: number, y: number, z: number): string {
    const body: IsoColors = { top: "#ffffff", front: "#eef0f4", side: "#cfd4df" };
    let out = this.floorShadow(x + 1, y + 1, 19, 18, z + 0.3, 0.16);
    // 4 short matte dark legs
    out += this.box(x + 2, y + 2, z, 2, 2, 5, { top: "#2b3040", front: "#130c2d", side: "#000000" });
    out += this.box(x + 15, y + 2, z, 2, 2, 5, { top: "#2b3040", front: "#130c2d", side: "#000000" });
    out += this.box(x + 2, y + 14, z, 2, 2, 5, { top: "#2b3040", front: "#130c2d", side: "#000000" });
    out += this.box(x + 15, y + 14, z, 2, 2, 5, { top: "#2b3040", front: "#130c2d", side: "#000000" });
    // Backrest -> Left Arm -> Seat -> Right Arm (exact painter's order)
    out += this.box(x, y, z + 5, 19, 4.5, 14, body);
    out += this.box(x, y + 4, z + 5, 4, 14, 9, body);
    out += this.box(x + 4, y + 4, z + 5, 11, 14, 5.5, { top: "#eef0f4", front: "#cfd4df", side: "#adb4c4" });
    out += this.box(x + 15, y + 4, z + 5, 4, 14, 9, body);
    return out;
  }

  /** 3D Low Modern Visitor Coffee Table with Magazine & Tablet */
  coffeeTable(x: number, y: number, z: number, dx = 34, dy = 18): string {
    const legC: IsoColors = { top: "#454b5c", front: "#130c2d", side: "#000000" };
    let out = this.floorShadow(x + 1, y + 1, dx - 1, dy - 1, z + 0.3, 0.14);
    out += this.box(x + 2, y + 2, z, 2, 2, 8, legC);
    out += this.box(x + dx - 4, y + 2, z, 2, 2, 8, legC);
    out += this.box(x + 2, y + dy - 4, z, 2, 2, 8, legC);
    out += this.box(x + dx - 4, y + dy - 4, z, 2, 2, 8, legC);
    out += this.box(x, y, z + 8, dx, dy, 2.6, { top: "#ffffff", front: "#eef0f4", side: "#cfd4df" });
    // Magazine (brand accent) & dark tablet on top
    out += this.box(x + 5, y + 4, z + 10.6, 10, 8, 1.2, { top: "#6027ff", front: "#4719cc", side: "#34109e" });
    out += this.box(x + 19, y + 5, z + 10.6, 9, 7, 1.2, { top: "#2b3040", front: "#130c2d", side: "#000000" });
    return out;
  }

  /** Tall 3D Architectural Office Bookshelf packed with neutral books & one #6027ff binder */
  officeBookshelf(x: number, y: number, z: number, dx = 34, dy = 13, dz = 46): string {
    let out = this.floorShadow(x + 1, y + 1, dx, dy, z + 0.3, 0.18);
    out += this.box(x, y, z, dx, dy, dz, {
      top: "#3c4254",
      front: "#232838",
      side: "#130c2d",
    });
    const bookPal = ["#eef0f4", "#ffffff", "#9aa1b3", "#6027ff", "#cfd4df"];
    for (let row = 0; row < 3; row++) {
      const rz = z + 5 + row * 13.5;
      out += this.backWallRect(x + 2.5, y + dy + 0.15, rz, dx - 5, 10.5, "#0d0a1c");
      for (let b = 0; b < 5; b++) {
        const bw = (dx - 10) / 5;
        const bh = 7.5 + ((b + row) % 3) * 1.1;
        out += this.backWallRect(
          x + 4 + b * bw,
          y + dy + 0.3,
          rz + 0.5,
          bw - 1.1,
          bh,
          bookPal[(b + row) % bookPal.length]
        );
      }
    }
    return out;
  }

  /** Architectural Standing Floor Lamp — TURNED ON with tasteful soft warm illumination (never loud cartoon yellow) */
  floorLamp(cx: number, cy: number, z: number): string {
    const [bx, by] = this.pt(cx, cy, z + 0.5);
    const [tx, ty] = this.pt(cx, cy, z + 35);
    const s = this.scale;
    return `
      <g>
        <!-- Subtle Warm Light Pool on Floor -->
        <ellipse cx="${bx}" cy="${by}" rx="${(18 * s).toFixed(1)}" ry="${(9 * s).toFixed(1)}" fill="#fff6d6" fill-opacity="0.14" class="iso-lamp-glow" />
        <!-- Gentle Architectural Downward Light Spill -->
        <polygon points="${(tx - 5.5 * s).toFixed(1)},${(ty + 3 * s).toFixed(1)} ${(tx + 5.5 * s).toFixed(1)},${(ty + 3 * s).toFixed(1)} ${(bx + 15 * s).toFixed(1)},${by.toFixed(1)} ${(bx - 15 * s).toFixed(1)},${by.toFixed(1)}" fill="#fff8de" fill-opacity="0.10" class="iso-lamp-glow" />
        <!-- Matte Dark Base & Brushed Silver Pole -->
        ${this.cylinder(cx, cy, z, 5.2, 2, "#2b3040", "#000000")}
        ${this.cylinder(cx, cy, z + 2, 1.3, 30, "#eef0f4", "#9aa1b3")}
        <!-- Subtle Warm Shade Halo -->
        <circle cx="${tx}" cy="${ty}" r="${(12 * s).toFixed(1)}" fill="#fff6d6" fill-opacity="0.16" class="iso-lamp-glow" />
        <!-- Crisp Warm-Lit Linen Shade -->
        ${this.cylinder(cx, cy, z + 30, 6.2, 8.8, "#ffffff", "#f5ecc8", "#e3d6a3")}
        <!-- Bright Lit Bulb Dot Under Shade -->
        <ellipse cx="${tx}" cy="${(ty + 4.4 * s).toFixed(1)}" rx="${(3.6 * s).toFixed(1)}" ry="${(1.8 * s).toFixed(1)}" fill="#ffffff" />
      </g>`;
  }

  /** Architectural recessed isometric window on the long back wall */
  backWallWindow(x: number, y: number, z: number, dx: number, dz: number): string {
    return `
      ${this.backWallRect(x, y, z, dx, dz, "#cfd4df")}
      ${this.backWallRect(x + 2, y + 0.3, z + 2, dx - 3, dz - 3, "#f7f8fb")}
      ${this.line([x + dx * 0.5, y + 0.4, z + 2], [x + dx * 0.5, y + 0.4, z + dz - 1], "#dfe3ec", 1)}`;
  }

  /** Recessed doorway on the long back wall */
  backWallDoor(x: number, y: number, z: number, dx: number, dz: number): string {
    return `
      ${this.backWallRect(x, y, z, dx, dz, "#cfd4df")}
      ${this.backWallRect(x + 2.5, y + 0.3, z, dx - 5, dz - 2.5, "#2b3040")}
      ${this.backWallRect(x + 2.5, y + 0.4, z, 5, dz - 2.5, "#130c2d")}`;
  }

  /** 3D office desk with 4 slender legs, crisp white desktop, monitor & subtle lit architect desk lamp */
  deskWithMonitor(
    x: number,
    y: number,
    z: number,
    dx = 54,
    dy = 24,
    withMonitor = true,
    accent = "#6027ff"
  ): string {
    const legH = 16;
    const legC: IsoColors = { top: "#9aa1b3", front: "#687082", side: "#454b5c" };
    const topC: IsoColors = { top: "#ffffff", front: "#eef0f4", side: "#cfd4df" };
    let out = this.floorShadow(x + 2, y + 2, dx - 2, dy - 2, z + 0.3, 0.14);
    // 4 legs
    out += this.box(x + 2, y + 2, z, 2.5, 2.5, legH, legC);
    out += this.box(x + dx - 4.5, y + 2, z, 2.5, 2.5, legH, legC);
    out += this.box(x + 2, y + dy - 4.5, z, 2.5, 2.5, legH, legC);
    out += this.box(x + dx - 4.5, y + dy - 4.5, z, 2.5, 2.5, legH, legC);
    // Desktop
    out += this.box(x, y, z + legH, dx, dy, 3.2, topC);
    if (withMonitor) {
      const mx = x + dx * 0.24;
      const my = y + 6;
      const mz = z + legH + 3.2;
      // Stand + matte midnight monitor casing
      out += this.box(mx + 7, my + 2, mz, 5, 4, 4, { top: "#454b5c", front: "#130c2d", side: "#000000" });
      out += this.box(mx, my, mz + 4, 21, 3.5, 14, { top: "#2b3040", front: "#130c2d", side: "#000000" });
      // Crisp white screen facing +y (viewer) with one #6027ff bar
      out += this.backWallRect(mx + 2, my + 3.7, mz + 6, 17, 10, "#ffffff");
      out += this.backWallRect(mx + 3.5, my + 3.9, mz + 11.5, 10, 2.5, accent, `class="iso-led"`);
      out += this.backWallRect(mx + 3.5, my + 3.9, mz + 7.5, 13, 2, "#cfd4df");
    }
    // Crisp neutral folder + switched-ON subtle warm architect desk lamp on left corner
    out += this.box(x + dx - 18, y + 9, z + legH + 3.2, 12, 9, 1.5, {
      top: "#eef0f4",
      front: "#cfd4df",
      side: "#9aa1b3",
    });
    const [dlx, dly] = this.pt(x + 7, y + 7, z + legH + 15);
    const [dpx, dpy] = this.pt(x + 11, y + 12, z + legH + 3.5);
    const s = this.scale;
    out += `
      <g>
        <ellipse cx="${dpx}" cy="${dpy}" rx="${(8 * s).toFixed(1)}" ry="${(4 * s).toFixed(1)}" fill="#fff6d6" fill-opacity="0.22" class="iso-lamp-glow" />
        ${this.cylinder(x + 6, y + 6, z + legH + 3.2, 2.8, 1.2, "#2b3040", "#000000")}
        ${this.cylinder(x + 6, y + 6, z + legH + 4.4, 0.85, 10, "#cfd4df", "#687082")}
        <circle cx="${dlx}" cy="${dly}" r="${(5.5 * s).toFixed(1)}" fill="#fff6d6" fill-opacity="0.22" class="iso-lamp-glow" />
        ${this.cylinder(x + 7, y + 7, z + legH + 13.5, 3.2, 3.4, "#ffffff", "#f5ecc8")}
      </g>`;
    return out;
  }

  /** 3D Reception Counter (crisp white top + deep #130c2d body + sharp #6027ff front brand band) */
  receptionCounter(x: number, y: number, z: number, dx = 56, dy = 20): string {
    let out = this.floorShadow(x + 2, y + 2, dx, dy, z + 0.3, 0.18);
    // Matte midnight body
    out += this.box(x, y, z, dx, dy, 19, {
      top: "#2b3040",
      front: "#130c2d",
      side: "#000000",
    });
    // Crisp pure white upper counter slab
    out += this.box(x - 1, y - 1, z + 19, dx + 2, dy + 2, 3.5, {
      top: "#ffffff",
      front: "#eef0f4",
      side: "#cfd4df",
    });
    // Single sharp #6027ff accent strip recessed on front
    out += this.backWallRect(x + 6, y + dy + 0.2, z + 5, dx - 12, 9, "#6027ff");
    // Counter monitor facing clerk
    out += this.box(x + 18, y + 5, z + 22.5, 16, 3, 12, {
      top: "#2b3040",
      front: "#130c2d",
      side: "#000000",
    });
    out += this.backWallRect(x + 20, y + 8.2, z + 24.5, 12, 8, "#ffffff");
    out += this.backWallRect(x + 21.5, y + 8.4, z + 28, 7, 2.5, "#6027ff", `class="iso-led"`);
    return out;
  }

  /** 3D Lounge Sofa — crisp focal #6027ff brand accent (1 focal piece per floor, clean shading) */
  sofa(x: number, y: number, z: number, dx = 54, dy = 24): string {
    const main: IsoColors = { top: "#6f3bff", front: "#6027ff", side: "#4316bf" };
    const cush: IsoColors = { top: "#7c4dff", front: "#5520e8", side: "#3a12a8" };
    let out = this.floorShadow(x + 2, y + 2, dx, dy, z + 0.3, 0.18);
    // 1. Backrest (furthest back, y = 0..7)
    out += this.box(x, y, z, dx, 7, 22, main);
    // 2. Left armrest
    out += this.box(x, y + 6, z, 6, dy - 6, 15, main);
    // 3. Base seat cushion
    out += this.box(x + 6, y + 6, z, dx - 12, dy - 6, 10, cush);
    // 4. Right armrest
    out += this.box(x + dx - 6, y + 6, z, 6, dy - 6, 15, main);
    return out;
  }

  /** 3D Heavy Bank / Accounts Vault Safe in matte steel charcoal with crisp #eef0f4 dial */
  vaultSafe(x: number, y: number, z: number, size = 32): string {
    const h = size * 1.1;
    let out = this.floorShadow(x + 2, y + 2, size, size * 0.85, z + 0.3, 0.2);
    out += this.box(x, y, z, size, size * 0.8, h, {
      top: "#555c6e",
      front: "#363c4d",
      side: "#130c2d",
    });
    const dy = size * 0.8;
    out += this.backWallRect(x + 4, y + dy + 0.2, z + 4, size - 8, h - 8, "#232838");
    const [cx, cy] = this.pt(x + size * 0.5, y + dy + 0.5, z + h * 0.52);
    const r = Number((size * 0.22 * this.scale).toFixed(1));
    out += `
      <ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${Number((r * 1.12).toFixed(1))}" fill="none" stroke="#eef0f4" stroke-width="${Number((2.2 * this.scale).toFixed(1))}" />
      <circle cx="${cx}" cy="${cy}" r="${Number((r * 0.34).toFixed(1))}" fill="#6027ff" class="iso-led" />`;
    return out;
  }

  /** 3D Filing Cabinet in pure #ffffff / #eef0f4 with matte #130c2d drawer pulls */
  filingCabinet(x: number, y: number, z: number, dx = 24, dy = 20, dz = 34): string {
    let out = this.floorShadow(x + 2, y + 2, dx, dy, z + 0.3, 0.16);
    out += this.box(x, y, z, dx, dy, dz, {
      top: "#ffffff",
      front: "#eef0f4",
      side: "#cfd4df",
    });
    for (let d = 0; d < 3; d++) {
      const drZ = z + 3 + d * ((dz - 6) / 3);
      const drH = (dz - 10) / 3;
      out += this.backWallRect(x + 2.5, y + dy + 0.2, drZ, dx - 5, drH, "#ffffff", `stroke="#cfd4df" stroke-width="0.6"`);
      out += this.backWallRect(x + dx * 0.38, y + dy + 0.4, drZ + drH * 0.45, dx * 0.24, 2, "#130c2d");
    }
    return out;
  }

  /** 3D Stacked Shipping Boxes / Inventory Cartons (clean neutral + 1 focal #6027ff box) */
  cargoBoxes(x: number, y: number, z: number): string {
    let out = this.floorShadow(x + 2, y + 2, 42, 24, z + 0.3, 0.16);
    // Back taller brand-accent box
    out += this.box(x + 14, y, z, 22, 18, 22, {
      top: "#6f3bff",
      front: "#6027ff",
      side: "#4216bd",
    });
    // Crisp tape stripe
    out += this.poly(
      [
        [x + 22, y, z + 22.2],
        [x + 27, y, z + 22.2],
        [x + 27, y + 18, z + 22.2],
        [x + 22, y + 18, z + 22.2],
      ],
      "#eef0f4"
    );
    // Front neutral slate carton
    out += this.box(x, y + 8, z, 18, 16, 15, {
      top: "#eef0f4",
      front: "#cfd4df",
      side: "#9aa1b3",
    });
    // Top small crisp white parcel
    out += this.box(x + 3, y + 10, z + 15, 12, 11, 10, {
      top: "#ffffff",
      front: "#eef0f4",
      side: "#cfd4df",
    });
    return out;
  }

  /** Sculptural Potted Plant in White Ceramic Planter with refined natural sage-charcoal foliage */
  pottedPlant(cx: number, cy: number, z: number, plantScale = 1): string {
    const s = plantScale * this.scale;
    const [tx, ty] = this.pt(cx, cy, z + 11 * plantScale);
    const pot = this.cylinder(cx, cy, z, 6.5 * plantScale, 11 * plantScale, "#ffffff", "#cfd4df");
    return `
      <g>
        ${pot}
        <path d="M${tx},${ty} C${tx - 8 * s},${ty - 10 * s} ${tx - 7 * s},${ty - 22 * s} ${tx},${ty - 27 * s} C${tx + 7 * s},${ty - 22 * s} ${tx + 8 * s},${ty - 10 * s} ${tx},${ty} Z" fill="#2d4a41" />
        <path d="M${tx},${ty} C${tx - 13 * s},${ty - 5 * s} ${tx - 15 * s},${ty - 15 * s} ${tx - 8 * s},${ty - 19 * s} C${tx - 2 * s},${ty - 15 * s} ${tx},${ty - 7 * s} ${tx},${ty} Z" fill="#3f6659" />
        <path d="M${tx},${ty} C${tx + 12 * s},${ty - 5 * s} ${tx + 14 * s},${ty - 14 * s} ${tx + 7 * s},${ty - 18 * s} C${tx + 2 * s},${ty - 14 * s} ${tx},${ty - 7 * s} ${tx},${ty} Z" fill="#1f362f" />
      </g>`;
  }

  /** Stacked Coin Cylinders (crisp #eef0f4 silver & #6027ff brand accent) */
  coinStack(cx: number, cy: number, z: number, count = 4, r = 6.5): string {
    let out = "";
    for (let i = 0; i < count; i++) {
      const top = i === count - 1 ? "#6027ff" : "#ffffff";
      const side = i === count - 1 ? "#4216bd" : i % 2 === 0 ? "#cfd4df" : "#b8bfcf";
      out += this.cylinder(cx, cy, z + i * 3.8, r, 3.4, top, side, "#9aa1b3");
    }
    return out;
  }

  /** Floating Animated Speech / Notification Chat Bubble */
  chatBubble(x: number, y: number, z: number): string {
    const [bx, by] = this.pt(x, y, z);
    const s = this.scale;
    const w = 34 * s;
    const h = 19 * s;
    return `
      <g class="iso-bob">
        <rect x="${(bx - w / 2).toFixed(1)}" y="${(by - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${(6 * s).toFixed(1)}" fill="#6027ff" />
        <polygon points="${(bx - 5 * s).toFixed(1)},${by.toFixed(1)} ${(bx + 3 * s).toFixed(1)},${by.toFixed(1)} ${(bx - 3 * s).toFixed(1)},${(by + 6 * s).toFixed(1)}" fill="#6027ff" />
        <circle cx="${(bx - 8 * s).toFixed(1)}" cy="${(by - h / 2).toFixed(1)}" r="${(2.1 * s).toFixed(1)}" fill="#ffffff" class="iso-led" />
        <circle cx="${bx.toFixed(1)}" cy="${(by - h / 2).toFixed(1)}" r="${(2.1 * s).toFixed(1)}" fill="#ffffff" class="iso-led" style="animation-delay:0.25s" />
        <circle cx="${(bx + 8 * s).toFixed(1)}" cy="${(by - h / 2).toFixed(1)}" r="${(2.1 * s).toFixed(1)}" fill="#ffffff" class="iso-led" style="animation-delay:0.5s" />
      </g>`;
  }

  /** Tall 3D Glass-Front Blood Bank Cold-Storage Refrigerator with stacked blood-unit bags */
  bloodColdFridge(x: number, y: number, z: number, dx = 32, dy = 16, dz = 46): string {
    let out = this.floorShadow(x + 1, y + 1, dx, dy, z + 0.3, 0.18);
    // Stainless white insulated chassis
    out += this.box(x, y, z, dx, dy, dz, {
      top: "#ffffff",
      front: "#eef0f4",
      side: "#cfd4df",
      stroke: "#130c2d",
      strokeWidth: 0.45,
    });
    // Top digital -4°C control header strip
    out += this.backWallRect(x + 2, y + dy + 0.18, z + dz - 7.5, dx - 4, 5.5, "#130c2d");
    out += this.backWallRect(x + 5, y + dy + 0.3, z + dz - 5.8, 10, 2, "#6027ff", `class="iso-led"`);
    // Recessed chilled glass door window
    out += this.backWallRect(x + 3, y + dy + 0.18, z + 4, dx - 6, dz - 14, "#1f2433");
    // 3 shelves of stored blood bags inside glass front
    for (let row = 0; row < 3; row++) {
      const rz = z + 6.5 + row * 10.5;
      out += this.backWallRect(x + 4, y + dy + 0.25, rz, dx - 8, 1.2, "#cfd4df");
      for (let b = 0; b < 4; b++) {
        out += this.backWallRect(
          x + 5.5 + b * 5.4,
          y + dy + 0.32,
          rz + 1.8,
          3.8,
          6.8,
          (b + row) % 2 === 0 ? "#6027ff" : "#ffffff"
        );
      }
    }
    return out;
  }

  /** 3D Reclined Blood Donor Chair with vertical IV Stand & Hanging Blood Collection Bag */
  bloodDonorChair(x: number, y: number, z: number): string {
    let out = this.floorShadow(x + 1, y + 1, 38, 22, z + 0.3, 0.16);
    // Base frame
    out += this.box(x + 6, y + 4, z, 26, 12, 6, { top: "#2b3040", front: "#130c2d", side: "#000000" });
    // Reclined headrest / backrest
    out += this.box(x, y + 2, z + 6, 12, 16, 18, { top: "#ffffff", front: "#eef0f4", side: "#cfd4df" });
    // Main cushioned recliner seat + leg rest
    out += this.box(x + 11, y + 2, z + 6, 26, 16, 7.5, { top: "#6f3bff", front: "#6027ff", side: "#4216bd" });
    // Side medical IV Pole + hanging blood collection bag
    out += this.cylinder(x + 3, y - 3, z, 4.2, 1.6, "#2b3040", "#000000");
    out += this.cylinder(x + 3, y - 3, z + 1.6, 0.9, 34, "#eef0f4", "#9aa1b3");
    out += this.box(x + 1, y - 2, z + 27, 4.5, 2.4, 7.5, { top: "#6f3bff", front: "#6027ff", side: "#4216bd" });
    return out;
  }

  /** 3D Hospital / Blood-Testing Diagnostic Lab Bench with Microscope & Test-Tube Rack */
  labBench(x: number, y: number, z: number, dx = 56, dy = 22): string {
    let out = this.floorShadow(x + 2, y + 2, dx - 2, dy - 2, z + 0.3, 0.15);
    // Clean white clinical bench body
    out += this.box(x, y, z, dx, dy, 17, { top: "#ffffff", front: "#eef0f4", side: "#cfd4df" });
    out += this.backWallRect(x + 3, y + dy + 0.15, z + 3, dx - 6, 11, "#ffffff", `stroke="#cfd4df" stroke-width="0.6"`);
    out += this.backWallRect(x + 6, y + dy + 0.25, z + 11, 14, 1.8, "#130c2d");
    out += this.backWallRect(x + dx - 20, y + dy + 0.25, z + 11, 14, 1.8, "#130c2d");
    // Diagnostic Microscope on left
    out += this.box(x + 8, y + 6, z + 17, 10, 9, 2.4, { top: "#2b3040", front: "#130c2d", side: "#000000" });
    out += this.box(x + 10, y + 7, z + 19.4, 3.2, 3.2, 13, { top: "#eef0f4", front: "#cfd4df", side: "#9aa1b3" });
    out += this.box(x + 10, y + 7, z + 31, 8, 3.2, 3, { top: "#6027ff", front: "#4216bd", side: "#130c2d" });
    // Test tube rack with samples in center
    out += this.box(x + 26, y + 7, z + 17, 16, 6, 4.5, { top: "#2b3040", front: "#130c2d", side: "#000000" });
    for (let t = 0; t < 4; t++) {
      out += this.cylinder(x + 28.5 + t * 3.5, y + 10, z + 21.5, 1.1, 6.5, "#ffffff", t % 2 === 0 ? "#6027ff" : "#cfd4df");
    }
    return out;
  }

  /** 3D Hospital Pharmacy Dispensary Shelves stocked with medicine boxes */
  pharmacyShelves(x: number, y: number, z: number, dx = 44, dy = 14, dz = 46): string {
    let out = this.floorShadow(x + 1, y + 1, dx, dy, z + 0.3, 0.16);
    out += this.box(x, y, z, dx, dy, dz, {
      top: "#ffffff",
      front: "#eef0f4",
      side: "#cfd4df",
    });
    // Header brand stripe
    out += this.backWallRect(x + 2, y + dy + 0.18, z + dz - 6, dx - 4, 4.5, "#6027ff");
    for (let row = 0; row < 3; row++) {
      const rz = z + 4 + row * 12;
      out += this.backWallRect(x + 3, y + dy + 0.15, rz, dx - 6, 9, "#130c2d");
      for (let m = 0; m < 4; m++) {
        out += this.backWallRect(
          x + 5 + m * 8.5,
          y + dy + 0.25,
          rz + 1,
          6.5,
          6.5,
          (m + row) % 3 === 0 ? "#6027ff" : m % 2 === 0 ? "#ffffff" : "#cfd4df"
        );
      }
    }
    return out;
  }

  /** 3D Airport / Travel Agency Flight Departures Board mounted on back wall */
  departureBoard(x: number, z: number, dx = 82, dz = 34): string {
    let out = this.backWallRect(x, 1.4, z, dx, dz, "#130c2d", `stroke="#2b3040" stroke-width="1.2"`);
    out += this.backWallRect(x + 2.5, 1.7, z + dz - 7.5, dx - 5, 5, "#6027ff");
    for (let r = 0; r < 4; r++) {
      const rz = z + 4 + r * 5.8;
      out += this.backWallRect(x + 4, 1.8, rz, 14, 3.2, "#ffffff");
      out += this.backWallRect(x + 22, 1.8, rz, 30, 3.2, "#eef0f4", `fill-opacity="0.72"`);
      out += this.backWallRect(x + 57, 1.8, rz, 18, 3.2, r === 3 ? "#6027ff" : "#cfd4df", r === 3 ? `class="iso-led"` : "");
    }
    return out;
  }

  /** 3D Stacked Travel Suitcases for Flight & Travel Agency Lobby */
  suitcases(x: number, y: number, z: number): string {
    let out = this.floorShadow(x + 1, y + 1, 30, 18, z + 0.3, 0.16);
    // Upright midnight suitcase + telescopic handle
    out += this.box(x, y + 2, z, 13, 9, 20, { top: "#2b3040", front: "#130c2d", side: "#000000" });
    out += this.box(x + 4, y + 4, z + 20, 5, 1.5, 7, { top: "#eef0f4", front: "#cfd4df", side: "#9aa1b3" });
    // Accent #6027ff carry-on beside it
    out += this.box(x + 15, y + 5, z, 11, 8, 15, { top: "#6f3bff", front: "#6027ff", side: "#4216bd" });
    out += this.box(x + 18, y + 7, z + 15, 4.5, 1.5, 5, { top: "#ffffff", front: "#eef0f4", side: "#cfd4df" });
    return out;
  }

  /** Sculptural 3D Airplane Display Pedestal for Flight & Travel Agencies */
  airplaneDisplay(cx: number, cy: number, z: number): string {
    const [px, py] = this.pt(cx, cy, z + 24);
    const s = this.scale;
    return `
      <g>
        ${this.cylinder(cx, cy, z, 13, 5, "#eef0f4", "#cfd4df")}
        ${this.cylinder(cx, cy, z + 5, 1.6, 16, "#2b3040", "#130c2d")}
        <g class="iso-bob" transform="translate(${px},${py})">
          <!-- Crisp Isometric Jet Silhouette -->
          <path d="M${(-18 * s).toFixed(1)},${(6 * s).toFixed(1)} L${(18 * s).toFixed(1)},${(-8 * s).toFixed(1)} L${(22 * s).toFixed(1)},${(-6 * s).toFixed(1)} L${(-14 * s).toFixed(1)},${(10 * s).toFixed(1)} Z" fill="#ffffff" stroke="#130c2d" stroke-width="0.9" />
          <path d="M${(-4 * s).toFixed(1)},${(1 * s).toFixed(1)} L${(8 * s).toFixed(1)},${(11 * s).toFixed(1)} L${(2 * s).toFixed(1)},${(13 * s).toFixed(1)} L${(-9 * s).toFixed(1)},${(3 * s).toFixed(1)} Z" fill="#6027ff" />
          <path d="M${(-2 * s).toFixed(1)},${(0 * s).toFixed(1)} L${(-13 * s).toFixed(1)},${(-12 * s).toFixed(1)} L${(-7 * s).toFixed(1)},${(-13 * s).toFixed(1)} L${(4 * s).toFixed(1)},${(-2 * s).toFixed(1)} Z" fill="#eef0f4" stroke="#130c2d" stroke-width="0.7" />
          <path d="M${(-15 * s).toFixed(1)},${(5 * s).toFixed(1)} L${(-20 * s).toFixed(1)},${(-3 * s).toFixed(1)} L${(-15 * s).toFixed(1)},${(-2 * s).toFixed(1)} L${(-12 * s).toFixed(1)},${(4 * s).toFixed(1)} Z" fill="#6027ff" />
        </g>
      </g>`;
  }

  /** True 3D Isometric Vehicles Driving Along the Exact +x Road Axis (Crisp White + #130c2d + Sharp #6027ff Brand Trim) */
  vehicle(
    kind: "car" | "bus" | "van" | "ambulance" | "blood_van" | "airport_shuttle",
    x: number,
    y: number,
    z: number
  ): string {
    if (kind === "bus" || kind === "airport_shuttle") {
      const isShuttle = kind === "airport_shuttle";
      const len = 54;
      const wid = 20;
      let out = `<g class="iso-car">`;
      out += this.floorShadow(x - 2, y + 2, len + 4, wid + 2, z + 0.3, 0.3);
      out += this.box(x, y, z + 4, len, wid, 19, {
        top: isShuttle ? "#eef0f4" : "#ffffff",
        front: isShuttle ? "#130c2d" : "#eef0f4",
        side: isShuttle ? "#000000" : "#cfd4df",
        stroke: "#130c2d",
        strokeWidth: 0.4,
      });
      // Brand stripe along side
      out += this.backWallRect(x + 1, y + wid + 0.18, z + 6.5, len - 2, 4.2, "#6027ff");
      // Roof cap (plus sleek luggage pod on airport shuttle!)
      out += this.box(x + 2, y + 1, z + 23, len - 4, wid - 2, 2.6, {
        top: "#ffffff",
        front: "#eef0f4",
        side: "#cfd4df",
      });
      if (isShuttle) {
        out += this.box(x + 8, y + 4, z + 25.6, 26, 12, 3.8, {
          top: "#6027ff",
          front: "#4216bd",
          side: "#130c2d",
        });
      }
      // Side passenger windows
      for (let i = 0; i < 4; i++) {
        out += this.backWallRect(x + 5 + i * 11, y + wid + 0.22, z + 13, 8, 7, isShuttle ? "#ffffff" : "#130c2d");
      }
      // Front windshield + crisp subtle white headlights
      out += this.leftWallRect(x + len + 0.2, y + 3, z + 13, wid - 6, 7.5, isShuttle ? "#eef0f4" : "#130c2d");
      out += this.leftWallRect(x + len + 0.25, y + 2, z + 7, 3.6, 2.8, "#ffffff");
      out += this.leftWallRect(x + len + 0.25, y + wid - 5.6, z + 7, 3.6, 2.8, "#ffffff");
      out += this.poly(
        [
          [x + len + 0.5, y + 2, z + 0.5],
          [x + len + 26, y - 4, z + 0.5],
          [x + len + 26, y + wid + 4, z + 0.5],
          [x + len + 0.5, y + wid - 2, z + 0.5],
        ],
        "#ffffff",
        `fill-opacity="0.16"`
      );
      const [w1x, w1y] = this.pt(x + 12, y + wid + 0.5, z + 4);
      const [w2x, w2y] = this.pt(x + len - 12, y + wid + 0.5, z + 4);
      const wr = Number((4.6 * this.scale).toFixed(1));
      out += `<g class="wf-wheel-spin"><circle cx="${w1x}" cy="${w1y}" r="${wr}" fill="#000000" /><line x1="${w1x - wr * 0.65}" y1="${w1y}" x2="${w1x + wr * 0.65}" y2="${w1y}" stroke="#eef0f4" stroke-width="1.2" /><line x1="${w1x}" y1="${w1y - wr * 0.65}" x2="${w1x}" y2="${w1y + wr * 0.65}" stroke="#eef0f4" stroke-width="1.2" /></g>`;
      out += `<g class="wf-wheel-spin"><circle cx="${w2x}" cy="${w2y}" r="${wr}" fill="#000000" /><line x1="${w2x - wr * 0.65}" y1="${w2y}" x2="${w2x + wr * 0.65}" y2="${w2y}" stroke="#eef0f4" stroke-width="1.2" /><line x1="${w2x}" y1="${w2y - wr * 0.65}" x2="${w2x}" y2="${w2y + wr * 0.65}" stroke="#eef0f4" stroke-width="1.2" /></g>`;
      out += `</g>`;
      return out;
    }

    if (kind === "van" || kind === "ambulance" || kind === "blood_van") {
      const isAmb = kind === "ambulance";
      const isBlood = kind === "blood_van";
      const isMed = isAmb || isBlood;
      const cargoColors: IsoColors = { top: "#ffffff", front: "#eef0f4", side: "#cfd4df" };
      const cabColors: IsoColors = isMed
        ? { top: "#ffffff", front: "#eef0f4", side: "#cfd4df" }
        : { top: "#6f3bff", front: "#6027ff", side: "#4216bd" };

      let out = `<g class="iso-car">`;
      out += this.floorShadow(x - 2, y + 2, 52, 22, z + 0.3, 0.3);
      // Cargo box
      out += this.box(x, y, z + 4, 33, 20, 20, cargoColors);
      if (isAmb) {
        // Bold Hospital Medical Cross (+) on ambulance side + flashing roof lightbar!
        out += this.backWallRect(x + 2, y + 20.18, z + 7.5, 29, 2.8, "#6027ff");
        out += this.backWallRect(x + 14.5, y + 20.22, z + 11.5, 4, 10.5, "#6027ff");
        out += this.backWallRect(x + 11.2, y + 20.22, z + 14.8, 10.5, 4, "#6027ff");
        out += this.box(x + 22, y + 6, z + 24, 7, 8, 3.8, {
          top: "#6f3bff",
          front: "#6027ff",
          side: "#4216bd",
        });
      } else if (isBlood) {
        // Bold Blood Bank Stripe + Blood Drop + Cross Emblem on side + Cold-Chain Roof Beacon!
        out += this.backWallRect(x + 1, y + 20.18, z + 6.5, 31, 4, "#6027ff");
        const [dx, dy] = this.pt(x + 16.5, y + 20.4, z + 16.5);
        const ds = this.scale;
        out += `<path d="M${dx},${(dy - 6.5 * ds).toFixed(1)} C${(dx + 5.2 * ds).toFixed(1)},${(dy + 0.5 * ds).toFixed(1)} ${(dx + 5.2 * ds).toFixed(1)},${(dy + 5.8 * ds).toFixed(1)} ${dx},${(dy + 5.8 * ds).toFixed(1)} C${(dx - 5.2 * ds).toFixed(1)},${(dy + 5.8 * ds).toFixed(1)} ${(dx - 5.2 * ds).toFixed(1)},${(dy + 0.5 * ds).toFixed(1)} ${dx},${(dy - 6.5 * ds).toFixed(1)} Z" fill="#6027ff" />`;
        out += this.box(x + 21, y + 6, z + 24, 8, 8, 3.8, {
          top: "#6f3bff",
          front: "#6027ff",
          side: "#4216bd",
        });
      } else {
        out += this.backWallRect(x + 6, y + 20.2, z + 10, 18, 5, "#130c2d");
      }
      // Front cab
      out += this.box(x + 33, y + 1, z + 4, 15, 18, 15, cabColors);
      out += this.leftWallRect(x + 48.2, y + 3, z + 11, 14, 6.5, "#130c2d");
      out += this.backWallRect(x + 35, y + 19.2, z + 12, 9, 5.5, isMed ? "#130c2d" : "#ffffff");
      out += this.leftWallRect(x + 48.25, y + 2, z + 6.5, 3.6, 2.8, "#ffffff");
      out += this.leftWallRect(x + 48.25, y + 13.5, z + 6.5, 3.6, 2.8, "#ffffff");
      // Subtle forward headlight beam
      out += this.poly(
        [
          [x + 48.5, y + 2, z + 0.5],
          [x + 74, y - 4, z + 0.5],
          [x + 74, y + 23, z + 0.5],
          [x + 48.5, y + 17, z + 0.5],
        ],
        "#ffffff",
        `fill-opacity="0.16"`
      );
      const [w1x, w1y] = this.pt(x + 11, y + 20.5, z + 4);
      const [w2x, w2y] = this.pt(x + 40, y + 19.5, z + 4);
      const wr = Number((4.6 * this.scale).toFixed(1));
      out += `<g class="wf-wheel-spin"><circle cx="${w1x}" cy="${w1y}" r="${wr}" fill="#000000" /><line x1="${w1x - wr * 0.65}" y1="${w1y}" x2="${w1x + wr * 0.65}" y2="${w1y}" stroke="#eef0f4" stroke-width="1.2" /><line x1="${w1x}" y1="${w1y - wr * 0.65}" x2="${w1x}" y2="${w1y + wr * 0.65}" stroke="#eef0f4" stroke-width="1.2" /></g>`;
      out += `<g class="wf-wheel-spin"><circle cx="${w2x}" cy="${w2y}" r="${wr}" fill="#000000" /><line x1="${w2x - wr * 0.65}" y1="${w2y}" x2="${w2x + wr * 0.65}" y2="${w2y}" stroke="#eef0f4" stroke-width="1.2" /><line x1="${w2x}" y1="${w2y - wr * 0.65}" x2="${w2x}" y2="${w2y + wr * 0.65}" stroke="#eef0f4" stroke-width="1.2" /></g>`;
      out += `</g>`;
      return out;
    }

    // Crisp Studio 3D Isometric Car (Pure White cabin + #6027ff body + Matte Black wheels)
    let out = `<g class="iso-car">`;
    out += this.floorShadow(x - 2, y + 2, 42, 21, z + 0.3, 0.3);
    // Lower chassis (#6027ff brand accent — crisp focal point on dark asphalt)
    out += this.box(x, y, z + 4, 38, 18, 10, {
      top: "#6f3bff",
      front: "#6027ff",
      side: "#4216bd",
      stroke: "#ffffff",
      strokeWidth: 0.35,
    });
    // Upper cabin with pure white roof
    out += this.box(x + 8, y + 2, z + 14, 20, 14, 8.5, {
      top: "#ffffff",
      front: "#eef0f4",
      side: "#cfd4df",
    });
    // Side windows & windshield
    out += this.backWallRect(x + 10, y + 16.2, z + 15.5, 7, 5.5, "#130c2d");
    out += this.backWallRect(x + 19, y + 16.2, z + 15.5, 7, 5.5, "#130c2d");
    out += this.leftWallRect(x + 28.2, y + 3.5, z + 15.5, 11, 5.5, "#130c2d");
    // Crisp white headlights + subtle beam on asphalt
    out += this.leftWallRect(x + 38.2, y + 2.5, z + 7, 3.6, 2.8, "#ffffff");
    out += this.leftWallRect(x + 38.2, y + 12, z + 7, 3.6, 2.8, "#ffffff");
    out += this.poly(
      [
        [x + 38.5, y + 1, z + 0.5],
        [x + 64, y - 4, z + 0.5],
        [x + 64, y + 22, z + 0.5],
        [x + 38.5, y + 17, z + 0.5],
      ],
      "#ffffff",
      `fill-opacity="0.16"`
    );
    // Spinning Wheels
    const [w1x, w1y] = this.pt(x + 9, y + 18.4, z + 4);
    const [w2x, w2y] = this.pt(x + 29, y + 18.4, z + 4);
    const wr = Number((4.4 * this.scale).toFixed(1));
    out += `<g class="wf-wheel-spin"><circle cx="${w1x}" cy="${w1y}" r="${wr}" fill="#000000" /><line x1="${w1x - wr * 0.65}" y1="${w1y}" x2="${w1x + wr * 0.65}" y2="${w1y}" stroke="#eef0f4" stroke-width="1.2" /><line x1="${w1x}" y1="${w1y - wr * 0.65}" x2="${w1x}" y2="${w1y + wr * 0.65}" stroke="#eef0f4" stroke-width="1.2" /></g>`;
    out += `<g class="wf-wheel-spin"><circle cx="${w2x}" cy="${w2y}" r="${wr}" fill="#000000" /><line x1="${w2x - wr * 0.65}" y1="${w2y}" x2="${w2x + wr * 0.65}" y2="${w2y}" stroke="#eef0f4" stroke-width="1.2" /><line x1="${w2x}" y1="${w2y - wr * 0.65}" x2="${w2x}" y2="${w2y + wr * 0.65}" stroke="#eef0f4" stroke-width="1.2" /></g>`;
    out += `</g>`;
    return out;
  }
}
