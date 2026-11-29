import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import './styles.css';
import { TRIP, DAYS, REGIONS, COSTS, YEN_CASH, VND_PER_YEN, RAIL_FARES, PREP, VISA_NOTES, GUIDES, HOTELS, HOTEL_ALTS, LESSONS, PHRASES, RESOURCES } from './data/trip.js';
import { PLACES, CATS, gmaps } from './data/places.js';
import { IMAGES } from './data/images.js';

/* ───────────── Trạng thái (lưu trên trình duyệt người xem) ───────────── */
const KEY = 'goodtrip-japan:v1';
const state = (() => {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { s = {}; }
  return { lang: s.lang === 'en' ? 'en' : 'vi', theme: s.theme || null, checks: s.checks || {}, expenses: Array.isArray(s.expenses) ? s.expenses : [] };
})();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ lang: state.lang, theme: state.theme, checks: state.checks, expenses: state.expenses })); } catch (e) { /* bỏ qua khi trình duyệt chặn lưu */ } };
const ui = { day: 1, mapDay: 'all', mapCats: new Set(Object.keys(CATS)), mapStatus: 'all', region: 'all', pStatus: 'all', cur: 'yen', resetArmed: false };

/* ───────────── Chuỗi giao diện ───────────── */
const T = {
  vi: {
    nav: [['lo-trinh', 'Lộ trình'], ['lich-trinh', 'Từng ngày'], ['ban-do', 'Bản đồ'], ['chi-phi', 'Chi phí'], ['chuan-bi', 'Chuẩn bị'], ['kham-pha', 'Khám phá'], ['khach-san', 'Khách sạn'], ['meo', 'Mẹo']],
    progStops: 'Lịch trình đã đi', progPrep: 'Đã chuẩn bị', progSpend: 'Chi thực tế / dự trù',
    routeEy: 'Tuyến hành trình', routeH: 'Một chuyến tàu, ba vùng đất', routeP: 'Bấm vào một ga để xem lịch trình ngày đó.',
    dayEy: 'Lịch trình từng ngày', dayH: 'Giờ giấc, đường đi và trải nghiệm thật', dayP: 'Bấm vào chấm tròn để đánh dấu điểm đã đi. Mọi đánh dấu và chi phí bạn ghi chỉ lưu trên trình duyệt của bạn.',
    day: 'Ngày', real: 'Trải nghiệm thực tế', warn: 'Lưu ý quan trọng', onMap: 'Xem trên bản đồ', guide: 'Xem hướng dẫn',
    stay: 'Nghỉ đêm', noStay: 'Bay về Việt Nam', plan: 'Dự trù (2 người)', move: 'Đi lại', food: 'Ăn uống', extra: 'Phát sinh', total: 'Tổng',
    actual: 'Chi phí thực tế của bạn', actualEmpty: 'Chưa có khoản nào. Thêm khoản chi đầu tiên bên dưới.', addLabel: 'Khoản chi', addAmt: '¥', add: 'Thêm', remove: 'Xoá',
    authorSpent: 'Tác giả đã chi thực tế', vsPlan: 'so với dự trù',
    mapEy: 'Bản đồ tương tác', mapH: 'Mọi điểm đến trên một bản đồ', mapP: 'Lọc theo ngày để xem tuyến đi theo thứ tự. Điểm viền vàng là nơi bạn đã đánh dấu đã đến.',
    all: 'Tất cả', allDays: 'Mọi ngày', status: 'Trạng thái', went: 'Tác giả đã đến', notyet: 'Để dành lần sau', mineWent: 'Tôi đã đến', cats: 'Loại', days: 'Ngày',
    openGmaps: 'Mở Google Maps', markMine: 'Tôi đã đến', inDay: 'Ngày',
    costEy: 'Ngân sách', costH: 'Chi phí cho 2 người', costP: 'Dự trù trước chuyến đi từ file kế hoạch, cùng chi tiêu theo ngày tại Nhật. Ghi chi phí thực tế ở từng ngày để so sánh.',
    item: 'Hạng mục', detail: 'Chi tiết', amount: 'Thành tiền (₫)', paid: 'đã trả', sum2: 'Tổng · 2 người', sum1: 'Mỗi người',
    perDay: 'Chi tiêu tại Nhật theo ngày', planLeg: 'Dự trù', actLeg: 'Thực tế của bạn', planTotal: 'Dự trù tại Nhật', cash: 'Tiền mặt mang theo', yourTotal: 'Bạn đã chi',
    cashNote: (p, c) => `Lịch trình dự trù ${p}, tiền mặt mang theo ${c}. Phần thiếu trả bằng thẻ. Tỷ giá tham khảo 1 ¥ ≈ ${VND_PER_YEN} ₫.`,
    fares: 'Giá vé các chặng tàu (tham khảo, mỗi người)', route: 'Chặng', trip: 'Chiều',
    export: 'Tải dữ liệu của tôi (.json)', import: 'Nhập dữ liệu', reset: 'Xoá dữ liệu của tôi', resetConfirm: 'Bấm lần nữa để xoá hết',
    exported: 'Đã tải file dữ liệu', imported: 'Đã nhập dữ liệu', importFail: 'File không đúng định dạng, hãy chọn file .json đã tải từ trang này', resetDone: 'Đã xoá dữ liệu trên trình duyệt này', added: 'Đã thêm khoản chi', needAmt: 'Nhập tên khoản chi và số tiền lớn hơn 0',
    prepEy: 'Trước khi bay', prepH: 'Chuẩn bị & hồ sơ visa', prepP: 'Tích từng mục khi xong. Danh sách lưu trên trình duyệt của bạn.', visaNotes: 'Lưu ý khi điền tờ khai', guidesH: 'Hướng dẫn chi tiết', link: 'Mở trang',
    expEy: 'Khám phá', expH: 'Điểm đến, quán ăn & cà phê', expP: 'Toàn bộ danh sách từ chuyến đi, kể cả những nơi chưa kịp ghé. Đánh dấu “Tôi đã đến” để theo dõi chuyến của bạn.',
    region: 'Vùng', hot: 'Rất nên thử', count: (n) => `${n} địa điểm`,
    hotelEy: 'Nơi ở', hotelH: 'Khách sạn đã ở', hotelP: 'Kèm các lựa chọn khác đã cân nhắc khi đặt phòng.', alts: 'Lựa chọn khác', book: 'Xem trên Agoda', nights: 'Ngày',
    tipEy: 'Sau chuyến đi', tipH: '10 điều rút ra', phrasesH: 'Tiếng Nhật bỏ túi', resH: 'Nguồn tham khảo & cộng đồng',
    credits: 'Nguồn ảnh (Wikimedia Commons)', foot1: 'Dữ liệu từ kế hoạch chuyến đi thực tế tháng 2/2026. Giá cả có thể đã thay đổi, hãy kiểm tra lại trước khi đặt.',
    foot2: 'Mọi đánh dấu và chi phí bạn ghi chỉ lưu trên trình duyệt này, không gửi đi đâu.', mapAttr: 'Bản đồ',
    themeAuto: 'Giao diện: theo hệ thống', themeLight: 'Giao diện: sáng', themeDark: 'Giao diện: tối',
    weekday: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'],
  },
  en: {
    nav: [['lo-trinh', 'Route'], ['lich-trinh', 'Day by day'], ['ban-do', 'Map'], ['chi-phi', 'Budget'], ['chuan-bi', 'Prep'], ['kham-pha', 'Explore'], ['khach-san', 'Hotels'], ['meo', 'Tips']],
    progStops: 'Itinerary done', progPrep: 'Prep done', progSpend: 'Actual / planned spend',
    routeEy: 'The route', routeH: 'One train line, three regions', routeP: 'Tap a station to open that day.',
    dayEy: 'Day by day', dayH: 'Times, routes and what really happened', dayP: 'Tap a dot to mark a stop as done. Your ticks and expenses are saved only in your browser.',
    day: 'Day', real: 'What actually happened', warn: 'Important', onMap: 'Show on map', guide: 'Open guide',
    stay: 'Overnight', noStay: 'Fly home to Vietnam', plan: 'Planned (2 people)', move: 'Transport', food: 'Food', extra: 'Extras', total: 'Total',
    actual: 'Your actual spending', actualEmpty: 'Nothing yet. Add your first expense below.', addLabel: 'Expense', addAmt: '¥', add: 'Add', remove: 'Remove',
    authorSpent: 'What the authors actually spent', vsPlan: 'vs plan',
    mapEy: 'Interactive map', mapH: 'Every place on one map', mapP: 'Filter by day to see that day’s route in order. Gold-ringed pins are places you’ve marked as visited.',
    all: 'All', allDays: 'All days', status: 'Status', went: 'Authors visited', notyet: 'Saved for next time', mineWent: 'I’ve been', cats: 'Type', days: 'Day',
    openGmaps: 'Open in Google Maps', markMine: 'I’ve been here', inDay: 'Day',
    costEy: 'Budget', costH: 'Costs for two', costP: 'The pre-trip estimate from the planning sheet, plus daily spending in Japan. Log your own spending on each day to compare.',
    item: 'Item', detail: 'Details', amount: 'Amount (₫)', paid: 'paid', sum2: 'Total · 2 people', sum1: 'Per person',
    perDay: 'Spending in Japan by day', planLeg: 'Planned', actLeg: 'Your actual', planTotal: 'Planned in Japan', cash: 'Cash brought', yourTotal: 'You spent',
    cashNote: (p, c) => `The itinerary plans ${p}; cash brought was ${c}, with the rest paid by card. Reference rate ¥1 ≈ ${VND_PER_YEN} ₫.`,
    fares: 'Train fares by leg (reference, per person)', route: 'Leg', trip: 'Trip',
    export: 'Download my data (.json)', import: 'Import data', reset: 'Clear my data', resetConfirm: 'Tap again to clear everything',
    exported: 'Data file downloaded', imported: 'Data imported', importFail: 'That file isn’t valid. Choose a .json file downloaded from this page.', resetDone: 'Cleared the data in this browser', added: 'Expense added', needAmt: 'Enter a name and an amount above 0',
    prepEy: 'Before you fly', prepH: 'Preparation & visa paperwork', prepP: 'Tick items off as you go. The list is saved in your browser.', visaNotes: 'Filling in the visa form', guidesH: 'Detailed guides', link: 'Open site',
    expEy: 'Explore', expH: 'Places, food & cafés', expP: 'The full list from the trip, including places we didn’t reach. Mark “I’ve been” to track your own trip.',
    region: 'Region', hot: 'Highly recommended', count: (n) => `${n} places`,
    hotelEy: 'Where to stay', hotelH: 'The hotels we stayed at', hotelP: 'Plus the alternatives we considered when booking.', alts: 'Alternatives', book: 'View on Agoda', nights: 'Dates',
    tipEy: 'After the trip', tipH: '10 lessons learned', phrasesH: 'Pocket Japanese', resH: 'Resources & communities',
    credits: 'Photo credits (Wikimedia Commons)', foot1: 'Based on a real trip plan from February 2026. Prices may have changed; check before you book.',
    foot2: 'Your ticks and expenses stay in this browser and are never sent anywhere.', mapAttr: 'Map',
    themeAuto: 'Theme: system', themeLight: 'Theme: light', themeDark: 'Theme: dark',
    weekday: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  },
};

/* ───────────── Tiện ích ───────────── */
const t = () => T[state.lang];
const tr = (o) => (o == null ? '' : typeof o === 'string' ? o : o[state.lang] ?? o.vi);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const locale = () => (state.lang === 'vi' ? 'vi-VN' : 'en-US');
const num = (n) => Math.round(n).toLocaleString(locale());
const yen = (n) => (state.lang === 'vi' ? `${num(n)} ¥` : `¥${num(n)}`);
const vnd = (n) => `${num(n)} ₫`;
const money = (y) => (ui.cur === 'vnd' ? vnd(y * VND_PER_YEN) : yen(y));
const dayDate = (d) => { const dt = new Date(d.date + 'T00:00:00'); return `${t().weekday[dt.getDay()]} · ${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}`; };
const sum = (a) => a.reduce((x, y) => x + y, 0);
const placeById = Object.fromEntries(PLACES.map((p) => [p.id, p]));
const placeDays = {};
DAYS.forEach((d) => d.stops.forEach((s) => { if (s.place) (placeDays[s.place] ||= new Set()).add(d.n); }));
const region = (r) => REGIONS[r];
const regionOfPlace = (p) => (p.name.includes('Nara') || ['nakatanidou', 'rokumei', 'mentouan', 'miyama'].includes(p.id) ? 'nara' : p.region);
const isChecked = (k) => !!state.checks[k];
const allStops = DAYS.flatMap((d) => d.stops.map((s, i) => `stop:${d.n}-${i}`));
const allPrep = PREP.flatMap((g) => g.items.map((i) => `prep:${i.id}`));
const actualFor = (n) => sum(state.expenses.filter((e) => e.day === n).map((e) => e.yen));
const plannedFor = (d) => sum(d.yen);
const PLAN_TOTAL = sum(DAYS.map(plannedFor));
const COST_TOTAL = sum(COSTS.map((c) => c.vnd));
const check = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.5 5 9.2 10 3" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function img(key, cls = '') {
  const im = IMAGES[key];
  if (!im) return '';
  return `<img class="${cls}" src="${im.src}" alt="${esc(tr(im.alt) || im.title)}" loading="${key === 'hero' ? 'eager' : 'lazy'}" decoding="async" onerror="this.remove()">`;
}
function credit(key) {
  const im = IMAGES[key];
  if (!im) return '';
  return `<a class="credit" href="${im.page}" target="_blank" rel="noopener">📷 ${esc(im.author)} · ${esc(im.license)}</a>`;
}
let toastTimer;
function toast(msg) { const el = document.getElementById('toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2400); }

/* ───────────── Các phần của trang ───────────── */
function heroHTML() {
  const doneStops = allStops.filter(isChecked).length, donePrep = allPrep.filter(isChecked).length;
  const act = sum(state.expenses.map((e) => e.yen));
  return `
  <div class="hero" id="top">
    <div class="photo">${img('hero')}</div>
    <div class="wrap">
      <div class="kanji" lang="ja">日本</div>
      <h1>${tr(TRIP.title)}</h1>
      <div class="sub">${tr(TRIP.subtitle)}</div>
      <p class="lede">${tr(TRIP.lede)}</p>
      <div class="facts">${TRIP.facts.map((f) => `<div class="fact"><b>${state.lang === 'en' && f.kEn ? f.kEn : f.k}</b><span>${tr(f.v)}</span></div>`).join('')}</div>
    </div>
    ${credit('hero')}
  </div>
  <div class="wrap">
    <div class="progress">
      <a class="prog" href="#lich-trinh" style="--c:var(--tokyo)"><div class="row"><span>${t().progStops}</span><b>${doneStops}/${allStops.length}</b></div><div class="meter"><i style="width:${(doneStops / allStops.length) * 100}%"></i></div></a>
      <a class="prog" href="#chuan-bi" style="--c:var(--fuji)"><div class="row"><span>${t().progPrep}</span><b>${donePrep}/${allPrep.length}</b></div><div class="meter"><i style="width:${(donePrep / allPrep.length) * 100}%"></i></div></a>
      <a class="prog" href="#chi-phi" style="--c:${act > PLAN_TOTAL ? 'var(--kyoto)' : 'var(--gold)'}"><div class="row"><span>${t().progSpend}</span><b style="font-size:16px">${yen(act)} / ${yen(PLAN_TOTAL)}</b></div><div class="meter"><i style="width:${Math.min(100, (act / PLAN_TOTAL) * 100)}%"></i></div></a>
    </div>
  </div>`;
}

function routeHTML() {
  const L = state.lang === 'vi';
  const stn = [
    { x: 40, name: 'Narita', sub: L ? 'N1 · hạ cánh 8:00' : 'D1 · land 8:00', day: 1, r: 11 },
    { x: 170, name: 'Kawaguchiko', sub: L ? 'N1–2 · 1 đêm' : 'D1–2 · 1 night', day: 1, r: 14 },
    { x: 360, name: 'Tokyo', sub: L ? 'N2–4 · 2 đêm' : 'D2–4 · 2 nights', day: 3, r: 14 },
    { x: 590, name: 'Kyoto', sub: L ? 'N4–7 · 3 đêm' : 'D4–7 · 3 nights', day: 6, r: 14 },
    { x: 730, name: 'Nara', sub: L ? 'N5 · đi trong ngày' : 'D5 · day trip', day: 5, r: 11 },
    { x: 860, name: 'Kansai', sub: L ? 'N7 · bay 14:30' : 'D7 · fly 14:30', day: 7, r: 11 },
  ];
  return `<section id="lo-trinh"><div class="wrap">
    <div class="sechead"><div><div class="eyebrow">${t().routeEy}</div><h2>${t().routeH}</h2><p>${t().routeP}</p></div>
      <div class="filters" style="margin:0">${Object.values(REGIONS).map((r) => `<span class="pill" style="--c:${r.color};cursor:default"><i></i>${tr(r)}</span>`).join('')}</div></div>
    <div class="route"><svg viewBox="0 0 900 160" role="img" aria-label="${esc(stn.map((s) => s.name).join(' → '))}">
      <path d="M40 78 H265" stroke="var(--fuji)" stroke-width="10" stroke-linecap="round"/>
      <path d="M265 78 H475" stroke="var(--tokyo)" stroke-width="10" stroke-linecap="round"/>
      <path d="M475 78 H860" stroke="var(--kyoto)" stroke-width="10" stroke-linecap="round"/>
      ${stn.map((s) => `<g class="stn" tabindex="0" role="link" data-goday="${s.day}" aria-label="${s.name}"><circle cx="${s.x}" cy="78" r="${s.r}" fill="var(--paper)" stroke="var(--ink)" stroke-width="4"/><text x="${s.x}" y="46" font-size="14" font-weight="700" text-anchor="middle">${s.name}</text><text class="sub" x="${s.x}" y="115" text-anchor="middle">${s.sub}</text></g>`).join('')}
      <g class="sub" text-anchor="middle" font-style="italic"><text x="265" y="142">Highway Bus ~2h</text><text x="475" y="142">Shinkansen ~2h15</text><text x="795" y="142">JR Haruka ~1h20</text></g>
    </svg></div>
  </div></section>`;
}

function dayButtons() {
  return DAYS.map((d) => {
    const keys = d.stops.map((s, i) => `stop:${d.n}-${i}`), done = keys.filter(isChecked).length;
    return `<button type="button" class="daybtn" data-day="${d.n}" aria-pressed="${ui.day === d.n}" style="--c:${region(d.region).color}"><small>${dayDate(d)}</small><b>${t().day} ${d.n}</b>${done ? `<span class="pct">${done}/${keys.length}</span>` : ''}</button>`;
  }).join('');
}

function dayPane() {
  const d = DAYS.find((x) => x.n === ui.day), c = region(d.region).color, tt = t();
  const h = d.stay ? HOTELS[d.stay] : null;
  const plan = plannedFor(d), act = actualFor(d.n), exps = state.expenses.filter((e) => e.day === d.n);
  return `<div class="daypane daycard" style="--c:${c}">
    <div>
      <div class="dayphoto">${img(d.img)}<div class="cap"><div class="jp" lang="ja">${d.jp}</div><div><small>${tt.day} ${d.n} · ${dayDate(d)}</small><h3>${tr(d.title)}</h3></div></div>${credit(d.img)}</div>
      <ol class="timeline">${d.stops.map((s, i) => {
        const k = `stop:${d.n}-${i}`, done = isChecked(k);
        const tags = [...(s.tags || []).map((x) => `<span class="tag">${tr(x)}</span>`),
          s.place ? `<button type="button" class="tag" data-showplace="${s.place}" data-fromday="${d.n}">📍 ${tt.onMap}</button>` : '',
          s.guide ? `<a class="tag" href="#guide-${s.guide}" data-opens="${s.guide}">📘 ${tt.guide}</a>` : '',
          ...(s.links || []).map((l) => `<a class="tag" href="${l.url}" target="_blank" rel="noopener">▶ ${esc(l.label)}</a>`)].join('');
        return `<li class="stop${done ? ' done' : ''}"><time>${s.t}</time><button type="button" class="dot" data-check="${k}" aria-pressed="${done}" aria-label="${esc(tr(s.h))}">${check}</button><div class="body">
          <h4>${tr(s.h)}</h4>${s.p ? `<p>${tr(s.p)}</p>` : ''}${tags ? `<div class="tags">${tags}</div>` : ''}
          ${s.real ? `<div class="note"><b>${tt.real}</b>${tr(s.real)}</div>` : ''}${s.warn ? `<div class="note warn"><b>${tt.warn}</b>${tr(s.warn)}</div>` : ''}
        </div></li>`;
      }).join('')}</ol>
    </div>
    <aside class="side">
      ${d.ticket ? `<div class="ticket"><div class="tt"><span>${d.ticket.name}</span><span>${dayDate(d).split('· ')[1]}</span></div><div class="tb"><div><b>${d.ticket.from}</b><span>${tr(d.ticket.fromS)}</span></div><div aria-hidden="true">→</div><div style="text-align:right"><b>${d.ticket.to}</b><span>${tr(d.ticket.toS)}</span></div></div><div class="tf">${tr(d.ticket.foot)}${d.ticket.guide ? ` · <a href="#guide-${d.ticket.guide}" data-opens="${d.ticket.guide}">${tt.guide}</a>` : ''}</div></div>` : ''}
      <div class="panel"><h5>${tt.stay}</h5>${h ? `<b>${h.name}</b><div class="muted" style="font-size:13px;margin-top:2px">${tr(h.note)}</div><div style="margin-top:8px"><a class="tag" href="${h.url}" target="_blank" rel="noopener">${tt.book} ↗</a></div>` : `<b>${tt.noStay}</b>`}</div>
      <div class="panel"><h5>${tt.plan}</h5>
        <div class="costrow"><span>${tt.move}</span><span>${yen(d.yen[0])}</span></div>
        <div class="costrow"><span>${tt.food}</span><span>${yen(d.yen[1])}</span></div>
        <div class="costrow"><span>${tt.extra}</span><span>${yen(d.yen[2])}</span></div>
        <div class="costrow total"><span>${tt.total}</span><span>${yen(plan)}</span></div></div>
      ${d.spent.length ? `<div class="panel"><h5>${tt.authorSpent}</h5>${d.spent.map((x) => `<div class="costrow"><span>${tr(x.l)}</span><span>${yen(x.y)}</span></div>`).join('')}</div>` : ''}
      <div class="panel"><h5>${tt.actual}</h5>
        ${exps.length ? exps.map((e) => `<div class="costrow"><span>${esc(e.label)}</span><span>${yen(e.yen)}<button type="button" class="x" data-delexp="${e.id}" aria-label="${tt.remove}">✕</button></span></div>`).join('') + `<div class="costrow total"><span>${tt.total} <small class="${act > plan ? 'over' : 'under'}">(${act > plan ? '+' : '−'}${yen(Math.abs(act - plan))} ${tt.vsPlan})</small></span><span>${yen(act)}</span></div>` : `<p class="muted" style="margin:0;font-size:13px">${tt.actualEmpty}</p>`}
        <form class="add" data-addexp="${d.n}"><label class="sr" for="exp-l-${d.n}">${tt.addLabel}</label><input id="exp-l-${d.n}" type="text" name="label" placeholder="${tt.addLabel}" maxlength="60" autocomplete="off"><label class="sr" for="exp-a-${d.n}">${tt.addAmt}</label><input id="exp-a-${d.n}" type="number" name="amt" placeholder="¥" min="1" step="1" inputmode="numeric"><button class="btn" type="submit">${tt.add}</button></form>
      </div>
    </aside>
  </div>`;
}

function daysHTML() {
  return `<section id="lich-trinh" style="padding-top:0"><div class="wrap">
    <div class="sechead"><div><div class="eyebrow">${t().dayEy}</div><h2>${t().dayH}</h2><p>${t().dayP}</p></div></div>
    <div class="days" id="days" role="group" aria-label="${t().day}">${dayButtons()}</div>
    <div id="daypane">${dayPane()}</div>
  </div></section>`;
}

function mapHTML() {
  const tt = t();
  return `<section id="ban-do" class="alt"><div class="wrap">
    <div class="sechead"><div><div class="eyebrow">${tt.mapEy}</div><h2>${tt.mapH}</h2><p>${tt.mapP}</p></div></div>
    <div class="filters" id="mapdays"><span class="lbl">${tt.days}</span>
      <button type="button" class="pill" data-mapday="all" aria-pressed="${ui.mapDay === 'all'}">${tt.allDays}</button>
      ${DAYS.map((d) => `<button type="button" class="pill" data-mapday="${d.n}" aria-pressed="${ui.mapDay === d.n}" style="--c:${region(d.region).color}"><i></i>${tt.day} ${d.n}</button>`).join('')}
    </div>
    <div class="filters" id="mapcats"><span class="lbl">${tt.cats}</span>
      ${Object.entries(CATS).map(([k, v]) => `<button type="button" class="pill" data-mapcat="${k}" aria-pressed="${ui.mapCats.has(k)}">${v.icon} ${tr(v)}</button>`).join('')}
      <span class="lbl" style="margin-left:10px">${tt.status}</span>
      ${[['all', tt.all], ['went', tt.went], ['notyet', tt.notyet], ['mine', tt.mineWent]].map(([k, v]) => `<button type="button" class="pill" data-mapstatus="${k}" aria-pressed="${ui.mapStatus === k}">${v}</button>`).join('')}
    </div>
    <div class="mapgrid"><div id="map" role="region" aria-label="${tt.mapEy}"></div><div class="maplist" id="maplist"></div></div>
  </div></section>`;
}

function budgetHTML() {
  const tt = t(), maxV = Math.max(...DAYS.map((d) => Math.max(plannedFor(d), actualFor(d.n))));
  const act = sum(state.expenses.map((e) => e.yen));
  return `<section id="chi-phi"><div class="wrap">
    <div class="sechead"><div><div class="eyebrow">${tt.costEy}</div><h2>${tt.costH}</h2><p>${tt.costP}</p></div>
      <div class="seg" role="group" aria-label="Currency"><button type="button" data-cur="yen" aria-pressed="${ui.cur === 'yen'}">¥ JPY</button><button type="button" data-cur="vnd" aria-pressed="${ui.cur === 'vnd'}">₫ VND</button></div></div>
    <div class="budget">
      <div class="tablewrap"><table>
        <thead><tr><th>${tt.item}</th><th class="n">${tt.amount}</th></tr></thead>
        <tbody>${COSTS.map((c) => `<tr><td><b>${tr(c.h)}</b> <span class="badge went">✓ ${tt.paid}</span><div class="muted" style="font-size:13px">${tr(c.d)}</div></td><td class="n">${num(c.vnd)}</td></tr>`).join('')}</tbody>
        <tfoot><tr><td>${tt.sum2}</td><td class="n">${num(COST_TOTAL)}</td></tr><tr><td class="muted" style="font-weight:600">${tt.sum1}</td><td class="n">${num(COST_TOTAL / 2)}</td></tr></tfoot>
      </table></div>
      <div class="panel"><h5>${tt.perDay}</h5>
        <div class="bars">${DAYS.map((d) => { const p = plannedFor(d), a = actualFor(d.n); return `<div class="bar" style="--c:${region(d.region).color}"><span>${tt.day} ${d.n}</span><div class="track"><div class="plan" style="width:${(p / maxV) * 100}%"></div>${a ? `<div class="act" style="width:${(a / maxV) * 100}%"></div>` : ''}</div><span class="v">${money(p)}${a ? `<br><span class="${a > p ? 'over' : 'under'}">${money(a)}</span>` : ''}</span></div>`; }).join('')}</div>
        <div class="legend"><span><i style="background:color-mix(in srgb,var(--tokyo) 35%,transparent)"></i>${tt.planLeg}</span><span><i style="background:var(--tokyo)"></i>${tt.actLeg}</span></div>
        <div class="sumgrid"><div><b>${money(PLAN_TOTAL)}</b><span>${tt.planTotal}</span></div><div><b>${money(YEN_CASH)}</b><span>${tt.cash}</span></div><div><b class="${act > PLAN_TOTAL ? 'over' : ''}">${money(act)}</b><span>${tt.yourTotal}</span></div></div>
        <p class="muted" style="font-size:13px;margin:14px 0 0">${tt.cashNote(yen(PLAN_TOTAL), yen(YEN_CASH))}</p>
        <div class="datatools"><button type="button" class="btn ghost" id="exportbtn">⬇ ${tt.export}</button><label class="btn ghost" for="importfile" style="cursor:pointer">⬆ ${tt.import}</label><input type="file" id="importfile" accept="application/json,.json" hidden><button type="button" class="btn ghost" id="resetbtn">${ui.resetArmed ? tt.resetConfirm : tt.reset}</button></div>
      </div>
    </div>
    <h3 style="font-size:16px;margin:32px 0 12px">${tt.fares}</h3>
    <div class="tablewrap"><table><thead><tr><th>${tt.route}</th><th>${tt.trip}</th><th class="n">₫</th></tr></thead><tbody>${RAIL_FARES.map((f) => `<tr><td>${tr(f.r)}</td><td class="muted">${tr(f.trip)}</td><td class="n">${num(f.vnd)}</td></tr>`).join('')}</tbody></table></div>
  </div></section>`;
}

function prepHTML() {
  const tt = t();
  return `<section id="chuan-bi" class="alt"><div class="wrap">
    <div class="sechead"><div><div class="eyebrow">${tt.prepEy}</div><h2>${tt.prepH}</h2><p>${tt.prepP}</p></div></div>
    <div class="prep">${PREP.map((g) => { const done = g.items.filter((i) => isChecked(`prep:${i.id}`)).length; return `<div class="panel"><h5><span>${tr(g.h)}</span><span class="mono">${done}/${g.items.length}</span></h5><ul class="check">${g.items.map((i) => `<li><label><input type="checkbox" data-check="prep:${i.id}" ${isChecked(`prep:${i.id}`) ? 'checked' : ''}><span>${i.when ? `<span class="when">${tr(i.when)}</span>` : ''}${tr(i.t)}${i.url ? ` · <a href="${i.url}" target="_blank" rel="noopener">PDF ↗</a>` : ''}</span></label></li>`).join('')}</ul>${g.id === 'visa' ? `<h5 style="margin-top:16px">${tt.visaNotes}</h5><ul class="plain">${VISA_NOTES[state.lang].map((n) => `<li>${n}</li>`).join('')}</ul>` : ''}</div>`; }).join('')}</div>
    <h3 style="font-size:20px;margin:40px 0 0">${tt.guidesH}</h3>
    <div class="guides">${GUIDES.map((g) => `<details class="guide" id="guide-${g.id}"><summary><span class="jp" lang="ja">${g.jp}</span><h3>${tr(g.h)}</h3><span class="chev" aria-hidden="true">▾</span></summary><div class="gbody">
      <div class="facts2">${g.facts[state.lang].map((f) => `<span class="tag">${f}</span>`).join('')}</div>
      <ol>${g.steps[state.lang].map((s) => `<li>${s}</li>`).join('')}</ol>
      <div class="note"><b>Tips</b><ul class="plain">${g.tips[state.lang].map((s) => `<li>${s}</li>`).join('')}</ul></div>
      ${g.link ? `<div><a class="btn ghost" href="${g.link}" target="_blank" rel="noopener">${tt.link} ↗</a></div>` : ''}
    </div></details>`).join('')}</div>
  </div></section>`;
}

function placesFiltered(forMap) {
  const st = forMap ? ui.mapStatus : ui.pStatus;
  return PLACES.filter((p) => {
    if (forMap) {
      if (!ui.mapCats.has(p.cat)) return false;
      if (ui.mapDay !== 'all' && !(placeDays[p.id] && placeDays[p.id].has(ui.mapDay))) return false;
    } else if (ui.region !== 'all' && regionOfPlace(p) !== ui.region) return false;
    if (st === 'went') return p.went;
    if (st === 'notyet') return !p.went;
    if (st === 'mine') return isChecked(`place:${p.id}`);
    if (st === 'hot') return p.rec;
    return true;
  });
}

function placeCard(p) {
  const tt = t(), days = placeDays[p.id] ? [...placeDays[p.id]].sort() : [];
  const regionName = regionOfPlace(p) === 'nara' ? 'Nara' : tr(region(p.region)).split(' ·')[0];
  return `<div class="place" style="--c:${region(p.region).color}">
    <div class="top"><span class="city">${CATS[p.cat].icon} ${regionName}${days.length ? ` · ${tt.inDay} ${days.join(', ')}` : ''}</span>${p.rec ? `<span class="badge hot">${tt.hot}</span>` : p.went ? `<span class="badge went">${tt.went}</span>` : `<span class="badge next">${tt.notyet}</span>`}</div>
    <b>${esc(p.name)}</b>${p.note ? `<p>${tr(p.note)}</p>` : ''}
    <div class="row"><label class="mine"><input type="checkbox" data-check="place:${p.id}" ${isChecked(`place:${p.id}`) ? 'checked' : ''}>${tt.markMine}</label>
      <span class="links"><button type="button" data-showplace="${p.id}">📍</button><a href="${gmaps(p)}" target="_blank" rel="noopener">Google Maps ↗</a></span></div>
  </div>`;
}

function exploreHTML() {
  const tt = t(), list = placesFiltered(false);
  const regs = [['all', tt.all], ['fuji', 'Phú Sĩ / Fuji'], ['tokyo', 'Tokyo'], ['kyoto', 'Kyoto'], ['nara', 'Nara']];
  if (state.lang === 'en') regs[1][1] = 'Mt. Fuji'; else regs[1][1] = 'Phú Sĩ';
  return `<section id="kham-pha"><div class="wrap">
    <div class="sechead"><div><div class="eyebrow">${tt.expEy}</div><h2>${tt.expH}</h2><p>${tt.expP}</p></div><span class="muted mono" id="pcount">${tt.count(list.length)}</span></div>
    <div class="filters"><span class="lbl">${tt.region}</span>${regs.map(([k, v]) => `<button type="button" class="pill" data-region="${k}" aria-pressed="${ui.region === k}" ${k !== 'all' ? `style="--c:${k === 'nara' ? 'var(--kyoto)' : region(k).color}"` : ''}>${k !== 'all' ? '<i></i>' : ''}${v}</button>`).join('')}
      <span class="lbl" style="margin-left:10px">${tt.status}</span>${[['all', tt.all], ['hot', tt.hot], ['went', tt.went], ['notyet', tt.notyet], ['mine', tt.mineWent]].map(([k, v]) => `<button type="button" class="pill" data-pstatus="${k}" aria-pressed="${ui.pStatus === k}">${v}</button>`).join('')}</div>
    <div class="places" id="places">${list.map(placeCard).join('')}</div>
  </div></section>`;
}

function hotelsHTML() {
  const tt = t();
  return `<section id="khach-san" class="alt"><div class="wrap">
    <div class="sechead"><div><div class="eyebrow">${tt.hotelEy}</div><h2>${tt.hotelH}</h2><p>${tt.hotelP}</p></div></div>
    <div class="hotels">${Object.entries(HOTELS).map(([id, h]) => `<div class="panel hotel" style="--c:${region(h.region).color}"><div class="eyebrow">${tr(region(h.region))} · ${h.nights}</div><h3>${h.name}</h3><p class="muted" style="margin:0;font-size:14px">${tr(h.note)}</p><div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><a class="btn ghost" href="${h.url}" target="_blank" rel="noopener">${tt.book} ↗</a><button type="button" class="btn ghost" data-showplace="${id}">📍 ${tt.onMap}</button></div>
      <details><summary>${tt.alts} (${HOTEL_ALTS[h.region].length})</summary><ul>${HOTEL_ALTS[h.region].map(([n, slug]) => `<li><a href="https://www.agoda.com/${slug}.html" target="_blank" rel="noopener">${esc(n)}</a></li>`).join('')}</ul></details></div>`).join('')}</div>
  </div></section>`;
}

function tipsHTML() {
  const tt = t();
  return `<section id="meo"><div class="wrap">
    <div class="sechead"><div><div class="eyebrow">${tt.tipEy}</div><h2>${tt.tipH}</h2></div></div>
    <div class="lessons">${LESSONS.map((l) => `<div>${tr(l)}</div>`).join('')}</div>
    <h3 style="font-size:20px;margin:44px 0 0">${tt.phrasesH}</h3>
    <div class="phrases">${PHRASES.map((p) => `<div class="phrase"><div class="jpx" lang="ja">${p.jp}</div><div class="ro">${p.ro}</div><small>${tr(p)}</small></div>`).join('')}</div>
    <h3 style="font-size:20px;margin:44px 0 0">${tt.resH}</h3>
    <div class="res">${RESOURCES.map((r) => `<a href="${r.url}" target="_blank" rel="noopener">${tr(r.h)}</a>`).join('')}</div>
  </div></section>`;
}

function footerHTML() {
  const tt = t(), imgs = Object.values(IMAGES);
  return `<footer><div class="wrap">
    <p style="margin:0">${tt.foot1}</p><p style="margin:0">${tt.foot2}</p>
    ${imgs.length ? `<details><summary>${tt.credits}</summary><ul>${imgs.map((i) => `<li><a href="${i.page}" target="_blank" rel="noopener">${esc(i.title)}</a> · ${esc(i.author)} · ${i.licUrl ? `<a href="${i.licUrl}" target="_blank" rel="noopener">${esc(i.license)}</a>` : esc(i.license)}</li>`).join('')}</ul></details>` : ''}
    <p style="margin:0">${tt.mapAttr}: © OpenStreetMap contributors © CARTO</p>
  </div></footer>`;
}

/* ───────────── Bản đồ ───────────── */
let map, layer, markers = {}, openPopupId = null;
const isDark = () => document.documentElement.dataset.theme === 'dark' || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);
let tiles;
function setTiles() {
  if (!map) return;
  if (tiles) map.removeLayer(tiles);
  tiles = L.tileLayer(`https://{s}.basemaps.cartocdn.com/${isDark() ? 'dark_all' : 'rastertiles/voyager'}/{z}/{x}/{y}{r}.png`, {
    subdomains: 'abcd', maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
  }).addTo(map);
}
function initMap() {
  if (map) { map.remove(); map = null; markers = {}; }
  map = L.map('map', { scrollWheelZoom: false, zoomControl: true });
  map.on('focus', () => map.scrollWheelZoom.enable());
  map.on('blur', () => map.scrollWheelZoom.disable());
  map.on('popupopen', (e) => { openPopupId = Object.keys(markers).find((k) => markers[k] === e.popup._source) || null; });
  map.on('popupclose', () => { openPopupId = null; });
  setTiles();
  drawMap(true);
}
function popupHTML(p) {
  const tt = t(), days = placeDays[p.id] ? [...placeDays[p.id]].sort() : [];
  return `<div class="pp-meta">${CATS[p.cat].icon} ${tr(CATS[p.cat]).toUpperCase()}${days.length ? ` · ${tt.inDay.toUpperCase()} ${days.join(', ')}` : ''}</div><b>${esc(p.name)}</b>${p.note ? `<div class="muted" style="font-size:13px">${tr(p.note)}</div>` : ''}
    <div style="margin-top:6px">${p.rec ? `<span class="badge hot">${tt.hot}</span>` : p.went ? `<span class="badge went">${tt.went}</span>` : `<span class="badge next">${tt.notyet}</span>`}</div>
    <div class="pp-act"><a href="${gmaps(p)}" target="_blank" rel="noopener">${tt.openGmaps} ↗</a></div>
    <label class="mine" style="margin-top:8px"><input type="checkbox" data-check="place:${p.id}" ${isChecked(`place:${p.id}`) ? 'checked' : ''}>${tt.markMine}</label>`;
}
function drawMap(fit) {
  if (!map) return;
  if (layer) map.removeLayer(layer);
  layer = L.layerGroup().addTo(map); markers = {};
  let list = placesFiltered(true), order = [];
  if (ui.mapDay !== 'all') {
    const d = DAYS.find((x) => x.n === ui.mapDay);
    d.stops.forEach((s) => { if (s.place && !order.includes(s.place)) order.push(s.place); });
    const ids = new Set(list.map((p) => p.id));
    list = order.filter((id) => ids.has(id)).map((id) => placeById[id]);
    const pts = order.map((id) => placeById[id]).filter(Boolean).map((p) => [p.lat, p.lng]);
    if (pts.length > 1) L.polyline(pts, { color: getComputedStyle(document.documentElement).getPropertyValue(d.region === 'fuji' ? '--fuji' : d.region === 'tokyo' ? '--tokyo' : '--kyoto').trim(), weight: 4, opacity: .75, dashArray: '2 8', lineCap: 'round' }).addTo(layer);
  }
  list.forEach((p, i) => {
    const label = ui.mapDay !== 'all' ? i + 1 : CATS[p.cat].icon;
    const icon = L.divIcon({ className: '', iconSize: [26, 26], iconAnchor: [13, 26], popupAnchor: [0, -24],
      html: `<div class="pin${p.went || p.rec ? '' : ' dim'}${isChecked(`place:${p.id}`) ? ' mine' : ''}" style="--c:${region(p.region).color}"><span>${label}</span></div>` });
    markers[p.id] = L.marker([p.lat, p.lng], { icon, title: p.name, keyboard: true }).bindPopup(() => popupHTML(p)).addTo(layer);
  });
  document.getElementById('maplist').innerHTML = list.map((p, i) => `<button type="button" data-focusplace="${p.id}" style="--c:${region(p.region).color}"><span class="n">${ui.mapDay !== 'all' ? i + 1 : CATS[p.cat].icon}</span><span>${esc(p.name)}<small>${tr(CATS[p.cat])}${placeDays[p.id] ? ` · ${t().inDay} ${[...placeDays[p.id]].sort().join(', ')}` : ''}</small></span><span>${isChecked(`place:${p.id}`) ? '✓' : ''}</span></button>`).join('') || `<p class="muted" style="padding:14px;margin:0">—</p>`;
  if (fit && list.length) {
    const b = L.latLngBounds(list.map((p) => [p.lat, p.lng]));
    map.fitBounds(b, { padding: [30, 30], maxZoom: ui.mapDay === 'all' ? 9 : 15 });
  }
}
function focusPlace(id, fromDay) {
  const p = placeById[id];
  if (!p) return;
  if (fromDay && ui.mapDay !== fromDay) { ui.mapDay = fromDay; refreshMapFilters(); drawMap(false); }
  if (!markers[id]) { ui.mapDay = 'all'; ui.mapCats = new Set(Object.keys(CATS)); ui.mapStatus = 'all'; refreshMapFilters(); drawMap(false); }
  document.getElementById('ban-do').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  setTimeout(() => { map.invalidateSize(); map.setView([p.lat, p.lng], 15); markers[id] && markers[id].openPopup(); }, 350);
}
function refreshMapFilters() {
  document.querySelectorAll('[data-mapday]').forEach((b) => b.setAttribute('aria-pressed', String(String(ui.mapDay) === b.dataset.mapday)));
  document.querySelectorAll('[data-mapcat]').forEach((b) => b.setAttribute('aria-pressed', String(ui.mapCats.has(b.dataset.mapcat))));
  document.querySelectorAll('[data-mapstatus]').forEach((b) => b.setAttribute('aria-pressed', String(ui.mapStatus === b.dataset.mapstatus)));
}

/* ───────────── Render & sự kiện ───────────── */
const app = document.getElementById('app');
function renderAll() {
  document.documentElement.lang = state.lang;
  document.title = state.lang === 'vi' ? 'Nhật Bản 7N6Đ · Phú Sĩ, Tokyo, Kyoto' : 'Japan 7 days · Fuji, Tokyo, Kyoto';
  document.getElementById('topnav').innerHTML = t().nav.map(([id, l]) => `<a href="#${id}">${l}</a>`).join('');
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === state.lang)));
  renderTheme();
  app.innerHTML = heroHTML() + routeHTML() + daysHTML() + mapHTML() + budgetHTML() + prepHTML() + exploreHTML() + hotelsHTML() + tipsHTML() + footerHTML();
  initMap();
}
function rerenderDay() { document.getElementById('days').innerHTML = dayButtons(); document.getElementById('daypane').innerHTML = dayPane(); }
function rerenderLive() {
  // cập nhật các phần phụ thuộc vào đánh dấu / chi phí mà không dựng lại bản đồ
  const keepScroll = window.scrollY;
  const hero = app.querySelector('.progress');
  const tmp = document.createElement('div'); tmp.innerHTML = heroHTML();
  hero.replaceWith(tmp.querySelector('.progress'));
  rerenderDay();
  const b = document.getElementById('chi-phi'); tmp.innerHTML = budgetHTML(); b.replaceWith(tmp.firstElementChild);
  const pr = document.getElementById('chuan-bi'), open = [...pr.querySelectorAll('details[open]')].map((d) => d.id); tmp.innerHTML = prepHTML(); pr.replaceWith(tmp.firstElementChild); open.forEach((id) => document.getElementById(id)?.setAttribute('open', ''));
  const ex = document.getElementById('kham-pha'); tmp.innerHTML = exploreHTML(); ex.replaceWith(tmp.firstElementChild);
  const reopen = openPopupId;
  drawMap(false);
  if (reopen && markers[reopen]) markers[reopen].openPopup();
  window.scrollTo(0, keepScroll);
}
function renderTheme() {
  const b = document.getElementById('themebtn');
  const m = state.theme || 'auto';
  const ic = {
    dark: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/>',
    light: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    auto: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor"/>',
  }[m];
  b.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic}</svg>`;
  b.title = b.ariaLabel = m === 'dark' ? t().themeDark : m === 'light' ? t().themeLight : t().themeAuto;
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('button, a, g.stn, label');
  if (!el) return;
  const ds = el.dataset;
  if (ds.lang) { state.lang = ds.lang; save(); renderAll(); return; }
  if (el.id === 'themebtn') {
    state.theme = !state.theme ? 'light' : state.theme === 'light' ? 'dark' : null;
    if (state.theme) document.documentElement.dataset.theme = state.theme; else delete document.documentElement.dataset.theme;
    save(); renderTheme(); setTiles(); return;
  }
  if (ds.day) { ui.day = +ds.day; rerenderDay(); history.replaceState(null, '', `#day-${ui.day}`); return; }
  if (ds.goday) { goDay(+ds.goday); return; }
  if (ds.check && el.tagName === 'BUTTON') { toggle(ds.check); return; }
  if (ds.showplace) { focusPlace(ds.showplace, ds.fromday ? +ds.fromday : null); return; }
  if (ds.focusplace) { const p = placeById[ds.focusplace]; map.setView([p.lat, p.lng], 15); markers[p.id].openPopup(); return; }
  if (ds.mapday) { ui.mapDay = ds.mapday === 'all' ? 'all' : +ds.mapday; refreshMapFilters(); drawMap(true); return; }
  if (ds.mapcat) { const c = ds.mapcat; if (ui.mapCats.has(c) && ui.mapCats.size > 1) ui.mapCats.delete(c); else ui.mapCats.add(c); refreshMapFilters(); drawMap(true); return; }
  if (ds.mapstatus) { ui.mapStatus = ds.mapstatus; refreshMapFilters(); drawMap(true); return; }
  if (ds.region || ds.pstatus) {
    if (ds.region) ui.region = ds.region; else ui.pStatus = ds.pstatus;
    const ex = document.getElementById('kham-pha'), tmp = document.createElement('div'); tmp.innerHTML = exploreHTML(); ex.replaceWith(tmp.firstElementChild); return;
  }
  if (ds.cur) { ui.cur = ds.cur; const b = document.getElementById('chi-phi'), tmp = document.createElement('div'); tmp.innerHTML = budgetHTML(); b.replaceWith(tmp.firstElementChild); return; }
  if (ds.delexp) { state.expenses = state.expenses.filter((x) => x.id !== ds.delexp); save(); rerenderLive(); return; }
  if (ds.opens) { const d = document.getElementById(`guide-${ds.opens}`); if (d) d.open = true; return; }
  if (el.id === 'exportbtn') { exportData(); return; }
  if (el.id === 'resetbtn') {
    if (!ui.resetArmed) { ui.resetArmed = true; el.textContent = t().resetConfirm; setTimeout(() => { ui.resetArmed = false; const r = document.getElementById('resetbtn'); if (r) r.textContent = t().reset; }, 4000); return; }
    ui.resetArmed = false; state.checks = {}; state.expenses = []; save(); rerenderLive(); toast(t().resetDone); return;
  }
});
document.addEventListener('keydown', (e) => { const g = e.target.closest && e.target.closest('g.stn'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); goDay(+g.dataset.goday); } });
document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.dataset && el.dataset.check) { toggle(el.dataset.check, el.checked); return; }
  if (el.id === 'importfile' && el.files[0]) importData(el.files[0]);
});
document.addEventListener('submit', (e) => {
  const f = e.target.closest('form[data-addexp]');
  if (!f) return;
  e.preventDefault();
  const label = f.label.value.trim(), amt = Math.round(+f.amt.value);
  if (!label || !(amt > 0)) { toast(t().needAmt); return; }
  state.expenses.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), day: +f.dataset.addexp, label, yen: amt });
  save(); rerenderLive(); toast(t().added);
  document.getElementById(`exp-l-${f.dataset.addexp}`)?.focus();
});

function toggle(k, val) {
  const v = val ?? !state.checks[k];
  if (v) state.checks[k] = 1; else delete state.checks[k];
  save(); rerenderLive();
}
function goDay(n) {
  ui.day = n; rerenderDay(); history.replaceState(null, '', `#day-${n}`);
  document.getElementById('lich-trinh').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
function exportData() {
  const blob = new Blob([JSON.stringify({ app: 'goodtrip-japan', version: 1, exported: new Date().toISOString(), checks: state.checks, expenses: state.expenses }, null, 2)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'goodtrip-japan.json'; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000); toast(t().exported);
}
function importData(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result);
      if (d.app !== 'goodtrip-japan' || typeof d.checks !== 'object' || !Array.isArray(d.expenses)) throw new Error('format');
      state.checks = d.checks;
      state.expenses = d.expenses.filter((x) => x && typeof x.label === 'string' && x.yen > 0 && x.day >= 1 && x.day <= 7).map((x) => ({ id: String(x.id || Math.random().toString(36).slice(2)), day: +x.day, label: x.label.slice(0, 60), yen: Math.round(+x.yen) }));
      save(); rerenderLive(); toast(t().imported);
    } catch (err) { toast(t().importFail); }
  };
  r.readAsText(file);
}

matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (!state.theme) setTiles(); });
const fromHash = () => { const m = location.hash.match(/^#day-([1-7])$/); if (m) { ui.day = +m[1]; } };
fromHash();
renderAll();
if (location.hash.startsWith('#day-')) setTimeout(() => document.getElementById('lich-trinh').scrollIntoView(), 50);
window.addEventListener('hashchange', () => { const before = ui.day; fromHash(); if (ui.day !== before) rerenderDay(); });
