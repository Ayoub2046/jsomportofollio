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
 * Section 6: Interactive 3-Stop Forward-Moving Highway Workflow Banner
 * Vehicle starts at Registration Bay -> drives forward & parks next to Dashboard -> drives forward & arrives at Verified Report Hub!
 */
export function renderWorkflowSkylineBannerHtml(
  steps?: Array<{ title: string; description?: string }>,
  theme: ResolvedScene3DTheme = "enterprise_hq"
): string {
  const s1 = (steps?.[0]?.title || "Registration").trim();
  const s2 = (steps?.[1]?.title || "Live Dashboard").trim();
  const s3 = (steps?.[2]?.title || "Verified Report").trim();
  const short1 = s1.length > 18 ? `${s1.slice(0, 17).trim()}…` : s1;
  const short2 = s2.length > 18 ? `${s2.slice(0, 17).trim()}…` : s2;
  const short3 = s3.length > 18 ? `${s3.slice(0, 17).trim()}…` : s3;

  const isCampus =
    theme === "school_erp" ||
    theme === "ict_academy" ||
    theme === "campus_library" ||
    theme === "contributions_fintech";
  const isHospital = theme === "hospital_clinic";
  const isBlood = theme === "blood_donation";
  const isFlight = theme === "flight_travel_agency";

  const st1Badge = isBlood
    ? "01 Start • Donor Center"
    : isHospital
      ? "01 Start • ER Triage"
      : isFlight
        ? "01 Start • Travel Desk"
        : "01 Start • Register";
  const st2Badge = isBlood
    ? "02 Park • Blood Bank Lab"
    : isHospital
      ? "02 Park • Clinical EMR"
      : isFlight
        ? "02 Park • Flight & Visa"
        : "02 Park • Dashboard";
  const st3Badge = isBlood
    ? "03 End • Hospital Bay"
    : isHospital
      ? "03 End • Pharmacy & Care"
      : isFlight
        ? "03 End • Boarding Gate"
        : "03 End • Verified Report";

  const hwVehicleSvg = isBlood
    ? `
      <rect x="126" y="114" width="24" height="10" rx="4" fill="#6027ff" stroke="#000000" stroke-width="1.8" />
      <rect x="82" y="124" width="96" height="66" rx="8" fill="#ffffff" stroke="#000000" stroke-width="2.2" />
      <rect x="82" y="172" width="96" height="11" fill="#6027ff" />
      <path d="M130,133 C140,145 140,162 130,162 C120,162 120,145 130,133 Z" fill="#6027ff" />
      <rect x="128" y="146" width="4" height="10" rx="1" fill="#ffffff" />
      <rect x="125" y="149" width="10" height="4" rx="1" fill="#ffffff" />
      <path d="M178 138 h28 l18 20 v32 h-46 z" fill="#eef0f4" stroke="#000000" stroke-width="2.2" stroke-linejoin="round" />
      <polygon points="184,146 202,146 214,160 184,160" fill="#130c2d" />
    `
    : isHospital
      ? `
        <rect x="126" y="114" width="24" height="10" rx="4" fill="#6027ff" stroke="#000000" stroke-width="1.8" />
        <rect x="82" y="124" width="96" height="66" rx="8" fill="#ffffff" stroke="#000000" stroke-width="2.2" />
        <rect x="82" y="176" width="96" height="8" fill="#6027ff" />
        <rect x="124" y="134" width="12" height="32" rx="2" fill="#6027ff" />
        <rect x="114" y="144" width="32" height="12" rx="2" fill="#6027ff" />
        <path d="M178 138 h28 l18 20 v32 h-46 z" fill="#eef0f4" stroke="#000000" stroke-width="2.2" stroke-linejoin="round" />
        <polygon points="184,146 202,146 214,160 184,160" fill="#130c2d" />
      `
      : isFlight
        ? `
          <path d="M74 156 h118 c18 0 32 8 36 18 h-142 c-10 0-14-7-12-18 z" fill="#ffffff" stroke="#000000" stroke-width="2.2" stroke-linejoin="round" />
          <polygon points="82,156 66,118 90,118 108,156" fill="#6027ff" stroke="#000000" stroke-width="2" stroke-linejoin="round" />
          <rect x="114" y="161" width="10" height="6" rx="2" fill="#130c2d" />
          <rect x="130" y="161" width="10" height="6" rx="2" fill="#130c2d" />
          <rect x="146" y="161" width="10" height="6" rx="2" fill="#130c2d" />
          <rect x="162" y="161" width="10" height="6" rx="2" fill="#130c2d" />
          <path d="M192 158 h18 l10 9 h-28 z" fill="#130c2d" />
          <polygon points="130,170 176,170 154,186 116,186" fill="#eef0f4" stroke="#000000" stroke-width="1.8" stroke-linejoin="round" />
          <rect x="140" y="177" width="24" height="9" rx="4" fill="#6027ff" />
        `
        : isCampus
          ? `
            <rect x="82" y="128" width="142" height="62" rx="12" fill="#ffffff" stroke="#000000" stroke-width="2.2" />
            <rect x="82" y="168" width="142" height="14" fill="#6027ff" />
            <rect x="92" y="138" width="24" height="22" rx="4" fill="#eef0f4" stroke="#130c2d" stroke-width="1.6" />
            <rect x="122" y="138" width="24" height="22" rx="4" fill="#eef0f4" stroke="#130c2d" stroke-width="1.6" />
            <rect x="152" y="138" width="24" height="22" rx="4" fill="#eef0f4" stroke="#130c2d" stroke-width="1.6" />
            <rect x="182" y="138" width="32" height="26" rx="5" fill="#130c2d" stroke="#000000" stroke-width="1.6" />
          `
          : `
            <rect x="82" y="118" width="94" height="72" rx="7" fill="#ffffff" stroke="#000000" stroke-width="2.2" />
            <rect x="110" y="131" width="38" height="44" rx="4" fill="#eef0f4" stroke="#130c2d" stroke-width="1.6" />
            <line x1="118" y1="144" x2="140" y2="144" stroke="#130c2d" stroke-width="2.6" />
            <line x1="118" y1="154" x2="136" y2="154" stroke="#6027ff" stroke-width="2.2" />
            <line x1="118" y1="164" x2="132" y2="164" stroke="#9aa1b3" stroke-width="2.2" />
            <path d="M176 136 h30 l18 22 v32 h-48 z" fill="#6027ff" stroke="#000000" stroke-width="2.2" stroke-linejoin="round" />
            <polygon points="184,144 202,144 214,158 184,158" fill="#ffffff" stroke="#000000" stroke-width="1.6" />
          `;

  const truckWheel = (cx: number, cy: number) => `
    <g class="wf-wheel-spin">
      <circle cx="${cx}" cy="${cy}" r="14.5" fill="#000000" stroke="#9aa1b3" stroke-width="2.2" />
      <line x1="${cx - 8}" y1="${cy}" x2="${cx + 8}" y2="${cy}" stroke="#eef0f4" stroke-width="2.2" />
      <line x1="${cx}" y1="${cy - 8}" x2="${cx}" y2="${cy + 8}" stroke="#eef0f4" stroke-width="2.2" />
      <circle cx="${cx}" cy="${cy}" r="4" fill="#ffffff" />
    </g>`;

  return `
    <div data-wf-journey class="w-full rounded-2xl overflow-hidden border border-white/12 bg-[#0d0a1c] shadow-xl select-none">
      <!-- Top Clean Route Control Bar -->
      <div class="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-white/10 bg-[#000000]/60 text-[11px]">
        <div class="inline-flex items-center gap-2 text-[#eef0f4]/85 font-medium min-w-0">
          <span class="w-2 h-2 rounded-full bg-[#6027ff] shrink-0"></span>
          <span data-wf-status-text class="truncate">
            Route: Starts at ${escHtml(short1)} &rarr; Parks at Dashboard (${escHtml(short2)}) &rarr; Ends at ${escHtml(short3)}
          </span>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <button type="button" data-wf-stop="auto" class="px-2.5 py-1 rounded-full bg-primary text-white text-[10px] font-bold transition cursor-pointer">Auto Drive</button>
          <button type="button" data-wf-stop="0" data-wf-note="01 Start Bay: Vehicle begins at ${escHtml(s1)} and loads the verified record." class="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white text-[10px] font-bold transition cursor-pointer">P1 Start</button>
          <button type="button" data-wf-stop="1" data-wf-note="02 Dashboard Park: Vehicle parks next to the Dashboard for ${escHtml(s2)}." class="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white text-[10px] font-bold transition cursor-pointer">P2 Dashboard</button>
          <button type="button" data-wf-stop="2" data-wf-note="03 Report Hub: Vehicle arrives at final bay to publish ${escHtml(s3)} ✓" class="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white text-[10px] font-bold transition cursor-pointer">P3 Report</button>
        </div>
      </div>

      <svg viewBox="0 0 960 250" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-auto">
        <!-- Architectural Minimal City Skyline Backdrop (Clean Dark Slate) -->
        <rect x="0" y="96" width="960" height="90" fill="#130c2d" />
        <rect x="24" y="64" width="56" height="122" fill="#1d2130" />
        <rect x="244" y="78" width="54" height="108" fill="#181c29" />
        <rect x="546" y="62" width="58" height="124" fill="#1d2130" />
        <rect x="892" y="70" width="50" height="116" fill="#181c29" />

        <!-- STATION 01 (START — LEFT): Registration / Intake Building -->
        <g data-wf-station="0" class="cursor-pointer">
          <rect x="34" y="84" width="166" height="102" rx="5" fill="#ffffff" stroke="#000000" stroke-width="2" />
          <rect x="26" y="74" width="182" height="14" rx="3" fill="#2b3040" stroke="#000000" stroke-width="1.8" />
          <circle cx="117" cy="56" r="6" fill="#6027ff" stroke="#ffffff" stroke-width="2" class="wf-beacon-1" />
          <rect x="38" y="24" width="158" height="22" rx="11" fill="#130c2d" stroke="#ffffff" stroke-opacity="0.22" stroke-width="1.2" />
          <text x="117" y="38.5" text-anchor="middle" font-size="9.5" font-weight="700" fill="#eef0f4" font-family="system-ui, sans-serif">${st1Badge}</text>
          <!-- Building Windows & Door -->
          <rect x="48" y="98" width="26" height="22" rx="2" fill="#eef0f4" stroke="#130c2d" stroke-width="1.6" />
          <rect x="82" y="98" width="26" height="22" rx="2" fill="#eef0f4" stroke="#130c2d" stroke-width="1.6" />
          <rect x="116" y="98" width="26" height="22" rx="2" fill="#eef0f4" stroke="#130c2d" stroke-width="1.6" />
          <rect x="150" y="98" width="34" height="22" rx="2" fill="#cfd4df" stroke="#130c2d" stroke-width="1.6" />
          <rect x="118" y="140" width="44" height="46" fill="#130c2d" stroke="#000000" stroke-width="1.8" />
          <rect x="48" y="146" width="52" height="40" rx="2" fill="#eef0f4" stroke="#130c2d" stroke-width="1.6" />
          <!-- Floating Verified Intake Sheet -->
          <g class="iso-bob">
            <rect x="178" y="54" width="52" height="66" rx="6" fill="#ffffff" stroke="#130c2d" stroke-width="1.8" />
            <line x1="188" y1="70" x2="220" y2="70" stroke="#130c2d" stroke-width="3" stroke-linecap="round" />
            <line x1="188" y1="82" x2="216" y2="82" stroke="#9aa1b3" stroke-width="2.5" stroke-linecap="round" />
            <circle cx="226" cy="112" r="12" fill="#6027ff" stroke="#ffffff" stroke-width="2" />
            <path d="M221 112 l3.5 3.5 l6.5-7" stroke="#ffffff" stroke-width="2.2" fill="none" stroke-linecap="round" />
          </g>
        </g>

        <!-- STATION 02 (MIDWAY CHECKPOINT — CENTER): Live Dashboard Verification Hub -->
        <g data-wf-station="1" class="cursor-pointer">
          <rect x="366" y="76" width="168" height="110" rx="8" fill="#1d2130" stroke="#ffffff" stroke-opacity="0.2" stroke-width="1.8" />
          <circle cx="450" cy="56" r="6" fill="#eef0f4" stroke="#130c2d" stroke-width="2" class="wf-beacon-2" />
          <rect x="366" y="24" width="168" height="22" rx="11" fill="#6027ff" />
          <text x="450" y="38.5" text-anchor="middle" font-size="9.5" font-weight="700" fill="#ffffff" font-family="system-ui, sans-serif">${st2Badge}</text>
          <!-- Crisp White Dashboard Screen Inside Center Station -->
          <rect x="382" y="90" width="136" height="62" rx="6" fill="#ffffff" stroke="#130c2d" stroke-width="1.4" />
          <rect x="394" y="128" width="12" height="16" rx="2" fill="#cfd4df" class="dash-bar-wave" />
          <rect x="412" y="116" width="12" height="28" rx="2" fill="#9aa1b3" class="dash-bar-wave" style="animation-delay:0.2s" />
          <rect x="430" y="106" width="12" height="38" rx="2" fill="#130c2d" class="dash-bar-wave" style="animation-delay:0.4s" />
          <rect x="448" y="114" width="12" height="30" rx="2" fill="#454b5c" class="dash-bar-wave" style="animation-delay:0.6s" />
          <rect x="466" y="100" width="12" height="44" rx="2" fill="#6027ff" class="dash-bar-wave" style="animation-delay:0.8s" />
          <circle cx="498" cy="110" r="9" fill="#6027ff" />
          <path d="M494 110 l3 3 l5-6" stroke="#ffffff" stroke-width="2" fill="none" stroke-linecap="round" />
          <!-- Checkpoint Entrance -->
          <rect x="412" y="158" width="76" height="28" rx="3" fill="#000000" />
        </g>

        <!-- STATION 03 (END — RIGHT): Verified Report & Operations Hub -->
        <g data-wf-station="2" class="cursor-pointer">
          <polygon points="690,88 806,44 922,88 922,186 690,186" fill="#ffffff" stroke="#000000" stroke-width="2" />
          <polygon points="682,90 806,40 930,90 920,101 806,54 692,101" fill="#6027ff" stroke="#000000" stroke-width="1.8" />
          <circle cx="806" cy="24" r="6" fill="#6027ff" stroke="#ffffff" stroke-width="2" class="wf-beacon-3" />
          <rect x="720" y="64" width="172" height="22" rx="11" fill="#130c2d" stroke="#ffffff" stroke-opacity="0.22" stroke-width="1.2" />
          <text x="806" y="78.5" text-anchor="middle" font-size="9.5" font-weight="700" fill="#eef0f4" font-family="system-ui, sans-serif">${st3Badge}</text>
          <!-- Report Bay Interior -->
          <rect x="726" y="108" width="160" height="78" rx="4" fill="#130c2d" stroke="#000000" stroke-width="1.8" />
          <rect x="794" y="150" width="26" height="34" fill="#eef0f4" stroke="#000000" stroke-width="1.6" />
          <rect x="822" y="150" width="26" height="34" fill="#cfd4df" stroke="#000000" stroke-width="1.6" />
          <rect x="850" y="150" width="26" height="34" fill="#6027ff" stroke="#000000" stroke-width="1.6" />
          <rect x="808" y="120" width="26" height="30" fill="#ffffff" stroke="#000000" stroke-width="1.6" />
          <rect x="836" y="120" width="26" height="30" fill="#eef0f4" stroke="#000000" stroke-width="1.6" />
          <!-- Verified Check Orb -->
          <circle cx="758" cy="144" r="16" fill="#6027ff" stroke="#ffffff" stroke-width="2" class="iso-bob" />
          <path d="M751 144 l5 5 l10-10" stroke="#ffffff" stroke-width="2.6" fill="none" stroke-linecap="round" />
        </g>

        <!-- FULL-WIDTH ASPHALT HIGHWAY WITH MOVING DASHES & 3 PAINTED PARKING BAYS -->
        <rect x="0" y="186" width="960" height="36" fill="#232838" />
        <line x1="12" y1="204" x2="948" y2="204" stroke="#eef0f4" stroke-opacity="0.45" stroke-width="2.5" stroke-dasharray="16 14" class="wf-road-dashes" />

        <!-- Painted Parking Bay 1 (Start), Bay 2 (Dashboard), Bay 3 (Report) -->
        <rect x="78" y="191" width="142" height="26" rx="5" fill="#ffffff" fill-opacity="0.08" stroke="#eef0f4" stroke-opacity="0.55" stroke-width="1.2" stroke-dasharray="5 4" />
        <rect x="346" y="191" width="142" height="26" rx="5" fill="#6027ff" fill-opacity="0.22" stroke="#eef0f4" stroke-opacity="0.7" stroke-width="1.2" stroke-dasharray="5 4" />
        <rect x="606" y="191" width="142" height="26" rx="5" fill="#ffffff" fill-opacity="0.08" stroke="#eef0f4" stroke-opacity="0.55" stroke-width="1.2" stroke-dasharray="5 4" />

        <!-- Clean Road Milestone Captions Directly Below Highway -->
        <text x="149" y="239" text-anchor="middle" font-size="9.5" font-weight="700" fill="#eef0f4" fill-opacity="0.8" font-family="system-ui, sans-serif">P1 Start: ${escHtml(short1)}</text>
        <text x="417" y="239" text-anchor="middle" font-size="9.5" font-weight="700" fill="#ffffff" font-family="system-ui, sans-serif">P2 Park: ${escHtml(short2)}</text>
        <text x="677" y="239" text-anchor="middle" font-size="9.5" font-weight="700" fill="#eef0f4" fill-opacity="0.8" font-family="system-ui, sans-serif">P3 End: ${escHtml(short3)}</text>

        <!-- Direction Chevrons Between Bays -->
        <text x="282" y="239" text-anchor="middle" font-size="11" font-weight="700" fill="#eef0f4" fill-opacity="0.5">&rarr;&rarr;</text>
        <text x="546" y="239" text-anchor="middle" font-size="11" font-weight="700" fill="#eef0f4" fill-opacity="0.5">&rarr;&rarr;</text>

        <!-- FORWARD-MOVING ANIMATED VEHICLE / JET TAILORED TO SYSTEM TYPE -->
        <g data-wf-truck class="wf-truck-auto">
          <polygon points="222,170 282,158 282,198 222,188" fill="#ffffff" fill-opacity="0.22" />
          <line x1="46" y1="146" x2="76" y2="146" stroke="#eef0f4" stroke-opacity="0.6" stroke-width="2.5" stroke-linecap="round" />
          <line x1="56" y1="160" x2="78" y2="160" stroke="#6027ff" stroke-width="2.5" stroke-linecap="round" />
          ${hwVehicleSvg}
          ${truckWheel(114, 194)}
          ${truckWheel(198, 194)}
        </g>
      </svg>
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
