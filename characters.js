/* Deutsch Abenteuer – Figuren als SVG */
'use strict';
let _uid = 0;

function fritzAccessory(acc) {
  switch (acc) {
    case 'blume':
      return `<g transform="translate(150 58)">
        ${[0, 72, 144, 216, 288].map(a => `<ellipse rx="9" ry="13" cy="-11" fill="#F6A6B2" transform="rotate(${a})"/>`).join('')}
        <circle r="8" fill="#FFD166"/></g>`;
    case 'brille':
      return `<g fill="rgba(124,156,232,.22)" stroke="#34415A" stroke-width="4.5">
        <circle cx="76" cy="93" r="18"/><circle cx="124" cy="93" r="18"/></g>
        <path d="M94 92 Q100 86 106 92" stroke="#34415A" stroke-width="4.5" fill="none"/>`;
    case 'krone':
      return `<path d="M72 44 L68 12 L85 28 L100 6 L115 28 L132 12 L128 44 Z" fill="#FFD166" stroke="#E0AD3C" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="100" cy="32" r="5" fill="#F6A6B2"/><circle cx="84" cy="36" r="3.5" fill="#7C9CE8"/><circle cx="116" cy="36" r="3.5" fill="#83C9A5"/>`;
    case 'zauberhut':
      return `<path d="M68 44 L104 0 L132 44 Z" fill="#8460CF"/>
        <ellipse cx="100" cy="44" rx="42" ry="8" fill="#6A47B8"/>
        <path d="M104 14 l2.5 5 5.5 .8 -4 3.8 1 5.4 -5 -2.6 -5 2.6 1 -5.4 -4 -3.8 5.5 -.8z" fill="#FFD166"/>
        <circle cx="90" cy="34" r="2.5" fill="#FFD166"/><circle cx="116" cy="30" r="2" fill="#FFD166"/>`;
    default: return '';
  }
}

function fritzSVG(acc) {
  const u = 'fx' + (++_uid);
  return `<svg class="char-svg" viewBox="0 0 200 230" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Fritz der Fuchs">
  <defs>
    <radialGradient id="${u}o" cx="40%" cy="30%" r="75%"><stop offset="0" stop-color="#FFB45E"/><stop offset="1" stop-color="#E8702A"/></radialGradient>
    <radialGradient id="${u}c" cx="45%" cy="30%" r="75%"><stop offset="0" stop-color="#FFFEF8"/><stop offset="1" stop-color="#F5E1C0"/></radialGradient>
    <radialGradient id="${u}b" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#86B6FF"/><stop offset="1" stop-color="#3D6FD1"/></radialGradient>
    <radialGradient id="${u}e" cx="35%" cy="35%" r="70%"><stop offset="0" stop-color="#9BE897"/><stop offset="1" stop-color="#2E9B4F"/></radialGradient>
  </defs>
  <ellipse cx="100" cy="223" rx="62" ry="7" fill="#34415A" opacity=".12"/>
  <path d="M138 196 C188 192 198 140 176 112 C172 142 156 162 132 170 Z" fill="url(#${u}o)"/>
  <path d="M176 112 C192 126 192 152 183 165 C176 150 172 134 176 112Z" fill="#FFF8EC"/>
  <rect x="38" y="140" width="42" height="58" rx="15" fill="url(#${u}b)"/>
  <rect x="44" y="168" width="30" height="16" rx="6" fill="#2F5DB8" opacity=".6"/>
  <ellipse cx="100" cy="178" rx="46" ry="44" fill="url(#${u}o)"/>
  <ellipse cx="100" cy="187" rx="28" ry="31" fill="url(#${u}c)"/>
  <ellipse cx="80" cy="218" rx="17" ry="9" fill="#5A3A2A"/>
  <ellipse cx="120" cy="218" rx="17" ry="9" fill="#5A3A2A"/>
  <path d="M70 146 C72 166 74 186 77 204" stroke="#3D6FD1" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M130 146 C128 166 126 186 123 204" stroke="#3D6FD1" stroke-width="7" fill="none" stroke-linecap="round"/>
  <ellipse cx="57" cy="182" rx="11" ry="20" fill="#E8702A" transform="rotate(22 57 182)"/>
  <ellipse cx="143" cy="182" rx="11" ry="20" fill="#E8702A" transform="rotate(-22 143 182)"/>
  <path d="M56 134 C80 150 120 150 144 134 L146 150 C120 166 80 166 54 150 Z" fill="#FFD166"/>
  <path d="M116 152 L128 190 L110 188 L104 156 Z" fill="#F5B93E"/>
  <path d="M48 72 L42 12 L94 46 Z" fill="url(#${u}o)"/>
  <path d="M55 62 L51 28 L81 48 Z" fill="#5A3A2A"/>
  <path d="M152 72 L158 12 L106 46 Z" fill="url(#${u}o)"/>
  <path d="M145 62 L149 28 L119 48 Z" fill="#5A3A2A"/>
  <path d="M100 30 C150 30 168 70 166 98 C164 128 136 146 100 146 C64 146 36 128 34 98 C32 70 50 30 100 30Z" fill="url(#${u}o)"/>
  <path d="M100 96 C122 96 158 98 163 106 C158 132 130 145 100 145 C70 145 42 132 37 106 C42 98 78 96 100 96Z" fill="url(#${u}c)"/>
  <g class="blink">
    <ellipse cx="76" cy="90" rx="14" ry="16" fill="#fff"/><ellipse cx="124" cy="90" rx="14" ry="16" fill="#fff"/>
    <circle cx="77" cy="92" r="10" fill="url(#${u}e)"/><circle cx="123" cy="92" r="10" fill="url(#${u}e)"/>
    <circle cx="77" cy="93" r="5" fill="#1E2A3A"/><circle cx="123" cy="93" r="5" fill="#1E2A3A"/>
    <circle cx="80.5" cy="88" r="3" fill="#fff"/><circle cx="126.5" cy="88" r="3" fill="#fff"/>
  </g>
  <ellipse cx="54" cy="116" rx="9" ry="6" fill="#F6A6B2" opacity=".85"/><ellipse cx="146" cy="116" rx="9" ry="6" fill="#F6A6B2" opacity=".85"/>
  <ellipse cx="100" cy="114" rx="9" ry="6.5" fill="#2B2B3A"/><ellipse cx="97" cy="112" rx="3" ry="1.6" fill="#fff" opacity=".6"/>
  <path class="mouth" d="M88 124 Q100 137 112 124" stroke="#2B2B3A" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  ${fritzAccessory(acc)}
</svg>`;
}

function lunaSVG() {
  const u = 'lu' + (++_uid);
  return `<svg class="char-svg" viewBox="0 0 200 230" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Luna die Eule">
  <defs>
    <radialGradient id="${u}p" cx="40%" cy="28%" r="80%"><stop offset="0" stop-color="#CDB7F7"/><stop offset="1" stop-color="#8460CF"/></radialGradient>
    <radialGradient id="${u}w" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#A98CE6"/><stop offset="1" stop-color="#6A47B8"/></radialGradient>
  </defs>
  <ellipse cx="100" cy="223" rx="56" ry="7" fill="#34415A" opacity=".12"/>
  <path d="M52 66 L40 24 L82 50Z" fill="url(#${u}w)"/><path d="M148 66 L160 24 L118 50Z" fill="url(#${u}w)"/>
  <ellipse cx="38" cy="152" rx="18" ry="40" fill="url(#${u}w)" transform="rotate(12 38 152)"/>
  <ellipse cx="162" cy="152" rx="18" ry="40" fill="url(#${u}w)" transform="rotate(-12 162 152)"/>
  <ellipse cx="100" cy="132" rx="68" ry="84" fill="url(#${u}p)"/>
  <ellipse cx="100" cy="166" rx="44" ry="46" fill="#F1E9FF"/>
  <path d="M80 152 q6 6 12 0 M108 152 q6 6 12 0 M90 170 q6 6 12 0 M76 186 q6 6 12 0 M104 186 q6 6 12 0" stroke="#CDB7F7" stroke-width="3" fill="none" stroke-linecap="round"/>
  <g class="blink">
    <circle cx="72" cy="102" r="25" fill="#fff"/><circle cx="128" cy="102" r="25" fill="#fff"/>
    <circle cx="74" cy="104" r="12" fill="#2B2B3A"/><circle cx="126" cy="104" r="12" fill="#2B2B3A"/>
    <circle cx="78" cy="99" r="4" fill="#fff"/><circle cx="130" cy="99" r="4" fill="#fff"/>
  </g>
  <circle cx="72" cy="102" r="28" fill="none" stroke="#34415A" stroke-width="6"/>
  <circle cx="128" cy="102" r="28" fill="none" stroke="#34415A" stroke-width="6"/>
  <path d="M90 128 L110 128 L100 144Z" fill="#FFB547"/>
  <ellipse cx="48" cy="136" rx="8" ry="5" fill="#F6A6B2" opacity=".8"/><ellipse cx="152" cy="136" rx="8" ry="5" fill="#F6A6B2" opacity=".8"/>
  <g transform="translate(100 50)"><path d="M0 0 L-24 -13 L-22 13Z" fill="#F6A6B2"/><path d="M0 0 L24 -13 L22 13Z" fill="#F6A6B2"/><circle r="7" fill="#EE8597"/></g>
  <ellipse cx="80" cy="215" rx="13" ry="6" fill="#FFB547"/><ellipse cx="120" cy="215" rx="13" ry="6" fill="#FFB547"/>
</svg>`;
}

function brunoSVG() {
  const u = 'br' + (++_uid);
  return `<svg class="char-svg" viewBox="0 0 200 230" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bruno der Bär">
  <defs>
    <radialGradient id="${u}b" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#C08A5C"/><stop offset="1" stop-color="#7A4B2A"/></radialGradient>
    <radialGradient id="${u}g" cx="40%" cy="25%" r="85%"><stop offset="0" stop-color="#8ED48F"/><stop offset="1" stop-color="#3E9A52"/></radialGradient>
  </defs>
  <ellipse cx="100" cy="223" rx="60" ry="7" fill="#34415A" opacity=".12"/>
  <ellipse cx="78" cy="214" rx="18" ry="10" fill="#7A4B2A"/><ellipse cx="122" cy="214" rx="18" ry="10" fill="#7A4B2A"/>
  <ellipse cx="100" cy="178" rx="52" ry="42" fill="url(#${u}g)"/>
  <path d="M60 204 Q100 214 140 204" stroke="#B5E6B5" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M100 168 l5 10 11 1.5 -8 7.5 2 11 -10 -5 -10 5 2 -11 -8 -7.5 11 -1.5z" fill="#FFD166"/>
  <ellipse cx="50" cy="176" rx="13" ry="24" fill="url(#${u}g)" transform="rotate(24 50 176)"/>
  <ellipse cx="150" cy="176" rx="13" ry="24" fill="url(#${u}g)" transform="rotate(-24 150 176)"/>
  <circle cx="42" cy="194" r="11" fill="#7A4B2A"/><circle cx="158" cy="194" r="11" fill="#7A4B2A"/>
  <circle cx="50" cy="50" r="23" fill="url(#${u}b)"/><circle cx="150" cy="50" r="23" fill="url(#${u}b)"/>
  <circle cx="50" cy="50" r="12" fill="#E8B98A"/><circle cx="150" cy="50" r="12" fill="#E8B98A"/>
  <circle cx="100" cy="96" r="60" fill="url(#${u}b)"/>
  <path d="M68 146 Q100 160 132 146" stroke="#2F7A40" stroke-width="10" fill="none" stroke-linecap="round"/>
  <ellipse cx="100" cy="120" rx="31" ry="23" fill="#EBC79E"/>
  <g class="blink">
    <circle cx="77" cy="88" r="8" fill="#2B1A10"/><circle cx="123" cy="88" r="8" fill="#2B1A10"/>
    <circle cx="80" cy="85" r="3" fill="#fff"/><circle cx="126" cy="85" r="3" fill="#fff"/>
  </g>
  <ellipse cx="100" cy="110" rx="11" ry="8" fill="#3A2418"/><ellipse cx="97" cy="107" rx="3.5" ry="2" fill="#fff" opacity=".5"/>
  <path d="M89 124 Q100 135 111 124" stroke="#3A2418" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <ellipse cx="62" cy="112" rx="9" ry="6" fill="#F6A6B2" opacity=".75"/><ellipse cx="138" cy="112" rx="9" ry="6" fill="#F6A6B2" opacity=".75"/>
</svg>`;
}

function mimiSVG() {
  const u = 'mi' + (++_uid);
  return `<svg class="char-svg" viewBox="0 0 200 230" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Mimi der Hase">
  <defs>
    <radialGradient id="${u}w" cx="40%" cy="28%" r="80%"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#ECE4F4"/></radialGradient>
    <radialGradient id="${u}p" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#C4A2F2"/><stop offset="1" stop-color="#8A5CD0"/></radialGradient>
  </defs>
  <ellipse cx="100" cy="223" rx="54" ry="7" fill="#34415A" opacity=".12"/>
  <rect x="122" y="146" width="40" height="52" rx="14" fill="url(#${u}p)"/>
  <ellipse cx="78" cy="216" rx="16" ry="8" fill="url(#${u}w)" stroke="#E2D6EE" stroke-width="2"/>
  <ellipse cx="122" cy="216" rx="16" ry="8" fill="url(#${u}w)" stroke="#E2D6EE" stroke-width="2"/>
  <ellipse cx="100" cy="182" rx="44" ry="38" fill="url(#${u}w)" stroke="#E2D6EE" stroke-width="3"/>
  <path d="M72 156 C74 174 76 190 80 206" stroke="#8A5CD0" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M128 156 C126 174 124 190 120 206" stroke="#8A5CD0" stroke-width="7" fill="none" stroke-linecap="round"/>
  <ellipse cx="76" cy="50" rx="16" ry="46" fill="url(#${u}w)" stroke="#E2D6EE" stroke-width="3" transform="rotate(-10 76 50)"/>
  <ellipse cx="76" cy="52" rx="8" ry="33" fill="#F6A6B2" transform="rotate(-10 76 52)"/>
  <ellipse cx="124" cy="50" rx="16" ry="46" fill="url(#${u}w)" stroke="#E2D6EE" stroke-width="3" transform="rotate(10 124 50)"/>
  <ellipse cx="124" cy="52" rx="8" ry="33" fill="#F6A6B2" transform="rotate(10 124 52)"/>
  <circle cx="100" cy="112" r="54" fill="url(#${u}w)" stroke="#E2D6EE" stroke-width="3"/>
  <g class="blink">
    <ellipse cx="80" cy="106" rx="9" ry="11" fill="#2B2B3A"/><ellipse cx="120" cy="106" rx="9" ry="11" fill="#2B2B3A"/>
    <circle cx="83" cy="102" r="3.5" fill="#fff"/><circle cx="123" cy="102" r="3.5" fill="#fff"/>
  </g>
  <path d="M94 122 L106 122 L100 129Z" fill="#EE8597" stroke="#EE8597" stroke-width="3" stroke-linejoin="round"/>
  <path d="M92 134 Q96 140 100 134 Q104 140 108 134" stroke="#2B2B3A" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M60 124 L80 127 M60 132 L80 131 M140 124 L120 127 M140 132 L120 131" stroke="#C9BBD8" stroke-width="2" stroke-linecap="round"/>
  <ellipse cx="66" cy="120" rx="9" ry="6" fill="#F6A6B2" opacity=".8"/><ellipse cx="134" cy="120" rx="9" ry="6" fill="#F6A6B2" opacity=".8"/>
</svg>`;
}

const SVG_ART = {
  tisch: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Tisch">
    <rect x="8" y="30" width="84" height="15" rx="5" fill="#C98B52"/><rect x="8" y="30" width="84" height="6" rx="3" fill="#E0A66C"/>
    <rect x="16" y="44" width="10" height="44" rx="4" fill="#A86E3C"/><rect x="74" y="44" width="10" height="44" rx="4" fill="#A86E3C"/></svg>`,
};
