/* =========================================================
   Anywhere Door — Interactive Portal Logic & Effects
   Plain Vanilla JavaScript • Zero External Dependencies
   ========================================================= */

(() => {
  "use strict";

  const STORAGE_KEYS = {
    history: "anywhere_door_history_v1",
    state: "anywhere_door_state_v1",
  };

  const MAX_HISTORY_ITEMS = 50;
  const TELEPORT_DURATION_MS = 2750;
  const DOOR_OPEN_DELAY_MS = 380;
  const RING_CIRCUMFERENCE = 2 * Math.PI * 50; // r = 50 in SVG

  // ---- Locations & Destinations ----
  // Hostel is the default Bengaluru campus starting hub.
  // The 5 selectable destinations match the required list: RVCE, Home, Tokyo, Paris, New York.
  const LOCATIONS = {
    hostel: {
      id: "hostel",
      name: "Hostel (BLR)",
      shortName: "Hostel",
      subtitle: "Campus PG • Bengaluru",
      coordsLabel: "12.97° N, 77.59° E",
      lat: 12.9716,
      lon: 77.5946,
      accent: "#67e8f9",
      accentSoft: "rgba(103, 232, 249, 0.25)",
      selectableAsDest: false,
    },
    rvce: {
      id: "rvce",
      name: "RVCE",
      shortName: "RVCE",
      subtitle: "R.V. College of Engg • Bengaluru",
      coordsLabel: "12.92° N, 77.50° E",
      lat: 12.9237,
      lon: 77.4987,
      accent: "#38bdf8",
      accentSoft: "rgba(56, 189, 248, 0.3)",
      keyHint: "1",
      arrivalNote: "Zero Mysuru Road traffic — walked straight into the lecture hall on time!",
      localNote: "Quick campus shortcut across RVCE quads — beat the attendance bell!",
      bonusText: "100% attendance streak safe",
    },
    home: {
      id: "home",
      name: "Home",
      shortName: "Home",
      subtitle: "Family Home • Mysuru",
      coordsLabel: "12.30° N, 76.64° E",
      lat: 12.2958,
      lon: 76.6394,
      accent: "#ff7ec7",
      accentSoft: "rgba(255, 126, 199, 0.32)",
      keyHint: "2",
      arrivalNote: "Skipped the highway bus — fresh homemade dinner is still warm!",
      localNote: "Zoomed straight from your desk to the kitchen fridge in a blink.",
      bonusText: "1 weekend bus ticket saved",
    },
    tokyo: {
      id: "tokyo",
      name: "Tokyo",
      shortName: "Tokyo",
      subtitle: "Shibuya • Japan",
      coordsLabel: "35.68° N, 139.65° E",
      lat: 35.6762,
      lon: 139.6503,
      accent: "#ff4fa3",
      accentSoft: "rgba(255, 79, 163, 0.34)",
      keyHint: "3",
      arrivalNote: "Evening ramen run in Shibuya — back before your roommate even notices!",
      localNote: "Hopped from Shibuya Crossing to Akihabara without catching the Yamanote Line.",
      bonusText: "No immigration queue!",
    },
    paris: {
      id: "paris",
      name: "Paris",
      shortName: "Paris",
      subtitle: "Eiffel District • France",
      coordsLabel: "48.86° N, 2.35° E",
      lat: 48.8566,
      lon: 2.3522,
      accent: "#c084fc",
      accentSoft: "rgba(192, 132, 252, 0.32)",
      keyHint: "4",
      arrivalNote: "Croissant break by the Seine — the Eiffel Tower sparkles right ahead!",
      localNote: "Skipped the Metro transfer and popped straight beside the Champ de Mars.",
      bonusText: "Zero jet lag detected",
    },
    "new-york": {
      id: "new-york",
      name: "New York",
      shortName: "New York",
      subtitle: "Manhattan • USA",
      coordsLabel: "40.71° N, 74.01° W",
      lat: 40.7128,
      lon: -74.006,
      accent: "#60a5fa",
      accentSoft: "rgba(96, 165, 250, 0.34)",
      keyHint: "5",
      arrivalNote: "Touchdown in Midtown Manhattan — ready to pitch at an international hackathon!",
      localNote: "Bypassed the subway delay and stepped straight out near Times Square.",
      bonusText: "19+ hr flight erased",
    },
  };

  const DESTINATIONS = ["rvce", "home", "tokyo", "paris", "new-york"].map((id) => LOCATIONS[id]);

  // ---- Crisp Inline SVG Icons (Zero CDN Dependencies) ----
  const ICONS = {
    rvce: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12.5v5c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-5"/><path d="M22 10v6"/></svg>`,
    home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4.5v-6h3v6H18a1 1 0 0 0 1-1V9.5"/></svg>`,
    tokyo: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6.5c4 1.2 14 1.2 18 0"/><path d="M5 10.5h14"/><path d="M7.5 6.8V21"/><path d="M16.5 6.8V21"/><path d="M12 7v3.5"/></svg>`,
    paris: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v4"/><path d="M9.5 11.5L12 5l2.5 6.5"/><path d="M7.5 21L10 12h4l2.5 9"/><path d="M5 21h14"/><path d="M8.5 15h7"/><path d="M10 21a2 2 0 0 1 4 0"/></svg>`,
    "new-york": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v3"/><path d="M10 7h4"/><path d="M9 21V9a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v12"/><path d="M4 21v-7h5"/><path d="M15 21v-9h5v9"/><path d="M2 21h20"/></svg>`,
  };

  // ---- Handcrafted SVG Destination Postcard Scenes Revealed Inside the Open Door ----
  function getSceneSVG(dest) {
    switch (dest.id) {
      case "rvce":
        return `
          <svg viewBox="0 0 220 360" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="rvSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#1e1b4b"/>
                <stop offset="48%" stop-color="#4c1d95"/>
                <stop offset="80%" stop-color="#38bdf8"/>
                <stop offset="100%" stop-color="#ff85c0"/>
              </linearGradient>
              <linearGradient id="rvSun" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#fff1f2"/>
                <stop offset="100%" stop-color="#ff7ec7"/>
              </linearGradient>
            </defs>
            <rect width="220" height="360" fill="url(#rvSky)"/>
            <circle cx="110" cy="112" r="42" fill="url(#rvSun)" opacity="0.88" class="art-float"/>
            <circle cx="38" cy="46" r="2" fill="#fff" class="art-twinkle"/>
            <circle cx="176" cy="54" r="2.2" fill="#bae6fd" class="art-twinkle"/>
            <circle cx="152" cy="30" r="1.5" fill="#fff" class="art-twinkle"/>
            <circle cx="68" cy="70" r="1.6" fill="#fbcfe8" class="art-twinkle"/>
            <!-- Campus buildings -->
            <rect x="20" y="150" width="180" height="92" rx="4" fill="#17133a"/>
            <rect x="86" y="114" width="48" height="128" rx="3" fill="#231c56"/>
            <polygon points="82,116 110,88 138,116" fill="#312770"/>
            <!-- Clock -->
            <circle cx="110" cy="142" r="11" fill="#0ea5e9" opacity="0.9"/>
            <circle cx="110" cy="142" r="8.5" fill="#e0f2fe"/>
            <line x1="110" y1="142" x2="110" y2="136" stroke="#1e1b4b" stroke-width="2" stroke-linecap="round"/>
            <line x1="110" y1="142" x2="115" y2="144" stroke="#ec4899" stroke-width="1.8" stroke-linecap="round"/>
            <!-- Glowing windows -->
            <g fill="#67e8f9" opacity="0.85">
              <rect x="34" y="168" width="12" height="16" rx="2"/>
              <rect x="56" y="168" width="12" height="16" rx="2"/>
              <rect x="152" y="168" width="12" height="16" rx="2"/>
              <rect x="174" y="168" width="12" height="16" rx="2"/>
              <rect x="34" y="196" width="12" height="16" rx="2"/>
              <rect x="56" y="196" width="12" height="16" rx="2"/>
              <rect x="152" y="196" width="12" height="16" rx="2"/>
              <rect x="174" y="196" width="12" height="16" rx="2"/>
            </g>
            <!-- Futuristic Campus Archway -->
            <path d="M58 242 V204 Q110 162 162 204 V242" fill="none" stroke="#ff7ec7" stroke-width="5"/>
            <path d="M68 242 V210 Q110 176 152 210 V242" fill="none" stroke="#67e8f9" stroke-width="2" opacity="0.9"/>
            <!-- Walkway & lawn -->
            <rect x="0" y="236" width="220" height="124" fill="#0f0c2e"/>
            <polygon points="88,236 132,236 184,360 36,360" fill="#1e295e"/>
            <line x1="110" y1="242" x2="110" y2="356" stroke="#67e8f9" stroke-width="2" stroke-dasharray="10 10" opacity="0.7"/>
            <!-- Palm silhouettes -->
            <path d="M22 246 Q18 205 26 184" stroke="#0d0a24" stroke-width="5" fill="none"/>
            <path d="M26 184 Q8 176 4 190 M26 184 Q42 172 48 186 M26 184 Q18 164 6 168 M26 184 Q34 162 48 166" stroke="#0d0a24" stroke-width="3.5" fill="none" stroke-linecap="round"/>
            <path d="M198 246 Q202 205 194 184" stroke="#0d0a24" stroke-width="5" fill="none"/>
            <path d="M194 184 Q176 176 172 190 M194 184 Q210 172 216 186 M194 184 Q186 164 174 168 M194 184 Q202 162 216 166" stroke="#0d0a24" stroke-width="3.5" fill="none" stroke-linecap="round"/>
            <text x="110" y="206" text-anchor="middle" fill="#fff" font-size="11" font-weight="800" letter-spacing="2" font-family="sans-serif">RVCE</text>
          </svg>
        `;
      case "home":
        return `
          <svg viewBox="0 0 220 360" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="homeSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#0f0c2e"/>
                <stop offset="48%" stop-color="#4c1d95"/>
                <stop offset="78%" stop-color="#db2777"/>
                <stop offset="100%" stop-color="#fbcfe8"/>
              </linearGradient>
              <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#fde68a" stop-opacity="0.95"/>
                <stop offset="100%" stop-color="#fde68a" stop-opacity="0"/>
              </radialGradient>
            </defs>
            <rect width="220" height="360" fill="url(#homeSky)"/>
            <!-- Crescent moon -->
            <circle cx="158" cy="68" r="22" fill="#fef3c7" class="art-float"/>
            <circle cx="167" cy="62" r="20" fill="#28135b" class="art-float"/>
            <!-- Stars & fireflies -->
            <circle cx="44" cy="48" r="2" fill="#fff" class="art-twinkle"/>
            <circle cx="88" cy="36" r="1.6" fill="#fbcfe8" class="art-twinkle"/>
            <circle cx="122" cy="72" r="1.8" fill="#bae6fd" class="art-twinkle"/>
            <circle cx="32" cy="96" r="1.5" fill="#fff" class="art-twinkle"/>
            <!-- Soft hills -->
            <path d="M0 228 Q64 176 130 218 Q178 188 220 212 V360 H0 Z" fill="#1e1342"/>
            <!-- Cozy house -->
            <rect x="46" y="176" width="128" height="78" rx="4" fill="#2c174d"/>
            <polygon points="34,180 110,118 186,180" fill="#431a5e"/>
            <rect x="140" y="128" width="16" height="32" fill="#2c174d"/>
            <!-- Warm glowing windows -->
            <rect x="62" y="196" width="26" height="24" rx="3" fill="#fde68a" class="art-twinkle"/>
            <rect x="132" y="196" width="26" height="24" rx="3" fill="#fde68a"/>
            <line x1="75" y1="196" x2="75" y2="220" stroke="#78350f" stroke-width="2"/>
            <line x1="62" y1="208" x2="88" y2="208" stroke="#78350f" stroke-width="2"/>
            <line x1="145" y1="196" x2="145" y2="220" stroke="#78350f" stroke-width="2"/>
            <line x1="132" y1="208" x2="158" y2="208" stroke="#78350f" stroke-width="2"/>
            <!-- Front door -->
            <rect x="97" y="208" width="26" height="46" rx="12" fill="#ec4899" stroke="#fbcfe8" stroke-width="2"/>
            <circle cx="117" cy="233" r="2.2" fill="#fef08a"/>
            <!-- Glow aura around porch -->
            <circle cx="110" cy="226" r="46" fill="url(#lampGlow)" opacity="0.32"/>
            <!-- Ground & garden path -->
            <rect x="0" y="248" width="220" height="112" fill="#120c2c"/>
            <path d="M98 254 Q88 292 64 360 H156 Q132 292 122 254 Z" fill="#2e2359"/>
            <!-- Floating warm fireflies -->
            <circle cx="48" cy="264" r="3" fill="#fde68a" class="art-twinkle"/>
            <circle cx="174" cy="252" r="2.5" fill="#f9a8d4" class="art-twinkle"/>
            <circle cx="162" cy="284" r="2.2" fill="#67e8f9" class="art-twinkle"/>
            <circle cx="62" cy="286" r="2" fill="#fde68a" class="art-twinkle"/>
            <!-- Cozy tree -->
            <rect x="18" y="216" width="8" height="36" fill="#0d0822"/>
            <circle cx="22" cy="204" r="22" fill="#311752"/>
            <circle cx="14" cy="198" r="14" fill="#db2777" opacity="0.45"/>
          </svg>
        `;
      case "tokyo":
        return `
          <svg viewBox="0 0 220 360" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="tkSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#0d0829"/>
                <stop offset="46%" stop-color="#4c1d95"/>
                <stop offset="76%" stop-color="#ec4899"/>
                <stop offset="100%" stop-color="#ff94cc"/>
              </linearGradient>
            </defs>
            <rect width="220" height="360" fill="url(#tkSky)"/>
            <!-- Giant glowing neon sun -->
            <circle cx="110" cy="128" r="56" fill="#ff7ec7" opacity="0.82"/>
            <circle cx="110" cy="128" r="46" fill="#fbcfe8" opacity="0.45"/>
            <!-- Mt. Fuji silhouette -->
            <polygon points="10,224 110,136 210,224" fill="#1d1245"/>
            <polygon points="86,158 110,136 134,158 122,162 110,154 98,162" fill="#f8fafc" opacity="0.92"/>
            <!-- Cyberpunk skyline -->
            <g fill="#120b2e">
              <rect x="6" y="168" width="28" height="90"/>
              <rect x="38" y="150" width="24" height="108"/>
              <rect x="158" y="144" width="26" height="114"/>
              <rect x="188" y="164" width="28" height="94"/>
            </g>
            <!-- Tokyo Tower accent -->
            <path d="M168 148 L173 92 L178 148" fill="none" stroke="#ff4fa3" stroke-width="2.5"/>
            <line x1="173" y1="74" x2="173" y2="92" stroke="#67e8f9" stroke-width="2"/>
            <circle cx="173" cy="74" r="3" fill="#fff" class="art-twinkle"/>
            <!-- Neon window dots -->
            <g fill="#67e8f9" opacity="0.85">
              <rect x="44" y="162" width="4" height="14"/>
              <rect x="52" y="162" width="4" height="14" fill="#ff4fa3"/>
              <rect x="14" y="180" width="10" height="4" fill="#ff7ec7"/>
              <rect x="196" y="176" width="12" height="4"/>
            </g>
            <!-- Iconic glowing Torii Gate -->
            <g>
              <path d="M26 172 Q110 188 194 172" stroke="#ff1f8e" stroke-width="11" stroke-linecap="round" fill="none"/>
              <path d="M26 170 Q110 185 194 170" stroke="#ffd6eb" stroke-width="2" fill="none"/>
              <rect x="40" y="198" width="140" height="8" rx="3" fill="#e11d74"/>
              <rect x="64" y="180" width="12" height="96" fill="#be185d"/>
              <rect x="144" y="180" width="12" height="96" fill="#be185d"/>
              <rect x="104" y="182" width="12" height="22" fill="#3b0764"/>
            </g>
            <!-- Wet neon reflection ground -->
            <rect x="0" y="256" width="220" height="104" fill="#09061d"/>
            <line x1="20" y1="274" x2="200" y2="274" stroke="#ff4fa3" stroke-width="2" opacity="0.35"/>
            <line x1="40" y1="292" x2="180" y2="292" stroke="#67e8f9" stroke-width="2" opacity="0.32"/>
            <!-- Drifting sakura petals -->
            <ellipse cx="64" cy="40" rx="5" ry="2.8" fill="#ffb3d9" class="art-petal"/>
            <ellipse cx="142" cy="70" rx="4.5" ry="2.5" fill="#ffcce6" class="art-petal" style="animation-delay: -1.4s"/>
            <ellipse cx="182" cy="24" rx="5" ry="2.6" fill="#ff94cc" class="art-petal" style="animation-delay: -2.8s"/>
            <ellipse cx="96" cy="18" rx="4" ry="2.4" fill="#ffd6eb" class="art-petal" style="animation-delay: -3.5s"/>
          </svg>
        `;
      case "paris":
        return `
          <svg viewBox="0 0 220 360" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="prSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#170f3b"/>
                <stop offset="45%" stop-color="#6d28d9"/>
                <stop offset="76%" stop-color="#ec4899"/>
                <stop offset="100%" stop-color="#fcd34d"/>
              </linearGradient>
            </defs>
            <rect width="220" height="360" fill="url(#prSky)"/>
            <!-- Twinkling sky -->
            <circle cx="38" cy="42" r="2" fill="#fff" class="art-twinkle"/>
            <circle cx="174" cy="58" r="2" fill="#fef08a" class="art-twinkle"/>
            <circle cx="72" cy="78" r="1.5" fill="#fbcfe8" class="art-twinkle"/>
            <circle cx="148" cy="36" r="1.8" fill="#bae6fd" class="art-twinkle"/>
            <!-- Spotlight sweep behind Eiffel Tower -->
            <polygon points="110,58 18,180 202,180" fill="#fde68a" opacity="0.1"/>
            <!-- Eiffel Tower -->
            <g fill="#1c1138" stroke="#f9a8d4" stroke-width="1.2">
              <line x1="110" y1="36" x2="110" y2="60" stroke="#fde68a" stroke-width="2.5"/>
              <path d="M104 60 L116 60 L122 128 L138 186 L160 236 H134 Q110 198 86 236 H60 L82 186 L98 128 Z"/>
            </g>
            <rect x="86" y="128" width="48" height="6" rx="2" fill="#f472b6"/>
            <rect x="74" y="182" width="72" height="7" rx="2" fill="#fde68a"/>
            <!-- Sparkle beacons on tower -->
            <circle cx="110" cy="40" r="4" fill="#fff" class="art-twinkle"/>
            <circle cx="102" cy="112" r="2.2" fill="#fef08a" class="art-twinkle"/>
            <circle cx="119" cy="158" r="2.2" fill="#fff" class="art-twinkle"/>
            <circle cx="92" cy="204" r="2" fill="#fef08a" class="art-twinkle"/>
            <!-- Side Parisian silhouettes -->
            <rect x="0" y="210" width="44" height="44" fill="#170f34"/>
            <rect x="176" y="206" width="44" height="48" fill="#170f34"/>
            <!-- Seine river -->
            <rect x="0" y="236" width="220" height="124" fill="#100a2c"/>
            <path d="M0 246 Q55 232 110 246 Q165 260 220 246" stroke="#c084fc" stroke-width="2.5" fill="none" opacity="0.65"/>
            <!-- Golden reflections -->
            <g stroke="#fde68a" stroke-width="2" opacity="0.5">
              <line x1="88" y1="262" x2="132" y2="262"/>
              <line x1="74" y1="278" x2="146" y2="278" stroke="#f9a8d4"/>
              <line x1="92" y1="296" x2="128" y2="296"/>
            </g>
            <!-- Soft glowing bridge arch -->
            <path d="M0 240 Q110 218 220 240" stroke="#67e8f9" stroke-width="2" fill="none" opacity="0.55"/>
          </svg>
        `;
      case "new-york":
      default:
        return `
          <svg viewBox="0 0 220 360" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="nySky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#06081f"/>
                <stop offset="46%" stop-color="#1e1b6b"/>
                <stop offset="78%" stop-color="#6d28d9"/>
                <stop offset="100%" stop-color="#38bdf8"/>
              </linearGradient>
            </defs>
            <rect width="220" height="360" fill="url(#nySky)"/>
            <circle cx="48" cy="40" r="2" fill="#fff" class="art-twinkle"/>
            <circle cx="176" cy="48" r="2.2" fill="#67e8f9" class="art-twinkle"/>
            <circle cx="132" cy="30" r="1.6" fill="#fbcfe8" class="art-twinkle"/>
            <circle cx="88" cy="64" r="1.4" fill="#fff" class="art-twinkle"/>
            <!-- Dramatic Manhattan skyline -->
            <g fill="#0c0e2a">
              <rect x="6" y="160" width="28" height="90"/>
              <rect x="38" y="124" width="28" height="126"/>
              <!-- Empire State spire -->
              <rect x="78" y="106" width="32" height="144"/>
              <rect x="86" y="88" width="16" height="20"/>
              <rect x="91" y="72" width="6" height="18"/>
              <line x1="94" y1="44" x2="94" y2="72" stroke="#ff7ec7" stroke-width="2.5"/>
              <!-- One WTC sleek tower -->
              <polygon points="124,250 132,76 156,96 158,250"/>
              <line x1="142" y1="48" x2="142" y2="86" stroke="#67e8f9" stroke-width="2"/>
              <rect x="164" y="142" width="24" height="108"/>
              <rect x="192" y="168" width="24" height="82"/>
            </g>
            <!-- Beacon lights -->
            <circle cx="94" cy="44" r="3.5" fill="#ff7ec7" class="art-twinkle"/>
            <circle cx="142" cy="48" r="3.5" fill="#67e8f9" class="art-twinkle"/>
            <!-- Glowing skyscraper windows -->
            <g fill="#67e8f9" opacity="0.82">
              <rect x="44" y="138" width="5" height="8"/>
              <rect x="54" y="138" width="5" height="8" fill="#ff94cc"/>
              <rect x="44" y="154" width="5" height="8"/>
              <rect x="86" y="120" width="5" height="8" fill="#fde68a"/>
              <rect x="98" y="120" width="5" height="8"/>
              <rect x="86" y="140" width="5" height="8"/>
              <rect x="98" y="140" width="5" height="8" fill="#ff7ec7"/>
              <rect x="136" y="120" width="4" height="22"/>
              <rect x="146" y="130" width="4" height="18" fill="#c084fc"/>
              <rect x="172" y="154" width="5" height="8" fill="#fde68a"/>
              <rect x="172" y="170" width="5" height="8"/>
            </g>
            <!-- Hudson River reflections -->
            <rect x="0" y="246" width="220" height="114" fill="#07081c"/>
            <g stroke-width="2.5" opacity="0.58">
              <line x1="20" y1="262" x2="78" y2="262" stroke="#ff7ec7"/>
              <line x1="90" y1="268" x2="170" y2="268" stroke="#67e8f9"/>
              <line x1="56" y1="286" x2="144" y2="286" stroke="#c084fc"/>
              <line x1="36" y1="304" x2="190" y2="304" stroke="#38bdf8"/>
            </g>
            <!-- Speeding taxi glow streak -->
            <line x1="0" y1="246" x2="220" y2="246" stroke="#fde047" stroke-width="2.2" opacity="0.72"/>
          </svg>
        `;
    }
  }

  // ---- Pure Haversine Distance & Realistic Door-to-Door Time Estimator ----
  function haversineKm(a, b) {
    const R = 6371;
    const toRad = (deg) => (deg * Math.PI) / 180;
    const dLat = toRad(b.lat - a.lat);
    const dLon = toRad(b.lon - a.lon);
    const sinLat = Math.sin(dLat / 2);
    const sinLon = Math.sin(dLon / 2);
    const h = sinLat * sinLat + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLon * sinLon;
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  }

  function calculateRoute(fromId, toId) {
    const from = LOCATIONS[fromId] || LOCATIONS.hostel;
    const to = LOCATIONS[toId] || LOCATIONS.rvce;

    if (from.id === to.id) {
      return {
        from,
        to,
        distanceKm: 1.5,
        timeSavedMinutes: 15,
        mode: "Local Shortcut",
        isLocalHop: true,
      };
    }

    // Known Bengaluru urban commute (Hostel <-> RVCE) accounts for real road distance & peak traffic
    if ((from.id === "hostel" && to.id === "rvce") || (from.id === "rvce" && to.id === "hostel")) {
      return {
        from,
        to,
        distanceKm: 18,
        timeSavedMinutes: 45,
        mode: "Metro + Traffic",
        isLocalHop: false,
      };
    }

    const straightKm = haversineKm(from, to);

    if (straightKm < 400) {
      const roadKm = Math.max(10, Math.round(straightKm * 1.2));
      const driveMins = Math.round((roadKm / 55) * 60 + 15);
      // Round nicely to nearest 5 minutes
      const roundedMins = Math.max(25, Math.round(driveMins / 5) * 5);
      return {
        from,
        to,
        distanceKm: roadKm,
        timeSavedMinutes: roundedMins,
        mode: "Express Bus / Drive",
        isLocalHop: false,
      };
    }

    if (straightKm < 2500) {
      const distKm = Math.round(straightKm);
      const flightMins = Math.round((distKm / 720) * 60 + 120);
      return {
        from,
        to,
        distanceKm: distKm,
        timeSavedMinutes: Math.round(flightMins / 5) * 5,
        mode: "Domestic Flight",
        isLocalHop: false,
      };
    }

    const distKm = Math.round(straightKm);
    const flightMins = Math.round((distKm / 840) * 60 + 150);
    return {
      from,
      to,
      distanceKm: distKm,
      timeSavedMinutes: Math.round(flightMins / 5) * 5,
      mode: straightKm > 10000 ? "Long-Haul Flight" : "Direct Flight",
      isLocalHop: false,
    };
  }

  function formatDuration(totalMinutes) {
    const mins = Math.max(0, Math.round(totalMinutes));
    if (mins < 60) return `${mins} min`;
    const hours = Math.floor(mins / 60);
    const rem = mins % 60;
    if (hours < 24) {
      return rem === 0 ? `${hours}h` : `${hours}h ${rem}m`;
    }
    const days = Math.floor(hours / 24);
    const remHours = hours % 24;
    return remHours === 0 ? `${days}d` : `${days}d ${remHours}h`;
  }

  function formatDistance(km) {
    if (km < 10) return `${km.toFixed(1)} km`;
    return `${Math.round(km).toLocaleString("en-IN")} km`;
  }

  function formatTimestamp(isoString) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "Just now";
    const now = new Date();
    const sameDay = date.toDateString() === now.toDateString();
    const timeStr = date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    if (sameDay) return `Today, ${timeStr}`;
    const dayStr = date.toLocaleDateString([], { month: "short", day: "numeric" });
    return `${dayStr}, ${timeStr}`;
  }

  // ---- Lightweight Procedural Web Audio FX (Zero External Audio Files) ----
  const SoundFX = (() => {
    let ctx = null;
    let enabled = true;

    function ensureContext() {
      if (!enabled) return null;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!ctx) ctx = new AudioCtx();
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    function playSelect() {
      const ac = ensureContext();
      if (!ac) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.08);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(gain).connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    }

    function playPortalLaunch() {
      const ac = ensureContext();
      if (!ac) return;
      const now = ac.currentTime;

      // Latch click
      const clickOsc = ac.createOscillator();
      const clickGain = ac.createGain();
      clickOsc.type = "triangle";
      clickOsc.frequency.setValueAtTime(420, now);
      clickOsc.frequency.exponentialRampToValueAtTime(160, now + 0.08);
      clickGain.gain.setValueAtTime(0.11, now);
      clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      clickOsc.connect(clickGain).connect(ac.destination);
      clickOsc.start(now);
      clickOsc.stop(now + 0.1);

      // Rising warp shimmer chord
      [220, 330, 440].forEach((freq, idx) => {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = idx === 0 ? "sawtooth" : "sine";
        osc.frequency.setValueAtTime(freq, now + 0.18);
        osc.frequency.exponentialRampToValueAtTime(freq * 2.6, now + 2.55);

        const filter = ac.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(600, now + 0.18);
        filter.frequency.exponentialRampToValueAtTime(3400, now + 2.5);

        gain.gain.setValueAtTime(0.001, now + 0.18);
        gain.gain.linearRampToValueAtTime(idx === 0 ? 0.025 : 0.04, now + 1.0);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 2.68);

        osc.connect(filter).connect(gain).connect(ac.destination);
        osc.start(now + 0.18);
        osc.stop(now + 2.72);
      });
    }

    function playArrivalChime() {
      const ac = ensureContext();
      if (!ac) return;
      const now = ac.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = "triangle";
        const start = now + i * 0.075;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.09, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);
        osc.connect(gain).connect(ac.destination);
        osc.start(start);
        osc.stop(start + 0.58);
      });
    }

    function playDoorClose() {
      const ac = ensureContext();
      if (!ac) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.16);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain).connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.19);
    }

    return {
      isEnabled: () => enabled,
      setEnabled: (val) => {
        enabled = Boolean(val);
      },
      playSelect,
      playPortalLaunch,
      playArrivalChime,
      playDoorClose,
    };
  })();

  // ---- Cosmic Starfield + Hyper-Warp + Arrival Confetti Canvas ----
  function createCosmosCanvas(canvas) {
    const ctx = canvas.getContext("2d");
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let warpSpeed = 0;
    let targetWarp = 0;
    let stars = [];
    let sparkles = [];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function initStars() {
      const count = Math.min(180, Math.max(85, Math.floor((window.innerWidth * window.innerHeight) / 9200)));
      const palette = ["#ffffff", "#bae6fd", "#fbcfe8", "#d8b4fe", "#67e8f9"];
      stars = Array.from({ length: count }, () => ({
        x: (Math.random() - 0.5) * 1800,
        y: (Math.random() - 0.5) * 1200,
        z: Math.random() * 1400 + 80,
        size: Math.random() * 1.9 + 0.6,
        color: palette[Math.floor(Math.random() * palette.length)],
        twinkleOffset: Math.random() * Math.PI * 2,
      }));
    }

    function burstSparkles(originX, originY) {
      if (reducedMotion) return;
      const colors = ["#ff4fa3", "#ff94cc", "#67e8f9", "#c084fc", "#fde047", "#ffffff"];
      for (let i = 0; i < 68; i += 1) {
        const angle = (Math.PI * 2 * i) / 68 + (Math.random() - 0.5) * 0.28;
        const speed = Math.random() * 7.5 + 2.8;
        sparkles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - Math.random() * 1.8,
          life: 1,
          decay: Math.random() * 0.015 + 0.011,
          size: Math.random() * 4.2 + 2.2,
          color: colors[i % colors.length],
          shape: i % 3 === 0 ? "diamond" : "circle",
        });
      }
    }

    function tick(now) {
      ctx.clearRect(0, 0, width, height);
      const cx = width * 0.5;
      const cy = height * 0.45;
      warpSpeed += (targetWarp - warpSpeed) * 0.06;

      // Draw cosmic starfield (streaks radially outward during teleport!)
      const activeSpeed = reducedMotion ? 0 : 0.42 + warpSpeed * 22;
      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        const prevZ = s.z;
        s.z -= activeSpeed;
        if (s.z <= 20) {
          s.x = (Math.random() - 0.5) * 1800;
          s.y = (Math.random() - 0.5) * 1200;
          s.z = 1480;
          continue;
        }

        const k = 420 / s.z;
        const px = cx + s.x * k;
        const py = cy + s.y * k;

        if (px < -60 || px > width + 60 || py < -60 || py > height + 60) {
          continue;
        }

        const twinkle = 0.6 + 0.4 * Math.sin(now * 0.002 + s.twinkleOffset);
        const alpha = Math.min(1, (1 - s.z / 1500) * 1.25) * twinkle;

        if (warpSpeed > 0.08) {
          const pk = 420 / Math.max(prevZ + warpSpeed * 14, 24);
          const ox = cx + s.x * pk;
          const oy = cy + s.y * pk;
          ctx.beginPath();
          ctx.strokeStyle = s.color;
          ctx.globalAlpha = Math.min(0.95, alpha * (0.65 + warpSpeed * 0.5));
          ctx.lineWidth = Math.max(0.8, s.size * k * 1.1);
          ctx.moveTo(ox, oy);
          ctx.lineTo(px, py);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.fillStyle = s.color;
          ctx.globalAlpha = alpha;
          ctx.arc(px, py, Math.max(0.6, s.size * k * 0.8), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw celebratory arrival sparkles
      for (let i = sparkles.length - 1; i >= 0; i -= 1) {
        const p = sparkles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.11; // gentle gravity
        p.vx *= 0.988;
        p.life -= p.decay;
        if (p.life <= 0) {
          sparkles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.translate(p.x, p.y);
        if (p.shape === "diamond") {
          ctx.rotate(p.life * 6);
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.58, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      ctx.globalAlpha = 1;
      window.requestAnimationFrame(tick);
    }

    resize();
    initStars();
    window.addEventListener("resize", resize);
    window.requestAnimationFrame(tick);

    return {
      setWarp: (active) => {
        targetWarp = active ? 1 : 0;
      },
      burstSparkles,
    };
  }

  // ---- Safe localStorage Persistence ----
  function loadJSON(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore quota / private mode errors gracefully
    }
  }

  function sanitizeHistory(raw) {
    if (!Array.isArray(raw)) return [];
    return raw
      .filter((item) => item && typeof item === "object" && LOCATIONS[item.toId] && LOCATIONS[item.fromId])
      .map((item) => ({
        id: String(item.id || `${Date.now()}-${Math.random()}`),
        fromId: item.fromId,
        toId: item.toId,
        distanceKm: Number.isFinite(Number(item.distanceKm)) ? Number(item.distanceKm) : 0,
        timeSavedMinutes: Number.isFinite(Number(item.timeSavedMinutes)) ? Number(item.timeSavedMinutes) : 0,
        mode: String(item.mode || "Portal Jump"),
        timestamp: typeof item.timestamp === "string" ? item.timestamp : new Date().toISOString(),
        isLocalHop: Boolean(item.isLocalHop),
      }))
      .slice(0, MAX_HISTORY_ITEMS);
  }

  // ---- DOM References ----
  const dom = {
    canvas: document.getElementById("cosmos-canvas"),
    portalFlash: document.getElementById("portal-flash"),
    currentLocationLabel: document.getElementById("current-location-label"),
    soundToggle: document.getElementById("sound-toggle"),
    soundIconOn: document.getElementById("sound-icon-on"),
    soundIconOff: document.getElementById("sound-icon-off"),
    soundLabel: document.getElementById("sound-label"),
    resetAppBtn: document.getElementById("reset-app-btn"),

    originSelect: document.getElementById("origin-select"),
    destinationList: document.getElementById("destination-list"),
    previewMode: document.getElementById("preview-mode"),
    previewDistance: document.getElementById("preview-distance"),
    previewFrom: document.getElementById("preview-from"),
    previewTo: document.getElementById("preview-to"),
    previewTimeSaved: document.getElementById("preview-time-saved"),

    portalStatusPill: document.getElementById("portal-status-pill"),
    portalStatusText: document.getElementById("portal-status-text"),
    doorScene: document.getElementById("door-scene"),
    doorFrameOuter: document.getElementById("door-frame-outer"),
    doorPlateText: document.getElementById("door-plate-text"),
    portalDestinationArt: document.getElementById("portal-destination-art"),
    loaderRingProgress: document.getElementById("loader-ring-progress"),
    loaderPercent: document.getElementById("loader-percent"),
    loaderPhase: document.getElementById("loader-phase"),

    teleportBtn: document.getElementById("teleport-btn"),
    teleportBtnLabel: document.getElementById("teleport-btn-label"),
    closeDoorBtn: document.getElementById("close-door-btn"),

    arrivalCard: document.getElementById("arrival-card"),
    arrivalTitle: document.getElementById("arrival-title"),
    arrivalSavedPill: document.getElementById("arrival-saved-pill"),
    arrivalMessage: document.getElementById("arrival-message"),
    arrivalRoute: document.getElementById("arrival-route"),
    arrivalDistance: document.getElementById("arrival-distance"),
    arrivalBonus: document.getElementById("arrival-bonus"),

    statTotalTime: document.getElementById("stat-total-time"),
    statTotalJumps: document.getElementById("stat-total-jumps"),
    statTotalDistance: document.getElementById("stat-total-distance"),
    insightText: document.getElementById("insight-text"),

    historyCountBadge: document.getElementById("history-count-badge"),
    clearHistoryBtn: document.getElementById("clear-history-btn"),
    historyList: document.getElementById("history-list"),
    historyEmpty: document.getElementById("history-empty"),

    toast: document.getElementById("toast"),
    toastMessage: document.getElementById("toast-message"),
    toastUndoBtn: document.getElementById("toast-undo-btn"),
  };

  // ---- Application State ----
  const persistedState = loadJSON(STORAGE_KEYS.state, {});
  const state = {
    currentLocationId: LOCATIONS[persistedState.currentLocationId] ? persistedState.currentLocationId : "hostel",
    selectedDestId: "rvce",
    isTeleporting: false,
    isDoorOpen: false,
    history: sanitizeHistory(loadJSON(STORAGE_KEYS.history, [])),
    undoSnapshot: null,
  };

  // Pick a default destination different from current location on startup
  if (state.currentLocationId === state.selectedDestId) {
    state.selectedDestId = "tokyo";
  }

  SoundFX.setEnabled(persistedState.soundEnabled !== false);
  const cosmos = createCosmosCanvas(dom.canvas);

  let activeTimers = [];
  let progressRAF = null;
  let toastTimer = null;
  let countUpRAF = null;

  function clearTeleportTimers() {
    activeTimers.forEach((id) => window.clearTimeout(id));
    activeTimers = [];
    if (progressRAF !== null) {
      window.cancelAnimationFrame(progressRAF);
      progressRAF = null;
    }
  }

  function persistState() {
    saveJSON(STORAGE_KEYS.state, {
      currentLocationId: state.currentLocationId,
      soundEnabled: SoundFX.isEnabled(),
    });
  }

  function persistHistory() {
    saveJSON(STORAGE_KEYS.history, state.history);
  }

  // ---- Rendering Functions ----
  function renderSoundToggle() {
    const on = SoundFX.isEnabled();
    dom.soundToggle.setAttribute("aria-pressed", String(on));
    dom.soundIconOn.classList.toggle("hidden", !on);
    dom.soundIconOff.classList.toggle("hidden", on);
    dom.soundLabel.textContent = on ? "SFX On" : "Muted";
  }

  function renderOriginOptions() {
    dom.originSelect.textContent = "";
    Object.values(LOCATIONS).forEach((loc) => {
      const opt = document.createElement("option");
      opt.value = loc.id;
      opt.textContent = loc.name;
      if (loc.id === state.currentLocationId) opt.selected = true;
      dom.originSelect.appendChild(opt);
    });
    dom.currentLocationLabel.textContent = LOCATIONS[state.currentLocationId].name;
  }

  function renderDestinations() {
    dom.destinationList.textContent = "";
    DESTINATIONS.forEach((dest) => {
      const route = calculateRoute(state.currentLocationId, dest.id);
      const isSelected = dest.id === state.selectedDestId;
      const isHere = dest.id === state.currentLocationId;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `dest-card${isSelected ? " is-selected" : ""}`;
      btn.dataset.destId = dest.id;
      btn.setAttribute("aria-pressed", String(isSelected));
      btn.style.setProperty("--card-accent", dest.accent);
      btn.style.setProperty("--card-accent-glow", dest.accentSoft);

      const iconWrap = document.createElement("span");
      iconWrap.className = "dest-icon-wrap";
      iconWrap.setAttribute("aria-hidden", "true");
      iconWrap.innerHTML = ICONS[dest.id];

      const info = document.createElement("div");
      info.className = "dest-info";

      const nameRow = document.createElement("div");
      nameRow.className = "dest-name-row";

      const name = document.createElement("span");
      name.className = "dest-name";
      name.textContent = dest.name;
      nameRow.appendChild(name);

      const keyHint = document.createElement("span");
      keyHint.className = "dest-key-hint";
      keyHint.textContent = dest.keyHint;
      nameRow.appendChild(keyHint);

      if (isHere) {
        const hereTag = document.createElement("span");
        hereTag.className = "dest-current-tag";
        hereTag.textContent = "Here";
        nameRow.appendChild(hereTag);
      }

      const subtitle = document.createElement("div");
      subtitle.className = "dest-subtitle";
      subtitle.textContent = dest.subtitle;

      info.appendChild(nameRow);
      info.appendChild(subtitle);

      const timeBadge = document.createElement("span");
      timeBadge.className = "dest-time-badge";
      timeBadge.textContent = isHere ? "15m" : formatDuration(route.timeSavedMinutes);

      btn.appendChild(iconWrap);
      btn.appendChild(info);
      btn.appendChild(timeBadge);

      btn.addEventListener("click", () => selectDestination(dest.id));
      dom.destinationList.appendChild(btn);
    });
  }

  function renderPreviewAndTheme() {
    const dest = LOCATIONS[state.selectedDestId];
    const route = calculateRoute(state.currentLocationId, state.selectedDestId);

    document.documentElement.style.setProperty("--dest-accent", dest.accent);
    document.documentElement.style.setProperty("--dest-accent-soft", dest.accentSoft);

    dom.doorPlateText.textContent = `DEST: ${dest.name.toUpperCase()}`;
    dom.previewMode.textContent = route.mode;
    dom.previewDistance.textContent = `~${formatDistance(route.distanceKm)}`;
    dom.previewFrom.textContent = route.from.shortName;
    dom.previewTo.textContent = route.to.shortName;
    dom.previewTimeSaved.textContent = formatDuration(route.timeSavedMinutes);

    if (!state.isTeleporting && !state.isDoorOpen) {
      dom.portalStatusPill.classList.remove("is-busy", "is-arrived");
      dom.portalStatusText.textContent = `PORTAL STANDBY • LOCKED ON ${dest.name.toUpperCase()}`;
    }
  }

  function renderDestinationArtwork(dest) {
    dom.portalDestinationArt.innerHTML = getSceneSVG(dest);

    const overlay = document.createElement("div");
    overlay.className = "scene-badge-overlay";

    const title = document.createElement("span");
    title.className = "scene-badge-title";
    title.textContent = dest.name;

    const coords = document.createElement("span");
    coords.className = "scene-badge-coords";
    coords.textContent = dest.coordsLabel;

    overlay.appendChild(title);
    overlay.appendChild(coords);
    dom.portalDestinationArt.appendChild(overlay);
  }

  function renderStatsAndHistory() {
    const history = state.history;
    const totalMinutes = history.reduce((sum, item) => sum + item.timeSavedMinutes, 0);
    const totalKm = history.reduce((sum, item) => sum + item.distanceKm, 0);

    dom.statTotalTime.textContent = formatDuration(totalMinutes);
    dom.statTotalJumps.textContent = String(history.length);
    dom.statTotalDistance.textContent = formatDistance(totalKm);
    dom.historyCountBadge.textContent = String(history.length);
    dom.clearHistoryBtn.disabled = history.length === 0;

    if (history.length === 0) {
      dom.insightText.textContent = "Start jumping to calculate your saved commute!";
    } else {
      const counts = {};
      history.forEach((entry) => {
        counts[entry.toId] = (counts[entry.toId] || 0) + 1;
      });
      const topId = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
      const topName = LOCATIONS[topId]?.name || "RVCE";
      const extraSleep = (totalMinutes / 60).toFixed(1);
      dom.insightText.textContent =
        totalMinutes >= 60
          ? `≈ ${extraSleep} hrs of student sleep reclaimed • Top: ${topName}`
          : `${totalMinutes} min saved so far • Top stop: ${topName}`;
    }

    dom.historyList.textContent = "";
    dom.historyEmpty.classList.toggle("hidden", history.length > 0);
    dom.historyList.classList.toggle("hidden", history.length === 0);

    history.forEach((entry) => {
      const from = LOCATIONS[entry.fromId];
      const to = LOCATIONS[entry.toId];

      const row = document.createElement("button");
      row.type = "button";
      row.className = "history-item";
      row.setAttribute("role", "listitem");
      row.title = `Select ${to.name} for your next jump`;

      const iconBox = document.createElement("span");
      iconBox.className = "history-item-icon";
      iconBox.style.color = to.accent;
      iconBox.setAttribute("aria-hidden", "true");
      iconBox.innerHTML = ICONS[to.id];

      const body = document.createElement("div");
      body.className = "history-item-body";

      const routeText = document.createElement("div");
      routeText.className = "history-item-route";
      routeText.textContent = `${from.shortName} → ${to.shortName}`;

      const timeText = document.createElement("div");
      timeText.className = "history-item-time";
      timeText.textContent = `${formatTimestamp(entry.timestamp)} • ${formatDistance(entry.distanceKm)}`;

      body.appendChild(routeText);
      body.appendChild(timeText);

      const savedBadge = document.createElement("span");
      savedBadge.className = "history-item-saved";
      savedBadge.textContent = `+${formatDuration(entry.timeSavedMinutes)}`;

      row.appendChild(iconBox);
      row.appendChild(body);
      row.appendChild(savedBadge);

      row.addEventListener("click", () => {
        if (!state.isTeleporting) {
          selectDestination(to.id);
        }
      });
      dom.historyList.appendChild(row);
    });
  }

  function showToast(message, showUndo = false) {
    if (toastTimer) window.clearTimeout(toastTimer);
    dom.toastMessage.textContent = message;
    dom.toastUndoBtn.classList.toggle("hidden", !showUndo);
    dom.toast.classList.remove("hidden");
    toastTimer = window.setTimeout(() => {
      dom.toast.classList.add("hidden");
      if (showUndo) state.undoSnapshot = null;
    }, showUndo ? 5500 : 2800);
  }

  function animateSavedCountUp(targetMinutes) {
    if (countUpRAF !== null) window.cancelAnimationFrame(countUpRAF);
    const start = performance.now();
    const duration = 680;
    function step(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = Math.max(1, Math.round(targetMinutes * eased));
      dom.arrivalSavedPill.textContent = `Saved ${formatDuration(current)}`;
      if (t < 1) {
        countUpRAF = window.requestAnimationFrame(step);
      } else {
        dom.arrivalSavedPill.textContent = `Saved ${formatDuration(targetMinutes)}`;
        countUpRAF = null;
      }
    }
    countUpRAF = window.requestAnimationFrame(step);
  }

  // ---- Interactions ----
  function closeDoor(silent = false) {
    if (state.isTeleporting || !state.isDoorOpen) return;
    state.isDoorOpen = false;
    dom.doorScene.classList.remove("is-open", "is-arrived", "is-loading", "is-unlocking");
    dom.closeDoorBtn.classList.add("hidden");
    dom.portalStatusPill.classList.remove("is-arrived", "is-busy");
    const dest = LOCATIONS[state.selectedDestId];
    dom.portalStatusText.textContent = `PORTAL STANDBY • LOCKED ON ${dest.name.toUpperCase()}`;
    if (!silent) SoundFX.playDoorClose();
  }

  function selectDestination(destId) {
    if (!LOCATIONS[destId] || !LOCATIONS[destId].selectableAsDest) return;
    if (state.isTeleporting) return;

    const changed = state.selectedDestId !== destId;
    state.selectedDestId = destId;

    if (state.isDoorOpen && changed) {
      closeDoor(true);
    }

    renderDestinations();
    renderPreviewAndTheme();
    if (changed) {
      SoundFX.playSelect();
    }
  }

  function setLoadingProgress(fraction) {
    const clamped = Math.max(0, Math.min(1, fraction));
    const offset = RING_CIRCUMFERENCE * (1 - clamped);
    dom.loaderRingProgress.style.strokeDashoffset = offset.toFixed(2);
    dom.loaderPercent.textContent = `${Math.round(clamped * 100)}%`;
  }

  function triggerPortalFlash() {
    dom.portalFlash.classList.remove("is-flaring");
    // Force reflow so the flash animation replays reliably every jump
    void dom.portalFlash.offsetWidth;
    dom.portalFlash.classList.add("is-flaring");
  }

  function startTeleport() {
    if (state.isTeleporting) return;

    clearTeleportTimers();
    const route = calculateRoute(state.currentLocationId, state.selectedDestId);
    const dest = route.to;

    state.isTeleporting = true;
    state.isDoorOpen = false;

    // Reset visuals cleanly before launching
    dom.arrivalCard.classList.add("hidden");
    dom.closeDoorBtn.classList.add("hidden");
    dom.doorScene.classList.remove("is-arrived", "is-open", "is-loading", "is-unlocking");
    dom.teleportBtn.disabled = true;
    dom.teleportBtn.classList.add("is-busy");
    dom.teleportBtnLabel.textContent = "Teleporting…";
    dom.originSelect.disabled = true;

    dom.portalStatusPill.classList.remove("is-arrived");
    dom.portalStatusPill.classList.add("is-busy");
    dom.portalStatusText.textContent = `UNLOCKING PORTAL → ${dest.name.toUpperCase()}`;

    setLoadingProgress(0);
    dom.loaderPhase.textContent = "Unlocking latch…";
    renderDestinationArtwork(dest);

    // Phase 1: Turn doorknob + kick off warp stars & synth sound
    dom.doorScene.classList.add("is-unlocking");
    cosmos.setWarp(true);
    SoundFX.playPortalLaunch();

    // Phase 2: Swing pink door open & reveal vortex loader
    activeTimers.push(
      window.setTimeout(() => {
        dom.doorScene.classList.remove("is-unlocking");
        dom.doorScene.classList.add("is-open", "is-loading");
        state.isDoorOpen = true;
        dom.portalStatusText.textContent = "CALIBRATING SPACETIME…";
        dom.loaderPhase.textContent = "Calibrating coordinates…";

        const loadStart = performance.now();
        const loadDuration = TELEPORT_DURATION_MS - DOOR_OPEN_DELAY_MS;
        function animateProgress(now) {
          const frac = Math.min(1, (now - loadStart) / loadDuration);
          setLoadingProgress(frac);
          if (frac < 1 && state.isTeleporting) {
            progressRAF = window.requestAnimationFrame(animateProgress);
          } else {
            progressRAF = null;
          }
        }
        progressRAF = window.requestAnimationFrame(animateProgress);
      }, DOOR_OPEN_DELAY_MS)
    );

    // Phase 3: Mid-flight status updates
    activeTimers.push(
      window.setTimeout(() => {
        dom.portalStatusText.textContent = "STABILIZING PINK WORMHOLE…";
        dom.loaderPhase.textContent = "Opening dimensional rift…";
      }, 1150)
    );

    activeTimers.push(
      window.setTimeout(() => {
        dom.portalStatusText.textContent = `JUMPING TO ${dest.name.toUpperCase()}…`;
        dom.loaderPhase.textContent = `Approaching ${dest.shortName}…`;
      }, 1960)
    );

    // Phase 4: Arrival! Flash, reveal artwork, confetti burst, save to localStorage
    activeTimers.push(
      window.setTimeout(() => {
        setLoadingProgress(1);
        cosmos.setWarp(false);
        triggerPortalFlash();

        dom.doorScene.classList.remove("is-loading");
        dom.doorScene.classList.add("is-arrived");

        // Sparkle burst centered on the open pink door
        const rect = dom.doorFrameOuter.getBoundingClientRect();
        cosmos.burstSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2);
        SoundFX.playArrivalChime();

        // Update history & current simulated location
        const entry = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          fromId: route.from.id,
          toId: route.to.id,
          distanceKm: route.distanceKm,
          timeSavedMinutes: route.timeSavedMinutes,
          mode: route.mode,
          timestamp: new Date().toISOString(),
          isLocalHop: route.isLocalHop,
        };
        state.history.unshift(entry);
        if (state.history.length > MAX_HISTORY_ITEMS) {
          state.history = state.history.slice(0, MAX_HISTORY_ITEMS);
        }
        state.currentLocationId = dest.id;
        persistHistory();
        persistState();

        // Update UI surfaces
        state.isTeleporting = false;
        dom.teleportBtn.disabled = false;
        dom.teleportBtn.classList.remove("is-busy");
        dom.teleportBtnLabel.textContent = "Teleport Now";
        dom.originSelect.disabled = false;
        dom.closeDoorBtn.classList.remove("hidden");

        dom.portalStatusPill.classList.remove("is-busy");
        dom.portalStatusPill.classList.add("is-arrived");
        dom.portalStatusText.textContent = `ARRIVED AT ${dest.name.toUpperCase()} • PORTAL OPEN`;

        // Populate celebratory arrival card
        dom.arrivalTitle.textContent = `Successfully arrived at ${dest.name}!`;
        dom.arrivalMessage.textContent = route.isLocalHop ? dest.localNote : dest.arrivalNote;
        dom.arrivalRoute.textContent = `${route.from.shortName} → ${route.to.shortName}`;
        dom.arrivalDistance.textContent = `${formatDistance(route.distanceKm)} warped`;
        dom.arrivalBonus.textContent = route.isLocalHop ? "Local campus hop" : dest.bonusText;
        dom.arrivalCard.classList.remove("hidden");
        animateSavedCountUp(route.timeSavedMinutes);

        renderOriginOptions();
        renderDestinations();
        renderPreviewAndTheme();
        renderStatsAndHistory();
      }, TELEPORT_DURATION_MS)
    );
  }

  function clearHistory() {
    if (state.history.length === 0) return;
    state.undoSnapshot = state.history.slice();
    state.history = [];
    persistHistory();
    renderStatsAndHistory();
    showToast("Travel history cleared.", true);
  }

  function undoClearHistory() {
    if (!state.undoSnapshot) return;
    state.history = state.undoSnapshot;
    state.undoSnapshot = null;
    persistHistory();
    renderStatsAndHistory();
    dom.toast.classList.add("hidden");
    if (toastTimer) window.clearTimeout(toastTimer);
    showToast("Travel history restored!");
  }

  function toggleSound() {
    const next = !SoundFX.isEnabled();
    SoundFX.setEnabled(next);
    persistState();
    renderSoundToggle();
    if (next) SoundFX.playSelect();
  }

  function resetApp() {
    if (state.isTeleporting) return;
    if (state.isDoorOpen) closeDoor(true);
    state.currentLocationId = "hostel";
    state.selectedDestId = "rvce";
    state.history = [];
    state.undoSnapshot = null;
    dom.arrivalCard.classList.add("hidden");
    persistState();
    persistHistory();
    renderOriginOptions();
    renderDestinations();
    renderPreviewAndTheme();
    renderStatsAndHistory();
    SoundFX.playDoorClose();
    showToast("Portal reset to Hostel (BLR).");
  }

  // ---- Wire Events ----
  dom.teleportBtn.addEventListener("click", startTeleport);
  dom.closeDoorBtn.addEventListener("click", () => closeDoor(false));
  dom.clearHistoryBtn.addEventListener("click", clearHistory);
  dom.toastUndoBtn.addEventListener("click", undoClearHistory);
  dom.soundToggle.addEventListener("click", toggleSound);
  dom.resetAppBtn.addEventListener("click", resetApp);

  dom.originSelect.addEventListener("change", (event) => {
    const nextId = event.target.value;
    if (!LOCATIONS[nextId] || state.isTeleporting) return;
    state.currentLocationId = nextId;
    persistState();
    if (state.isDoorOpen) closeDoor(true);
    renderOriginOptions();
    renderDestinations();
    renderPreviewAndTheme();
    SoundFX.playSelect();
  });

  // Keyboard shortcuts for snappy live hackathon demos
  document.addEventListener("keydown", (event) => {
    const tag = (event.target && event.target.tagName) || "";
    const inFormControl = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    if (inFormControl) return;

    if (event.key >= "1" && event.key <= "5") {
      const idx = Number(event.key) - 1;
      const dest = DESTINATIONS[idx];
      if (dest) selectDestination(dest.id);
      return;
    }

    if (event.key === "Escape") {
      closeDoor(false);
      return;
    }

    if (event.key === "m" || event.key === "M") {
      toggleSound();
      return;
    }

    // Trigger teleport with Enter when not focused directly on an action button
    if (event.key === "Enter" && tag !== "BUTTON" && !state.isTeleporting) {
      event.preventDefault();
      startTeleport();
    }
  });

  // ---- Initial Render ----
  renderSoundToggle();
  renderOriginOptions();
  renderDestinations();
  renderPreviewAndTheme();
  renderStatsAndHistory();
  setLoadingProgress(0);
})();
