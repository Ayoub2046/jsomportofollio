/**
 * Clean Studio 3D Animated Isometric Service Pillar Illustrations
 * Strictly crafted in J Som Tech's exact 4-color brand system:
 * #6027ff (brand accent), #130c2d (midnight), #000000 (black), #eef0f4 / #ffffff (neutral surfaces)
 * + warm human neutral skin tones (#efd8c5) so illustrations feel genuinely handcrafted, not AI-purple.
 */
export function renderServicePillar3DHtml(iconKey?: string): string {
  const key = String(iconKey || "software").toLowerCase().trim();

  // 1. CREATIVE SERVICES — Designer painting clean J Som Tech mark on 3D easel
  if (key === "creative") {
    return `
      <svg viewBox="0 0 280 170" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full max-w-[248px] h-auto mx-auto" aria-hidden="true">
        <path d="M52 126 v12 c0 16 40 28 88 28 s88-12 88-28 v-12 z" fill="#cfd4df" />
        <ellipse cx="140" cy="126" rx="88" ry="28" fill="#ffffff" stroke="#dce0e9" stroke-width="1" />

        <!-- Isometric Easel Stand & Canvas -->
        <g class="iso-bob">
          <rect x="190" y="106" width="6" height="32" rx="2" fill="#130c2d" />
          <rect x="158" y="96" width="6" height="32" rx="2" fill="#130c2d" />
          <polygon points="150,24 206,52 206,124 150,96" fill="#000000" />
          <polygon points="155,31 200,54 200,116 155,93" fill="#ffffff" />
          <!-- Clean Geometric Brand Mark on Easel -->
          <circle cx="178" cy="70" r="14" fill="none" stroke="#000000" stroke-width="2.2" />
          <path d="M180 61 v13 c0 4-3 6-7 6 c-2 0-4-1-5-2" stroke="#6027ff" stroke-width="3.5" stroke-linecap="round" />
          <circle cx="180" cy="57" r="2.3" fill="#6027ff" />
          <!-- Palette Swatches (#6027ff, #130c2d, #000000, #eef0f4) -->
          <polygon points="159,88 167,92 167,97 159,93" fill="#6027ff" />
          <polygon points="170,93 178,97 178,102 170,98" fill="#130c2d" />
          <polygon points="181,99 189,103 189,108 181,104" fill="#000000" />
          <polygon points="192,104 198,107 198,112 192,109" fill="#eef0f4" />
        </g>

        <!-- Designer Character (Natural Warm Skin Tone + Brand Accent Jacket) -->
        <g>
          <path d="M90 80 c0-10 8-16 18-16 s18 6 18 16 v44 c0 6-8 10-18 10 s-18-4-18-10 z" fill="#6027ff" />
          <path d="M108 64 c10 0 18 6 18 16 v44 c0 6-8 10-18 10 z" fill="#491ac7" />
          <g class="iso-brush">
            <path d="M122 86 l24-12" stroke="#6027ff" stroke-width="9" stroke-linecap="round" />
            <path d="M144 74 l18-10" stroke="#000000" stroke-width="3.5" stroke-linecap="round" />
            <circle cx="163" cy="63" r="3" fill="#6027ff" />
          </g>
          <circle cx="108" cy="48" r="14" fill="#efd8c5" />
          <path d="M108 34 a14 14 0 0 1 0 28 z" fill="#e0c2aa" />
        </g>

        <!-- Paint Cup -->
        <g>
          <path d="M132 128 v11 c0 4 5 7 11 7 s11-3 11-7 v-11 z" fill="#ffffff" stroke="#dce0e9" stroke-width="1" />
          <ellipse cx="143" cy="128" rx="11" ry="5" fill="#eef0f4" />
          <ellipse cx="143" cy="128" rx="7" ry="3" fill="#6027ff" />
        </g>
      </svg>`;
  }

  // 2. CLOUD & INFRASTRUCTURE — Engineer + Crisp White Cloud Checkmark + Dark Server Tower
  if (key === "cloud") {
    return `
      <svg viewBox="0 0 280 170" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full max-w-[248px] h-auto mx-auto" aria-hidden="true">
        <path d="M52 126 v12 c0 16 40 28 88 28 s88-12 88-28 v-12 z" fill="#cfd4df" />
        <ellipse cx="140" cy="126" rx="88" ry="28" fill="#ffffff" stroke="#dce0e9" stroke-width="1" />

        <!-- Floating White Cloud + Brand Check -->
        <g class="iso-bob">
          <path d="M148 76 h48 c11 0 20-8 20-18 c0-9-7-17-16-18 c-3-11-13-19-25-19 c-14 0-25 10-26 23 c-9 2-15 9-15 17 c0 9 7 15 14 15 z" fill="#dce0e9" transform="translate(0,4)" />
          <path d="M148 74 h48 c11 0 20-8 20-18 c0-9-7-17-16-18 c-3-11-13-19-25-19 c-14 0-25 10-26 23 c-9 2-15 9-15 17 c0 9 7 15 14 15 z" fill="#ffffff" stroke="#dce0e9" stroke-width="1" />
          <circle cx="174" cy="48" r="13" fill="#6027ff" />
          <path d="M168 48 l4 4 l8-8" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
        </g>

        <!-- Rising Sync Document -->
        <g class="iso-packet">
          <rect x="166" y="76" width="16" height="20" rx="3" fill="#ffffff" stroke="#130c2d" stroke-width="1.4" />
          <line x1="170" y1="83" x2="178" y2="83" stroke="#6027ff" stroke-width="2" stroke-linecap="round" />
          <line x1="170" y1="89" x2="176" y2="89" stroke="#9aa1b3" stroke-width="2" stroke-linecap="round" />
        </g>

        <!-- 3D Matte Server Tower (#130c2d / #000000) -->
        <g>
          <polygon points="174,88 206,104 174,120 142,104" fill="#4f5669" />
          <polygon points="142,104 174,120 174,148 142,132" fill="#130c2d" />
          <polygon points="206,104 174,120 174,148 206,132" fill="#000000" />
          <circle cx="150" cy="116" r="2.1" fill="#eef0f4" class="iso-led" />
          <circle cx="150" cy="124" r="2.1" fill="#eef0f4" class="iso-led" style="animation-delay:0.5s" />
          <circle cx="150" cy="132" r="2.1" fill="#6027ff" class="iso-led" style="animation-delay:1s" />
          <line x1="158" y1="120" x2="168" y2="125" stroke="#9aa1b3" stroke-width="2" stroke-linecap="round" />
          <line x1="158" y1="128" x2="168" y2="133" stroke="#9aa1b3" stroke-width="2" stroke-linecap="round" />
        </g>

        <!-- Engineer Character -->
        <g>
          <path d="M88 84 c0-10 8-16 17-16 s17 6 17 16 v42 c0 6-7 10-17 10 s-17-4-17-10 z" fill="#130c2d" />
          <path d="M118 86 l16-18" stroke="#130c2d" stroke-width="8" stroke-linecap="round" />
          <circle cx="105" cy="52" r="14" fill="#efd8c5" />
          <path d="M105 38 a14 14 0 0 1 0 28 z" fill="#e0c2aa" />
        </g>
      </svg>`;
  }

  // 3. AI & AUTOMATION — Architectural Matte Core + Clean Orbit Nodes
  if (key === "ai") {
    return `
      <svg viewBox="0 0 280 170" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full max-w-[248px] h-auto mx-auto" aria-hidden="true">
        <path d="M52 126 v12 c0 16 40 28 88 28 s88-12 88-28 v-12 z" fill="#000000" />
        <ellipse cx="140" cy="126" rx="88" ry="28" fill="#130c2d" />
        <ellipse cx="140" cy="84" rx="76" ry="28" stroke="#9aa1b3" stroke-opacity="0.4" stroke-width="1.4" stroke-dasharray="4 5" />
        <g class="iso-bob">
          <polygon points="140,34 184,58 140,82 96,58" fill="#eef0f4" />
          <polygon points="96,58 140,82 140,126 96,102" fill="#6027ff" />
          <polygon points="184,58 140,82 140,126 184,102" fill="#130c2d" />
          <circle cx="140" cy="58" r="7" fill="#6027ff" />
        </g>
        <circle cx="72" cy="76" r="6" fill="#130c2d" class="iso-float-1" />
        <circle cx="212" cy="92" r="6" fill="#6027ff" class="iso-float-2" />
        <circle cx="188" cy="40" r="5" fill="#9aa1b3" class="iso-float-3" />
      </svg>`;
  }

  // 4. SECURITY / SHIELD — Crisp Architectural Shield + Lock
  if (key === "shield") {
    return `
      <svg viewBox="0 0 280 170" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full max-w-[248px] h-auto mx-auto" aria-hidden="true">
        <path d="M52 126 v12 c0 16 40 28 88 28 s88-12 88-28 v-12 z" fill="#cfd4df" />
        <ellipse cx="140" cy="126" rx="88" ry="28" fill="#ffffff" stroke="#dce0e9" stroke-width="1" />
        <g class="iso-bob">
          <path d="M140 24 l46 18 v36 c0 30-20 50-46 60 c-26-10-46-30-46-60 v-36 z" fill="#000000" transform="translate(5,4)" />
          <path d="M140 24 l46 18 v36 c0 30-20 50-46 60 c-26-10-46-30-46-60 v-36 z" fill="#130c2d" />
          <path d="M140 34 l34 13 v28 c0 22-14 37-34 45 z" fill="#6027ff" />
          <rect x="128" y="72" width="24" height="20" rx="5" fill="#ffffff" />
          <path d="M133 72 v-6 a7 7 0 0 1 14 0 v6" stroke="#ffffff" stroke-width="3" fill="none" />
          <circle cx="140" cy="82" r="3" fill="#000000" />
        </g>
      </svg>`;
  }

  // 5. GROWTH & ANALYTICS — Crisp Stepped Neutral + Brand Accent Prisms
  if (key === "analytics") {
    return `
      <svg viewBox="0 0 280 170" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full max-w-[248px] h-auto mx-auto" aria-hidden="true">
        <path d="M52 126 v12 c0 16 40 28 88 28 s88-12 88-28 v-12 z" fill="#000000" />
        <ellipse cx="140" cy="126" rx="88" ry="28" fill="#130c2d" />
        <g class="dash-bar-wave" style="animation-delay:0s">
          <polygon points="94,94 114,104 94,114 74,104" fill="#ffffff" />
          <polygon points="74,104 94,114 94,132 74,122" fill="#eef0f4" />
          <polygon points="114,104 94,114 94,132 114,122" fill="#cfd4df" />
        </g>
        <g class="dash-bar-wave" style="animation-delay:0.25s">
          <polygon points="134,74 154,84 134,94 114,84" fill="#ffffff" />
          <polygon points="114,84 134,94 134,132 114,122" fill="#eef0f4" />
          <polygon points="154,84 134,94 134,132 154,122" fill="#cfd4df" />
        </g>
        <g class="dash-bar-wave" style="animation-delay:0.5s">
          <polygon points="174,48 194,58 174,68 154,58" fill="#7c4dff" />
          <polygon points="154,58 174,68 174,132 154,122" fill="#6027ff" />
          <polygon points="194,58 174,68 174,132 194,122" fill="#4316bf" />
        </g>
      </svg>`;
  }

  // DEFAULT: SOFTWARE SOLUTIONS — Crisp Desktop Monitor + Developer + Mobile App Screen
  return `
    <svg viewBox="0 0 280 170" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full max-w-[248px] h-auto mx-auto" aria-hidden="true">
      <path d="M52 126 v12 c0 16 40 28 88 28 s88-12 88-28 v-12 z" fill="#000000" />
      <ellipse cx="140" cy="126" rx="88" ry="28" fill="#130c2d" />

      <!-- Isometric Desktop Monitor (Left) -->
      <g class="iso-bob">
        <rect x="92" y="102" width="12" height="24" rx="2" fill="#000000" />
        <polygon points="62,48 130,22 130,94 62,120" fill="#000000" />
        <polygon points="67,52 125,30 125,88 67,110" fill="#ffffff" />
        <circle cx="74" cy="56" r="2.2" fill="#6027ff" />
        <circle cx="80" cy="54" r="2.2" fill="#9aa1b3" />
        <polygon points="73,66 118,49 118,62 73,79" fill="#6027ff" />
        <polygon points="73,84 108,71 108,80 73,93" fill="#eef0f4" />
        <polygon points="73,96 98,87 98,94 73,103" fill="#cfd4df" />
      </g>

      <!-- Developer Character (Natural Warm Skin Tone + Crisp Neutral/Brand Outfit) -->
      <g>
        <path d="M138 80 c0-10 8-16 17-16 s17 6 17 16 v44 c0 6-7 10-17 10 s-17-4-17-10 z" fill="#eef0f4" />
        <path d="M155 64 c9 0 17 6 17 16 v44 c0 6-7 10-17 10 z" fill="#cfd4df" />
        <circle cx="155" cy="48" r="14" fill="#efd8c5" />
        <path d="M155 34 a14 14 0 0 1 0 28 z" fill="#e0c2aa" />
      </g>

      <!-- Floating Mobile App Screen (Right) -->
      <g class="iso-float-2">
        <polygon points="182,54 216,70 216,126 182,110" fill="#000000" />
        <polygon points="186,60 212,72 212,118 186,106" fill="#ffffff" />
        <polygon points="190,68 208,76 208,84 190,76" fill="#6027ff" />
        <polygon points="190,82 206,89 206,94 190,87" fill="#eef0f4" />
        <polygon points="190,93 204,99 204,104 190,98" fill="#cfd4df" />
      </g>
    </svg>`;
}
