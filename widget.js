// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: pink; icon-glyph: heartbeat;

// ─────────────────────────────────────────────────────────────
//  Расписание 216-СТ — виджет для iPhone (приложение Scriptable)
//  Какая пара идёт, сколько она длится и сколько осталось;
//  в перерыв — что дальше и через сколько.
//  Размеры: маленький, средний, большой и для экрана блокировки.
// ─────────────────────────────────────────────────────────────

const SITE_URL = "";   // нажатие на виджет откроет сайт расписания (страница установки подставляет адрес сама)
const FLIP = false;    // если виджет путает 1-ю и 2-ю неделю — поставь true

// ---------- звонки и пары (как на сайте) ----------
const SLOTS = {
  "1-2": ["9:00", "10:10"], "3-4": ["10:20", "11:30"], "5-6": ["11:40", "12:50"],
  "7-8": ["13:30", "14:40"], "9-10": ["14:50", "16:00"], "11-12": ["16:10", "17:20"]
};
const L = "Лекция", Z = "Занятие";
// [пара, предмет, тип, аудитория]
const BASE = {
  1: [
    [["3-4","Физкультура (юноши)",Z,"3 корпус"], ["7-8","Гистология",L,"Б1-4"], ["9-10","Гигиена",Z,"А4-02"]],
    [["3-4","Физкультура (девушки)",Z,""], ["5-6","Медицина катастроф",L,"Б4-07"], ["7-8","Биохимия",L,"Г4-01"], ["9-10","Микробиология",Z,"А2-06"]],
    [["3-4","Общий уход за больными",Z,"РКЦОиР"], ["7-8","Психология",L,"Б2-01"], ["9-10","Материаловедение",Z,"В4-10"]],
    [["5-6","Нормальная физиология",Z,"В3-10"], ["7-8","Лекарственные растения",Z,""], ["9-10","БЖД",Z,"А3-02"], ["11-12","Биохимия",Z,"Г3-01"]],
    [["5-6","Микробиология",L,"Б3-01"], ["9-10","ППКС",Z,"В4-02"]],
    [["3-4","Гистология",Z,"В2-01"], ["7-8","Философия",L,"Б4-07"]]
  ],
  2: [
    [["3-4","Физкультура (юноши)",Z,"3 корпус"], ["7-8","ППКС",L,"Г4-01"], ["9-10","Философия",Z,""]],
    [["3-4","Физкультура (девушки)",Z,"ЦЕНТР"], ["5-6","Микробиология",L,"Г4-01"], ["7-8","Материаловедение",L,"Б4-07"], ["9-10","Микробиология",Z,"А2-06"]],
    [["3-4","Общий уход за больными",Z,"РКЦОиР"], ["7-8","Лекарственные растения",L,"Б3-01"], ["9-10","Материаловедение",Z,"В4-10"], ["11-12","Гигиена",Z,"А4-02"]],
    [["5-6","Нормальная физиология",Z,"В3-10"], ["11-12","Биохимия",Z,"Г3-01"]],
    [["3-4","Психология и педагогика",Z,""], ["5-6","Гигиена",L,"Г4-01"], ["9-10","ППКС",Z,"В4-02"]],
    [["3-4","Гистология",Z,"В2-01"], ["7-8","Нормальная физиология",L,"Б3-01"], ["9-10","БЖД",Z,"А3-02"]]
  ]
};
const ANCHOR = new Date(2026, 7, 31);   // понедельник 1-й недели (30 ноября – 5 декабря — 2-я)

// ---------- даты ----------
const DAY_MS = 86400000, MIN = 60000;
const DAYS_FULL = ["понедельник", "вторник", "среда", "четверг", "пятница", "суббота", "воскресенье"];
const DAYS_IN = ["В понедельник", "Во вторник", "В среду", "В четверг", "В пятницу", "В субботу", "В воскресенье"];
const MONTHS_GEN = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
const sod = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const wdOf = d => (d.getDay() + 6) % 7;
const mondayOf = d => addDays(sod(d), -wdOf(d));
function parityOf(d) {
  const idx = Math.round((mondayOf(d) - ANCHOR) / (7 * DAY_MS));
  const p = ((idx % 2) + 2) % 2 === 0 ? 1 : 2;
  return FLIP ? 3 - p : p;
}
const at = (day, t) => { const [h, m] = t.split(":").map(Number); return new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m); };
const hm = d => d.getHours() + ":" + String(d.getMinutes()).padStart(2, "0");
const minsBetween = (a, b) => Math.max(0, Math.round((b - a) / MIN));
const minsLeft = (now, t) => Math.max(0, Math.ceil((t - now) / MIN));
function dur(m) {
  const h = Math.floor(m / 60), r = m % 60;
  return [h ? h + " ч" : "", r ? r + " мин" : ""].filter(Boolean).join(" ") || "0 мин";
}
const plural = (n, a, b, c) => { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? b : c; };
const pairsWord = n => n + " " + plural(n, "пара", "пары", "пар");
const frac = (a, b, now) => Math.min(1, Math.max(0, (now - a) / Math.max(1, b - a)));
const pairName = p => p.replace("-", "–") + " пара";
function dayWord(day, now) {
  const diff = Math.round((sod(day) - sod(now)) / DAY_MS);
  return diff === 0 ? "Сегодня" : diff === 1 ? "Завтра" : DAYS_IN[wdOf(day)];
}

function lessonsOn(day) {
  const wd = wdOf(day);
  if (wd > 5) return [];
  return BASE[parityOf(day)][wd].map(([pair, subj, kind, room]) => ({
    pair, subj, kind, room, lec: /лекц/i.test(kind), start: at(day, SLOTS[pair][0]), end: at(day, SLOTS[pair][1])
  })).sort((a, b) => a.start - b.start);
}

// что сейчас: идёт пара / перерыв / до первой пары / пары кончились / выходной
function getState(now) {
  const today = lessonsOn(now);
  const cur = today.find(l => l.start <= now && now < l.end);
  if (cur) return { kind: "now", today, cur, after: today.filter(l => l.start >= cur.end) };
  const next = today.find(l => l.start > now);
  if (next) {
    const prev = today.filter(l => l.end <= now).pop() || null;
    return { kind: prev ? "break" : "before", today, next, prev, after: today.filter(l => l.start > next.start) };
  }
  for (let i = 1; i <= 8; i++) {
    const day = addDays(sod(now), i), list = lessonsOn(day);
    if (list.length) return { kind: today.length ? "done" : "free", today, day, list, next: list[0], after: list.slice(1) };
  }
  return { kind: "free", today, day: null, list: [], next: null, after: [] };
}
const isRest = st => st.kind === "done" || st.kind === "free";
const shownDay = (st, now) => isRest(st) && st.day ? st.day : now;

// ---------- оформление ----------
const C = (light, dark) => Color.dynamic(new Color(light), new Color(dark));
const col = {
  bg:         C("#fdf8fa", "#151217"),
  card:       C("#ffffff", "#211c24"),
  fg:         C("#3a3340", "#f3eff5"),
  soft:       C("#6b6273", "#cfc8d6"),
  muted:      C("#a69dae", "#958b9e"),
  line:       C("#f1e9f1", "#2f2a34"),
  accent:     C("#e0889c", "#e98aa0"),
  accentInk:  C("#c4677e", "#f0a2b4"),
  accentTint: C("#fbe6ec", "#3b2731"),
  lec:        C("#8d80cf", "#a99ef0"),
  lecTint:    C("#eeeafa", "#2c2840")
};
const F = {
  r: s => Font.regularRoundedSystemFont(s),
  m: s => Font.mediumRoundedSystemFont(s),
  sb: s => Font.semiboldRoundedSystemFont(s),
  b: s => Font.boldRoundedSystemFont(s),
  h: s => Font.heavyRoundedSystemFont(s)
};
const SYMBOLS = [
  [/гистолог|цитолог/, "circle.hexagongrid.fill"], [/биохим|химия/, "testtube.2"], [/микробиол/, "allergens"],
  [/физиолог/, "waveform.path.ecg"], [/психол/, "brain.head.profile"], [/растени/, "leaf.fill"],
  [/гигиен/, "drop.fill"], [/катастроф/, "cross.case.fill"], [/физкульт/, "figure.run"],
  [/уход/, "bandage.fill"], [/материал/, "cube.fill"], [/бжд/, "shield.lefthalf.filled"],
  [/философ/, "book.closed.fill"], [/ппкс/, "stethoscope"]
];
const symFor = subj => { const s = subj.toLowerCase(); const r = SYMBOLS.find(([re]) => re.test(s)); return r ? r[1] : "graduationcap.fill"; };

// размеры виджетов в точках — для полосок прогресса
function widgetSizes() {
  const s = Device.screenSize(), W = Math.round(Math.min(s.width, s.height)), H = Math.round(Math.max(s.width, s.height));
  const T = {
    "430x932": [170, 364], "428x926": [170, 364], "414x896": [169, 360], "414x736": [159, 348],
    "393x852": [158, 338], "390x844": [158, 338], "375x812": [155, 329], "375x667": [148, 321],
    "360x780": [155, 329], "320x568": [141, 292]
  };
  const k = T[W + "x" + H] || [Math.round(W * .385), Math.round(W * .84)];
  return { small: k[0], medium: k[1] };
}
const SIZE = widgetSizes();

// ---------- кирпичики ----------
function txt(parent, s, font, color, lines = 1, scale = 1) {
  const t = parent.addText(String(s));
  t.font = font; t.textColor = color; t.lineLimit = lines;
  if (scale < 1) t.minimumScaleFactor = scale;
  return t;
}
function hstack(parent, spacing = 0) { const s = parent.addStack(); s.layoutHorizontally(); s.centerAlignContent(); s.spacing = spacing; return s; }
function vstack(parent, spacing = 0) { const s = parent.addStack(); s.layoutVertically(); s.spacing = spacing; return s; }
function dot(parent, color, size) { const d = parent.addStack(); d.size = new Size(size, size); d.cornerRadius = size / 2; d.backgroundColor = color; return d; }
function bar(parent, width, pct, fill, track, h = 6) {
  width = Math.max(12, Math.round(width));
  const b = parent.addStack(); b.layoutHorizontally(); b.size = new Size(width, h); b.cornerRadius = h / 2; b.backgroundColor = track;
  const f = b.addStack(); f.size = new Size(Math.max(h, Math.round(width * pct)), h); f.cornerRadius = h / 2; f.backgroundColor = fill;
  b.addSpacer();
  return b;
}
function symbol(name) {
  for (const n of [name, "graduationcap.fill", "circle.fill"]) {
    const s = SFSymbol.named(n);
    if (s && s.image) return s;
  }
  return null;
}
function icon(parent, name, size, color) {
  const s = symbol(name);
  if (!s) return null;
  s.applyFont(Font.semiboldSystemFont(size));
  const i = parent.addImage(s.image);
  i.imageSize = new Size(size, size); i.tintColor = color;
  return i;
}
function badge(parent, lesson, size) {
  const b = parent.addStack(); b.layoutHorizontally(); b.centerAlignContent();
  b.size = new Size(size, size); b.cornerRadius = Math.round(size * .32);
  b.backgroundColor = lesson.lec ? col.lecTint : col.accentTint;
  b.addSpacer(); icon(b, symFor(lesson.subj), Math.round(size * .5), lesson.lec ? col.lec : col.accentInk); b.addSpacer();
  return b;
}
function pill(parent, s, fg = col.soft, bg = col.line, size = 10) {
  const p = parent.addStack(); p.setPadding(3, 7, 3, 7); p.cornerRadius = 8; p.backgroundColor = bg;
  txt(p, s, F.b(size), fg);
  return p;
}
// живой таймер; в стеке ему задаётся ширина по тексту, иначе он растягивается и уезжает в центр
function timer(parent, date, now, size, color, boxed) {
  const host = boxed ? (() => { const b = parent.addStack(); b.layoutHorizontally(); b.size = new Size(Math.round(size * .64 * ((date - now) >= 3600e3 ? 7 : 5)), 0); return b; })() : parent;
  const d = host.addDate(date);
  d.applyTimerStyle(); d.font = F.b(size); d.textColor = color; d.lineLimit = 1; d.minimumScaleFactor = .55;
  if (!boxed) d.leftAlignText();
  return d;
}
// большое число: живой таймер, если до события меньше 3 часов, иначе просто время
function bigCount(parent, target, now, size, color, boxed) {
  if (target - now <= 3 * 3600e3) return timer(parent, target, now, size, color, boxed);
  return txt(parent, hm(target), F.b(size), color);
}
function kindRoom(parent, l, size) {
  const r = hstack(parent);
  txt(r, l.kind, F.sb(size), l.lec ? col.lec : col.accentInk);
  txt(r, l.room ? "  ·  " + l.room : "", F.m(size), col.muted, 1, .8);
  return r;
}
const timeRoom = l => `${hm(l.start)}–${hm(l.end)}${l.room ? " · " + l.room : ""}`;

// ---------- шапка ----------
function headOf(st, now) {
  switch (st.kind) {
    case "now": return { label: "Идёт · " + pairName(st.cur.pair), color: col.accentInk, live: true };
    case "break": {
      const gap = minsBetween(st.prev.end, st.next.start);
      return { label: (gap > 40 ? "Окно" : "Перерыв") + " · " + dur(gap), color: col.lec, sym: "cup.and.saucer.fill" };
    }
    case "before": return { label: "Сегодня " + pairsWord(st.today.length), color: col.lec, sym: "sun.max.fill" };
    case "done": return { label: "Пары закончились", color: col.lec, sym: "moon.stars.fill" };
    default: return { label: wdOf(now) === 6 ? "Выходной" : "Сегодня пар нет", color: col.lec, sym: "sparkles" };
  }
}
function headRow(parent, st, now, week = true) {
  const h = hstack(parent);
  const info = headOf(st, now);
  if (info.live) dot(h, col.accent, 7); else icon(h, info.sym, 11, info.color);
  h.addSpacer(5);
  txt(h, info.label, F.b(11), info.color, 1, .7);
  h.addSpacer();
  if (week) pill(h, parityOf(shownDay(st, now)) + " нед.");
  return h;
}

// ---------- главный блок: что сейчас ----------
// o: { width, subj, timer, cap, badge, boxed, lines, ends }
function focus(c, st, now, o) {
  const S = o.subj || 16, T = o.timer || 28, CAP = o.cap || 10.5;
  const title = (l, meta) => {
    if (o.badge) {
      const r = hstack(c); badge(r, l, 34); r.addSpacer(10);
      const v = vstack(r, 2); txt(v, l.subj, F.b(S), col.fg, o.lines || 2, .75); meta(v);
      r.addSpacer();
    } else {
      txt(c, l.subj, F.b(S), col.fg, o.lines || 2, .75); c.addSpacer(2); meta(c);
    }
  };
  if (st.kind === "now") {
    const l = st.cur;
    title(l, p => kindRoom(p, l, 11));
    c.addSpacer(o.gap || null);
    bigCount(c, l.end, now, T, col.accentInk, o.boxed);
    txt(c, "осталось из " + dur(minsBetween(l.start, l.end)) + (o.ends ? " · до " + hm(l.end) : ""), F.m(CAP), col.muted, 1, .75);
    c.addSpacer(7);
    bar(c, o.width, frac(l.start, l.end, now), col.accent, col.accentTint);
  } else if (st.kind === "break" || st.kind === "before") {
    const l = st.next, near = l.start - now <= 3 * 3600e3;
    if (o.badge) title(l, p => txt(p, timeRoom(l), F.m(11), col.soft, 1, .8));
    else { txt(c, st.kind === "before" ? "Первая пара" : "Дальше", F.sb(10.5), col.muted); c.addSpacer(1); title(l, p => txt(p, timeRoom(l), F.m(11), col.soft, 1, .8)); }
    c.addSpacer(o.gap || null);
    bigCount(c, l.start, now, T, col.lec, o.boxed);
    txt(c, near ? "до начала · " + (l.lec ? "лекция" : "занятие") : "через " + dur(minsLeft(now, l.start)), F.m(CAP), col.muted, 1, .75);
    if (st.kind === "break") { c.addSpacer(7); bar(c, o.width, frac(st.prev.end, l.start, now), col.lec, col.lecTint); }
  } else if (st.next) {
    const l = st.next, last = st.list[st.list.length - 1];
    const when = dayWord(st.day, now);
    if (!o.badge) { txt(c, when === "Завтра" ? "Завтра, " + DAYS_FULL[wdOf(st.day)] : when, F.sb(10.5), col.muted); c.addSpacer(1); }
    title(l, p => txt(p, timeRoom(l), F.m(11), col.soft, 1, .8));
    c.addSpacer(o.gap || null);
    txt(c, hm(l.start), F.b(T), col.lec);
    txt(c, (o.badge ? when.toLowerCase() + " · " : "") + pairsWord(st.list.length) + " · до " + hm(last.end), F.m(CAP), col.muted, 1, .75);
  } else {
    c.addSpacer();
    txt(c, "Пар не найдено", F.b(S), col.fg);
    c.addSpacer();
  }
}

// список пар: полоска цвета типа + название + время/аудитория
function rows(c, items, now, o = {}) {
  items.forEach((l, i) => {
    if (i) c.addSpacer(o.gap || 7);
    const past = l.end <= now;
    const r = hstack(c);
    if (o.times) {
      const t = vstack(r); t.size = new Size(38, 0);
      txt(t, hm(l.start), F.b(12), past ? col.muted : col.fg);
      txt(t, hm(l.end), F.m(10), col.muted);
      r.addSpacer(4);
    }
    const s = r.addStack(); s.size = new Size(3, o.h || 28); s.cornerRadius = 1.5;
    s.backgroundColor = past ? col.line : l.lec ? col.lec : col.accent;
    r.addSpacer(8);
    const v = vstack(r, 1);
    txt(v, l.subj, F.b(o.size || 12.5), past ? col.muted : col.fg, 1, .75);
    if (o.times) { const k = hstack(v); txt(k, l.kind, F.m(10.5), past ? col.muted : l.lec ? col.lec : col.accentInk); txt(k, l.room ? " · " + l.room : "", F.m(10.5), col.muted); }
    else txt(v, timeRoom(l), F.m(10.5), col.muted, 1, .8);
    r.addSpacer(6);
    if (o.status) {
      const st = o.status(l);
      if (st === "now") pill(r, "идёт", col.accentInk, col.accentTint);
      else if (st === "next") pill(r, "далее", col.lec, col.lecTint);
      else if (past) icon(r, "checkmark", 10, col.muted);
    }
  });
}

// ---------- размеры ----------
function small(w, st, now) {
  w.setPadding(14, 15, 13, 15);
  headRow(w, st, now, false);
  w.addSpacer(8);
  focus(w, st, now, { width: SIZE.small - 32 });
}

function medium(w, st, now) {
  w.setPadding(14, 16, 13, 16);
  const inner = SIZE.medium - 32, gap = 16, leftW = Math.round((inner - gap) * .52), rightW = inner - gap - leftW;
  headRow(w, st, now);
  w.addSpacer(9);
  const row = w.addStack(); row.layoutHorizontally(); row.topAlignContent();
  const left = vstack(row); left.size = new Size(leftW, 0);
  focus(left, st, now, { width: leftW, subj: 15.5, timer: 27, boxed: true });
  row.addSpacer(gap);
  const right = vstack(row); right.size = new Size(rightW, 0);
  const more = st.after;
  const title = st.kind === "now" ? "Дальше" : "Потом";
  const th = hstack(right);
  txt(th, title.toUpperCase(), F.b(9.5), col.muted);
  th.addSpacer();
  if (more.length > 3) txt(th, "ещё " + (more.length - 3), F.m(9.5), col.muted);
  right.addSpacer(7);
  if (more.length) rows(right, more.slice(0, 3), now, { gap: 7 });
  else {
    const free = st.kind === "now" ? st.cur.end : st.next ? st.next.end : null;
    const r = hstack(right); icon(r, "sparkles", 12, col.lec); r.addSpacer(6);
    const v = vstack(r, 1);
    txt(v, isRest(st) ? "Больше пар нет" : "Это последняя", F.b(12.5), col.fg, 1, .8);
    if (free) txt(v, "свободно с " + hm(free), F.m(10.5), col.muted);
  }
  right.addSpacer();
}

function large(w, st, now) {
  w.setPadding(16, 16, 14, 16);
  const inner = SIZE.medium - 32;
  const day = shownDay(st, now);
  let list = isRest(st) ? st.list : st.today;
  // на маленьких экранах (SE) влезает меньше строк: прошедшие пары тогда не показываются
  const maxRows = SIZE.small < 150 ? 3 : 4;
  if (list.length > maxRows && !isRest(st)) list = list.filter(l => l.end > now || l === st.prev);
  if (list.length > maxRows) list = list.slice(-maxRows);
  const tight = list.length >= 4;
  // шапка
  const h = hstack(w);
  const lg = h.addStack(); lg.layoutHorizontally(); lg.centerAlignContent(); lg.size = new Size(26, 26); lg.cornerRadius = 8; lg.backgroundColor = col.accentTint;
  lg.addSpacer(); icon(lg, "waveform.path.ecg", 14, col.accentInk); lg.addSpacer();
  h.addSpacer(9);
  const d = DAYS_FULL[wdOf(now)];
  txt(h, d[0].toUpperCase() + d.slice(1) + ", " + now.getDate() + " " + MONTHS_GEN[now.getMonth()], F.b(15), col.fg, 1, .8);
  h.addSpacer();
  pill(h, parityOf(now) + " неделя");
  w.addSpacer(tight ? 9 : 12);
  // карточка «сейчас»
  const card = vstack(w); card.size = new Size(inner, 0); card.backgroundColor = col.card; card.cornerRadius = 20;
  card.setPadding(tight ? 10 : 12, 14, tight ? 12 : 14, 14);
  headRow(card, st, now, false);
  card.addSpacer(tight ? 7 : 10);
  focus(card, st, now, { width: inner - 28, subj: 17, timer: tight ? 26 : 30, cap: 11, badge: true, boxed: true, ends: true, gap: tight ? 6 : 10, lines: tight ? 1 : 2 });
  w.addSpacer(tight ? 10 : 14);
  // пары дня
  const sh = hstack(w);
  const label = isRest(st) ? (dayWord(day, now) === "Завтра" ? "Завтра, " + DAYS_FULL[wdOf(day)] : dayWord(day, now)) : "Пары сегодня";
  txt(sh, label.toUpperCase(), F.b(10), col.muted);
  sh.addSpacer();
  const all = isRest(st) ? st.list : st.today;
  if (all.length) txt(sh, hm(all[0].start) + "–" + hm(all[all.length - 1].end), F.m(10), col.muted);
  w.addSpacer(tight ? 6 : 8);
  if (list.length) {
    rows(w, list, isRest(st) ? sod(day) : now, {
      times: true, h: tight ? 26 : 28, gap: tight ? 3 : 6, size: tight ? 12.5 : 13,
      status: l => st.kind === "now" && l === st.cur ? "now" : (st.kind === "break" || st.kind === "before") && l === st.next ? "next" : ""
    });
  } else txt(w, "Пар нет — можно выспаться", F.m(12), col.muted);
  w.addSpacer();
}

// ---------- экран блокировки ----------
const W1 = Color.white();
function lockRect(w, st, now) {
  const label = (s) => { const t = txt(w, s, F.sb(11), W1, 1, .7); t.textOpacity = .72; };
  if (st.kind === "now") {
    const l = st.cur;
    label(pairName(l.pair) + " · до " + hm(l.end) + (l.room ? " · " + l.room : ""));
    txt(w, l.subj, F.b(14), W1, 1, .7);
    timer(w, l.end, now, 19, W1, false);
    w.addSpacer(2);
    bar(w, 136, frac(l.start, l.end, now), W1, new Color("#ffffff", .25), 4);
  } else if (st.kind === "break" || st.kind === "before") {
    const l = st.next;
    const gap = st.prev ? minsBetween(st.prev.end, l.start) : 0;
    label((st.kind === "before" ? "Первая пара" : gap > 40 ? "Окно" : "Перерыв") + " · в " + hm(l.start));
    txt(w, l.subj, F.b(14), W1, 1, .7);
    if (l.start - now <= 3 * 3600e3) timer(w, l.start, now, 19, W1, false);
    else txt(w, timeRoom(l), F.m(13), W1, 1, .7);
  } else if (st.next) {
    const l = st.next;
    label(dayWord(st.day, now) + " · в " + hm(l.start));
    txt(w, l.subj, F.b(14), W1, 1, .7);
    txt(w, pairsWord(st.list.length) + " · до " + hm(st.list[st.list.length - 1].end), F.m(12), W1, 1, .7);
  } else txt(w, "Пар нет", F.b(14), W1);
}
function ring(pct) {
  const s = 120, r = 52, cx = 60, cy = 60, lw = 8;
  const c = new DrawContext(); c.size = new Size(s, s); c.opaque = false; c.respectScreenScale = true;
  const pt = t => { const a = -Math.PI / 2 + 2 * Math.PI * t; return new Point(cx + r * Math.cos(a), cy + r * Math.sin(a)); };
  const arc = (a, b) => { const p = new Path(), n = Math.max(2, Math.ceil((b - a) * 160)); for (let i = 0; i <= n; i++) { const q = pt(a + (b - a) * i / n); i ? p.addLine(q) : p.move(q); } return p; };
  c.setLineWidth(lw);
  c.setStrokeColor(new Color("#ffffff", .22)); c.addPath(arc(0, 1)); c.strokePath();
  if (pct > 0) {
    c.setStrokeColor(W1); c.addPath(arc(0, pct)); c.strokePath();
    c.setFillColor(W1);
    [pt(0), pt(pct)].forEach(q => c.fillEllipse(new Rect(q.x - lw / 2, q.y - lw / 2, lw, lw)));
  }
  return c.getImage();
}
function lockCircle(w, st, now) {
  let pct = 0, top = "", target = null, plain = "";
  if (st.kind === "now") { pct = frac(st.cur.start, st.cur.end, now); top = "осталось"; target = st.cur.end; }
  else if (st.kind === "break") { pct = frac(st.prev.end, st.next.start, now); top = "до пары"; target = st.next.start; }
  else if (st.kind === "before") { top = "первая"; if (st.next.start - now <= 3 * 3600e3) target = st.next.start; else plain = hm(st.next.start); }
  else if (st.next) { top = dayWord(st.day, now) === "Завтра" ? "завтра" : ["пн", "вт", "ср", "чт", "пт", "сб", "вс"][wdOf(st.day)]; plain = hm(st.next.start); }
  else { top = "пар"; plain = "нет"; }
  w.backgroundImage = ring(pct);
  w.addSpacer();
  const a = txt(w, top, F.sb(9), W1); a.centerAlignText(); a.textOpacity = .75;
  if (target) { const d = w.addDate(target); d.applyTimerStyle(); d.font = F.b(13); d.textColor = W1; d.lineLimit = 1; d.minimumScaleFactor = .6; d.centerAlignText(); }
  else { const t = txt(w, plain, F.b(14), W1, 1, .7); t.centerAlignText(); }
  w.addSpacer();
}
function lockInline(w, st, now) {
  let s = "Пар нет";
  if (st.kind === "now") s = `${st.cur.subj} · ещё ${dur(minsLeft(now, st.cur.end))}`;
  else if (st.kind === "break" || st.kind === "before") s = `${hm(st.next.start)} · ${st.next.subj}`;
  else if (st.next) s = `${dayWord(st.day, now)} ${hm(st.next.start)} · ${st.next.subj}`;
  w.addText(s);
}

// ---------- сборка ----------
function refreshDate(st, now) {
  let t;
  if (st.kind === "now") t = Math.min(+st.cur.end, +now + 5 * MIN);
  else if (st.kind === "break" || st.kind === "before") t = Math.min(+st.next.start, +now + (st.next.start - now > 3 * 3600e3 ? 30 : 10) * MIN);
  else t = +addDays(sod(now), 1) + 2 * MIN;
  return new Date(Math.max(t, +now + MIN));
}
function build(family, now) {
  const st = getState(now);
  const w = new ListWidget();
  w.refreshAfterDate = refreshDate(st, now);
  if (SITE_URL) w.url = SITE_URL;
  if (family === "accessoryRectangular") lockRect(w, st, now);
  else if (family === "accessoryCircular") lockCircle(w, st, now);
  else if (family === "accessoryInline") lockInline(w, st, now);
  else {
    w.backgroundColor = col.bg;
    if (family === "large" || family === "extraLarge") large(w, st, now);
    else if (family === "medium") medium(w, st, now);
    else small(w, st, now);
  }
  return w;
}

const NOW = new Date();
if (config.runsInWidget) {
  Script.setWidget(build(config.widgetFamily || "small", NOW));
} else {
  // запуск в самом приложении — предпросмотр
  const a = new Alert();
  a.title = "Расписание";
  a.message = "Какой размер показать?";
  const fams = [["Маленький", "small", "presentSmall"], ["Средний", "medium", "presentMedium"], ["Большой", "large", "presentLarge"],
    ["Экран блокировки", "accessoryRectangular", "presentAccessoryRectangular"], ["Кружок на экране блокировки", "accessoryCircular", "presentAccessoryCircular"]];
  fams.forEach(f => a.addAction(f[0]));
  a.addCancelAction("Отмена");
  const i = await a.presentSheet();
  if (i >= 0) await build(fams[i][1], NOW)[fams[i][2]]();
}
Script.complete();
