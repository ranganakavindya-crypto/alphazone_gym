/* Alpha Zone gym system: data, sync, gym rules and shared interface pieces. Pages are in app-pages.js */
'use strict';
const DEMO = !!window.AZ_DEMO;
const SITE = DEMO && !!window.AZ_SITE; // demo on its own web address: printing, camera and downloads work
const COLLS = 'members photos plans subs sales payments products moves checkins classes bookings ptlog measures workouts lockers equipment leads shifts expenses payroll salaries clock settings'.split(' ');
const ROLE_NAMES = { owner: 'Owner', manager: 'Manager', cashier: 'Front desk', trainer: 'Trainer' };
const METHODS = { cash: 'Cash', card: 'Card', bank: 'Bank transfer', qr: 'QR payment' };
/* Plan colours follow competition weight plates */
const PLATES = { red: '#ff2f3a', blue: '#3d86ff', yellow: '#ffc21a', green: '#22c06a', black: '#5a5d68', grey: '#b4b8c1' };
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/* ---------- small helpers ---------- */
const $ = (s, el = document) => el.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), b => b.toString(36).padStart(2, '0')).join('').slice(0, 18);
const r2 = n => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
const sum = (a, f) => r2(a.reduce((t, x) => t + (Number(f(x)) || 0), 0));
const p2 = n => String(n).padStart(2, '0');
const day = (d = new Date()) => { d = new Date(d); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
const dt = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const addDays = (s, n) => { const d = dt(s); d.setDate(d.getDate() + n); return day(d); };
const addMonths = (s, n) => { const d = dt(s), k = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); d.setDate(Math.min(k, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return day(d); };
const gap = (a, b) => Math.round((dt(b) - dt(a)) / 864e5);
const nice = s => s ? dt(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
const clockT = t => new Date(t).toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true });
const when = t => day(t) === day() ? clockT(t) : `${new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}, ${clockT(t)}`;
const cfg = () => ({ gym: 'Alpha Zone Fitness Center', phone: '', address: '', currency: 'Rs.', tax: 0, taxName: 'Tax', footer: 'Push Your Limits. Unleash Your Potential!', soon: 7, maxDisc: 10, cc: '94', remind: 'Hi {name}, your {plan} at {gym} ends on {date}. Visit the front desk to renew and keep your streak going.', ...DB.settings.get('main') });
const money = n => `${cfg().currency} ${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: Number(n) % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
const phoneIntl = p => { p = String(p || '').replace(/\D/g, ''); if (p.startsWith('00')) return p.slice(2); return p.startsWith('0') ? cfg().cc + p.slice(1) : p; };
const wa = (p, text) => `https://wa.me/${phoneIntl(p)}?text=${encodeURIComponent(text)}`;
const ICONS = {
  home: 'M3 11l9-8 9 8v10h-6v-6H9v6H3z', desk: 'M4 12l5 5L20 6', sell: 'M3 4h3l2 11h11l2-8H7M9 20h.01M18 20h.01', members: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21v-3q0-3 4-3h6q4 0 4 3v3M17 4a4 4 0 010 7M19 15q3 0 3 3v3', classes: 'M4 5h16v16H4zM4 10h16M8 2v5M16 2v5',
  leads: 'M4 5h16v11H9l-5 4z', sales: 'M5 2h14v20l-3-2-4 2-4-2-3 2zM9 8h6M9 13h6', drawer: 'M3 7h18v12H3zM3 12h18M9 15h6M7 7V3h10v4', expenses: 'M12 3v14M6 12l6 6 6-6M4 21h16', reports: 'M4 21V10M10 21V3M16 21v-8M22 21H2', plans: 'M2 12h20M5 7v10M8 4v16M16 4v16M19 7v10', stock: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',
  lockers: 'M5 3h14v18H5zM9 7h6M9 10h6M15 15v2', equipment: 'M14 6a4 4 0 015-3l-3 3 2 2 3-3a4 4 0 01-5 5l-9 10-3-3 10-9z', staff: 'M12 11a4 4 0 100-8 4 4 0 000 8zM4 21v-3q0-3 4-3h8q4 0 4 3v3', settings: 'M4 6h9M17 6h3M4 12h3M11 12h9M4 18h9M17 18h3M13 4v4M7 10v4M13 16v4', more: 'M4 6h16M4 12h16M4 18h16', cam: 'M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5M7 12h10',
};
Object.assign(ICONS, { search: 'M10.5 17a6.5 6.5 0 100-13 6.5 6.5 0 000 13zM15.5 15.5L21 21', add: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21v-2q0-4 4-4h6q2 0 3 1M19 13v8M15 17h8', cash: 'M2 6h20v12H2zM12 15a3 3 0 100-6 3 3 0 000 6zM5 9v.01M19 15v.01', card: 'M2 5h20v14H2zM2 10h20M6 15h4', bank: 'M3 9l9-6 9 6zM5 9v9M10 9v9M14 9v9M19 9v9M3 21h18', qr: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3M21 14v7h-7v-1' });
/* Little pictures for the Sell screen */
const ART = {
  Drinks: '<path d="M19 4h10v6l4 6v26a3 3 0 01-3 3H18a3 3 0 01-3-3V16l4-6z" fill="#7cc4ff"/><path d="M15 23h18v12H15z" fill="#fff"/><path d="M18 4h12v5H18z" fill="#e21f2a"/><path d="M18.5 17v24" stroke="#fff9" stroke-width="2"/>',
  Supplements: '<path d="M9 15h30v26a4 4 0 01-4 4H13a4 4 0 01-4-4z" fill="#3a3b44"/><path d="M7 5h34v10H7z" fill="#e21f2a"/><path d="M9 22h30v14H9z" fill="#fff"/><path d="M15 29h18M18 25v8M30 25v8" stroke="#17171b" stroke-width="3"/>',
  Accessories: '<path d="M12 24h24" stroke="#d6d9df" stroke-width="5"/><rect x="4" y="16" width="5" height="16" rx="2" fill="#8d919b"/><rect x="39" y="16" width="5" height="16" rx="2" fill="#8d919b"/><rect x="9" y="10" width="7" height="28" rx="3" fill="#e21f2a"/><rect x="32" y="10" width="7" height="28" rx="3" fill="#e21f2a"/>',
  Clothing: '<path d="M17 6L4 14l5 10 5-3v22h20V21l5 3 5-10L31 6q-7 6-14 0z" fill="#f2f3f5"/><path d="M19 22l5-6 5 6-5 14z" fill="#e21f2a"/>',
  Services: '<path d="M24 4l6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2z" fill="#ffc845"/>',
  Other: '<path d="M6 15l18-9 18 9v20l-18 9-18-9z" fill="#c9a074"/><path d="M6 15l18 9 18-9M24 24v20" stroke="#7a5a39" stroke-width="2.5" fill="none"/>',
};
const art = c => `<svg viewBox="0 0 48 48" aria-hidden="true">${ART[c] || ART.Other}</svg>`;
const plateArt = (c, t) => `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="${c}"/><circle cx="24" cy="24" r="21" fill="none" stroke="#fff8"/><circle cx="24" cy="24" r="14" fill="#17171b"/><path d="M9 14a18 18 0 0114-8M39 34a18 18 0 01-14 8" stroke="#fffb" stroke-width="2.5" fill="none" stroke-linecap="round"/><text x="24" y="29.5" text-anchor="middle" fill="#fff" font-size="15" font-weight="800">${esc(t)}</text></svg>`;
const ico = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;

/* ---------- data ---------- */
const DB = Object.fromEntries(COLLS.map(c => [c, new Map()]));
let me = null, users = [], rev = 0, queue = [], devNo = 0, online = navigator.onLine, version = 1, syncing = false, problem = '';
const all = c => [...DB[c].values()];
const get = (c, id) => DB[c].get(id);
const memos = new Map();
const memo = (k, fn) => { const m = memos.get(k); if (m && m.v === version) return m.x; const x = fn(); memos.set(k, { v: version, x }); return x; };
const group = (c, key) => memo(`${c}/${key}`, () => { const m = new Map(); for (const x of DB[c].values()) { const k = x[key]; if (!m.has(k)) m.set(k, []); m.get(k).push(x); } return m; });
const by = (c, key, v) => group(c, key).get(v) || [];

function local(c, id, set) {
  if (set === null) DB[c].delete(id); else DB[c].set(id, { ...DB[c].get(id), ...set, id });
  version++;
}
function put(c, id, set) {
  id = id || uid();
  if (!DB[c].has(id)) set = { by: me.id, byName: me.name, ...set };
  local(c, id, set);
  if (!DEMO) { queue.push({ c, id, set }); touched(); } else if (SITE) saveDemo();
  return id;
}
function del(c, id) { local(c, id, null); if (!DEMO) { queue.push({ c, id, del: 1 }); touched(); } else if (SITE) saveDemo(); }

/* Copy on this device, so the desk keeps working when the internet drops */
const box = {
  open: () => new Promise((ok, no) => { const r = indexedDB.open('alphazone', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }),
  async run(mode, fn) { this.db ||= await this.open(); return new Promise((ok, no) => { const t = this.db.transaction('kv', mode), r = fn(t.objectStore('kv')); t.oncomplete = () => ok(r && r.result); t.onerror = () => no(t.error); }); },
};
let saveT = 0, soonT = 0;
function touched() {
  box.run('readwrite', s => s.put(queue.slice(), 'queue')).catch(() => {});
  clearTimeout(soonT); soonT = setTimeout(sync, 60);
}
function saveLocal() {
  clearTimeout(saveT);
  saveT = setTimeout(() => { if (me) box.run('readwrite', s => s.put({ me, users, rev, devNo, data: Object.fromEntries(COLLS.map(c => [c, all(c)])) }, 'state')).catch(() => {}); }, 400);
}
/* The web demo remembers changes on this device for the day, then starts again with fresh sample data */
function saveDemo() {
  clearTimeout(saveT);
  saveT = setTimeout(() => box.run('readwrite', s => s.put({ day: day(), users, data: Object.fromEntries(COLLS.map(c => [c, all(c)])) }, 'demo')).catch(() => {}), 200);
}
async function loadDemo() {
  const d = await box.run('readonly', s => s.get('demo')).catch(() => null);
  if (!d || d.day !== day()) return;
  users = d.users; for (const c of COLLS) { DB[c].clear(); for (const x of d.data[c] || []) DB[c].set(x.id, x); }
  version++;
}
async function wipeLocal() { clearTimeout(saveT); await box.run('readwrite', s => s.clear()).catch(() => {}); COLLS.forEach(c => DB[c].clear()); rev = 0; queue = []; users = []; version++; }
let devId = ''; try { devId = localStorage.azDev || (localStorage.azDev = uid()); } catch { devId = uid(); }

async function api(a, body = {}) {
  let r;
  try { r = await fetch(`api.php?a=${a}`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-AZ': '1' }, body: JSON.stringify({ dev: devId, ...body }) }); }
  catch { online = false; const e = Error('No connection to the server.'); e.offline = true; throw e; }
  let j; try { j = await r.json(); } catch { const e = Error('The server did not answer properly. Check that PHP is working on the hosting.'); e.offline = true; throw e; }
  online = true;
  if (j.error) { const e = Error(j.error); e.code = r.status; throw e; }
  return j;
}
async function sync() {
  if (DEMO || syncing || !me) return;
  syncing = true;
  let changed = false, again = false; const was = online;
  try {
    const batch = queue.slice(0, 200);
    const r = await api('sync', { since: rev, ops: batch });
    queue.splice(0, batch.length);
    for (const x of [...r.changes, ...r.fixes]) if (DB[x.c]) { local(x.c, x.id, null); if (x.d) local(x.c, x.id, x.d); changed = true; }
    for (const o of queue) local(o.c, o.id, o.del ? null : o.set);
    rev = r.rev; problem = '';
    if (JSON.stringify(users) !== JSON.stringify(r.users)) { users = r.users; changed = true; }
    me = r.user;
    if (batch.length) await box.run('readwrite', s => s.put(queue.slice(), 'queue')).catch(() => {});
    for (const x of r.rejected) toast(x.why, true);
    if (changed) saveLocal();
    again = r.more || queue.length > 0;
  } catch (e) {
    if (e.code === 401) { me = null; syncing = false; toast('Please sign in again.', true); return start(); }
    if (!e.offline) problem = e.message;
  }
  syncing = false;
  if (changed || was !== online) render();
  if (again && online) return sync();
}

/* ---------- gym rules ---------- */
const can = (...roles) => roles.includes(me?.role);
const boss = () => can('owner', 'manager');
const sells = () => can('owner', 'manager', 'cashier');
const userName = id => users.find(u => u.id === id)?.name || '';
const trainers = () => users.filter(u => u.active && u.role === 'trainer');
const stock = id => sum(by('moves', 'product', id), m => m.qty);
const paid = id => sum(by('payments', 'sale', id), p => p.amount);
const dueOf = s => s.void ? 0 : r2(s.total - paid(s.id));
const owes = mid => sum(by('sales', 'member', mid), dueOf);
const used = sub => (sub.kind === 'pt' ? by('ptlog', 'sub', sub.id) : by('checkins', 'sub', sub.id)).length;
const HERE = 4 * 36e5;
const isHere = c => !c.out && Date.now() - c.at < HERE;
const hereNow = () => all('checkins').filter(isHere).sort((a, b) => b.at - a.at);

function status(mid) {
  const today = day(), subs = by('subs', 'member', mid).filter(s => !s.void && s.kind === 'gym').sort((a, b) => a.end < b.end ? -1 : 1);
  if (!subs.length) return { s: 'none', label: 'No membership', tone: '' };
  const cur = subs.find(s => s.start <= today && s.end >= today && (!s.visits || used(s) < s.visits)) || subs.find(s => s.frozen);
  const last = subs[subs.length - 1];
  if (cur?.frozen) return { s: 'frozen', sub: cur, last, label: 'Frozen', tone: 'cold', days: gap(cur.frozen, cur.end) + 1 };
  if (!cur) {
    const next = subs.find(s => s.start > today);
    if (next) return { s: 'later', sub: next, last, label: `Starts ${nice(next.start)}`, tone: 'cold' };
    if (last.end >= today) return { s: 'expired', sub: last, last, label: 'Visits used up', tone: 'bad' };
    return { s: 'expired', sub: last, last, label: `Expired ${nice(last.end)}`, tone: 'bad', ago: gap(last.end, today) };
  }
  const days = gap(today, last.end) + 1, left = cur.visits ? cur.visits - used(cur) : null;
  const soon = days <= cfg().soon || (left !== null && left <= 2 && last === cur);
  return { s: soon ? 'soon' : 'active', sub: cur, last, days, left, label: left !== null ? `${left} visit${left === 1 ? '' : 's'} left` : days === 1 ? 'Ends today' : `${days} days left`, tone: soon ? 'warn' : 'ok' };
}
const stat = mid => memo('st/' + mid, () => status(mid));
const colorOf = mid => PLATES[stat(mid).sub?.color] || PLATES.grey;
const nextNo = () => 'AZ-' + String(Math.max(0, ...all('members').map(m => parseInt(String(m.no).replace(/\D/g, '')) || 0)) + 1).padStart(4, '0');
function nextReceipt() {
  const pre = `${DEMO ? 'D' : devNo || 'X' + devId.slice(0, 4)}-`;
  return pre + String(Math.max(0, ...all('sales').filter(s => s.no?.startsWith(pre)).map(s => +s.no.slice(pre.length) || 0)) + 1).padStart(5, '0');
}
const myShift = () => all('shifts').find(s => !s.closed && s.dev === devId);
function planEnd(plan, start) { return addDays(plan.months ? addMonths(start, plan.months) : addDays(start, plan.days || 1), -1); }
function planStart(mid, kind) { if (kind !== 'gym') return day(); const l = stat(mid).last; return l && l.end >= day() && !(l.visits && used(l) >= l.visits) ? addDays(l.end, 1) : day(); }
const planLength = p => p.kind === 'pt' ? `${p.sessions} session${p.sessions === 1 ? '' : 's'}` : p.kind === 'day' ? 'One visit' : [p.months ? `${p.months} month${p.months > 1 ? 's' : ''}` : `${p.days} days`, p.visits ? `${p.visits} visits` : ''].filter(Boolean).join(', ');
const drawerSum = sh => { const p = all('payments').filter(x => x.shift === sh.id); const cash = sum(p.filter(x => x.method === 'cash'), x => x.amount), out = sum(all('expenses').filter(x => x.shift === sh.id), x => x.amount); return { p, cash, out, expect: r2(sh.float + cash - out) }; };

function checkIn(mid, force) {
  const m = get('members', mid); if (!m) return { kind: 'unknown' };
  const open = by('checkins', 'member', mid).find(isHere);
  if (open && !force) { put('checkins', open.id, { out: Date.now() }); return { kind: 'out', m, mins: Math.round((Date.now() - open.at) / 6e4) }; }
  const st = stat(mid), ok = st.s === 'active' || st.s === 'soon';
  if (!ok && !force) return { kind: 'no', m };
  put('checkins', null, { member: mid, name: m.name, at: Date.now(), sub: ok ? st.sub.id : '', ...(ok ? {} : { forced: true }) });
  return { kind: 'in', m, forced: !ok };
}
function findMember(q) {
  q = q.trim().toLowerCase(); if (!q) return [];
  if (q.startsWith('az:')) { const m = all('members').find(x => x.id.toLowerCase() === q.slice(3)); return m ? [m] : []; }
  const digits = q.replace(/\D/g, '');
  const exact = all('members').filter(m => m.no.toLowerCase() === q || (/^\d+$/.test(q) && +m.no.replace(/\D/g, '') === +q));
  const rest = all('members').filter(m => !exact.includes(m) && (m.name.toLowerCase().includes(q) || (digits.length > 3 && /^[\d\s+]+$/.test(q) && (m.phone || '').replace(/\D/g, '').includes(digits.replace(/^0/, '')))));
  return [...exact, ...rest].slice(0, 8);
}

/* ---------- interface pieces ---------- */
const initials = n => String(n || '?').split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
const plate = (mid, name, size = '') => { const ph = mid && get('photos', mid)?.src; return `<span class="plate ${size}" style="--p:${mid ? colorOf(mid) : PLATES.grey}${ph && /^data:image\/jpeg;base64,[\w+/=]+$/.test(ph) ? `;background-image:url(${ph})` : ''}">${ph ? '' : esc(initials(name))}</span>`; };
const tag = st => `<span class="tag ${st.tone}">${esc(st.label)}</span>`;
/* Days left shown as plates on a bar: 25 red, 20 blue, 15 yellow, 10 green, then small change */
function bar(days) {
  const P = [[25, 'red', 62], [20, 'blue', 62], [15, 'yellow', 52], [10, 'green', 44], [5, 'grey', 32], [2, 'black', 25], [1, 'grey', 18]];
  let d = Math.max(0, Math.min(days, 150)), s = [];
  for (const [n, c, h] of P) while (d >= n) { s.push(`<i style="--p:${PLATES[c]};--h:${h}px;--n:${s.length}"></i>`); d -= n; }
  return `<div class="bar" role="img" aria-label="${days} days left">${[...s].reverse().join('').replaceAll('<i ', '<i class="lf" ')}<i class="lock"></i><span></span><i class="lock"></i>${s.join('')}</div>`;
}
const empty = (t, btn = '') => `<div class="empty">${t}${btn ? `<div>${btn}</div>` : ''}</div>`;
const btn = (label, a, v = '', cls = '') => `<button type="button" class="btn ${cls}" data-a="${a}" data-v="${esc(v)}">${label}</button>`;
function table(cols, rows, { a, id = r => r.id, off } = {}) {
  return `<div class="scroll"><table class="t"><thead><tr>${cols.map(c => `<th class="${c[2] || ''}">${c[0]}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr ${a ? `data-a="${a}" data-v="${esc(id(r))}" tabindex="0"` : ''} class="${off?.(r) ? 'off' : ''}">${cols.map(c => `<td class="${c[2] || ''}" data-l="${c[0]}">${c[1](r) ?? ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function toast(t, bad) { const d = document.createElement('div'); d.className = 'toast' + (bad ? ' bad' : ''); d.textContent = t; $('#toasts').append(d); setTimeout(() => d.remove(), bad ? 6000 : 2800); }

/* Short sounds, so the desk can hear a check-in without looking */
let quiet = false; try { quiet = localStorage.azQuiet === '1'; } catch {}
let audio;
function chime(ok) {
  if (quiet) return;
  try {
    audio ||= new AudioContext(); audio.resume();
    (ok ? [[660, 0], [990, .11]] : [[220, 0], [165, .16]]).forEach(([f, t]) => { const o = audio.createOscillator(), g = audio.createGain(), a = audio.currentTime + t; o.type = ok ? 'sine' : 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(.16, a + .015); g.gain.exponentialRampToValueAtTime(.001, a + .32); o.connect(g).connect(audio.destination); o.start(a); o.stop(a + .34); });
  } catch {}
}
const modals = [];
function modal(title, body, foot = '', opt = {}) {
  const v = document.createElement(opt.form ? 'form' : 'div'); v.className = 'veil'; v.noValidate = false;
  v.innerHTML = `<div class="modal ${opt.wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header><h2>${esc(title)}</h2><button type="button" class="x" data-a="close" aria-label="Close">×</button></header><div class="body">${body}</div>${foot ? `<footer>${foot}</footer>` : ''}</div>`;
  v._back = document.activeElement; v._done = opt.done;
  if (opt.form) v.addEventListener('submit', e => { e.preventDefault(); opt.form(v); });
  $('#modals').append(v); modals.push(v);
  const f = $('.body input:not([type=checkbox]):not([type=file]),.body select,.body textarea', v); (innerWidth > 820 && f ? f : $('.x', v)).focus();
  return v;
}
function closeModal(v = modals[modals.length - 1]) { if (!v) return; modals.splice(modals.indexOf(v), 1); v.remove(); v._done?.(); if (v._back?.isConnected) v._back.focus(); }
const ask = (title, text, yes, cls = '') => new Promise(ok => { let r = false; const v = modal(title, `<p>${esc(text)}</p>`, `<button type="button" class="btn line" data-a="close">Cancel</button><button class="btn ${cls}">${esc(yes)}</button>`, { form: () => { r = true; closeModal(v); }, done: () => ok(r) }); });

/* One form builder for every record. Field: {k,l,t,req,opts,hint,w,min,max,step} */
function field(f, val) {
  const id = 'f-' + f.k, v = val ?? f.d ?? '', a = `id="${id}" name="${f.k}" ${f.req ? 'required' : ''}`;
  if (f.t === 'check') return `<label class="c ${f.w ? 'w' : ''}"><input type="checkbox" ${a} ${v ? 'checked' : ''}>${esc(f.l)}</label>`;
  let i;
  if (f.t === 'select') i = `<select ${a}>${f.opts.map(([k, l]) => `<option value="${esc(k)}" ${String(k) === String(v) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  else if (f.t === 'area') i = `<textarea ${a} maxlength="4000">${esc(v)}</textarea>`;
  else if (f.t === 'num') i = `<input ${a} type="number" inputmode="decimal" min="${f.min ?? 0}" ${f.max !== undefined ? `max="${f.max}"` : ''} step="${f.step || 'any'}" value="${esc(v)}">`;
  else if (f.t === 'member') { const m = get('members', v); i = `<input ${a} list="dl-${f.k}" autocomplete="off" placeholder="Type a name or number" value="${m ? esc(`${m.no} ${m.name}`) : ''}"><datalist id="dl-${f.k}">${all('members').map(m => `<option value="${esc(`${m.no} ${m.name}`)}">`).join('')}</datalist>`; }
  else i = `<input ${a} type="${f.t || 'text'}" maxlength="300" ${f.auto ? `autocomplete="${f.auto}"` : 'autocomplete="off"'} ${f.min !== undefined ? (f.t === 'password' ? `minlength="${f.min}"` : `min="${f.min}"`) : ''} value="${esc(v)}">`;
  return `<label class="f ${f.w || f.t === 'area' ? 'w' : ''}" for="${id}">${esc(f.l)}${i}${f.hint ? `<small>${esc(f.hint)}</small>` : ''}</label>`;
}
function readForm(root, fields) {
  const o = {};
  for (const f of fields) {
    const el = root.querySelector(`[name="${f.k}"]`); if (!el) continue;
    if (f.t === 'check') o[f.k] = el.checked;
    else if (f.t === 'num') o[f.k] = el.value === '' ? (f.blank ?? 0) : Number(el.value);
    else if (f.t === 'member') { const m = el.value.trim() ? all('members').find(m => `${m.no} ${m.name}` === el.value.trim()) || findMember(el.value)[0] : null; if (el.value.trim() && !m) throw Error('No member matches that name. Pick one from the list.'); o[f.k] = m?.id || ''; }
    else o[f.k] = el.value.trim();
  }
  return o;
}
function form(title, fields, vals = {}, save, { yes = 'Save', remove, extra = '', wide } = {}) {
  const v = modal(title, `<div class="form">${fields.map(f => field(f, vals[f.k])).join('')}</div>${extra}<p class="red b err" role="alert"></p>`,
    `${remove ? '<button type="button" class="btn line red rm" style="margin-right:auto">Delete</button>' : ''}<button type="button" class="btn line" data-a="close">Cancel</button><button class="btn ok">${esc(yes)}</button>`,
    { wide, form: async v => {
      const b = $('.ok', v); b.disabled = true;
      try { const o = readForm(v, fields); if (await save(o, v) === false) { b.disabled = false; return; } closeModal(v); render(); }
      catch (e) { $('.err', v).textContent = e.message; b.disabled = false; }
    } });
  if (remove) $('.rm', v).onclick = async () => { if (await ask('Delete this?', 'It will be removed from every device.', 'Delete', 'go')) { closeModal(v); remove(); render(); } };
  return v;
}
function printOut(html, page = '80mm auto', margin = '4mm') {
  if (DEMO && !SITE) { toast('Printing works in the installed system, not in this preview.'); return; }
  $('#print').innerHTML = `<style>@page{size:${page};margin:${margin}}</style>${html}`;
  const im = [...$('#print').querySelectorAll('img')];
  Promise.all(im.map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))).then(() => setTimeout(() => window.print(), 50));
}
function download(name, text, type = 'text/csv') {
  if (DEMO && !SITE) { toast('Downloads work in the installed system, not in this preview.'); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([type === 'text/csv' ? '\ufeff' + text : text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
const csv = rows => rows.map(r => r.map(c => { let s = String(c ?? ''); if (/^[=+\-@\t]/.test(s) && isNaN(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; }).join(',')).join('\r\n');
const qr = text => { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); };
const LOGO = () => window.AZ_LOGO || 'icons/logo.png';

/* Camera scanner for member cards and product barcodes */
function scan(onCode) {
  let stream, stop = false;
  const v = modal('Scan', '<video playsinline muted></video><p class="small soft" style="margin-top:8px">Hold the QR code or barcode inside the picture.</p>', '', { done: () => { stop = true; stream?.getTracks().forEach(t => t.stop()); } });
  const vid = $('video', v), cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
  const det = 'BarcodeDetector' in window ? new BarcodeDetector() : null;
  if (!navigator.mediaDevices?.getUserMedia) { $('.body', v).innerHTML = empty('The camera needs the secure (https) address of this system.'); return; }
  navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(async s => {
    if (stop) return s.getTracks().forEach(t => t.stop());
    stream = s; vid.srcObject = s; await vid.play();
    const tick = async () => {
      if (stop) return;
      let code = '';
      if (vid.videoWidth) {
        if (det) code = (await det.detect(vid).catch(() => []))[0]?.rawValue || '';
        if (!code) { const k = Math.min(1, 640 / vid.videoWidth); cv.width = vid.videoWidth * k; cv.height = vid.videoHeight * k; cx.drawImage(vid, 0, 0, cv.width, cv.height); code = jsQR(cx.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height)?.data || ''; }
      }
      if (code && !stop) { closeModal(v); onCode(code); } else setTimeout(tick, 120);
    };
    tick();
  }).catch(() => { $('.body', v).innerHTML = empty(DEMO && !SITE ? 'The camera is not available in this preview. It works in the installed system.' : 'The camera is blocked. Allow the camera for this site in the browser settings, then try again.'); });
}
/* Shrinks a picked or taken photo before saving */
const shrink = file => createImageBitmap(file, { imageOrientation: 'from-image' }).then(b => { const n = 320, s = Math.min(b.width, b.height), c = document.createElement('canvas'); c.width = c.height = n; c.getContext('2d').drawImage(b, (b.width - s) / 2, (b.height - s) / 2, s, s, 0, 0, n, n); return c.toDataURL('image/jpeg', .78); });
