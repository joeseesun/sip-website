/**
 * [INPUT]: Sip 扩展的歪头猫轮廓和书桌色板。
 * [OUTPUT]: readingRoom 绘制窗景，companion 绘制章节猫及道具。
 * [POS]: 无脚本也可见。页面与分享图共用同一组矢量图。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
const paw = '<path fill="#211f29" d="M0 0q0-13 13-13T26 0Q26 12 13 12T0 0"/><path fill="none" stroke="#504854" stroke-width="1.4" stroke-linecap="round" d="M9 6v5m8-5v5"/>';
const heart = '<path d="M0 4C-8-5-15 5 0 15 15 5 8-5 0 4" fill="#fa6443"/>';
const head = `<g class="ears">
  <path fill="#1e1b24" d="M10 106 9.5 40Q9.5 34.5 14.5 36.2L38 45Q50 40 62 40.5L78.5 21.5Q82.5 17 85 22.5L94 49Q106 64 104 88L103 106Z"/>
  <g transform="rotate(-11 54 74)">
    <g class="look">
      ${[36,72].map(x=>`<ellipse cx="${x}" cy="73" rx="14.5" ry="15.8" fill="#fff3c4"/>
        <g class="pupil"><ellipse cx="${x}" cy="73" rx="7.2" ry="9.8" fill="#1e1b24"/>
        <circle cx="${x-2.6}" cy="68.5" r="1.75" fill="white"/></g>`).join('')}
    </g>
    <g class="grin" style="display:none">
      <path d="M26 76q9-15 19 0m18 0q10-15 19 0" fill="none" stroke="#fff3c4" stroke-width="3.4" stroke-linecap="round"/>
      <path stroke="#ed937e" stroke-linecap="round" stroke-width="5" d="M26 85h7m41 0h7"/>
    </g>
    <path fill="#f3976c" d="M50.5 84.5Q54 82.8 57.5 84.5Q58 88 54 90.2Q50 88 50.5 84.5Z"/>
  </g></g>`;

const phones = `<g fill="none" stroke-linecap="round">
  <path d="M6 78Q-1 23 53 23Q107 23 106 76" stroke="#482828" stroke-width="5"/>
  <path d="M17 38Q51 3 93 38" stroke="#f87524" stroke-width="9"/>
  <path d="M6 70v17m99-17v17" stroke="#a5411b" stroke-width="17"/>
  <path d="M3 70v15m105-15v15" stroke="#ff9634" stroke-width="12"/>
  <path d="M1 71v5m105-5v5" stroke="#ffd494" stroke-width="3"/></g>`;

const print = '<g fill="currentColor"><ellipse rx="5" ry="4"/><circle cx="-6" cy="-4" r="1.9"/><circle cx="-2" cy="-7" r="2.1"/><circle cx="3" cy="-7" r="2.1"/><circle cx="6.7" cy="-3" r="1.9"/></g>';
const props = {
  stretch:`<g class="stretches"><path d="M17 99Q-1 92-5 60M90 99Q109 94 118 63" fill="none" stroke="#211f29" stroke-width="17" stroke-linecap="round"/>
    <g transform="translate(-15 55) scale(.86)">${paw}<g style="color:#f59280" transform="translate(13 2)">${print}</g></g>
    <g transform="translate(106 58) scale(.86)">${paw}<g style="color:#f59280" transform="translate(13 2)">${print}</g></g></g>
    <path d="M24 23l-5-9m15 10 3-12M9 30l-9-5" stroke="#eb8133" fill="none" stroke-linecap="round" stroke-width="4"/>`,
  shelf:`<g stroke-linejoin="round" stroke-width="3.5">
    <rect x="-5" y="92" width="77" height="14" rx="5" fill="#fff6dd" stroke="#c1502b"/>
    <path d="M19 95v15l5-4 5 4V95" fill="#ee6632"/>
    <rect x="-9" y="106" width="88" height="13" rx="5" fill="#fff6dd" stroke="#548576"/>
    <path d="M4 112h49" stroke="#dec298" stroke-width="2"/></g>`,
  ponder:`<path d="M4 36q-4-10-13-7t-2 16q8 5 17-2" fill="#fffaf1" stroke="#8b6bad" stroke-width="3"/>
    <circle cx="8" cy="50" r="3" fill="#8b6bad"/>
    <path d="M-5 10q-1-11 11-11t6 14q-6 3-6 9m0 8v1" stroke="#78499e" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  artist:`<g transform="translate(53 107) rotate(-8)">
    <rect x="-33" y="-19" width="66" height="40" rx="4" fill="#fffdf3" stroke="#bb5935" stroke-width="2.5"/>
    <circle cx="14" cy="-7" r="6" fill="#ff8a35"/>
    <path d="M-28 15V7L-12-8 4 5 12-1 28 11V15Z" fill="#589586"/>
    <path d="M-28 15 0 0 19 15Z" fill="#265f58"/></g>`,
  trail:`<g class="tracks" style="color:#bd5429">
    <g transform="translate(109 39) rotate(30) scale(1.2)">${print}</g>
    <g transform="translate(107 17) rotate(40) scale(1.3)">${print}</g>
    <g transform="translate(131 6) rotate(57) scale(1.4)">${print}</g></g>`,

  read:'<path d="M6 101Q28 94 55 104Q77 94 106 101V120H6Z" fill="#fff1ce" stroke="#c9632e" stroke-width="3"/><path d="M55 104v16" stroke="#e2ab68" stroke-width="2"/>',
  listen: phones,
  save:'<g transform="rotate(8 54 28)"><path d="M20 36V14H89V36H62L55 43V36Z" fill="#659386"/><path stroke="white" stroke-width="3" stroke-linecap="round" d="M30 25h25m7 0h16"/></g>',
  love:`<g transform="translate(39 6) rotate(-12) scale(1.9)">${heart}</g>`,
  ask:'<text x="32" y="35" font-size="39" font-weight="800" fill="#e96625" transform="rotate(-12 32 35)">?</text>',
  get:'<path d="M38 8V32m-10-9 10 10 10-10" fill="none" stroke="#ef6b25" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
};
export function companion(mode) {
  return `<svg class="companion buddy-${mode}" viewBox="-6 0 122 121" aria-hidden="true">
    ${head}<path d="M0 106h110" stroke="#db9961" stroke-width="3" stroke-linecap="round"/>
    ${props[mode]}<g transform="translate(13 102) scale(.84)">${paw}</g>
    <g transform="translate(79 102) scale(.84)">${paw}</g></svg>`;
}

export function readingRoom() {
  return `<svg class="room" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 660 500">
  <defs>
    <clipPath id="window"><path d="M94 415V264a236 236 0 0 1 472 0v151Z"/></clipPath>
    <linearGradient id="apricot" x2="0" y2="1">
      <stop stop-color="#ffab43"/><stop offset="1" stop-color="#ffebaf"/>
    </linearGradient>
    <linearGradient id="tea" x2="1" y2=".35">
      <stop stop-color="#ffaf46"/><stop offset="1" stop-color="#f56b20"/>
    </linearGradient>
    <path id="leaf" d="M0 0Q-24-43-2-83Q29-52 0 0" />
    <g id="plant">
      <path stroke="#536b56" fill="none" stroke-width="5" d="M0 0q2-93-16-152m10 80 45-45m-42 83-64-67"/>
      <g fill="#42685a"><use href="#leaf" transform="translate(-12 -115) rotate(-20) scale(1.25)"/>
        <use href="#leaf" transform="translate(20 -100) rotate(29)"/>
        <use href="#leaf" transform="translate(-32 -62) rotate(-52) scale(1.12)"/></g>
      <g fill="#8ba273"><use href="#leaf" transform="translate(-3 -69) rotate(-39)"/>
        <use href="#leaf" transform="translate(0 -39) rotate(43) scale(1.14)"/>
        <use href="#leaf" transform="rotate(-62)"/></g>
    </g>
  </defs>
  <ellipse cx="330" cy="439" rx="312" ry="26" fill="#b85c1f" opacity=".11"/>
  <g clip-path="url(#window)">
    <path fill="url(#apricot)" d="M80 10h500v420H80Z"/>
    <circle cx="339" cy="241" r="177" fill="#ffe497" opacity=".55"/>
    <circle cx="339" cy="241" r="140" fill="#fff1ba" opacity=".7"/>
    <g class="clouds" fill="#fff5d4">
      <path d="M56 193q21-33 50-22c12-38 65-39 79-7q30-6 48 29Z"/>
      <path d="M427 154q15-18 33-14c11-32 55-32 62 4q27-6 43 10Z"/>
    </g>
    <path fill="#f79b49" d="M72 247q88-24 245 59 143-111 262-68v196H72Z"/>
    <path fill="#e57a3b" d="M70 272q150-50 306 90 91-125 229-96v169H70Z"/>
    <path fill="#c95c32" d="M62 290q200 19 364 106 76-92 174-72v102H62Z"/>
  </g>
  <g class="flight">
    <path d="M438 97c30-43 98 2 75 17-21 15-38-43 36-53" fill="none" stroke="#a85529" stroke-width="2.7" stroke-dasharray="5 8" stroke-linecap="round"/>
    <g transform="translate(542 38) rotate(-6)">
      <path fill="#ef7834" d="M0 17 78 0 43 61 29 36 20 48 17 30Z"/>
      <path fill="#fff5cf" stroke="#ed893c" stroke-width="2.5" stroke-linejoin="round" d="M0 17 78 0 43 61 29 36 78 0 17 30Z"/>
    </g>
  </g>
  <g transform="translate(127 416) rotate(-10) scale(.82)"><use href="#plant"/></g>
  <g transform="translate(534 402) rotate(20) scale(.88)"><use href="#plant"/></g>
  <g class="pet" transform="translate(162 12) scale(3)">
    ${head}
    <g fill="none" stroke="#fc7823" stroke-linecap="round" stroke-width="2.1"><path d="M0 38l-8-6m14 1-3-9m-6 21-11-1"/></g>
    <g class="love" opacity="0">
      <g transform="translate(3 8) rotate(-16) scale(1.5)">${heart}</g>
      <g transform="translate(104 25) rotate(10)">${heart}</g>
      <g transform="translate(117 39) rotate(21) scale(.68)">${heart}</g>
    </g>
    <g class="phones" opacity="0">${phones}</g>
  </g>
  <g stroke-linejoin="round">
    <g transform="translate(13 391) rotate(-4)">
      <rect x="6" width="148" height="38" rx="10" fill="#315e55"/>
      <path fill="#f7d6a0" d="M16 6h135v25H16q-8-12 0-25"/>
      <path d="M35 14v31l11-7 10 7V14Z" fill="#ed6330"/>
      <rect x="28" y="-35" width="141" height="35" rx="9" fill="#69372d"/>
      <path fill="#ffedc1" d="M24-30h135q5 12 0 24H24q6-13 0-24"/>
    </g>
    <path fill="#8e4028" stroke="#8e4028" stroke-width="9" d="M127 328q117-29 204 15 101-44 206-21v117q-119-16-206 25-108-36-204-17Z"/>
    <path fill="#efbc78" stroke="#d99350" stroke-width="4" d="M130 317q118-27 201 10 98-49 203-19v120q-119-12-203 28-108-41-201-20Z"/>
    <path fill="#fff0c8" d="M135 300Q248 273 331 317V449Q231 393 135 426Z"/>
    <path fill="#fffbed" d="M331 317Q419 265 527 297V416Q430 394 331 449Z"/>
    <g fill="none" stroke-linecap="round">
      <path stroke="#deb477" stroke-width="5" d="M331 317V449"/>
      <path stroke="#e1bb80" stroke-width="5" d="M162 344q63-12 136 11m-136 13q64-11 136 11m-136 13q32-6 82 1M363 351q62-25 138-12M363 375q60-25 138-12M363 398q40-19 93-18"/>
      <path stroke="#ffd442" opacity=".65" stroke-width="14" d="M364 373q32-14 66-15"/>
    </g>
    <path fill="#f76626" d="M455 289l24 1 4 166-15-13-11 18Z"/>
    <g transform="translate(202 308) rotate(-5) scale(2.42)">${paw}</g>
    <g transform="translate(395 302) rotate(-9) scale(2.42)"><g class="wave">${paw}</g></g>
    <g transform="translate(500 335)">
      <ellipse cx="62" cy="101" rx="77" ry="11" fill="#764125" opacity=".14"/>
      <path d="M96 39c56-13 43 43 6 41" stroke="#ce541e" stroke-width="13" fill="none"/>
      <path d="M7 17h102q0 80-28 84H35Q7 96 7 17Z" fill="url(#tea)"/>
      <ellipse cx="58" cy="18" rx="51" ry="11" fill="#ffdd9c"/>
      <ellipse cx="58" cy="20" rx="44" ry="7.5" fill="#783d2c"/>
      <g fill="#fff3d4" transform="translate(56 66) rotate(11)">
        <path d="M-13 5q12-24 26 0t-14 8q-21 7-12-8"/>
        <ellipse cx="-15" cy="-7" rx="4" ry="6"/><ellipse cx="-5" cy="-15" rx="4" ry="6"/>
        <ellipse cx="6" cy="-15" rx="4" ry="6"/><ellipse cx="16" cy="-7" rx="4" ry="6"/>
      </g>
      <path class="steam" d="M47-3c-17-22 13-30-4-55m25 49c-10-17 13-26 2-41" stroke="#fff3ce" stroke-width="5" fill="none" stroke-linecap="round"/>
    </g>
  </g>
  </svg>`;
}
