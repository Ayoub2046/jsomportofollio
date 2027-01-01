import type { ResolvedScene3DTheme } from "./isometric-scenes-3d";

function escHtml(val: unknown): string {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Animated 3D isometric SVG illustrations strictly using J Som Tech's
 * exact 4-color brand palette:
 *  - #6027ff (brand accent — restrained focal points only)
 *  - #130c2d (deep midnight ink)
 *  - #000000 (crisp true black)
 *  - #eef0f4 + #ffffff + clean neutral cool slate grays
 */

/**
 * Section 3: 5 Bento Cards ("What you can do") — 3D Isometric Pedestal Scenes
 */
export function renderBento3DSceneHtml(
  idx: number,
  theme: ResolvedScene3DTheme = "enterprise_hq"
): string {
  // Card 0 (Wide 2-col Midnight #130c2d Card): 3 Connected Domain-Specific Isometric Pedestals
  if (idx === 0) {
    const isBlood = theme === "blood_donation";
    const isHospital = theme === "hospital_clinic";
    const isFlight = theme === "flight_travel_agency";

    const centerBadge = isBlood
      ? `<!-- Floating Blood Drop Tag -->
         <g class="iso-bob">
           <polygon points="244,122 276,138 276,162 244,146" fill="#6027ff" />
           <path d="M260,132 C265,139 265,146 260,146 C255,146 255,139 260,132 Z" fill="#ffffff" />
         </g>`
      : isHospital
        ? `<!-- Floating Medical Cross Badge -->
           <g class="iso-bob">
             <polygon points="244,122 276,138 276,162 244,146" fill="#6027ff" />
             <rect x="258" y="133" width="4" height="14" rx="1" fill="#ffffff" />
             <rect x="253" y="138" width="14" height="4" rx="1" fill="#ffffff" />
           </g>`
        : isFlight
          ? `<!-- Floating Boarding Pass + Airplane Badge -->
             <g class="iso-bob">
               <polygon points="242,122 278,140 278,162 242,144" fill="#6027ff" />
               <path d="M251,142 L269,136 L261,147 L257,143 Z" fill="#ffffff" />
             </g>`
          : `<!-- Floating Brand Price Tag -->
             <g class="iso-bob">
               <polygon points="244,126 274,142 274,160 250,147 244,136" fill="#6027ff" />
               <circle cx="250" cy="135" r="2.5" fill="#ffffff" />
               <text x="256" y="150" font-size="11" font-weight="800" fill="#ffffff" font-family="system-ui">$</text>
             </g>`;

    const leftCenterIcon = isBlood
      ? `<path d="M93,88 C99,97 99,106 93,106 C87,106 87,97 93,88 Z" fill="#ffffff" />`
      : isHospital
        ? `<rect x="91" y="90" width="4.5" height="15" rx="1" fill="#ffffff" /><rect x="85.8" y="95.2" width="15" height="4.5" rx="1" fill="#ffffff" />`
        : isFlight
          ? `<path d="M84,102 L103,92 L95,107 L91,102 Z" fill="#ffffff" />`
          : `<rect x="87" y="96" width="12" height="5" rx="1.5" fill="#ffffff" transform="skewY(27)" />`;

    return `
      <div class="w-full max-w-[480px] mx-auto pt-2 select-none" aria-hidden="true">
        <svg viewBox="0 0 480 205" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto drop-shadow-[0_14px_24px_rgba(0,0,0,0.3)]">
          <!-- Connecting dotted flow lines between pedestals -->
          <path d="M142 130 L196 156" stroke="#eef0f4" stroke-opacity="0.45" stroke-width="2" stroke-dasharray="5 4" />
          <path d="M294 156 L348 130" stroke="#eef0f4" stroke-opacity="0.45" stroke-width="2" stroke-dasharray="5 4" />

          <!-- Pedestal 1 (Left) -->
          <g class="iso-float-1">
            <polygon points="36,120 96,88 156,120 96,152" fill="#3c4254" />
            <polygon points="36,120 96,152 96,162 36,130" fill="#232838" />
            <polygon points="156,120 96,152 96,162 156,130" fill="#000000" />
            <polygon points="84,56 122,76 122,120 84,100" fill="#ffffff" />
            <line x1="92" y1="74" x2="114" y2="85" stroke="#9aa1b3" stroke-width="2.5" />
            <line x1="92" y1="84" x2="110" y2="93" stroke="#cfd4df" stroke-width="2.5" />
            <polygon points="72,72 114,94 114,132 72,110" fill="#6027ff" />
            <polygon points="72,72 86,79 86,72 114,87 114,94 72,72" fill="#4719cc" />
            ${leftCenterIcon}
          </g>

          <!-- Pedestal 2 (Center) -->
          <g class="iso-float-2">
            <polygon points="182,146 242,114 302,146 242,178" fill="#454b5c" />
            <polygon points="182,146 242,178 242,188 182,156" fill="#232838" />
            <polygon points="302,146 242,178 242,188 302,156" fill="#000000" />
            <polygon points="222,70 264,92 264,148 222,126" fill="#ffffff" />
            <line x1="230" y1="88" x2="254" y2="101" stroke="#130c2d" stroke-width="3" />
            <line x1="230" y1="99" x2="250" y2="110" stroke="#9aa1b3" stroke-width="2.5" />
            <line x1="230" y1="110" x2="246" y2="118" stroke="#cfd4df" stroke-width="2.5" />
            ${centerBadge}
          </g>

          <!-- Pedestal 3 (Right): Verified Record & Check Seal -->
          <g class="iso-float-3">
            <polygon points="326,120 386,88 446,120 386,152" fill="#3c4254" />
            <polygon points="326,120 386,152 386,162 326,130" fill="#232838" />
            <polygon points="446,120 386,152 386,162 446,130" fill="#000000" />
            <polygon points="366,46 408,68 408,124 366,102" fill="#ffffff" />
            <line x1="374" y1="64" x2="398" y2="77" stroke="#000000" stroke-width="2.8" />
            <line x1="374" y1="74" x2="394" y2="85" stroke="#9aa1b3" stroke-width="2.5" />
            <path d="M374 92 q6-6 10 2 t10-1" stroke="#6027ff" stroke-width="2.2" fill="none" />
            <circle cx="400" cy="108" r="8" fill="#6027ff" />
            <path d="M396 108 l3 3 l5-6" stroke="#ffffff" stroke-width="2" fill="none" stroke-linecap="round" />
            <g class="iso-brush" style="transform-origin:408px 118px">
              <line x1="418" y1="90" x2="405" y2="122" stroke="#eef0f4" stroke-width="5.5" stroke-linecap="round" />
              <circle cx="418" cy="90" r="3" fill="#6027ff" />
            </g>
          </g>
        </svg>
      </div>`;
  }

  // Card 1 (Clean #eef0f4 Card): Invoice Screen + Stacked Coins
  if (idx === 1) {
    return `
      <div class="w-full max-w-[230px] mx-auto pt-2 select-none" aria-hidden="true">
        <svg viewBox="0 0 240 190" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto drop-shadow-[0_12px_20px_rgba(19,12,45,0.12)]">
          <polygon points="36,132 120,86 204,132 120,178" fill="#2b3040" />
          <polygon points="36,132 120,178 120,187 36,141" fill="#130c2d" />
          <polygon points="204,132 120,178 120,187 204,141" fill="#000000" />
          <!-- Invoice Tablet -->
          <polygon points="94,40 136,62 136,128 94,106" fill="#130c2d" />
          <polygon points="99,49 131,66 131,120 99,103" fill="#ffffff" />
          <circle cx="115" cy="82" r="11" fill="#6027ff" />
          <path d="M110 82 l3.5 3.5 l6.5-7" stroke="#ffffff" stroke-width="2.2" fill="none" stroke-linecap="round" />
          <!-- Stacked Neutral & Brand Accent Coins -->
          <g class="iso-bob">
            <ellipse cx="154" cy="128" rx="18" ry="9" fill="#9aa1b3" />
            <ellipse cx="154" cy="121" rx="18" ry="9" fill="#cfd4df" />
            <ellipse cx="154" cy="114" rx="18" ry="9" fill="#eef0f4" />
            <ellipse cx="154" cy="107" rx="18" ry="9" fill="#6027ff" />
          </g>
          <ellipse cx="112" cy="144" rx="15" ry="7.5" fill="#cfd4df" />
          <ellipse cx="112" cy="138" rx="15" ry="7.5" fill="#ffffff" />
        </svg>
      </div>`;
  }

  // Card 2 (Pure White Card): Kanban Task Board Monitor on Matte Pedestal
  if (idx === 2) {
    return `
      <div class="w-full max-w-[230px] mx-auto pt-2 select-none" aria-hidden="true">
        <svg viewBox="0 0 240 190" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto drop-shadow-[0_12px_20px_rgba(19,12,45,0.12)]">
          <polygon points="36,132 120,86 204,132 120,178" fill="#454b5c" />
          <polygon points="36,132 120,178 120,187 36,141" fill="#232838" />
          <polygon points="204,132 120,178 120,187 204,141" fill="#000000" />
          <!-- Isometric Task Board Screen -->
          <g class="iso-float-2">
            <polygon points="74,44 166,94 166,148 74,98" fill="#130c2d" />
            <polygon points="80,54 160,97 160,141 80,98" fill="#ffffff" />
            <!-- Kanban Columns -->
            <polygon points="86,66 108,78 108,90 86,78" fill="#eef0f4" />
            <polygon points="86,84 108,96 108,108 86,96" fill="#cfd4df" />
            <polygon points="113,80 135,92 135,104 113,92" fill="#9aa1b3" />
            <polygon points="113,98 135,110 135,124 113,112" fill="#6027ff" class="iso-led" />
            <polygon points="140,95 156,104 156,120 140,111" fill="#130c2d" />
          </g>
        </svg>
      </div>`;
  }

  // Card 3 (Brand #6027ff Card): Expense Receipt + Neutral Crisp Parcels
  if (idx === 3) {
    return `
      <div class="w-full max-w-[230px] mx-auto pt-2 select-none" aria-hidden="true">
        <svg viewBox="0 0 240 190" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto drop-shadow-[0_14px_24px_rgba(19,12,45,0.25)]">
          <polygon points="36,132 120,86 204,132 120,178" fill="#232838" />
          <polygon points="36,132 120,178 120,187 36,141" fill="#130c2d" />
          <polygon points="204,132 120,178 120,187 204,141" fill="#000000" />
          <!-- Expense Receipt Sheet -->
          <polygon points="94,38 138,62 138,120 94,96" fill="#ffffff" />
          <line x1="102" y1="56" x2="128" y2="70" stroke="#000000" stroke-width="3" />
          <line x1="102" y1="68" x2="124" y2="80" stroke="#9aa1b3" stroke-width="2.5" />
          <line x1="102" y1="80" x2="120" y2="90" stroke="#cfd4df" stroke-width="2.5" />
          <!-- Stacked 3D Expense Boxes -->
          <g class="iso-bob">
            <polygon points="96,118 126,102 156,118 126,134" fill="#ffffff" />
            <polygon points="96,118 126,134 126,158 96,142" fill="#eef0f4" />
            <polygon points="156,118 126,134 126,158 156,142" fill="#cfd4df" />
          </g>
        </svg>
      </div>`;
  }

  // Card 4 (True Crisp Black #000000 Card): Rising 3D Profit Bar Prisms + Trend Line
  return `
    <div class="w-full max-w-[230px] mx-auto pt-2 select-none" aria-hidden="true">
      <svg viewBox="0 0 240 190" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto drop-shadow-[0_14px_24px_rgba(0,0,0,0.4)]">
        <polygon points="36,132 120,86 204,132 120,178" fill="#2b3040" />
        <polygon points="36,132 120,178 120,187 36,141" fill="#130c2d" />
        <polygon points="204,132 120,178 120,187 204,141" fill="#0d0a1c" />
        <!-- 3D Rising Profit Bars -->
        <polygon points="82,114 98,105 114,114 98,123" fill="#ffffff" />
        <polygon points="82,114 98,123 98,144 82,135" fill="#eef0f4" />
        <polygon points="114,114 98,123 98,144 114,135" fill="#cfd4df" />

        <polygon points="108,98 124,89 140,98 124,107" fill="#ffffff" />
        <polygon points="108,98 124,107 124,144 108,135" fill="#cfd4df" />
        <polygon points="140,98 124,107 124,144 140,135" fill="#9aa1b3" />

        <g class="iso-bob">
          <polygon points="134,72 152,62 170,72 152,82" fill="#6f3bff" />
          <polygon points="134,72 152,82 152,148 134,138" fill="#6027ff" />
          <polygon points="170,72 152,82 152,148 170,138" fill="#4216bd" />
        </g>

        <!-- Clean Trend Polyline -->
        <polyline points="86,86 112,72 132,78 154,54" stroke="#ffffff" stroke-width="2.2" fill="none" stroke-linecap="round" />
        <circle cx="86" cy="86" r="3.2" fill="#ffffff" />
        <circle cx="112" cy="72" r="3.2" fill="#cfd4df" />
        <circle cx="154" cy="54" r="4.5" fill="#6027ff" stroke="#ffffff" stroke-width="1.5" />
      </svg>
    </div>`;
}

/**
 * Section 5: Interactive Receipt Calculator — Forward-Moving Vehicle Along Labeled Road Track
 * Start (Order) -> Park (Live Calculation) -> End (Verified Receipt)
 */
export function renderCalculatorVehicleHtml(theme: ResolvedScene3DTheme = "enterprise_hq"): string {
  const isCampus =
    theme === "school_erp" ||
    theme === "ict_academy" ||
    theme === "campus_library" ||
    theme === "contributions_fintech";
  const isHospital = theme === "hospital_clinic";
  const isBlood = theme === "blood_donation";
  const isFlight = theme === "flight_travel_agency";

  const wheel = (cx: number, cy: number) => `
    <g class="wf-wheel-spin">
      <circle cx="${cx}" cy="${cy}" r="9.5" fill="#000000" stroke="#9aa1b3" stroke-width="1.4" />
      <line x1="${cx - 5.5}" y1="${cy}" x2="${cx + 5.5}" y2="${cy}" stroke="#eef0f4" stroke-width="1.8" />
      <line x1="${cx}" y1="${cy - 5.5}" x2="${cx}" y2="${cy + 5.5}" stroke="#eef0f4" stroke-width="1.8" />
      <circle cx="${cx}" cy="${cy}" r="2.6" fill="#ffffff" />
    </g>`;

  const startLbl = isBlood
    ? "01 Donor"
    : isHospital
      ? "01 Triage"
      : isFlight
        ? "01 Booking"
        : "01 Start";
  const midLbl = isBlood
    ? "Blood Bank"
    : isHospital
      ? "Clinical Bill"
      : isFlight
        ? "Live Fare"
        : "Live Calculation";
  const endLbl = isBlood
    ? "Hospital &rarr;"
    : isHospital
      ? "Discharge &rarr;"
      : isFlight
        ? "Boarding &rarr;"
        : "Receipt &rarr;";

  const vehicleGraphic = isFlight
    ? `
      <path d="M46 66 h154 c16 0 28 7 32 14 h-174 c-8 0-12-5-12-14 z" fill="#ffffff" stroke="#130c2d" stroke-width="2.2" stroke-linejoin="round" />
      <polygon points="50,66 36,36 58,36 74,66" fill="#6027ff" stroke="#130c2d" stroke-width="2" stroke-linejoin="round" />
      <rect x="86" y="70" width="9" height="5" rx="2" fill="#130c2d" />
      <rect x="102" y="70" width="9" height="5" rx="2" fill="#130c2d" />
      <rect x="118" y="70" width="9" height="5" rx="2" fill="#130c2d" />
      <rect x="134" y="70" width="9" height="5" rx="2" fill="#130c2d" />
      <rect x="150" y="70" width="9" height="5" rx="2" fill="#130c2d" />
      <path d="M198 68 h16 l8 7 h-24 z" fill="#130c2d" />
      <polygon points="118,78 164,78 144,92 104,92" fill="#eef0f4" stroke="#130c2d" stroke-width="1.8" stroke-linejoin="round" />
      <rect x="128" y="84" width="22" height="8" rx="4" fill="#130c2d" />
      ${wheel(92, 92)}
      ${wheel(196, 92)}
    `
    : isBlood
      ? `
        <rect x="114" y="34" width="24" height="8" rx="4" fill="#6027ff" stroke="#130c2d" stroke-width="1.6" />
        <rect x="52" y="42" width="130" height="46" rx="8" fill="#ffffff" stroke="#130c2d" stroke-width="2.2" />
        <rect x="52" y="74" width="130" height="9" fill="#6027ff" />
        <path d="M117,48 C124,57 124,68 117,68 C110,68 110,57 117,48 Z" fill="#6027ff" />
        <rect x="115.6" y="57.5" width="2.8" height="6.5" rx="0.6" fill="#ffffff" />
        <rect x="113.8" y="59.3" width="6.4" height="2.8" rx="0.6" fill="#ffffff" />
        <path d="M182 52 h34 l18 18 v18 h-52 z" fill="#eef0f4" stroke="#130c2d" stroke-width="2.2" stroke-linejoin="round" />
        <polygon points="190,58 212,58 224,70 190,70" fill="#130c2d" />
        ${wheel(82, 92)}
        ${wheel(208, 92)}
      `
      : isHospital
        ? `
          <rect x="114" y="34" width="24" height="8" rx="4" fill="#6027ff" stroke="#130c2d" stroke-width="1.6" />
          <rect x="54" y="42" width="128" height="46" rx="8" fill="#ffffff" stroke="#130c2d" stroke-width="2.2" />
          <rect x="54" y="78" width="128" height="6" fill="#6027ff" />
          <rect x="113" y="49" width="10" height="25" rx="2" fill="#6027ff" />
          <rect x="105.5" y="56.5" width="25" height="10" rx="2" fill="#6027ff" />
          <path d="M182 52 h34 l18 18 v18 h-52 z" fill="#eef0f4" stroke="#130c2d" stroke-width="2.2" stroke-linejoin="round" />
          <polygon points="190,58 212,58 224,70 190,70" fill="#130c2d" />
          ${wheel(82, 92)}
          ${wheel(208, 92)}
        `
        : isCampus
          ? `
            <rect x="52" y="40" width="182" height="48" rx="12" fill="#ffffff" stroke="#130c2d" stroke-width="2.2" />
            <rect x="52" y="69" width="182" height="10" fill="#6027ff" />
            <rect x="66" y="49" width="30" height="17" rx="4" fill="#eef0f4" stroke="#130c2d" stroke-width="1.6" />
            <rect x="104" y="49" width="30" height="17" rx="4" fill="#eef0f4" stroke="#130c2d" stroke-width="1.6" />
            <rect x="142" y="49" width="30" height="17" rx="4" fill="#eef0f4" stroke="#130c2d" stroke-width="1.6" />
            <rect x="180" y="49" width="38" height="20" rx="4" fill="#130c2d" stroke="#130c2d" stroke-width="1.6" />
            ${wheel(82, 92)}
            ${wheel(120, 92)}
            ${wheel(208, 92)}
          `
          : `
            <rect x="54" y="46" width="30" height="32" rx="3" fill="#eef0f4" stroke="#130c2d" stroke-width="2" />
            <rect x="84" y="46" width="30" height="32" rx="3" fill="#ffffff" stroke="#130c2d" stroke-width="2" />
            <rect x="114" y="46" width="30" height="32" rx="3" fill="#eef0f4" stroke="#130c2d" stroke-width="2" />
            <rect x="144" y="46" width="30" height="32" rx="3" fill="#ffffff" stroke="#130c2d" stroke-width="2" />
            <rect x="46" y="78" width="136" height="12" rx="3" fill="#130c2d" stroke="#130c2d" stroke-width="2.2" />
            <path d="M182 44 h32 l20 22 v24 h-52 z" fill="#6027ff" stroke="#130c2d" stroke-width="2.2" stroke-linejoin="round" />
            <polygon points="190,52 210,52 224,66 190,66" fill="#ffffff" stroke="#130c2d" stroke-width="1.6" />
            ${wheel(82, 92)}
            ${wheel(120, 92)}
            ${wheel(208, 92)}
          `;

  return `
    <div class="w-full max-w-[350px] mx-auto sm:mx-0 select-none space-y-2" aria-hidden="true">
      <svg viewBox="0 0 340 132" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto overflow-visible">
        <path d="M236 30 h18 a6 6 0 0 0 0-12 a9 9 0 0 0-16-2 a6 6 0 0 0-2 14 z" fill="#ffffff" stroke="#cfd4df" stroke-width="1.4" />
        <rect x="8" y="94" width="324" height="20" rx="10" fill="#130c2d" />
        <line x1="22" y1="104" x2="318" y2="104" stroke="#eef0f4" stroke-opacity="0.45" stroke-width="2" stroke-dasharray="10 10" class="wf-road-dashes" />
        <circle cx="32" cy="104" r="4" fill="#eef0f4" />
        <rect x="134" y="96" width="72" height="16" rx="4" fill="#ffffff" fill-opacity="0.12" stroke="#eef0f4" stroke-opacity="0.55" stroke-width="1" stroke-dasharray="3 2" />
        <circle cx="308" cy="104" r="4" fill="#6027ff" stroke="#ffffff" stroke-width="1.5" />
        <g data-calc-truck-mover class="calc-truck-cruise">
          <polygon points="234,74 274,66 274,94 234,88" fill="#eef0f4" fill-opacity="0.35" />
          ${vehicleGraphic}
          <line x1="20" y1="60" x2="40" y2="60" stroke="#9aa1b3" stroke-width="2" stroke-linecap="round" />
          <line x1="26" y1="70" x2="42" y2="70" stroke="#6027ff" stroke-width="2" stroke-linecap="round" />
        </g>
        <text x="12" y="128" font-size="8.5" font-weight="700" fill="#687082" font-family="system-ui, sans-serif">${startLbl}</text>
        <text x="170" y="128" text-anchor="middle" font-size="8.5" font-weight="700" fill="#130c2d" font-family="system-ui, sans-serif">${midLbl}</text>
        <text x="328" y="128" text-anchor="end" font-size="8.5" font-weight="700" fill="#6027ff" font-family="system-ui, sans-serif">${endLbl}</text>
      </svg>
    </div>`;
}

/**
 * Section 6: Studio-Grade 3D Architectural Workflow Highway Diorama
 * True multi-face 3D buildings, perspective plaza & asphalt corridor, cloud telemetry arcs,
 * sleek domain-specific shaded vehicles, and interactive 3-stop route controls.
 * Strict J Som Tech 4-color brand discipline (#6027ff, #130c2d, #000000, #eef0f4, #ffffff + cool slates).
 */
export function renderWorkflowSkylineBannerHtml(
  steps?: Array<{ title: string; description?: string }>,
  theme: ResolvedScene3DTheme = "enterprise_hq"
): string {
  const s1 = (steps?.[0]?.title || "Registration & Intake").trim();
  const s2 = (steps?.[1]?.title || "Live Cloud Dashboard").trim();
  const s3 = (steps?.[2]?.title || "Verified Audit Report").trim();

  const isCampus =
    theme === "school_erp" ||
    theme === "ict_academy" ||
    theme === "campus_library" ||
    theme === "contributions_fintech";
  const isHospital = theme === "hospital_clinic";
  const isBlood = theme === "blood_donation";
  const isFlight = theme === "flight_travel_agency";
  const isRetail = theme === "retail_pos_erp";
  const isProperty = theme === "property_estate";

  const cargoLabel = isCampus
    ? "Students"
    : isHospital
      ? "Patient Care"
      : isBlood
        ? "Blood Units (-4°C)"
        : isFlight
          ? "Travelers & Luggage"
          : isRetail
            ? "Inventory & POS"
            : isProperty
              ? "Tenants & Keys"
              : "Workstation & Code";

  const pickupNote = isCampus
    ? `01 Pick Up: Students board the shuttle at ${s1}.`
    : isHospital
      ? `01 Pick Up: Patient boards emergency ambulance at ${s1}.`
      : isBlood
        ? `01 Pick Up: Cold-chain blood units load from ${s1}.`
        : isFlight
          ? `01 Pick Up: Travelers & luggage check in at ${s1}.`
          : isRetail
            ? `01 Pick Up: Stock & POS orders load at ${s1}.`
            : isProperty
              ? `01 Pick Up: Tenant & lease keys onboard at ${s1}.`
              : `01 Pick Up: Computer workstation & project files load at ${s1}.`;

  const parkNote = isCampus
    ? `02 Sync: Shuttle carrying Students checks into Dashboard (${s2}).`
    : isHospital
      ? `02 Sync: Ambulance carrying Patient syncs live vitals with EMR (${s2}).`
      : isBlood
        ? `02 Sync: Blood van verifies ABO match & -4°C temp at Lab (${s2}).`
        : isFlight
          ? `02 Sync: Travelers & baggage clear Flight & Visa Desk (${s2}).`
          : isRetail
            ? `02 Sync: Stock shipment reconciles live invoices at Dashboard (${s2}).`
            : isProperty
              ? `02 Sync: Lease & rent records sync with Property Dashboard (${s2}).`
              : `02 Sync: Workstation & cloud build deploy through Dashboard (${s2}).`;

  const dropoffNote = isCampus
    ? `03 Drop Off: Students arrive safely at ${s3} ✓`
    : isHospital
      ? `03 Drop Off: Patient safely admitted for care at ${s3} ✓`
      : isBlood
        ? `03 Drop Off: Verified blood units delivered to ${s3} ✓`
        : isFlight
          ? `03 Drop Off: Travelers & luggage arrive at ${s3} ✓`
          : isRetail
            ? `03 Drop Off: Inventory & verified reports delivered at ${s3} ✓`
            : isProperty
              ? `03 Drop Off: Tenant receives verified keys & home access at ${s3} ✓`
              : `03 Drop Off: Workstation & live platform delivered to ${s3} ✓`;

  // Helper: Crisp architectural 3D standing person (students, paramedics, travelers, tenants, engineers)
  const drawPerson = (
    x: number,
    y: number,
    shirt: string,
    skin: string,
    opts?: { backpack?: boolean; suitcase?: boolean; tablet?: boolean }
  ) => `
    <g transform="translate(${x},${y})">
      <ellipse cx="0" cy="24" rx="7" ry="2.2" fill="#000000" fill-opacity="0.45" />
      <!-- Legs -->
      <rect x="-3.8" y="13" width="3" height="10.5" rx="1.4" fill="#130c2d" />
      <rect x="0.8" y="13" width="3" height="10.5" rx="1.4" fill="#232944" />
      <!-- Backpack (for students) -->
      ${opts?.backpack ? `<rect x="-8.5" y="3.5" width="4.5" height="9.5" rx="2" fill="#6027ff" />` : ""}
      <!-- Torso -->
      <rect x="-5" y="2" width="10" height="12.5" rx="3.5" fill="${shirt}" />
      <!-- Head & Hair -->
      <circle cx="0" cy="-3.2" r="4.4" fill="${skin}" />
      <path d="M-4.3,-4.2 C-4,-8.2 4,-8.2 4.3,-4.2 C2.4,-5.4 -2.4,-5.4 -4.3,-4.2 Z" fill="#130c2d" />
      <!-- Optional Laptop / Tablet -->
      ${opts?.tablet ? `<rect x="4" y="6" width="6.5" height="4.8" rx="1" fill="#eef0f4" stroke="#6027ff" stroke-width="0.9" />` : ""}
      <!-- Optional Rolling Suitcase -->
      ${
        opts?.suitcase
          ? `<g transform="translate(9,8)">
               <line x1="2" y1="-2" x2="2" y2="5" stroke="#eef0f4" stroke-width="1.2" />
               <rect x="-1" y="4" width="8.5" height="11" rx="2" fill="#6027ff" />
               <rect x="1" y="6" width="4.5" height="2" rx="1" fill="#ffffff" fill-opacity="0.7" />
               <circle cx="1" cy="15.5" r="1.4" fill="#eef0f4" />
               <circle cx="5.5" cy="15.5" r="1.4" fill="#eef0f4" />
             </g>`
          : ""
      }
    </g>`;

  // Domain-Specific Stage 01 Pick-Up & Stage 03 Drop-Off Scene Visuals
  const drawDomainActor = (x: number, y: number, showCheck = false) => {
    const checkBadge = showCheck
      ? `<g transform="translate(${x + 16},${y - 16})">
           <circle cx="0" cy="0" r="8" fill="#6027ff" stroke="#ffffff" stroke-width="1.5" />
           <path d="M-3,0 l2.2,2.2 l4.2,-4.6" stroke="#ffffff" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" />
         </g>`
      : "";

    if (isCampus) {
      return `
        <g>
          ${drawPerson(x - 8, y, "#ffffff", "#efd8c5", { backpack: true, tablet: true })}
          ${drawPerson(x + 10, y + 1, "#6027ff", "#e0c2aa", { backpack: true })}
          ${checkBadge}
        </g>`;
    }
    if (isHospital) {
      return `
        <g transform="translate(${x},${y})">
          <!-- Wheeled Hospital Stretcher with Patient -->
          <ellipse cx="4" cy="24" rx="19" ry="2.8" fill="#000000" fill-opacity="0.45" />
          <line x1="-10" y1="15" x2="-10" y2="23" stroke="#cfd5e2" stroke-width="2" />
          <line x1="16" y1="15" x2="16" y2="23" stroke="#cfd5e2" stroke-width="2" />
          <circle cx="-10" cy="23" r="2.2" fill="#eef0f4" />
          <circle cx="16" cy="23" r="2.2" fill="#eef0f4" />
          <!-- Stretcher Bed & Patient -->
          <rect x="-14" y="10" width="34" height="5" rx="2" fill="#ffffff" />
          <rect x="-11" y="7" width="18" height="4.5" rx="2" fill="#6027ff" />
          <circle cx="13" cy="7.5" r="3.6" fill="#efd8c5" />
          <!-- IV Stand -->
          <line x1="-12" y1="10" x2="-12" y2="-4" stroke="#eef0f4" stroke-width="1.3" />
          <rect x="-15" y="-3" width="5" height="6" rx="1.5" fill="#6027ff" />
          <!-- Paramedic Pushing Stretcher -->
          ${drawPerson(-22, 0, "#ffffff", "#e0c2aa")}
        </g>${checkBadge}`;
    }
    if (isBlood) {
      return `
        <g transform="translate(${x},${y})">
          ${drawPerson(-10, 0, "#ffffff", "#efd8c5")}
          <!-- Cold-Chain Blood Cooler Box (-4°C) -->
          <ellipse cx="10" cy="24" rx="11" ry="2.6" fill="#000000" fill-opacity="0.45" />
          <rect x="-1" y="6" width="22" height="17" rx="3.5" fill="#ffffff" />
          <rect x="-1" y="6" width="22" height="4.5" rx="2" fill="#6027ff" />
          <path d="M10,12.5 C13,16 13,20.5 10,20.5 C7,20.5 7,16 10,12.5 Z" fill="#6027ff" />
          <rect x="6" y="2.5" width="8" height="3.5" rx="1.5" stroke="#eef0f4" stroke-width="1.4" fill="none" />
        </g>${checkBadge}`;
    }
    if (isFlight) {
      return `
        <g>
          ${drawPerson(x - 4, y, "#ffffff", "#efd8c5", { suitcase: true })}
          ${checkBadge}
        </g>`;
    }
    if (isRetail) {
      return `
        <g transform="translate(${x},${y})">
          ${drawPerson(-11, 0, "#6027ff", "#e0c2aa")}
          <!-- Stacked Inventory Cartons + POS Scanner -->
          <ellipse cx="10" cy="24" rx="12" ry="2.5" fill="#000000" fill-opacity="0.45" />
          <rect x="0" y="12" width="12" height="11" rx="1.8" fill="#ffffff" />
          <rect x="12" y="12" width="11" height="11" rx="1.8" fill="#cfd5e2" />
          <rect x="5" y="2" width="13" height="10" rx="1.8" fill="#6027ff" />
          <rect x="8" y="5" width="7" height="2" rx="1" fill="#ffffff" />
        </g>${checkBadge}`;
    }
    if (isProperty) {
      return `
        <g>
          ${drawPerson(x - 6, y, "#ffffff", "#efd8c5", { tablet: true })}
          <!-- Glowing Digital Key Badge -->
          <g transform="translate(${x + 12},${y + 4})">
            <circle cx="0" cy="0" r="6.5" fill="#6027ff" />
            <circle cx="-1.5" cy="0" r="2" fill="none" stroke="#ffffff" stroke-width="1.3" />
            <line x1="0.5" y1="0" x2="4" y2="0" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" />
          </g>
          ${checkBadge}
        </g>`;
    }
    // Default Agency / Web / AI / Portfolio: Workstation Computer Monitor + Server Node
    return `
      <g transform="translate(${x},${y})">
        ${drawPerson(-13, 0, "#ffffff", "#efd8c5")}
        <!-- Rolling Tech Cart with Desktop Computer & Live Screen -->
        <ellipse cx="11" cy="24" rx="14" ry="2.6" fill="#000000" fill-opacity="0.45" />
        <rect x="-1" y="17" width="24" height="3.5" rx="1.5" fill="#cfd5e2" />
        <circle cx="3" cy="22.5" r="2" fill="#eef0f4" />
        <circle cx="19" cy="22.5" r="2" fill="#eef0f4" />
        <!-- Computer Monitor -->
        <rect x="1" y="0" width="20" height="13.5" rx="2.5" fill="#130c2d" stroke="#eef0f4" stroke-width="1.2" />
        <rect x="3" y="2" width="16" height="9.5" rx="1.2" fill="#ffffff" />
        <rect x="4.5" y="3.8" width="8" height="2" rx="1" fill="#6027ff" />
        <rect x="4.5" y="7" width="12" height="1.5" rx="0.7" fill="#9aa3b8" />
        <rect x="9" y="13.5" width="4" height="3.5" fill="#9aa3b8" />
      </g>${checkBadge}`;
  };

  // Visible Onboard Cargo / Passengers riding INSIDE the vehicle!
  const onboardRoofPill = `
    <g data-wf-cargo class="wf-cargo-auto">
      <rect x="108" y="162" width="114" height="17" rx="8.5" fill="#130c2d" stroke="#6027ff" stroke-width="1.1" />
      <circle cx="119" cy="170.5" r="2.8" fill="#6027ff" />
      <text x="168" y="173.5" text-anchor="middle" font-size="8.2" font-weight="700" fill="#ffffff" font-family="system-ui, sans-serif">${escHtml(cargoLabel)}</text>
    </g>`;

  const onboardInsideCampus = `
    <g data-wf-cargo class="wf-cargo-auto">
      <!-- Seated Students Clearly Visible Through Shuttle Windows -->
      <circle cx="115" cy="208" r="4" fill="#efd8c5" /><rect x="109" y="212" width="12" height="7" rx="2.5" fill="#ffffff" />
      <circle cx="146" cy="208" r="4" fill="#e0c2aa" /><rect x="140" y="212" width="12" height="7" rx="2.5" fill="#6027ff" />
      <circle cx="177" cy="208" r="4" fill="#efd8c5" /><rect x="171" y="212" width="12" height="7" rx="2.5" fill="#eef0f4" />
    </g>`;

  const onboardInsideHospital = `
    <g data-wf-cargo class="wf-cargo-auto">
      <!-- Illuminated Patient Cabin Window + Live ECG Pulse -->
      <rect x="102" y="196" width="74" height="26" rx="4" fill="#130c2d" />
      <rect x="108" y="212" width="38" height="5" rx="2" fill="#ffffff" />
      <rect x="110" y="209" width="22" height="4" rx="2" fill="#6027ff" />
      <circle cx="139" cy="209" r="3.4" fill="#efd8c5" />
      <polyline points="150,208 155,208 158,201 162,215 165,208 171,208" stroke="#6027ff" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    </g>`;

  const onboardInsideBlood = `
    <g data-wf-cargo class="wf-cargo-auto">
      <!-- Illuminated Cold-Chain Blood Bag Cryo Window -->
      <rect x="102" y="196" width="74" height="25" rx="4" fill="#130c2d" />
      <rect x="110" y="201" width="11" height="15" rx="2.5" fill="#6027ff" /><rect x="113" y="205" width="5" height="2" fill="#ffffff" />
      <rect x="126" y="201" width="11" height="15" rx="2.5" fill="#6027ff" /><rect x="129" y="205" width="5" height="2" fill="#ffffff" />
      <rect x="142" y="201" width="11" height="15" rx="2.5" fill="#6027ff" /><rect x="145" y="205" width="5" height="2" fill="#ffffff" />
      <text x="164" y="211" text-anchor="middle" font-size="7.5" font-weight="700" fill="#eef0f4" font-family="monospace">-4°</text>
    </g>`;

  const onboardInsideFlight = `
    <g data-wf-cargo class="wf-cargo-auto">
      <!-- Warm Lit Passenger Cabin Windows -->
      <rect x="122" y="218" width="9" height="5" rx="2.5" fill="#fef3c7" />
      <rect x="136" y="218" width="9" height="5" rx="2.5" fill="#fef3c7" />
      <rect x="150" y="218" width="9" height="5" rx="2.5" fill="#fef3c7" />
      <rect x="164" y="218" width="9" height="5" rx="2.5" fill="#fef3c7" />
      <rect x="178" y="218" width="9" height="5" rx="2.5" fill="#fef3c7" />
    </g>`;

  const onboardInsideAgencyOrRetail = isRetail
    ? `
      <g data-wf-cargo class="wf-cargo-auto">
        <!-- Illuminated Cargo Bay Window with Stacked Inventory Crates -->
        <rect x="102" y="196" width="74" height="26" rx="4" fill="#130c2d" />
        <rect x="109" y="207" width="15" height="12" rx="2" fill="#ffffff" />
        <rect x="127" y="207" width="15" height="12" rx="2" fill="#6027ff" />
        <rect x="145" y="207" width="15" height="12" rx="2" fill="#eef0f4" />
        <rect x="118" y="198" width="15" height="9" rx="1.8" fill="#cfd5e2" />
        <rect x="136" y="198" width="15" height="9" rx="1.8" fill="#ffffff" />
      </g>`
    : isProperty
      ? `
        <g data-wf-cargo class="wf-cargo-auto">
          <rect x="102" y="196" width="74" height="26" rx="4" fill="#130c2d" />
          <circle cx="122" cy="206" r="4" fill="#efd8c5" /><rect x="116" y="211" width="12" height="8" rx="2.5" fill="#ffffff" />
          <circle cx="154" cy="209" r="7.5" fill="#6027ff" />
          <circle cx="152" cy="209" r="2.2" fill="none" stroke="#ffffff" stroke-width="1.3" />
          <line x1="154.5" y1="209" x2="158.5" y2="209" stroke="#ffffff" stroke-width="1.3" />
        </g>`
      : `
        <g data-wf-cargo class="wf-cargo-auto">
          <!-- Illuminated Tech Showcase Window: Desktop Computer & Server Blade -->
          <rect x="102" y="196" width="74" height="26" rx="4" fill="#130c2d" />
          <!-- Mini Desktop Computer Screen Inside Van -->
          <rect x="108" y="200" width="28" height="17" rx="2.5" fill="#ffffff" />
          <rect x="111" y="203" width="12" height="2.5" rx="1" fill="#6027ff" />
          <rect x="111" y="207.5" width="20" height="2" rx="1" fill="#9aa3b8" />
          <rect x="111" y="211.5" width="16" height="2" rx="1" fill="#130c2d" />
          <rect x="119" y="217" width="6" height="3" fill="#cfd5e2" />
          <!-- Mini Cloud Server Rack Beside Computer -->
          <rect x="144" y="200" width="24" height="19" rx="2.5" fill="#232944" stroke="#6027ff" stroke-width="1" />
          <circle cx="149" cy="205" r="1.5" fill="#6027ff" /><rect x="153" y="204" width="11" height="2" rx="1" fill="#eef0f4" />
          <circle cx="149" cy="210" r="1.5" fill="#ffffff" /><rect x="153" y="209" width="11" height="2" rx="1" fill="#cfd5e2" />
          <circle cx="149" cy="215" r="1.5" fill="#6027ff" /><rect x="153" y="214" width="11" height="2" rx="1" fill="#eef0f4" />
        </g>`;

  const st1Tag = isBlood
    ? "01 · DONOR INTAKE"
    : isHospital
      ? "01 · ER TRIAGE"
      : isFlight
        ? "01 · BOOKING DESK"
        : isCampus
          ? "01 · CAMPUS ACCESS"
          : "01 · CAPTURE";
  const st2Tag = isBlood
    ? "02 · COLD-CHAIN LAB"
    : isHospital
      ? "02 · CLINICAL EMR"
      : isFlight
        ? "02 · DISPATCH & VISA"
        : isCampus
          ? "02 · LIVE PORTAL"
          : "02 · LIVE DASHBOARD";
  const st3Tag = isBlood
    ? "03 · HOSPITAL BAY"
    : isHospital
      ? "03 · PHARMACY & CARE"
      : isFlight
        ? "03 · BOARDING GATE"
        : isCampus
          ? "03 · VERIFIED ARCHIVE"
          : "03 · VERIFIED REPORT";

  // Sleek multi-tone alloy wheel (zero cartoon black borders)
  const sleekWheel = (cx: number, cy: number) => `
    <g>
      <ellipse cx="${cx}" cy="${cy + 10.5}" rx="12" ry="3.2" fill="#000000" fill-opacity="0.55" />
      <g class="wf-wheel-spin">
        <circle cx="${cx}" cy="${cy}" r="11.5" fill="#130c2d" />
        <circle cx="${cx}" cy="${cy}" r="9" fill="#232942" />
        <circle cx="${cx}" cy="${cy}" r="6.4" fill="#eef0f4" />
        <line x1="${cx - 5.2}" y1="${cy}" x2="${cx + 5.2}" y2="${cy}" stroke="#130c2d" stroke-width="1.6" />
        <line x1="${cx}" y1="${cy - 5.2}" x2="${cx}" y2="${cy + 5.2}" stroke="#130c2d" stroke-width="1.6" />
        <circle cx="${cx}" cy="${cy}" r="2.5" fill="#6027ff" />
      </g>
    </g>`;

  // Vehicle centered around x = 165, wheels resting cleanly on asphalt lane at y = 244
  const sleekVehicleSvg = isBlood
    ? `
      <!-- Soft Under-Chassis Road Shadow -->
      <ellipse cx="165" cy="254" rx="74" ry="8" fill="#000000" fill-opacity="0.55" />
      <!-- Headlight Volumetric Beam -->
      <polygon points="232,226 308,212 308,254 232,244" fill="url(#wf-headlight)" />
      <!-- Rooftop Emergency Beacon -->
      <rect x="136" y="182" width="22" height="7" rx="3.5" fill="#6027ff" />
      <rect x="142" y="184" width="10" height="3" rx="1.5" fill="#ffffff" />
      <!-- Refrigerated Main Box (3D Roof Top + Clean White Side + Lower Skirt) -->
      <polygon points="94,191 104,185 186,185 182,191" fill="#eef0f4" />
      <rect x="94" y="191" width="90" height="49" rx="6" fill="#ffffff" />
      <rect x="94" y="226" width="90" height="9" fill="#6027ff" />
      <rect x="94" y="235" width="90" height="6" rx="2" fill="#cfd5e2" />
      <!-- Blood Drop Emblem + Onboard Cryo Window -->
      ${onboardRoofPill}
      ${onboardInsideBlood}
      <!-- Aerodynamic Cab -->
      <path d="M184 198 h26 c5 0 9 3 12 8 l10 15 v20 h-48 z" fill="#eef0f4" />
      <path d="M190 203 h19 l10 14 h-29 z" fill="#130c2d" />
      <polygon points="193,205 201,205 196,217 190,217" fill="#ffffff" fill-opacity="0.16" />
      <rect x="226" y="226" width="6" height="6" rx="2" fill="#fef3c7" />
      <rect x="94" y="224" width="4" height="8" rx="1.5" fill="#6027ff" />
      ${sleekWheel(122, 242)}
      ${sleekWheel(206, 242)}
    `
    : isHospital
      ? `
        <ellipse cx="165" cy="254" rx="74" ry="8" fill="#000000" fill-opacity="0.55" />
        <polygon points="232,226 308,212 308,254 232,244" fill="url(#wf-headlight)" />
        <rect x="136" y="182" width="24" height="7" rx="3.5" fill="#6027ff" />
        <rect x="142" y="184" width="12" height="3" rx="1.5" fill="#ffffff" />
        <polygon points="94,191 104,185 186,185 182,191" fill="#eef0f4" />
        <rect x="94" y="191" width="90" height="49" rx="6" fill="#ffffff" />
        <rect x="94" y="229" width="90" height="6" fill="#6027ff" />
        <rect x="94" y="235" width="90" height="6" rx="2" fill="#cfd5e2" />
        <!-- Medical Cross + Onboard Patient Cabin -->
        ${onboardRoofPill}
        ${onboardInsideHospital}
        <path d="M184 198 h26 c5 0 9 3 12 8 l10 15 v20 h-48 z" fill="#eef0f4" />
        <path d="M190 203 h19 l10 14 h-29 z" fill="#130c2d" />
        <polygon points="193,205 201,205 196,217 190,217" fill="#ffffff" fill-opacity="0.16" />
        <rect x="226" y="226" width="6" height="6" rx="2" fill="#fef3c7" />
        ${sleekWheel(122, 242)}
        ${sleekWheel(206, 242)}
      `
      : isFlight
        ? `
          <ellipse cx="165" cy="254" rx="78" ry="7.5" fill="#000000" fill-opacity="0.55" />
          <polygon points="234,228 312,216 312,254 234,244" fill="url(#wf-headlight)" />
          <!-- Tail Fin -->
          <polygon points="96,214 82,182 104,182 120,214" fill="#6027ff" />
          <polygon points="96,214 104,182 110,182 104,214" fill="#ffffff" fill-opacity="0.18" />
          <!-- Contoured Fuselage -->
          <path d="M90 214 h114 c16 0 28 7 32 17 h-136 c-10 0-14-6-10-17 z" fill="#ffffff" />
          <path d="M90 227 h144 c-2 3-5 4-10 4 h-124 c-6 0-9-1-10-4 z" fill="#cfd5e2" />
          <!-- Cabin Windows + Illuminated Passengers Onboard -->
          ${onboardRoofPill}
          <rect x="122" y="218" width="9" height="5" rx="2.5" fill="#130c2d" />
          <rect x="136" y="218" width="9" height="5" rx="2.5" fill="#130c2d" />
          <rect x="150" y="218" width="9" height="5" rx="2.5" fill="#130c2d" />
          <rect x="164" y="218" width="9" height="5" rx="2.5" fill="#130c2d" />
          <rect x="178" y="218" width="9" height="5" rx="2.5" fill="#130c2d" />
          ${onboardInsideFlight}
          <!-- Cockpit Visor -->
          <path d="M204 216 h16 l8 7 h-24 z" fill="#130c2d" />
          <!-- Swept Wing & Engine -->
          <polygon points="142,226 184,226 164,241 128,241" fill="#eef0f4" />
          <rect x="150" y="233" width="22" height="8" rx="4" fill="#6027ff" />
          ${sleekWheel(126, 243)}
          ${sleekWheel(206, 243)}
        `
        : isCampus
          ? `
            <!-- Soft Road Shadow -->
            <ellipse cx="165" cy="254" rx="76" ry="8" fill="#000000" fill-opacity="0.55" />
            <!-- Soft Volumetric Headlight Beam -->
            <polygon points="234,226 310,212 310,254 234,244" fill="url(#wf-headlight)" />
            <!-- Roofline 3D Bevel + AC Pod -->
            <polygon points="96,193 108,187 224,187 230,193" fill="#eef0f4" />
            <rect x="142" y="182" width="38" height="6" rx="3" fill="#cfd5e2" />
            <!-- Main Aerodynamic Electric Shuttle Body -->
            <path d="M92 200 c0-5 4-8 9-8 h122 c7 0 12 4 14 11 l3 22 c0 9-4 15-11 15 h-129 c-5 0-8-3-8-8 z" fill="#ffffff" />
            <!-- Lower Trim & Signature Brand Stripe -->
            <rect x="92" y="226" width="146" height="8" fill="#6027ff" />
            <rect x="92" y="234" width="146" height="6" rx="2" fill="#d6dbe6" />
            <!-- Panoramic Dark Glass Strip with Visible Students Seated Inside -->
            ${onboardRoofPill}
            <rect x="102" y="199" width="26" height="20" rx="4" fill="#130c2d" />
            <rect x="133" y="199" width="26" height="20" rx="4" fill="#130c2d" />
            <rect x="164" y="199" width="26" height="20" rx="4" fill="#130c2d" />
            <path d="M196 199 h25 c4 0 7 3 8 7 l3 13 h-36 z" fill="#130c2d" />
            ${onboardInsideCampus}
            <!-- Diagonal Glass Reflections -->
            <polygon points="106,199 114,199 109,219 103,219" fill="#ffffff" fill-opacity="0.16" />
            <polygon points="137,199 145,199 140,219 134,219" fill="#ffffff" fill-opacity="0.16" />
            <polygon points="168,199 176,199 171,219 165,219" fill="#ffffff" fill-opacity="0.16" />
            <polygon points="201,199 210,199 205,219 198,219" fill="#ffffff" fill-opacity="0.18" />
            <!-- Glowing LED Headlight & Tail Light -->
            <rect x="231" y="225" width="7" height="6" rx="2" fill="#fef3c7" />
            <rect x="92" y="223" width="4" height="8" rx="1.5" fill="#6027ff" />
            ${sleekWheel(122, 242)}
            ${sleekWheel(208, 242)}
          `
          : `
            <ellipse cx="165" cy="254" rx="74" ry="8" fill="#000000" fill-opacity="0.55" />
            <polygon points="232,226 308,212 308,254 232,244" fill="url(#wf-headlight)" />
            <!-- Modern Electric Cargo Box -->
            <polygon points="94,190 104,184 186,184 182,190" fill="#eef0f4" />
            <rect x="94" y="190" width="90" height="50" rx="6" fill="#ffffff" />
            <!-- Onboard Tech Computer / Inventory / Tenant Showcase Window -->
            ${onboardRoofPill}
            ${onboardInsideAgencyOrRetail}
            <rect x="94" y="227" width="90" height="7" fill="#6027ff" />
            <rect x="94" y="234" width="90" height="6" rx="2" fill="#cfd5e2" />
            <!-- Sleek Electric Cab -->
            <path d="M184 198 h26 c5 0 9 3 12 8 l10 15 v19 h-48 z" fill="#6027ff" />
            <path d="M190 203 h19 l10 14 h-29 z" fill="#eef0f4" />
            <rect x="226" y="226" width="6" height="6" rx="2" fill="#fef3c7" />
            ${sleekWheel(122, 242)}
            ${sleekWheel(206, 242)}
          `;

  return `
    <div data-wf-journey class="w-full rounded-2xl overflow-hidden border border-white/12 bg-[#0d091f] shadow-2xl select-none">
      <!-- Top Interactive Route Header -->
      <div class="flex flex-wrap items-center justify-between gap-2.5 px-4 sm:px-5 py-3 border-b border-white/10 bg-[#000000]/55 text-xs">
        <div class="inline-flex items-center gap-2.5 text-[#eef0f4]/90 font-medium min-w-0">
          <span class="w-2 h-2 rounded-full bg-[#6027ff] shrink-0"></span>
          <span data-wf-status-text class="truncate">
            Pick Up ${escHtml(cargoLabel)} (${escHtml(s1)}) &rarr; Sync (${escHtml(s2)}) &rarr; Drop Off (${escHtml(s3)})
          </span>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <button type="button" data-wf-stop="auto" class="px-3 py-1 rounded-full bg-primary text-white text-[10px] font-bold transition cursor-pointer">Auto Flow</button>
          <button type="button" data-wf-stop="0" data-wf-note="${escHtml(pickupNote)}" class="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white text-[10px] font-bold transition cursor-pointer">01 Pick Up</button>
          <button type="button" data-wf-stop="1" data-wf-note="${escHtml(parkNote)}" class="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white text-[10px] font-bold transition cursor-pointer">02 Dashboard</button>
          <button type="button" data-wf-stop="2" data-wf-note="${escHtml(dropoffNote)}" class="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white text-[10px] font-bold transition cursor-pointer">03 Drop Off</button>
        </div>
      </div>

      <!-- 3D Architectural Diorama Canvas -->
      <svg viewBox="0 0 1040 284" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto block">
        <defs>
          <linearGradient id="wf-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0d091f" />
            <stop offset="70%" stop-color="#130c2d" />
            <stop offset="100%" stop-color="#19133a" />
          </linearGradient>
          <linearGradient id="wf-asphalt" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#222740" />
            <stop offset="100%" stop-color="#131728" />
          </linearGradient>
          <linearGradient id="wf-headlight" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#fef3c7" stop-opacity="0.34" />
            <stop offset="100%" stop-color="#fef3c7" stop-opacity="0" />
          </linearGradient>
          <linearGradient id="wf-glass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#252c4a" />
            <stop offset="100%" stop-color="#130c2d" />
          </linearGradient>
        </defs>

        <!-- Architectural Sky & Distant Skyline Silhouettes -->
        <rect x="0" y="0" width="1040" height="218" fill="url(#wf-sky)" />
        <!-- Subtle Architectural Horizon Grid Lines -->
        <line x1="0" y1="158" x2="1040" y2="158" stroke="#ffffff" stroke-opacity="0.04" stroke-width="1" />
        <line x1="0" y1="188" x2="1040" y2="188" stroke="#ffffff" stroke-opacity="0.06" stroke-width="1" />

        <!-- Distant Minimalist Architectural Towers (Subtle Depth, No Strokes) -->
        <g opacity="0.45">
          <rect x="26" y="74" width="38" height="140" fill="#1d223d" />
          <polygon points="64,74 74,80 74,214 64,214" fill="#14182e" />
          <rect x="292" y="88" width="44" height="126" fill="#1a1f38" />
          <polygon points="336,88 346,94 346,214 336,214" fill="#12162b" />
          <rect x="688" y="68" width="48" height="146" fill="#1d223d" />
          <polygon points="736,68 748,75 748,214 736,214" fill="#14182e" />
          <rect x="976" y="84" width="40" height="130" fill="#1a1f38" />
        </g>

        <!-- CLOUD TELEMETRY ARCS CONNECTING ALL 3 STATIONS -->
        <path d="M 185 78 Q 352 16 520 62" stroke="#6027ff" stroke-opacity="0.45" stroke-width="1.6" stroke-dasharray="5 6" fill="none" class="wf-road-dashes" />
        <path d="M 520 62 Q 698 16 865 72" stroke="#eef0f4" stroke-opacity="0.32" stroke-width="1.6" stroke-dasharray="5 6" fill="none" class="wf-road-dashes" />

        <!-- ================================================================ -->
        <!-- STATION 01 (LEFT): 3D ARCHITECTURAL INTAKE PAVILION              -->
        <!-- ================================================================ -->
        <g data-wf-station="0" class="cursor-pointer">
          <!-- Ground Plaza Shadow -->
          <polygon points="56,216 254,216 276,204 78,204" fill="#000000" fill-opacity="0.38" />
          <!-- 3D Extruded Building Volume: Roof + Front Facade + Right Shaded Wall -->
          <polygon points="62,102 82,91 258,91 238,102" fill="#eef0f4" />
          <rect x="62" y="102" width="176" height="114" rx="2" fill="#ffffff" />
          <polygon points="238,102 258,91 258,203 238,216" fill="#cfd5e2" />
          <!-- Top Architectural Cornice Trim -->
          <rect x="58" y="96" width="184" height="8" rx="1.5" fill="#130c2d" />
          <polygon points="242,96 262,85 262,93 242,104" fill="#232944" />
          <!-- Upper Glass Curtain Windows with Sheen -->
          <rect x="76" y="116" width="32" height="24" rx="2" fill="url(#wf-glass)" />
          <rect x="116" y="116" width="32" height="24" rx="2" fill="url(#wf-glass)" />
          <rect x="156" y="116" width="32" height="24" rx="2" fill="url(#wf-glass)" />
          <rect x="196" y="116" width="28" height="24" rx="2" fill="#6027ff" fill-opacity="0.16" />
          <rect x="200" y="121" width="18" height="3" rx="1.5" fill="#6027ff" />
          <rect x="200" y="128" width="12" height="3" rx="1.5" fill="#130c2d" fill-opacity="0.5" />
          <!-- Warm Illuminated Reception Entrance Vestibule -->
          <rect x="76" y="152" width="84" height="64" rx="2" fill="#130c2d" />
          <rect x="82" y="158" width="72" height="58" fill="#1d233d" />
          <!-- Warm Desk Lamp Glow Inside Lobby -->
          <ellipse cx="118" cy="186" rx="26" ry="18" fill="#fef3c7" fill-opacity="0.16" class="iso-lamp-glow" />
          <rect x="96" y="194" width="44" height="22" rx="1.5" fill="#eef0f4" />
          <rect x="112" y="182" width="14" height="10" rx="1.5" fill="#6027ff" />
          <!-- Architectural Canopy Over Lobby -->
          <rect x="72" y="148" width="94" height="6" rx="1.5" fill="#6027ff" />
          <!-- Right Service Bay Panel -->
          <rect x="172" y="156" width="52" height="60" rx="2" fill="#eef0f4" />
          <line x1="176" y1="170" x2="220" y2="170" stroke="#cfd5e2" stroke-width="1.5" />
          <line x1="176" y1="184" x2="220" y2="184" stroke="#cfd5e2" stroke-width="1.5" />
          <line x1="176" y1="198" x2="220" y2="198" stroke="#cfd5e2" stroke-width="1.5" />
          <!-- Floating Crisp 3D Verified Record Badge -->
          <g class="iso-bob">
            <rect x="220" y="64" width="48" height="58" rx="7" fill="#ffffff" />
            <rect x="229" y="76" width="28" height="3.5" rx="1.5" fill="#130c2d" />
            <rect x="229" y="85" width="22" height="3" rx="1.5" fill="#9aa3b8" />
            <rect x="229" y="93" width="18" height="3" rx="1.5" fill="#cfd5e2" />
            <circle cx="264" cy="114" r="11" fill="#6027ff" stroke="#ffffff" stroke-width="2" />
            <path d="M259.5 114 l3 3 l6-6.5" stroke="#ffffff" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
          </g>
          <!-- Station 01 Status Pill & Live Beacon -->
          <rect x="66" y="34" width="166" height="24" rx="12" fill="#130c2d" stroke="#ffffff" stroke-opacity="0.22" stroke-width="1" />
          <circle cx="80" cy="46" r="4" fill="#6027ff" class="wf-beacon-1" />
          <text x="154" y="49.5" text-anchor="middle" font-size="9.5" font-weight="700" letter-spacing="0.06em" fill="#eef0f4" font-family="system-ui, sans-serif">${st1Tag}</text>
        </g>

        <!-- ================================================================ -->
        <!-- STATION 02 (CENTER): 3D ELEVATED COMMAND DASHBOARD PAVILION      -->
        <!-- ================================================================ -->
        <g data-wf-station="1" class="cursor-pointer">
          <!-- Structural Support Pillars + Drive-Through Shadow -->
          <polygon points="402,216 634,216 652,204 420,204" fill="#000000" fill-opacity="0.4" />
          <rect x="424" y="170" width="16" height="46" fill="#2b3352" />
          <polygon points="440,170 448,165 448,211 440,216" fill="#1b213a" />
          <rect x="598" y="170" width="16" height="46" fill="#2b3352" />
          <polygon points="614,170 622,165 622,211 614,216" fill="#1b213a" />
          <!-- Recessed Glass Lobby Between Pillars -->
          <rect x="448" y="174" width="150" height="42" fill="#141930" />
          <ellipse cx="523" cy="196" rx="46" ry="16" fill="#6027ff" fill-opacity="0.16" />
          <!-- 3D Elevated Command Screen Casing -->
          <polygon points="404,80 422,70 652,70 634,80" fill="#2f3759" />
          <rect x="404" y="80" width="230" height="92" rx="8" fill="#1c223c" stroke="#ffffff" stroke-opacity="0.18" stroke-width="1" />
          <polygon points="634,82 652,72 652,161 634,171" fill="#14182e" />
          <!-- Crisp High-Contrast Live White Dashboard Display -->
          <rect x="416" y="90" width="206" height="72" rx="6" fill="#ffffff" />
          <!-- Mini App Header Bar -->
          <rect x="416" y="90" width="206" height="14" rx="6" fill="#eef0f4" />
          <circle cx="426" cy="97" r="2.2" fill="#9aa3b8" />
          <circle cx="433" cy="97" r="2.2" fill="#9aa3b8" />
          <circle cx="440" cy="97" r="2.2" fill="#6027ff" />
          <rect x="452" y="95" width="52" height="4" rx="2" fill="#130c2d" fill-opacity="0.25" />
          <rect x="582" y="94" width="30" height="6" rx="3" fill="#6027ff" />
          <!-- Mini KPI Left Cards -->
          <rect x="424" y="110" width="52" height="20" rx="4" fill="#eef0f4" />
          <rect x="430" y="115" width="24" height="3.5" rx="1.5" fill="#130c2d" />
          <rect x="430" y="122" width="36" height="3" rx="1.5" fill="#6027ff" />
          <rect x="424" y="135" width="52" height="20" rx="4" fill="#eef0f4" />
          <rect x="430" y="140" width="28" height="3.5" rx="1.5" fill="#130c2d" />
          <rect x="430" y="147" width="20" height="3" rx="1.5" fill="#9aa3b8" />
          <!-- Live Animated 3D-Styled Chart Bars -->
          <rect x="488" y="136" width="14" height="19" rx="3" fill="#d6dbe6" class="dash-bar-wave" />
          <rect x="508" y="126" width="14" height="29" rx="3" fill="#9aa3b8" class="dash-bar-wave" style="animation-delay:0.18s" />
          <rect x="528" y="118" width="14" height="37" rx="3" fill="#2b3352" class="dash-bar-wave" style="animation-delay:0.36s" />
          <rect x="548" y="124" width="14" height="31" rx="3" fill="#130c2d" class="dash-bar-wave" style="animation-delay:0.54s" />
          <rect x="568" y="110" width="14" height="45" rx="3" fill="#6027ff" class="dash-bar-wave" style="animation-delay:0.72s" />
          <!-- Verified Telemetry Check -->
          <circle cx="603" cy="122" r="10" fill="#6027ff" />
          <path d="M599 122 l3 3 l5.5-6" stroke="#ffffff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
          <!-- Station 02 Highlight Pill & Live Beacon -->
          <rect x="430" y="34" width="180" height="24" rx="12" fill="#6027ff" />
          <circle cx="445" cy="46" r="4" fill="#ffffff" class="wf-beacon-2" />
          <text x="526" y="49.5" text-anchor="middle" font-size="9.5" font-weight="700" letter-spacing="0.06em" fill="#ffffff" font-family="system-ui, sans-serif">${st2Tag}</text>
        </g>

        <!-- ================================================================ -->
        <!-- STATION 03 (RIGHT): 3D VERIFIED REPORT & OPERATIONS HEADQUARTERS -->
        <!-- ================================================================ -->
        <g data-wf-station="2" class="cursor-pointer">
          <!-- Ground Plaza Shadow -->
          <polygon points="768,216 970,216 992,203 790,203" fill="#000000" fill-opacity="0.4" />
          <!-- Upper Penthouse Stepped Volume -->
          <polygon points="810,74 826,64 958,64 942,74" fill="#6027ff" />
          <rect x="810" y="74" width="132" height="26" fill="#130c2d" />
          <polygon points="942,74 958,64 958,90 942,100" fill="#232944" />
          <!-- Rooftop Signal Mast & Beacon -->
          <line x1="876" y1="64" x2="876" y2="44" stroke="#eef0f4" stroke-opacity="0.6" stroke-width="2" />
          <circle cx="876" cy="42" r="5" fill="#6027ff" stroke="#ffffff" stroke-width="2" class="wf-beacon-3" />
          <!-- Main 3D Architectural Tower Body -->
          <polygon points="774,100 792,90 982,90 964,100" fill="#eef0f4" />
          <rect x="774" y="100" width="190" height="116" rx="2" fill="#ffffff" />
          <polygon points="964,100 982,90 982,204 964,216" fill="#cfd5e2" />
          <!-- Accent Brand Ribbon Below Roof -->
          <rect x="774" y="100" width="190" height="5" fill="#6027ff" />
          <!-- Upper Executive Windows (Warm Lit Interior) -->
          <rect x="788" y="114" width="34" height="18" rx="2" fill="url(#wf-glass)" />
          <rect x="830" y="114" width="34" height="18" rx="2" fill="url(#wf-glass)" />
          <rect x="872" y="114" width="34" height="18" rx="2" fill="url(#wf-glass)" />
          <rect x="914" y="114" width="36" height="18" rx="2" fill="url(#wf-glass)" />
          <rect x="834" y="124" width="24" height="6" rx="1" fill="#fef3c7" fill-opacity="0.45" class="iso-lamp-glow" />
          <rect x="918" y="124" width="26" height="6" rx="1" fill="#fef3c7" fill-opacity="0.45" class="iso-lamp-glow" />
          <!-- Illuminated Dispatch & Verified Report Vault Bay -->
          <rect x="788" y="142" width="162" height="74" rx="4" fill="#130c2d" />
          <!-- Stacked 3D Isometric Verified Cubes Inside Vault -->
          <g>
            <!-- Cube 1 (bottom-left) -->
            <polygon points="866,184 880,177 894,184 880,191" fill="#ffffff" />
            <polygon points="866,184 880,191 880,210 866,203" fill="#eef0f4" />
            <polygon points="894,184 880,191 880,210 894,203" fill="#cfd5e2" />
            <!-- Cube 2 (bottom-right, Brand Accent) -->
            <polygon points="898,184 912,177 926,184 912,191" fill="#7c4dff" />
            <polygon points="898,184 912,191 912,210 898,203" fill="#6027ff" />
            <polygon points="926,184 912,191 912,210 926,203" fill="#4216bd" />
            <!-- Cube 3 (top stacked) -->
            <polygon points="882,163 896,156 910,163 896,170" fill="#ffffff" />
            <polygon points="882,163 896,170 896,187 882,180" fill="#eef0f4" />
            <polygon points="910,163 896,170 896,187 910,180" fill="#cfd5e2" />
          </g>
          <!-- Verified Audit Seal -->
          <g class="iso-bob">
            <circle cx="826" cy="178" r="18" fill="#6027ff" stroke="#ffffff" stroke-width="2.2" />
            <path d="M818.5 178 l5.2 5.2 l10.8-11" stroke="#ffffff" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round" />
          </g>
          <!-- Station 03 Status Pill -->
          <rect x="782" y="18" width="186" height="22" rx="11" fill="#130c2d" stroke="#ffffff" stroke-opacity="0.22" stroke-width="1" />
          <text x="875" y="32.5" text-anchor="middle" font-size="9.5" font-weight="700" letter-spacing="0.06em" fill="#eef0f4" font-family="system-ui, sans-serif">${st3Tag}</text>
        </g>

        <!-- ================================================================ -->
        <!-- ELEVATED 3D SIDEWALK CURB & SMART ASPHALT CORRIDOR               -->
        <!-- ================================================================ -->
        <!-- Sidewalk Top & Curb Depth -->
        <rect x="0" y="214" width="1040" height="6" fill="#cfd5e2" fill-opacity="0.85" />
        <rect x="0" y="220" width="1040" height="4" fill="#3a4263" />
        <!-- Smooth Asphalt Highway -->
        <rect x="0" y="224" width="1040" height="48" fill="url(#wf-asphalt)" />
        <rect x="0" y="272" width="1040" height="12" fill="#0b081a" />
        <!-- Animated Center Highway Lane Dashes -->
        <line x1="12" y1="248" x2="1028" y2="248" stroke="#eef0f4" stroke-opacity="0.38" stroke-width="2.2" stroke-dasharray="16 14" class="wf-road-dashes" />

        <!-- 3 Crisp Illuminated Docking Bays (Centers: 165, 520, 875 -> Offsets: 0, +355, +710) -->
        <rect x="86" y="232" width="158" height="32" rx="6" fill="#ffffff" fill-opacity="0.06" stroke="#eef0f4" stroke-opacity="0.45" stroke-width="1.2" stroke-dasharray="6 4" />
        <rect x="441" y="232" width="158" height="32" rx="6" fill="#6027ff" fill-opacity="0.22" stroke="#6027ff" stroke-opacity="0.9" stroke-width="1.4" stroke-dasharray="6 4" />
        <rect x="796" y="232" width="158" height="32" rx="6" fill="#ffffff" fill-opacity="0.06" stroke="#eef0f4" stroke-opacity="0.45" stroke-width="1.2" stroke-dasharray="6 4" />

        <!-- STAGE 02 VERTICAL TELEMETRY SYNC BEAM (Vehicle <-> Dashboard Screen) -->
        <g data-wf-scan class="wf-dash-scan-auto">
          <line x1="520" y1="162" x2="520" y2="210" stroke="#6027ff" stroke-width="2.4" stroke-dasharray="4 4" class="wf-road-dashes" />
          <circle cx="520" cy="184" r="4" fill="#6027ff" stroke="#ffffff" stroke-width="1.4" />
        </g>

        <!-- STAGE 01 PICK-UP ACTOR (Boards Vehicle at Bay 01) -->
        <g data-wf-pickup class="wf-pickup-auto">
          ${drawDomainActor(52, 194, false)}
        </g>

        <!-- STAGE 03 DROP-OFF ACTOR (Arrives Safely at Station 03 Final Stage!) -->
        <g data-wf-dropoff class="wf-dropoff-auto">
          ${drawDomainActor(954, 194, true)}
        </g>

        <!-- Forward-Moving Sleek 3D Vehicle Carrying Visible Payload -->
        <g data-wf-truck class="wf-truck-auto">
          ${sleekVehicleSvg}
        </g>
      </svg>

      <!-- Crisp Responsive Route Progress Footer (Zero Truncation!) -->
      <div class="grid sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/10 border-t border-white/10 bg-[#000000]/50">
        <button type="button" data-wf-stop="0" data-wf-note="${escHtml(pickupNote)}" class="px-4 py-3 text-left hover:bg-white/[0.04] transition cursor-pointer flex items-center gap-3">
          <span class="w-6 h-6 rounded-lg bg-[#6027ff] text-white text-[10px] font-bold flex items-center justify-center shrink-0">01</span>
          <div class="min-w-0">
            <div class="text-[10px] font-semibold uppercase tracking-wider text-[#eef0f4]/55">Pick Up · ${escHtml(cargoLabel)}</div>
            <div class="text-xs font-bold text-white truncate">${escHtml(s1)}</div>
          </div>
        </button>
        <button type="button" data-wf-stop="1" data-wf-note="${escHtml(parkNote)}" class="px-4 py-3 text-left hover:bg-white/[0.04] transition cursor-pointer flex items-center gap-3">
          <span class="w-6 h-6 rounded-lg bg-white/15 text-white text-[10px] font-bold flex items-center justify-center shrink-0">02</span>
          <div class="min-w-0">
            <div class="text-[10px] font-semibold uppercase tracking-wider text-[#eef0f4]/55">Live Dashboard Sync</div>
            <div class="text-xs font-bold text-white truncate">${escHtml(s2)}</div>
          </div>
        </button>
        <button type="button" data-wf-stop="2" data-wf-note="${escHtml(dropoffNote)}" class="px-4 py-3 text-left hover:bg-white/[0.04] transition cursor-pointer flex items-center gap-3">
          <span class="w-6 h-6 rounded-lg bg-white/15 text-white text-[10px] font-bold flex items-center justify-center shrink-0">03</span>
          <div class="min-w-0">
            <div class="text-[10px] font-semibold uppercase tracking-wider text-[#eef0f4]/55">Drop Off · ${escHtml(cargoLabel)}</div>
            <div class="text-xs font-bold text-white truncate">${escHtml(s3)}</div>
          </div>
        </button>
      </div>
    </div>`;
}

/**
 * Section 7: 6 System Feature Cards ("What your team can manage") — Clean Studio 3D Isometric Icons
 */
export function renderTeamFeature3DIconHtml(icon: string): string {
  if (icon === "users") {
    return `
      <svg viewBox="0 0 180 124" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-40 h-28 mx-auto drop-shadow-[0_10px_16px_rgba(19,12,45,0.1)]" aria-hidden="true">
        <ellipse cx="90" cy="100" rx="58" ry="16" fill="#130c2d" fill-opacity="0.06" />
        <g class="iso-float-1">
          <polygon points="72,30 112,12 112,78 72,96" fill="#130c2d" />
          <polygon points="78,34 114,18 114,76 78,92" fill="#ffffff" stroke="#130c2d" stroke-width="1.8" />
          <circle cx="96" cy="48" r="7" fill="#6027ff" />
          <path d="M86 68 c2-7 18-7 20 0" fill="#130c2d" />
          <polygon points="48,34 74,47 74,67 48,54" fill="#6027ff" class="iso-bob" />
          <polygon points="104,72 134,58 134,82 104,96" fill="#eef0f4" stroke="#130c2d" stroke-width="1.6" />
          <polyline points="104,72 119,82 134,58" stroke="#130c2d" stroke-width="1.6" fill="none" />
        </g>
      </svg>`;
  }

  if (icon === "document") {
    return `
      <svg viewBox="0 0 180 124" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-40 h-28 mx-auto drop-shadow-[0_10px_16px_rgba(19,12,45,0.1)]" aria-hidden="true">
        <ellipse cx="90" cy="100" rx="58" ry="16" fill="#130c2d" fill-opacity="0.06" />
        <g class="iso-float-2">
          <polygon points="64,20 112,46 112,100 64,74" fill="#ffffff" stroke="#130c2d" stroke-width="1.8" />
          <line x1="74" y1="42" x2="100" y2="56" stroke="#130c2d" stroke-width="3.2" stroke-linecap="round" />
          <line x1="74" y1="54" x2="96" y2="66" stroke="#9aa1b3" stroke-width="2.8" stroke-linecap="round" />
          <line x1="74" y1="66" x2="92" y2="76" stroke="#cfd4df" stroke-width="2.8" stroke-linecap="round" />
          <g class="iso-brush" style="transform-origin:108px 72px">
            <line x1="126" y1="30" x2="102" y2="76" stroke="#6027ff" stroke-width="7.5" stroke-linecap="round" />
            <circle cx="126" cy="30" r="3.8" fill="#130c2d" />
          </g>
          <polygon points="106,82 132,68 138,78 112,92" fill="#130c2d" />
        </g>
      </svg>`;
  }

  if (icon === "calendar") {
    return `
      <svg viewBox="0 0 180 124" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-40 h-28 mx-auto drop-shadow-[0_10px_16px_rgba(19,12,45,0.1)]" aria-hidden="true">
        <ellipse cx="90" cy="100" rx="58" ry="16" fill="#130c2d" fill-opacity="0.06" />
        <g class="iso-float-3">
          <polygon points="56,42 122,16 122,74 56,100" fill="#ffffff" stroke="#130c2d" stroke-width="1.8" />
          <polygon points="56,42 122,16 122,30 56,56" fill="#130c2d" />
          <line x1="66" y1="62" x2="110" y2="44" stroke="#9aa1b3" stroke-width="3.6" stroke-linecap="round" />
          <line x1="66" y1="74" x2="98" y2="61" stroke="#cfd4df" stroke-width="3.6" stroke-linecap="round" />
          <g class="iso-bob">
            <circle cx="120" cy="76" r="14" fill="#6027ff" stroke="#ffffff" stroke-width="2.5" />
            <path d="M114 76 l4 4 l8-8" stroke="#ffffff" stroke-width="2.5" fill="none" stroke-linecap="round" />
          </g>
        </g>
      </svg>`;
  }

  if (icon === "credit") {
    return `
      <svg viewBox="0 0 180 124" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-40 h-28 mx-auto drop-shadow-[0_10px_16px_rgba(19,12,45,0.1)]" aria-hidden="true">
        <ellipse cx="90" cy="100" rx="58" ry="16" fill="#130c2d" fill-opacity="0.06" />
        <g class="iso-float-1">
          <polygon points="90,26 126,12 126,64 90,78" fill="#ffffff" stroke="#cfd4df" stroke-width="1.6" />
          <polygon points="50,48 102,76 102,104 50,76" fill="#130c2d" stroke="#000000" stroke-width="1.4" />
          <polygon points="50,58 102,86 102,92 50,64" fill="#6027ff" />
          <g class="iso-bob">
            <ellipse cx="124" cy="86" rx="14" ry="7" fill="#9aa1b3" />
            <ellipse cx="124" cy="79" rx="14" ry="7" fill="#eef0f4" />
            <ellipse cx="124" cy="72" rx="14" ry="7" fill="#6027ff" />
          </g>
        </g>
      </svg>`;
  }

  if (icon === "calculator") {
    return `
      <svg viewBox="0 0 180 124" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-40 h-28 mx-auto drop-shadow-[0_10px_16px_rgba(19,12,45,0.1)]" aria-hidden="true">
        <ellipse cx="90" cy="100" rx="58" ry="16" fill="#130c2d" fill-opacity="0.06" />
        <g class="iso-float-2">
          <polygon points="44,72 92,48 136,72 88,96" fill="#ffffff" stroke="#130c2d" stroke-width="1.6" />
          <polygon points="74,34 110,16 110,74 74,92" fill="#130c2d" stroke="#000000" stroke-width="1.4" />
          <polygon points="80,40 104,28 104,42 80,54" fill="#eef0f4" />
          <rect x="82" y="58" width="6" height="6" fill="#eef0f4" />
          <rect x="92" y="54" width="6" height="6" fill="#9aa1b3" />
          <rect x="82" y="68" width="6" height="6" fill="#6027ff" />
          <rect x="92" y="64" width="6" height="6" fill="#eef0f4" />
          <ellipse cx="122" cy="82" rx="13" ry="6.5" fill="#6027ff" class="iso-bob" />
        </g>
      </svg>`;
  }

  return `
    <svg viewBox="0 0 180 124" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-40 h-28 mx-auto drop-shadow-[0_10px_16px_rgba(19,12,45,0.1)]" aria-hidden="true">
      <ellipse cx="90" cy="100" rx="58" ry="16" fill="#130c2d" fill-opacity="0.06" />
      <g class="iso-float-3">
        <polygon points="56,28 104,54 104,96 56,70" fill="#ffffff" stroke="#130c2d" stroke-width="1.6" />
        <circle cx="78" cy="58" r="12" fill="#eef0f4" />
        <path d="M78 58 L78 46 A12 12 0 0 1 89 63 Z" fill="#6027ff" />
        <rect x="94" y="68" width="12" height="26" rx="2" fill="#cfd4df" class="dash-bar-wave" />
        <rect x="110" y="56" width="12" height="38" rx="2" fill="#130c2d" class="dash-bar-wave" style="animation-delay:0.25s" />
        <rect x="126" y="42" width="12" height="52" rx="2" fill="#6027ff" class="dash-bar-wave" style="animation-delay:0.5s" />
      </g>
    </svg>`;
}

/**
 * Section 9: Bottom Deep-Midnight CTA — 3 Floating Layered 3D Cards + Crisp Orbiting Comet Ring
 */
export function renderBottomCtaOrbit3DHtml(): string {
  return `
    <div class="w-full max-w-[340px] mx-auto select-none" aria-hidden="true">
      <svg viewBox="0 0 340 240" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto drop-shadow-[0_20px_32px_rgba(0,0,0,0.4)]">
        <defs>
          <path id="ctaOrbitPath" d="M 48 134 A 130 56 -12 1 1 292 106 A 130 56 -12 1 1 48 134" />
        </defs>

        <!-- Back Card: Cloud (Matte Slate) -->
        <g class="iso-float-3">
          <rect x="74" y="34" width="108" height="92" rx="20" fill="#232838" stroke="#ffffff" stroke-opacity="0.16" stroke-width="1.5" />
          <path d="M96 78 h28 a8 8 0 0 0 1-16 a11 11 0 0 0-21-2 a8 8 0 0 0-8 18 z" fill="#ffffff" />
        </g>

        <!-- Middle Card: Software </> (Crisp #eef0f4 Silver) -->
        <g class="iso-float-2">
          <rect x="116" y="72" width="114" height="98" rx="20" fill="#eef0f4" stroke="#ffffff" stroke-width="1.5" />
          <text x="136" y="114" font-size="24" font-weight="800" fill="#130c2d" font-family="monospace">&lt;/&gt;</text>
          <rect x="136" y="132" width="54" height="6" rx="3" fill="#9aa1b3" />
        </g>

        <!-- Front Brand Accent Card: #6027ff -->
        <g class="iso-float-1">
          <rect x="156" y="106" width="118" height="102" rx="22" fill="#6027ff" stroke="#ffffff" stroke-opacity="0.25" stroke-width="1.5" />
          <path d="M190 134 c0 12 4 16 16 16 c-12 0-16 4-16 16 c0-12-4-16-16-16 c12 0 16-4 16-16 z" fill="#ffffff" />
          <rect x="218" y="144" width="34" height="6" rx="3" fill="#ffffff" fill-opacity="0.8" />
          <rect x="218" y="158" width="24" height="6" rx="3" fill="#ffffff" fill-opacity="0.45" />
        </g>

        <!-- Orbiting Ring & Crisp Animated Comet -->
        <use href="#ctaOrbitPath" stroke="#eef0f4" stroke-opacity="0.38" stroke-width="1.8" fill="none" />
        <g>
          <circle r="5" fill="#ffffff" stroke="#6027ff" stroke-width="2">
            <animateMotion dur="7s" repeatCount="indefinite" rotate="auto">
              <mpath href="#ctaOrbitPath" />
            </animateMotion>
          </circle>
        </g>
      </svg>
    </div>`;
}
