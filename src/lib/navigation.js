// One map of the app's sections, read by the sidebar, the phone tabs, the More
// page and the page header, so names and grouping stay the same everywhere.

export const NAV_GROUPS = [
  {
    labelKey: "nav.group.daily",
    items: [
      { route: "index", href: "/", title: "ቤተ ቅኔ", englishKey: "nav.home", icon: "home-outline" },
      { route: "today", href: "/today", title: "ዮም", englishKey: "nav.today", icon: "today-outline", badge: "today" },
    ],
  },
  {
    labelKey: "nav.group.learn",
    items: [
      { route: "learn", href: "/learn", title: "ትምህርት", englishKey: "nav.learn", icon: "school-outline" },
      { route: "read", href: "/read", title: "ንባበ ቅኔ", englishKey: "nav.read", icon: "book-open-text" },
      { route: "verb-roots", href: "/verb-roots", title: "ግሲ", englishKey: "nav.verbs", icon: "list-outline" },
      { route: "agebab", href: "/agebab", title: "አገባብ", englishKey: "nav.agebab", icon: "school-outline" },
      { route: "bet", href: "/bet", title: "የቅኔ ቤቶች", englishKey: "nav.bet", icon: "layers" },
      { route: "blog", href: "/blog", title: "ቅኔ", englishKey: "nav.qine", icon: "create-outline" },
      { route: "review", href: "/review", title: "ቀጸላ", englishKey: "nav.review", icon: "refresh-outline" },
    ],
  },
  {
    labelKey: "nav.group.library",
    items: [
      { route: "dictionary", href: "/dictionary", title: "መዝገበ ቃላት", englishKey: "nav.dictionary", icon: "book-outline" },
      { route: "zikir", href: "/zikir", title: "ዝክረ ዕለት", englishKey: "nav.zikir", icon: "scroll-text" },
      { route: "meaqeni", href: "/meaqeni", title: "መዐቀኒ", englishKey: "nav.meters", icon: "grid-outline" },
      { route: "zema", href: "/zema", title: "ዜማ", englishKey: "nav.chant", icon: "musical-notes-outline" },
    ],
  },
  {
    labelKey: "nav.group.practise",
    items: [
      { route: "game", href: "/game", title: "ተውኔት", englishKey: "nav.games", icon: "game-controller-outline" },
      { route: "verb-quiz", href: "/verb-quiz", title: "ግሲ ፈተና", englishKey: "nav.quiz", icon: "quiz-outline" },
      { route: "progress", href: "/progress", title: "ልህቀት", englishKey: "nav.progress", icon: "stats-chart-outline" },
    ],
  },
];

// A group's items as this device lists them: items on trial (lab: true) only with ?lab=1 on.
export const labItems = (items, lab) => items.filter((item) => !item.lab || lab?.on);

// Phone bottom tabs; the full menu (every section, in groups) is the last tab. There is no room
// for a translation under a tab, so tabs are in the learner's own language; the page they open
// carries the ግዕዝ name as its title.
export const TABS = [
  { route: "index", href: "/", labelKey: "tab.home", icon: "home-outline", badge: "today" },
  { route: "verb-roots", href: "/verb-roots", labelKey: "tab.verbs", icon: "list-outline" },
  { route: "agebab", href: "/agebab", labelKey: "tab.agebab", icon: "school-outline" },
  { route: "blog", href: "/blog", labelKey: "tab.qine", icon: "create-outline" },
  { route: "more", href: "/more", labelKey: "tab.menu", icon: "more-horizontal" },
];

// title: a ግዕዝ name, or titleKey for a name that is translated.
const GAME = (title, englishKey) => ({ title, englishKey, parent: "game", backTo: "/game" });
const GAME_T = (titleKey) => ({ titleKey, parent: "game", backTo: "/game" });

// Pages that aren't sections themselves: games open from the Games hub.
const EXTRA_PAGES = {
  shooter: GAME("ቀስት"),
  kal: GAME("ቃል"),
  "memory-match": GAME_T("game.memory"),
  "guess-action": GAME_T("game.guess"),
  unscramble: GAME_T("game.unscramble"),
  lightning: GAME_T("game.lightning"),
  "verb-sort": GAME_T("game.sort"),
  "boss-battle": GAME_T("game.boss"),
  heads: GAME("ርእስ", "game.heads"),
  account: { titleKey: "nav.account" },
  "day-note": { titleKey: "daynote.title", backTo: "/more" },
  about: { title: "በእንተ ቤተ ቅኔ", englishKey: "nav.about" },
  more: { title: "ቤተ ቅኔ", englishKey: "nav.menuTitle" },
};

const SECTIONS = Object.fromEntries(NAV_GROUPS.flatMap((g) => g.items.map((item) => [item.route, { ...item, sectionKey: g.labelKey }])));

// Header details for a drawer route: title, its name in the app's language, section
// label and back target. t (from useT) turns the keys into words; without it the keys
// come back as they are.
export function pageInfo(route, t = (key) => key) {
  const item = SECTIONS[route] || EXTRA_PAGES[route];
  if (!item) return { title: "" };
  const parent = item.parent && SECTIONS[item.parent];
  return {
    ...item,
    title: item.title ?? t(item.titleKey),
    english: item.englishKey ? t(item.englishKey) : undefined,
    section: parent ? parent.title : item.sectionKey ? t(item.sectionKey) : undefined,
  };
}

// Which section a route belongs to, for highlighting the sidebar and tabs.
export function sectionOf(route) {
  return EXTRA_PAGES[route]?.parent || route;
}

export const isEthiopic = (text) => /[ሀ-፿]/.test(text || "");
