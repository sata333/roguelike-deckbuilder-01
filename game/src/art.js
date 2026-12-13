// All art is inline SVG drawn in code — no images, no network.
const eye = (x, y, r = 4) => `<circle cx="${x}" cy="${y}" r="${r + 2.5}" fill="#fff"/><circle cx="${x}" cy="${y}" r="${r}" fill="#10222b"/>`;

const ART = {
  crab: (c) => `
    <g stroke="${c}" stroke-width="7" stroke-linecap="round" fill="none">
      <path d="M38 118 L14 138"/><path d="M46 132 L24 156"/><path d="M162 118 L186 138"/><path d="M154 132 L176 156"/></g>
    <circle cx="30" cy="72" r="24" fill="${c}"/><circle cx="170" cy="72" r="24" fill="${c}"/>
    <path d="M14 58 Q30 44 44 60 Q30 66 14 58Z" fill="#0b2e3a"/><path d="M186 58 Q170 44 156 60 Q170 66 186 58Z" fill="#0b2e3a"/>
    <ellipse cx="100" cy="112" rx="58" ry="40" fill="${c}"/>
    <ellipse cx="100" cy="100" rx="58" ry="34" fill="#ffffff" opacity="0.16"/>
    <circle cx="100" cy="104" r="17" fill="none" stroke="#ffd166" stroke-width="6"/>
    <path d="M100 87 V121 M83 104 H117" stroke="#ffd166" stroke-width="5"/>
    <path d="M84 78 L78 56 M116 78 L122 56" stroke="${c}" stroke-width="6" stroke-linecap="round"/>
    ${eye(78, 52, 5)}${eye(122, 52, 5)}`,
  jelly: (c) => `
    <g stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.85">
      <path d="M58 108 Q48 140 60 168"/><path d="M84 114 Q76 148 88 176"/><path d="M116 114 Q124 148 112 176"/><path d="M142 108 Q152 140 140 168"/></g>
    <path d="M38 112 Q38 40 100 36 Q162 40 162 112 Q146 96 130 112 Q114 96 100 112 Q84 96 70 112 Q54 96 38 112Z" fill="${c}"/>
    <path d="M58 96 Q62 54 100 50" stroke="#fff" stroke-width="7" fill="none" opacity="0.45" stroke-linecap="round"/>
    <rect x="88" y="18" width="24" height="16" rx="4" fill="#8a5a2b"/>
    <circle cx="100" cy="80" r="15" fill="#fff3c4"/>${eye(78, 84, 4)}${eye(122, 84, 4)}
    <path d="M92 100 Q100 106 108 100" stroke="#10222b" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  eel: (c) => `
    <path d="M16 150 Q60 96 104 128 Q146 158 178 104" stroke="${c}" stroke-width="30" fill="none" stroke-linecap="round"/>
    <path d="M16 150 Q60 96 104 128 Q146 158 178 104" stroke="#ffffff" stroke-width="9" fill="none" opacity="0.28" stroke-linecap="round"/>
    <g fill="#ffd166"><circle cx="56" cy="118" r="7"/><circle cx="98" cy="130" r="7"/><circle cx="140" cy="138" r="7"/></g>
    <ellipse cx="178" cy="98" rx="24" ry="19" fill="${c}" transform="rotate(-38 178 98)"/>
    <path d="M192 84 L206 74 M196 96 L212 92" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
    ${eye(172, 90, 5)}
    <path d="M40 128 L26 104 L58 112Z" fill="#ffd166"/><path d="M118 146 L112 172 L140 156Z" fill="#ffd166"/>`,
  knight: (c) => `
    <path d="M62 176 L70 108 H130 L138 176Z" fill="#2c5f63"/>
    <path d="M52 116 Q52 46 100 40 Q148 46 148 116 Q124 104 100 116 Q76 104 52 116Z" fill="${c}"/>
    <rect x="72" y="76" width="56" height="10" rx="5" fill="#0b2e3a"/>
    <circle cx="86" cy="81" r="4" fill="#ffd166"/><circle cx="114" cy="81" r="4" fill="#ffd166"/>
    <path d="M100 40 Q104 14 128 10 Q112 26 112 42Z" fill="#ff5d73"/>
    <g fill="#e8f4f2"><circle cx="66" cy="58" r="8"/><circle cx="134" cy="58" r="8"/><circle cx="100" cy="130" r="9"/></g>
    <path d="M146 96 L182 60" stroke="#d9e6e2" stroke-width="9" stroke-linecap="round"/>
    <path d="M138 104 L156 122" stroke="#8a5a2b" stroke-width="8" stroke-linecap="round"/>
    <path d="M34 104 Q22 140 44 164 Q62 140 54 104Z" fill="#ffd166"/>`,
  angler: (c) => `
    <path d="M96 66 Q104 24 140 22" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="146" cy="24" r="13" fill="#fff3c4"/><circle cx="146" cy="24" r="22" fill="#ffd166" opacity="0.25"/>
    <ellipse cx="100" cy="122" rx="66" ry="48" fill="${c}"/>
    <path d="M40 122 L8 96 L14 150Z" fill="${c}" opacity="0.8"/>
    <path d="M96 142 Q138 150 164 124 Q150 164 104 162Z" fill="#2a1740"/>
    <g fill="#fff"><path d="M112 146 l6 14 l6-14Z"/><path d="M132 148 l6 14 l6-14Z"/><path d="M120 162 l6-12 l6 12Z"/></g>
    ${eye(128, 106, 6)}
    <path d="M84 82 Q100 70 118 82" stroke="#fff" stroke-width="6" fill="none" opacity="0.4" stroke-linecap="round"/>`,
  gull: (c) => `
    <path d="M92 104 Q40 60 8 78 Q44 118 90 122Z" fill="${c}"/>
    <path d="M112 100 Q160 48 192 66 Q158 112 114 118Z" fill="#cfe3de"/>
    <ellipse cx="102" cy="122" rx="34" ry="28" fill="${c}"/>
    <circle cx="126" cy="92" r="20" fill="${c}"/>
    <path d="M144 92 L176 100 L144 108Z" fill="#ffb454"/>
    ${eye(130, 88, 4)}
    <path d="M108 74 Q126 62 140 72 L124 84Z" fill="#ff5d73"/>
    <path d="M94 148 L90 172 M112 148 L116 172" stroke="#ffb454" stroke-width="6" stroke-linecap="round"/>`,
  warden: (c) => `
    <path d="M56 182 L66 96 H134 L144 182Z" fill="#173f4a"/>
    <path d="M66 96 L100 150 L134 96 L126 182 H74Z" fill="${c}" opacity="0.85"/>
    <circle cx="100" cy="66" r="34" fill="#f2c9a0"/>
    <path d="M64 62 Q66 24 100 22 Q134 24 136 62 L122 50 Q100 62 78 50Z" fill="#ffd166"/>
    <circle cx="100" cy="30" r="9" fill="#5fb2e8"/>
    ${eye(86, 68, 4)}${eye(114, 68, 4)}
    <path d="M88 86 Q100 92 112 86" stroke="#7a3b2e" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M150 178 V44" stroke="#8a5a2b" stroke-width="8" stroke-linecap="round"/>
    <path d="M150 44 Q176 30 182 58 Q164 66 150 58Z" fill="#5fb2e8"/>
    <circle cx="100" cy="122" r="13" fill="none" stroke="#ffd166" stroke-width="5"/>`,
  kraken: (c) => `
    <g stroke="${c}" stroke-width="15" fill="none" stroke-linecap="round">
      <path d="M52 130 Q24 156 40 182"/><path d="M84 142 Q70 172 92 184"/><path d="M120 142 Q134 172 112 184"/><path d="M150 130 Q178 156 162 182"/></g>
    <path d="M44 132 Q40 44 100 38 Q160 44 156 132 Q128 116 100 132 Q72 116 44 132Z" fill="${c}"/>
    <g fill="none" stroke="#ffd166" stroke-width="5"><circle cx="70" cy="76" r="11"/><circle cx="132" cy="70" r="9"/></g>
    <path d="M70 65 V87 M59 76 H81 M132 61 V79 M123 70 H141" stroke="#ffd166" stroke-width="4"/>
    ${eye(86, 104, 6)}${eye(118, 104, 6)}
    <path d="M84 124 Q100 114 116 124" stroke="#10222b" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  boss: (c) => `
    <g stroke="#ff8a5c" stroke-width="17" fill="none" stroke-linecap="round">
      <path d="M40 138 Q6 164 26 192"/><path d="M76 150 Q58 182 86 194"/><path d="M128 150 Q146 182 118 194"/><path d="M164 138 Q198 164 178 192"/></g>
    <circle cx="100" cy="98" r="66" fill="#123c4c"/>
    <circle cx="100" cy="98" r="66" fill="none" stroke="${c}" stroke-width="9"/>
    <circle cx="100" cy="98" r="50" fill="#eaf6f3"/>
    <g stroke="#123c4c" stroke-width="5" stroke-linecap="round">
      <path d="M100 54 V64"/><path d="M100 132 V142"/><path d="M56 98 H66"/><path d="M134 98 H144"/>
      <path d="M69 67 L76 74"/><path d="M124 122 L131 129"/><path d="M131 67 L124 74"/><path d="M76 122 L69 129"/></g>
    <path d="M100 98 L100 64" stroke="#ff5d73" stroke-width="7" stroke-linecap="round"/>
    <path d="M100 98 L128 112" stroke="#123c4c" stroke-width="8" stroke-linecap="round"/>
    <circle cx="100" cy="98" r="9" fill="${c}"/>
    ${eye(80, 84, 4)}${eye(120, 84, 4)}
    <path d="M52 44 L66 14 L84 38 L100 8 L116 38 L134 14 L148 44 Q100 30 52 44Z" fill="${c}"/>
    <circle cx="100" cy="30" r="7" fill="#ff5d73"/>`,
};

export function enemyArt(kind, hue) {
  const draw = ART[kind] || ART.crab;
  return `<svg viewBox="0 0 200 200" class="enemy-svg" aria-hidden="true">${draw(hue)}</svg>`;
}

export function priestArt() {
  return `<svg viewBox="0 0 200 220" class="priest-svg" aria-hidden="true">
    <path d="M52 214 L66 108 Q100 88 134 108 L148 214Z" fill="#0e4d5c"/>
    <path d="M66 108 Q100 88 134 108 L128 214 H72Z" fill="#12707f"/>
    <path d="M72 214 L84 128 Q100 138 116 128 L128 214Z" fill="#ffd166" opacity="0.9"/>
    <circle cx="100" cy="72" r="30" fill="#f2c9a0"/>
    <path d="M68 70 Q70 34 100 32 Q130 34 132 70 Q116 54 100 62 Q84 54 68 70Z" fill="#08303e"/>
    <path d="M100 32 Q104 10 124 8 Q110 22 112 34Z" fill="#ff7a59"/>
    <circle cx="100" cy="44" r="7" fill="#5fb2e8"/>
    ${eye(89, 74, 3.5)}${eye(111, 74, 3.5)}
    <path d="M92 88 Q100 93 108 88" stroke="#7a3b2e" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path d="M140 150 L168 62" stroke="#8a5a2b" stroke-width="8" stroke-linecap="round"/>
    <circle cx="170" cy="54" r="16" fill="#fff3c4"/><circle cx="170" cy="54" r="26" fill="#ffd166" opacity="0.28"/>
    <rect x="158" y="34" width="24" height="8" rx="3" fill="#8a5a2b"/>
    <path d="M62 128 Q40 150 48 178" stroke="#0e4d5c" stroke-width="16" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="112" r="10" fill="none" stroke="#ffd166" stroke-width="4"/>
  </svg>`;
}

// Layered drowned-archipelago backdrop: sky, moon, clock towers, sea.
export function backdrop() {
  return `<svg class="backdrop" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#06232f"/><stop offset="0.55" stop-color="#0a3d4d"/><stop offset="1" stop-color="#0e5a63"/>
      </linearGradient>
      <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0f6a6e"/><stop offset="1" stop-color="#04222e"/>
      </linearGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#sky)"/>
    <g fill="#dff6f0">${Array.from({ length: 70 }, (_, i) =>
      `<circle cx="${(i * 173) % 1280}" cy="${(i * 67) % 300}" r="${1 + (i % 3) * 0.7}" opacity="${0.35 + (i % 5) * 0.13}"/>`).join('')}</g>
    <circle cx="1085" cy="118" r="58" fill="#fdf3d0"/><circle cx="1085" cy="118" r="86" fill="#fdf3d0" opacity="0.14"/>
    <circle cx="1062" cy="100" r="10" fill="#e8d9ae"/><circle cx="1104" cy="136" r="7" fill="#e8d9ae"/>
    <g fill="#082f3d">
      <path d="M0 470 L90 400 L150 470Z"/><path d="M180 470 L260 418 L330 470Z"/>
      <path d="M880 470 L980 402 L1070 470Z"/><path d="M1120 470 L1210 414 L1280 470Z"/>
      <rect x="396" y="300" width="54" height="180"/><path d="M388 300 L423 252 L458 300Z"/>
      <rect x="700" y="330" width="44" height="150"/><path d="M694 330 L722 288 L750 330Z"/>
      <rect x="120" y="356" width="38" height="124"/><path d="M114 356 L139 320 L164 356Z"/>
    </g>
    <g fill="#ffd166" opacity="0.9">
      <circle cx="423" cy="336" r="17"/><circle cx="722" cy="362" r="13"/><circle cx="139" cy="382" r="11"/>
      <rect x="412" y="392" width="9" height="14"/><rect x="428" y="392" width="9" height="14"/>
      <rect x="714" y="402" width="8" height="12"/><rect x="730" y="402" width="8" height="12"/>
    </g>
    <g stroke="#082f3d" stroke-width="5" stroke-linecap="round">
      <path d="M423 336 L423 324"/><path d="M423 336 L433 342"/><path d="M722 362 L722 353"/><path d="M722 362 L729 366"/>
    </g>
    <rect y="468" width="1280" height="252" fill="url(#sea)"/>
    <g stroke="#7fd1c0" stroke-width="3" fill="none" opacity="0.5" stroke-linecap="round">
      ${Array.from({ length: 9 }, (_, i) =>
        `<path d="M${-40 + (i % 3) * 60} ${500 + i * 26} q60 -16 120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0"/>`).join('')}
    </g>
    <path d="M1010 470 q75 26 150 0 l-14 130 q-61 18 -122 0Z" fill="#fdf3d0" opacity="0.12"/>
  </svg>`;
}
