import type { ItemId } from "../../../data/items";

// Hình vật phẩm dùng chung trong thanh phím nhanh, túi và công thức.
const ItemArt: Record<ItemId | "pack", string> = {
  fish: `<path fill="#5acce7" d="M2 6l10 7Q22 4 31 16 22 28 12 19L2 26Z"/><circle cx="24" cy="15" r="2" fill="#152d4b"/><path stroke="#ffffc5" d="M11 16h9"/>`,
  pearl: `<circle cx="16" cy="16" r="12" fill="#c9bcff"/><circle cx="14" cy="13" r="9" fill="#e5fcff"/><circle cx="10" cy="10" r="3" fill="#fff"/>`,
  net: `<path fill="#52788e" stroke="#ffe3a9" stroke-width="2" d="M3 4H29L26 28H6ZM10 5L24 27M4 9L17 28M20 5L28 18M22 5L8 27M28 9L15 28M12 5L4 18"/>`,
  raft: `<path stroke="#c5874b" stroke-width="6" d="M5 5v22M12 3v26M19 3v26M26 5v22"/><path stroke="#ffe1a6" stroke-width="3" d="M2 9H29M2 23H29"/>`,
  rod: `<path stroke="#e3a25c" stroke-width="3" d="M3 29L23 3"/><path stroke="#d5faf7" fill="none" d="M23 3V24Q19 29 17 22"/><circle cx="23" cy="17" r="3" fill="#ff7457"/>`,
  tonic: `<path fill="#9cefff" d="M11 3H21V10L27 16V25L22 29H10L5 25V16L11 10Z"/><path fill="#ed6a82" d="M8 17H24V24L20 27H12L8 24Z"/><path stroke="#ffc066" stroke-width="5" d="M11 4H21"/>`,
  relic: `<circle cx="16" cy="16" r="13" stroke="#ffc264" stroke-width="3" fill="#234451"/><path fill="#8effed" d="M23 5L19 19L9 27L13 13Z"/><circle cx="16" cy="16" r="3" fill="#ffdb6b"/>`,
  corn: `<path fill="#ffc144" d="M9 24Q10 0 26 3Q33 15 14 28Z"/><path stroke="#bd7729" d="m15 11 9 7m-12-2 8 7m5-17L13 23"/><path fill="#63ad51" d="M5 29Q2 19 6 11L12 23 29 17Q21 30 5 29Z"/>`,
  egg: `<path fill="#ffdfa7" d="M16 2C7 2-3 29 16 29S24 2 16 2Z"/><path fill="none" stroke="#fff8de" stroke-width="3" d="M10 17Q10 13 14 9"/>`,
  iron: `<path fill="#7a5860" d="m2 17 7-11 14-2 7 16-9 7H8Z"/><path fill="#ff8e55" d="m8 13 7-7 6 3-6 8Zm9 8 6-7 4 5-5 5Z"/>`,
  crystal: `<path fill="#439eb9" d="M14 30 5 11 17 1 27 10 21 26Z"/><path fill="#98fff1" d="M14 30 12 11 17 1 20 12Z"/><path fill="none" stroke="#ecffff" d="m6 10 6 1 8 1 6-3"/>`,
  sword: `<path fill="#cde6ed" d="M8 20 22 4 30 2 28 10 12 24Z"/><path stroke="#789aac" d="m11 22 15-16"/><path stroke="#955331" stroke-width="5" d="m4 28 7-7"/><path stroke="#ffbd59" stroke-width="4" d="m6 16 11 11"/>`,
  beacon: `<path fill="#ac5b31" d="M6 29 12 9H20L26 29Z"/><path fill="#84fff2" d="M16 1 24 8 16 16 8 8Z"/><path stroke="#ffe493" stroke-width="3" d="M2 6 5 9M30 6 27 9M10 20H22M8 25H24"/>`,
  spear: `<path stroke-width="5" d="M4 28L24 8"/><path stroke="#da914e" stroke-width="2.8" d="M4 28L24 8"/>
    <path fill="#b3cee0" d="M17 9L30 2L23 15L18 14Z"/><path stroke="#ffe596" d="M15 13L20 18M13 15L18 20"/>`,
  bow: `<path fill="none" stroke="#e9dda4" d="M5 3L28 26"/><path fill="none" stroke-width="5" d="M5 3Q-1 33 28 26"/><path fill="none" stroke-width="3" stroke="#d78947" d="M5 3Q-1 33 28 26"/><path stroke="#fff3c0" stroke-width="3" d="M7 19L12 24"/>`,
  arrow: `<path stroke-width="4" d="M6 26L25 7"/><path stroke="#e7c087" d="M6 26L25 7"/><path fill="#a6c9e0" d="M18 6L30 2L26 14L24 8Z"/><path fill="#dd6554" d="M3 29V23L10 16V22H16L9 29Z"/>`,
  hide: `<path fill="#aa683c" d="M3 4L10 8Q16 2 22 8L29 4L27 13Q22 17 29 24L24 29L16 26L8 29L3 24Q10 17 5 13Z"/><path fill="#dba268" stroke="none" d="M9 10L16 8L23 10L21 21L16 23L11 21Z"/>`,
  armor: `<path fill="#bc7442" d="M3 8L10 3Q16 12 22 3L29 8L26 14L24 12L25 28L16 30L7 28L8 12L6 14Z"/><path fill="#734532" d="M7 20L25 20V24H7Z"/><path stroke="#ffdf91" d="M14 21H18V24H14Z M11 9L16 14L21 9"/>`,
  meat: `<path stroke="#efe1c5" stroke-width="5" d="M5 27L15 17"/><ellipse cx="19" cy="14" rx="13" ry="9" transform="rotate(-40 19 14)" fill="#cc5463"/><path fill="#fcc3a3" d="M13 15Q16 5 24 8L17 17Z"/>`,
  roast: `<path stroke="#fff0d6" stroke-width="6" d="M5 27L15 17"/><path fill="#b75b2b" d="M9 19Q8 4 20 3Q31 2 29 15Q28 23 14 24Z"/><path stroke="#ffaf54" stroke-width="3" d="M14 12L18 16M19 8L24 13"/>`,
  food: `<path fill="#75bf56" d="M15 14 Q4 15 5 6 Q14 4 15 14 M15 14 Q14 3 26 4 Q26 14 15 14"/>
    <circle cx="12" cy="19" r="8" fill="#dc3959"/><circle cx="21" cy="20" r="7" fill="#ac2c56"/>
    <circle cx="16" cy="15" r="7" fill="#f15365"/><path stroke="#ffc7aa" d="M13 13l2-2M8 20l1-2M21 18h1"/> `,
  wood: `<path fill="#995431" d="M3 18L18 5Q27 1 29 14L14 28Z"/><path stroke="#e09651" stroke-width="3" d="M8 17L20 7M14 22L26 12"/>
    <ellipse cx="9" cy="22" rx="7" ry="6" transform="rotate(45 9 22)" fill="#f2bd77"/><ellipse cx="9" cy="22" rx="3" ry="2.5" stroke="#a46536" fill="none"/> `,
  stone: `<path fill="#a4b5c6" d="M2 21L8 10L17 6L25 10L30 21L23 26L9 27Z"/>
    <path fill="#647588" stroke="none" d="M4 21L15 19L23 11L29 21L23 25L9 26Z"/><path stroke="#e4edf3" d="M8 15L11 11L17 9"/> `,
  fiber: `<path fill="#d6b369" d="M9 29L3 8L8 11L8 3L15 14L19 4L20 11L29 5L21 28Z"/>
    <path stroke="#ffdf84" d="M13 25L10 11M17 26L24 12M15 24L17 15"/><path fill="#936139" d="M7 18L23 16L22 22L8 23Z"/> `,
  herb: `<path fill="#6abe6b" d="M14 23Q2 22 3 11Q15 9 14 23 M14 17Q7 4 19 2Q25 12 14 17 M14 25Q17 11 29 12Q29 25 14 25"/>
    <path fill="none" stroke="#d1ea8b" d="M10 29L14 24L17 9M14 23L8 16M15 24L24 17"/> `,
  coal: `<path fill="#435268" d="M3 21L9 10L16 4L25 8L29 21L22 27L9 26Z"/><path fill="#1c2331" d="M9 25L15 13L25 8L29 21L22 27Z"/><path stroke="#94a3b7" d="M9 15L16 8L20 9"/> `,
  axe: `<path stroke-width="6" d="M6 27L22 6"/><path stroke="#b3703d" stroke-width="3.4" d="M6 27L22 6"/>
    <path fill="#99b2bd" d="M11 5L19 4L28 12L30 20Q21 22 15 12L10 11Z"/><path stroke="#ebf7f7" d="M18 14Q23 19 28 18"/><path stroke="#fbd07b" d="M15 10L21 6M18 13L23 8"/> `,
  pick: `<path stroke-width="6" d="M6 27L23 6"/><path stroke="#c38545" stroke-width="3.4" d="M6 27L23 6"/>
    <path fill="#9fb7cd" d="M3 6Q16 0 25 9Q31 16 27 28Q24 13 11 9Z"/><path stroke="#edfffc" d="M11 6L17 7M23 11L26 16"/> `,
  torch: `<path fill="#b57846" d="M6 28L14 10L22 15L10 30Z"/>
    <path fill="#ff782e" d="M14 14Q11 8 19 4L19 9L25 1Q31 9 25 15Q20 21 14 14Z"/>
    <path fill="#ffe66f" stroke="none" d="M17 15L22 9L23 16Z"/><path stroke="#f4bf77" stroke-width="3" d="M13 14L20 18"/> `,
  bandage: `<g transform="rotate(-32 16 16)"><rect x="2" y="8" width="28" height="16" rx="5" fill="#f3e1bb"/>
    <rect x="9" y="9" width="14" height="14" rx="2" fill="#fff5dc" stroke="none"/>
    <path stroke="#d24b55" stroke-width="3" d="M16 12V20M12 16H20"/></g>`,
  rope: `<path stroke-width="7" fill="none" d="M8 26C-2 18 10 3 20 6S27 23 17 24S10 14 16 13S18 26 26 27"/>
    <path stroke="#d39b58" stroke-width="4.5" fill="none" d="M8 26C-2 18 10 3 20 6S27 23 17 24S10 14 16 13S18 26 26 27"/>
    <path stroke="#ffda87" d="M5 19L9 20M9 10L12 13M16 5L17 9M24 10L21 13M23 20L20 19"/> `,
  pack: `<path fill="none" stroke="#dda86b" stroke-width="3" d="M11 9V5Q16 0 21 5V9"/>
    <rect x="4" y="6" width="24" height="24" rx="6" fill="#c48245"/>
    <rect x="3" y="6" width="26" height="11" rx="4" fill="#edb969"/>
    <path fill="#965332" d="M8 20H24V28H8Z"/><path fill="#ffdc85" d="M13 13H19V20H13Z"/> `,
};

export function itemIcon(id: ItemId | "pack") {
  return `<svg viewBox="0 0 32 32" class="item-icon" aria-hidden="true"
    stroke="#162328" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${ItemArt[id]}</svg>`;
}
