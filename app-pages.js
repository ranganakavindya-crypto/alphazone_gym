/* Alpha Zone gym system: every page and action */
'use strict';
const ui = { q: '', mf: 'all', cat: 'all', sq: '', tab: 'overview', range: 'month', result: null, cartOpen: false, menu: false };
const newCart = () => ({ member: '', items: [], disc: '', dtype: '%', note: '' });
let cart = newCart(), held = [];
const page = () => location.hash.replace(/^#\/?/, '').split(DEMO ? '-' : '/');
const HASH = p => DEMO ? '#' + p.replace('/', '-') : '#/' + p;
const go = p => { if (location.hash === HASH(p)) render(); else location.hash = HASH(p); };

const NAV = [
  ['home', 'Today', boss, 'home', 'Front desk'], ['desk', 'Check in', sells, 'desk', 'Front desk'], ['sell', 'Sell', sells, 'sell', 'Front desk'], ['members', 'Members', () => true, 'members', 'Front desk'], ['classes', 'Classes', () => true, 'classes', 'Front desk'], ['training', 'Training', () => true, 'plans', 'Front desk'], ['leads', 'Enquiries', sells, 'leads', 'Front desk'],
  ['sales', 'Sales', sells, 'sales', 'Money'], ['drawer', 'Cash drawer', sells, 'drawer', 'Money'], ['expenses', 'Expenses', sells, 'expenses', 'Money'], ['reports', 'Reports', boss, 'reports', 'Money'],
  ['plans', 'Plans', boss, 'plans', 'Gym'], ['stock', 'Stock', sells, 'stock', 'Gym'], ['lockers', 'Lockers', sells, 'lockers', 'Gym'], ['equipment', 'Equipment', () => true, 'equipment', 'Gym'], ['staff', 'Staff', () => true, 'staff', 'Gym'], ['settings', 'Settings', () => true, 'settings', 'Gym'],
];
const nav = () => NAV.filter(n => n[2]());

function render() {
  if (!me) return;
  let [p, id] = page();
  const ok = p === 'member' || nav().some(n => n && n[0] === p);
  if (!ok) { p = nav()[0][0]; }
  const act = document.activeElement, keep = act && act.dataset?.i ? [act.dataset.i, act.selectionStart, act.selectionEnd] : null;
  const old = $('.main'), top = old && render.at === p + id ? [old.scrollTop, scrollY, $('.shop')?.scrollTop, $('.cart')?.scrollTop] : null;
  const fresh = render.at !== p + id; render.at = p + id;
  const here = p === 'member' ? 'members' : p;
  let body; try { body = PAGES[p](id); } catch (e) { console.error(e); body = empty('This page could not be shown. Reload the app.'); }
  let g = ''; const items = nav().map(n => `${n[4] !== g ? `<p>${g = n[4]}</p>` : ''}<button data-a="go" data-v="${n[0]}" class="${n[0] === here ? 'on' : ''}" ${n[0] === here ? 'aria-current="page"' : ''}>${ico(n[3])}${n[1]}</button>`).join('');
  const main4 = ['desk', 'sell', 'members', 'classes', 'training'].filter(k => nav().some(n => n && n[0] === k)).slice(0, 4);
  $('#root').innerHTML = `<div id="app"><aside class="side ${ui.menu ? 'open' : ''}"><img class="logo" src="${LOGO()}" alt="Alpha Zone Fitness Center"><nav aria-label="Main">${items}</nav>
    <div class="who"><b>${esc(me.name)}</b><br>${ROLE_NAMES[me.role]}${DEMO ? `<div style="margin-top:8px"><label class="f">Preview as<select data-c="role">${Object.entries(ROLE_NAMES).map(([k, l]) => `<option value="${k}" ${k === me.role ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>` : ` <button class="lk" data-a="logout">Sign out</button>`}</div></aside>
    <header class="top"><img class="logo" src="${LOGO()}" alt="Alpha Zone"><button class="seek" data-a="seek">${ico('search')}<span>Search anything</span><kbd>Ctrl K</kbd></button><div class="end"><span class="live ${online ? '' : 'off'}">${DEMO ? 'Demo' : online ? 'Connected' : 'Offline'}</span><span class="clk">${clockT(Date.now())}</span></div></header>
    <main class="main ${fresh ? 'enter' : ''}">${p === 'sell' ? '' : banner()}${body}</main>
    <div class="tabs" role="navigation">${main4.map(k => { const n = NAV.find(x => x && x[0] === k); return `<button data-a="go" data-v="${k}" class="${here === k && !ui.menu ? 'on' : ''}">${ico(n[3] || k)}${n[1]}</button>`; }).join('')}<button data-a="menu" class="${ui.menu ? 'on' : ''}" aria-expanded="${ui.menu}">${ico('more')}More</button></div></div>`;
  if (keep) { const e = $(`[data-i="${keep[0]}"]`); if (e) { e.focus(); try { e.setSelectionRange(keep[1], keep[2]); } catch {} } }
  if (top) { $('.main').scrollTop = top[0]; if (innerWidth <= 820) scrollTo(0, top[1]); if ($('.shop')) $('.shop').scrollTop = top[2] || 0; if ($('.cart')) $('.cart').scrollTop = top[3] || 0; } else scrollTo(0, 0);
  if (fresh && ['home', 'reports'].includes(p)) countUp();
}
/* Numbers roll up when a page opens */
function countUp() {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const E = [...document.querySelectorAll('.main .figs b,.dial .n')].map(e => { const m = e.textContent.match(/^(\D*)([\d,]+)$/); return m && { e, end: e.textContent, pre: m[1], n: +m[2].replace(/,/g, '') }; }).filter(x => x && x.n > 3), t0 = performance.now();
  const f = t => { const k = Math.min(1, Math.max(0, t - t0) / 600), z = 1 - (1 - k) ** 3; for (const x of E) x.e.textContent = k < 1 ? x.pre + Math.round(x.n * z).toLocaleString('en-US') : x.end; if (k < 1) requestAnimationFrame(f); };
  if (E.length) requestAnimationFrame(f);
}
/* The day drawn as a weight plate: one ray per hour, longer when busier */
function dial() {
  const n = hereNow().length, h0 = new Date().getHours(), from = Date.now() - 30 * 864e5, H = Array(18).fill(0);
  for (const c of all('checkins')) if (c.at > from) { const h = new Date(c.at).getHours() - 5; if (h >= 0 && h < 18) H[h]++; }
  const max = Math.max(1, ...H), top = H.indexOf(max) + 5, name = h => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`, pt = (r, a) => [r * Math.sin(a), -r * Math.cos(a)].map(v => v.toFixed(1)).join(' ');
  const A = i => (-127.5 + i * 15) * Math.PI / 180;
  return `<div class="dial"><svg viewBox="-165 -158 330 280" role="img" aria-label="${n} people in the gym now. Usually busiest at ${name(top)}."><defs><radialGradient id="dg"><stop offset="0" stop-color="#2b2b32"/><stop offset=".8" stop-color="#121215"/><stop offset="1" stop-color="#3b3b44"/></radialGradient></defs><circle r="84" fill="url(#dg)" stroke="#ffffff55"/><circle r="74" fill="none" stroke="#e21f2a" stroke-width="2.5" opacity=".85"/>
    ${H.map((v, i) => { const now = i + 5 === h0; return `<path class="ray" style="--n:${i}" d="M${pt(94, A(i))}L${pt(97 + v / max * 38, A(i))}" stroke="${now ? '#ff3640' : '#e4e6ea'}" stroke-opacity="${now ? 1 : (.32 + v / max * .55).toFixed(2)}" stroke-width="13" stroke-linecap="round"/>`; }).join('')}
    ${[1, 4, 7, 10, 13, 16].map(i => { const [x, y] = pt(153, A(i)).split(' '); return `<text x="${x}" y="${+y + 4}">${(i + 5) % 12 || 12}${i + 5 < 12 ? 'am' : 'pm'}</text>`; }).join('')}
    <text class="n" y="16">${n}</text><text class="t" y="40">in the gym now</text></svg><p class="soft">${max > 1 ? `Usually busiest around <b style="color:#fff">${name(top)}</b>` : 'Busy hours appear here as people check in'}</p></div>`;
}
const hello = () => { const h = new Date().getHours(); return `${h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'}, ${esc(me.name.split(' ')[0])}`; };
const quick = a => `<div class="quick">${a.map(([i, l, f, v]) => `<button data-a="${f}" data-v="${v || ''}"><i>${ico(i)}</i>${l}</button>`).join('')}</div>`;
function banner() {
  if (SITE) return `<div class="note"><span>Demo with made-up members and sales. Your changes stay on this device until tomorrow.</span><button class="lk" data-a="resetDemo">Start over</button></div>`;
  if (DEMO) return '<div class="note">Preview with made-up members and sales. Try anything: it resets when you reload.</div>';
  if (problem) return `<div class="note bad">${esc(problem)}</div>`;
  if (!online) return `<div class="note">No internet. You can keep working${queue.length ? `; ${queue.length} change${queue.length > 1 ? 's' : ''} will be sent when it returns` : ''}.</div>`;
  return '';
}
const head = (t, right = '') => `<div class="head"><h1>${t}</h1><div class="row">${right}</div></div>`;
const figs = a => `<div class="figs">${a.map(([v, l, c]) => `<div><b class="${c || ''}">${v}</b><span>${l}</span></div>`).join('')}</div>`;
const picks = (key, opts) => `<div class="pick" role="group">${opts.map(([k, l]) => `<button type="button" data-a="set" data-v="${key}:${k}" class="${ui[key] === k ? 'on' : ''}" aria-pressed="${ui[key] === k}">${l}</button>`).join('')}</div>`;
const search = (key, ph) => `<input class="find" data-i="${key}" type="search" value="${esc(ui[key] || '')}" placeholder="${ph}" aria-label="${ph}" autocomplete="off">`;
const chart = (data, fmt, every = 1) => { const max = Math.max(1, ...data.map(d => d[1])); return `<div class="cols">${data.map(([l, v, now]) => `<div data-t="${esc(l)}: ${esc(fmt(v))}" tabindex="0" aria-label="${esc(l)}: ${esc(fmt(v))}"><i class="${now ? 'now' : ''}" style="height:${Math.max(0, v) / max * 100}%"></i></div>`).join('')}</div><div class="xlab" aria-hidden="true">${data.map(([l], i) => `<span>${i % every ? '' : esc(l)}</span>`).join('')}</div>`; };
const bars = (rows, fmt) => { const max = Math.max(1, ...rows.map(r => r[1])); return rows.length ? `<div class="hb">${rows.map(([l, v]) => `<span>${esc(l)}</span><i style="width:${Math.max(1, v / max * 100)}%"></i><b class="num">${fmt(v)}</b>`).join('')}</div>` : empty('Nothing in this period.'); };

const PAGES = {
  home() {
    const t = day(), pays = all('payments'), got = sum(pays.filter(p => day(p.at) === t), p => p.amount);
    const ms = all('members'), sts = ms.map(m => [m, stat(m.id)]), active = sts.filter(([, s]) => ['active', 'soon'].includes(s.s));
    const soon = sts.filter(([, s]) => s.s === 'soon').sort((a, b) => a[1].days - b[1].days), debt = ms.map(m => [m, owes(m.id)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);
    const low = all('products').filter(p => p.track && !p.off && stock(p.id) <= (p.min || 0)), serv = all('equipment').filter(e => e.status !== 'ok' || (e.next && e.next <= addDays(t, 7)));
    const calls = all('leads').filter(l => l.stage === 'open' && l.follow && l.follow <= t);
    const d14 = Array.from({ length: 14 }, (_, i) => addDays(t, i - 13)), byDay = new Map(); pays.forEach(p => { const k = day(p.at); byDay.set(k, (byDay.get(k) || 0) + p.amount); });
    const bd = ms.filter(m => m.dob && m.dob.slice(5) === t.slice(5));
    const todo = [...low.map(p => ['stock', `${p.name}: ${stock(p.id)} left`, 'Stock']), ...serv.map(e => ['equipment', `${e.name}: ${e.status === 'ok' ? `service due ${nice(e.next)}` : 'out of order'}`, 'Equipment']), ...calls.map(l => ['leads', `Call ${l.name} back`, 'Enquiries']), ...bd.map(m => ['member/' + m.id, `${m.name} has a birthday today`, 'Open'])];
    return head(hello(), `<span class="soft">${new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</span>`) +
      quick([['desk', 'Check in', 'go', 'desk'], ['sell', 'New sale', 'go', 'sell'], ['add', 'Add member', 'addMember'], ['reports', 'See reports', 'go', 'reports']]) +
      `<div class="two" style="grid-template-columns:${innerWidth > 1000 ? '340px minmax(0,1fr)' : 'minmax(0,1fr)'};align-items:stretch;margin-bottom:16px"><section class="pane">${dial()}</section><div class="stack" style="grid-template-rows:auto 1fr">${figs([[money(got), 'money in today'], [all('checkins').filter(c => day(c.at) === t).length, 'check-ins today'], [active.length, 'active members'], [money(sum(debt, x => x[1])), 'owed by members', debt.length ? 'red' : '']])}<section class="pane"><h2>Money in, last 14 days</h2>${chart(d14.map(d => [dt(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), r2(byDay.get(d) || 0), d === t]), money, innerWidth < 820 ? 4 : 2)}</section></div></div>
      <div class="two"><div class="stack"><section class="pane"><h2>Needs attention</h2><div class="list">${todo.slice(0, 8).map(([p, l, b]) => `<div><span class="grow">${esc(l)}</span>${btn(b, 'go', p, 'line sm')}</div>`).join('') || empty('All clear.')}</div></section></div>
      <div class="stack"><section class="pane"><h2>Ending soon</h2><div class="list">${soon.slice(0, 7).map(([m, s]) => `<div>${plate(m.id, m.name)}<span class="grow"><button class="lk" data-a="go" data-v="member/${m.id}">${esc(m.name)}</button><br><span class="small soft">${esc(s.label)}</span></span>${remind(m, s)}</div>`).join('') || empty('No memberships end this week.')}</div></section>
      <section class="pane"><h2>Payments due</h2><div class="list">${debt.slice(0, 6).map(([m, d]) => `<div><span class="grow"><button class="lk" data-a="go" data-v="member/${m.id}">${esc(m.name)}</button></span><b class="num">${money(d)}</b>${btn('Collect', 'collect', m.id, 'line sm')}</div>`).join('') || empty('Nobody owes anything.')}</div></section></div></div>`;
  },

  desk() {
    const h = hereNow(), hits = findMember(ui.q), R = ui.result;
    let res = ''; const now = R?.now ? ' fresh' : ''; if (R) R.now = false;
    if (R) {
      if (R.kind === 'unknown') res = `<div class="result no${now}"><span class="halo"><span class="plate xl" style="--p:#ff3640">?</span></span><div class="stack gap8"><h2>Card not recognised</h2><p>Search by name or phone number instead.</p></div></div>`;
      else {
        const m = get('members', R.m.id) || R.m, s = stat(m.id), d = owes(m.id);
        const title = R.kind === 'out' ? `Goodbye, ${esc(m.name.split(' ')[0])}` : R.kind === 'no' ? `${esc(m.name)} cannot enter` : `Welcome, ${esc(m.name)}`;
        res = `<div class="result ${R.kind === 'no' ? 'no' : R.kind === 'out' ? 'out' : ''}${now}" role="status"><span class="halo">${plate(m.id, m.name, 'xl')}</span><div class="stack gap8" style="width:100%"><h2>${title}</h2>
          <p class="b">${R.kind === 'out' ? `Trained for ${Math.floor(R.mins / 60) ? Math.floor(R.mins / 60) + ' h ' : ''}${R.mins % 60} min` : `${esc(s.sub?.planName || '')} ${tag(s)}`}</p>
          ${R.kind === 'in' && s.days ? bar(s.days) : ''}${R.forced ? '<p class="red b">Let in without a valid membership. This is recorded.</p>' : ''}
          ${d > 0 ? `<p class="red b">Owes ${money(d)}</p>` : ''}
          <div class="row">${R.kind === 'no' ? btn('Sell membership', 'sellTo', m.id, 'go') + (s.s === 'frozen' && boss() ? btn('Unfreeze', 'unfreeze', s.sub.id) : '') + btn('Let in anyway', 'force', m.id, 'line') : s.s === 'soon' ? btn('Renew now', 'sellTo', m.id, 'go') : ''}${d > 0 ? btn('Collect payment', 'collect', m.id, 'line') : ''}${btn('Open profile', 'go', 'member/' + m.id, 'line')}</div></div></div>`;
      }
    }
    return head('Check in', `<b>${h.length} in the gym now</b>`) + `<div class="stack"><section class="gate"><h2>Who is coming in?</h2><div class="in"><input data-i="q" id="gate" value="${esc(ui.q)}" placeholder="Scan card, or type name, number or phone" aria-label="Find member to check in" autocomplete="off">${btn(ico('cam') + 'Scan card', 'scanIn')}</div>
      ${ui.q && !ui.q.toLowerCase().startsWith('az:') ? `<div class="hits">${hits.map(m => `<button class="item" data-a="checkin" data-v="${m.id}">${plate(m.id, m.name)}<span class="grow"><b>${esc(m.name)}</b><br><span class="small soft">${m.no} ${esc(m.phone)}</span></span>${tag(stat(m.id))}</button>`).join('') || empty('No member matches.', btn('Add new member', 'addMember', ui.q))}</div>` : ''}</section>${res}
      <div class="two"><section class="pane"><h2>In the gym now</h2><div class="list">${h.map(c => `<div>${plate(c.member, c.name)}<span class="grow"><b>${esc(c.name)}</b><br><span class="small soft">Since ${clockT(c.at)}</span></span>${btn('Check out', 'checkout', c.id, 'line sm')}</div>`).join('') || empty('Nobody is checked in yet.')}</div></section>
      <div class="stack"><section class="pane">${dial()}</section><section class="pane"><h2>Classes today</h2><div class="list">${all('classes').filter(c => +c.day === new Date().getDay()).sort((a, b) => a.time < b.time ? -1 : 1).map(c => `<button class="item" data-a="class" data-v="${c.id}:${day()}"><b class="num">${c.time}</b><span class="grow">${esc(c.name)}<br><span class="small soft">${esc(userName(c.trainer))}</span></span><span class="tag">${booked(c.id, day()).length} of ${c.cap}</span></button>`).join('') || empty('No classes today.')}</div></section></div></div></div>`;
  },

  sell() {
    const sh = myShift(), plans = all('plans').filter(p => !p.off).sort((a, b) => a.price - b.price), prods = all('products').filter(p => !p.off).sort((a, b) => a.name.localeCompare(b.name));
    const cats = [...new Set(prods.map(p => p.cat || 'Other'))].sort(), q = ui.sq.toLowerCase();
    const showPlans = ['all', 'plans'].includes(ui.cat), P = plans.filter(p => showPlans && p.name.toLowerCase().includes(q)), G = prods.filter(p => ui.cat !== 'plans' && (ui.cat === 'all' || (p.cat || 'Other') === ui.cat) && (p.name.toLowerCase().includes(q) || p.code === ui.sq));
    if (ui.cat !== 'all' && ui.cat !== 'plans' && !cats.includes(ui.cat)) ui.cat = 'all';
    const has = id => { const q = cart.items.find(i => i.ref === id)?.qty; return q ? `<span class="has ${ui.bump === id ? 'bump' : ''}">${q}</span>` : ''; };
    const t = totals(), m = get('members', cart.member), n = sum(cart.items, i => i.qty);
    return `<div class="sell"><div class="shop">${banner()}${head('Sell', sh ? '' : `<span class="tag warn">Cash drawer is closed</span>${btn('Open drawer', 'openShift', '', 'sm')}`)}
      <div class="row" style="margin-bottom:12px">${search('sq', 'Search or scan a barcode')}${btn(ico('cam') + 'Scan', 'scanSell', '', 'line')}</div>
      ${picks('cat', [['all', 'All'], ['plans', 'Memberships'], ...cats.map(c => [c, esc(c)])])}
      <div class="goods">${P.map(p => `<button data-a="add" data-v="plan:${p.id}" style="--p:${PLATES[p.color] || PLATES.grey}">${plateArt(PLATES[p.color] || PLATES.grey, p.kind === 'pt' ? p.sessions : p.kind === 'day' ? '1' : p.visits || p.months || p.days)}${has(p.id)}<b>${esc(p.name)}</b><span class="small soft">${{ gym: 'Membership', pt: 'Personal training', day: 'One visit' }[p.kind]}${p.kind === 'gym' && !p.name.includes(planLength(p)) ? `, ${planLength(p)}` : ''}</span><span class="price num">${money(p.price)}</span></button>`).join('')}${G.map(p => { const s = stock(p.id); return `<button data-a="add" data-v="product:${p.id}" ${p.track && s <= 0 ? 'disabled' : ''}>${art(p.cat)}${has(p.id)}<b>${esc(p.name)}</b>${p.track ? `<span class="small ${s <= (p.min || 0) ? 'red b' : 'soft'}">${s > 0 ? s + ' in stock' : 'Sold out'}</span>` : ''}<span class="price num">${money(p.price)}</span></button>`; }).join('')}</div>
      ${P.length + G.length ? '' : empty(plans.length + prods.length ? 'Nothing matches.' : 'Add your membership plans and products first.', boss() ? btn('Add a plan', 'editPlan') + ' ' + btn('Add a product', 'editProduct', '', 'line') : '')}
      ${n ? `<button class="btn go big cartbar" data-a="cart"><span>${n} item${n > 1 ? 's' : ''}</span><span>${money(t.total)}</span></button>` : ''}</div>
      <aside class="cart ${ui.cartOpen ? 'open' : ''}" aria-label="Current sale"><div class="row sp"><h2>Current sale</h2><button class="lk cartclose" data-a="cart" ${innerWidth > 820 ? 'hidden' : ''}>Back to items</button></div>
      <div style="margin-top:10px">${m ? `<div class="row">${plate(m.id, m.name)}<span class="grow"><b>${esc(m.name)}</b><br><span class="small soft">${m.no}, ${esc(stat(m.id).label)}</span></span><button class="lk" data-a="unpick">Remove</button></div>` : `<div class="row tight">${btn('Choose member', 'pick', '', 'line sm')}${btn('New member', 'addMember', '', 'line sm')}</div><p class="small soft" style="margin-top:6px">Leave empty for a walk-in customer.</p>`}</div>
      <div class="lines">${cart.items.map((i, k) => `<div class="line"><div class="row sp"><b class="grow">${esc(i.name)}</b><b class="num">${money(i.price * i.qty)}</b></div>${i.kind === 'gym' && m ? `<span class="small soft">${nice(planStart(m.id, 'gym'))} to ${nice(planEnd(get('plans', i.ref), planStart(m.id, 'gym')))}</span>` : ''}<div class="row sp">${i.type === 'product' || i.kind === 'day' ? `<span class="qty"><button data-a="qty" data-v="${k}:-1" aria-label="One less">−</button><b class="num">${i.qty}</b><button data-a="qty" data-v="${k}:1" aria-label="One more">+</button></span>` : '<span></span>'}<button class="lk small" data-a="qty" data-v="${k}:0">Remove</button></div></div>`).join('') || empty('Tap an item to start the sale.', held.length ? btn(`Bring back held sale (${held.length})`, 'unhold', '', 'line sm') : '')}</div>
      ${cart.items.length ? `<div class="row tight" style="margin-bottom:8px"><label class="soft small" for="disc">Discount</label><input id="disc" data-i="disc" class="grow" style="max-width:120px" type="number" min="0" inputmode="decimal" value="${esc(cart.disc)}"><span class="pick"><button data-a="dtype" class="on" title="Switch between percent and amount">${cart.dtype === '%' ? '%' : esc(cfg().currency)}</button></span></div>` : ''}
      <div class="sum soft"><span>Subtotal</span><span class="num">${money(t.sub)}</span></div>${t.disc ? `<div class="sum soft"><span>Discount</span><span class="num">−${money(t.disc)}</span></div>` : ''}${t.tax ? `<div class="sum soft"><span>${esc(cfg().taxName)} ${cfg().tax}%</span><span class="num">${money(t.tax)}</span></div>` : ''}
      <div class="sum tot"><span>Total</span><span class="num">${money(t.total)}</span></div>
      <button class="btn go big" style="margin-top:12px" data-a="pay" ${cart.items.length ? '' : 'disabled'}>Take payment</button>
      ${cart.items.length ? `<div class="row sp" style="margin-top:8px"><button class="lk" data-a="hold">Hold sale</button><button class="lk" data-a="clearCart">Clear</button></div>` : ''}</aside></div>`;
  },

  members() {
    const q = ui.sq.toLowerCase().trim(), F = { all: () => true, active: (m, s) => ['active', 'soon'].includes(s.s), soon: (m, s) => s.s === 'soon', expired: (m, s) => ['expired', 'none'].includes(s.s), frozen: (m, s) => s.s === 'frozen', owes: m => owes(m.id) > 0 };
    const rows = all('members').filter(m => F[ui.mf](m, stat(m.id)) && (!q || `${m.name} ${m.no} ${m.phone}`.toLowerCase().includes(q))).sort((a, b) => a.name.localeCompare(b.name));
    return head(`Members`, (boss() ? btn('Download list', 'csvMembers', '', 'line') : '') + (sells() ? btn('Add member', 'addMember', '', 'go') : '')) +
      `<div class="stack"><div class="row">${search('sq', 'Name, number or phone')}${picks('mf', [['all', 'All'], ['active', 'Active'], ['soon', 'Ending soon'], ['expired', 'Expired'], ['frozen', 'Frozen'], ...(sells() ? [['owes', 'Owes money']] : [])])}</div>
      ${rows.length ? table([['Member', m => `<span class="row" style="flex-wrap:nowrap">${plate(m.id, m.name)}<span><b>${esc(m.name)}</b><br><span class="small soft">${m.no}</span></span></span>`], ['Membership', m => tag(stat(m.id))], ['Plan', m => esc(stat(m.id).sub?.planName || '')], ['Phone', m => esc(m.phone)], ...(sells() ? [['Owes', m => owes(m.id) ? `<b class="red">${money(owes(m.id))}</b>` : '', 'r']] : [])], rows.slice(0, 200), { a: 'member' }) : empty(all('members').length ? 'No members match.' : 'No members yet.', sells() ? btn('Add member', 'addMember') : '')}
      ${rows.length > 200 ? `<p class="soft">Showing 200 of ${rows.length}. Search to narrow down.</p>` : ''}</div>`;
  },

  member(id) {
    const m = get('members', id); if (!m) return empty('This member was not found.', btn('All members', 'go', 'members'));
    const s = stat(id), d = sells() ? owes(id) : 0, ch = by('checkins', 'member', id).slice().sort((a, b) => b.at - a.at), t = day();
    const tabs = [['overview', 'Overview'], ['visits', 'Visits'], ...(sells() ? [['money', 'Payments']] : []), ['progress', 'Progress'], ['workout', 'Workout plan']];
    if (!tabs.some(x => x[0] === ui.tab)) ui.tab = 'overview';
    const subs = by('subs', 'member', id).slice().sort((a, b) => a.start < b.start ? 1 : -1), me30 = ch.filter(c => c.at > Date.now() - 30 * 864e5).length;
    const T = {
      overview: () => `<div class="two"><section class="pane"><h2>Memberships and training</h2>${subs.length ? table([['Plan', x => `<b>${esc(x.planName)}</b>`], ['Status', x => x.void ? '<span class="tag">Cancelled</span>' : x.frozen ? '<span class="tag cold">Frozen</span>' : x.kind === 'pt' ? `<span class="tag ${x.end < t ? 'bad' : 'ok'}">${x.sessions - used(x)} of ${x.sessions} left</span>` : x.visits ? `<span class="tag">${x.visits - used(x)} of ${x.visits} left</span>` : x.end < t ? '<span class="tag">Ended</span>' : x.start > t ? '<span class="tag cold">Next</span>' : '<span class="tag ok">Current</span>'], ['Dates', x => `${nice(x.start)} to ${nice(x.end)}`], ['', x => x.void ? '' : (x.kind === 'pt' && x.sessions > used(x) && can('owner', 'manager', 'trainer') ? btn('Record session', 'ptlog', x.id, 'sm') + ' ' : '') + (boss() ? btn('Edit', 'editSub', x.id, 'line sm') : ''), 'r']], subs, { off: x => x.void }) : empty('No membership yet.', sells() ? btn('Sell membership', 'sellTo', id) : '')}</section>
        <section class="pane"><h2>Details</h2><dl class="list">${[['Phone', m.phone], ['Email', m.email], ['NIC', m.nic], ['Birthday', m.dob && nice(m.dob)], ['Gender', m.gender], ['Address', m.address], ['Goal', m.goal], ['Trainer', userName(m.trainer)], ['Emergency contact', m.emergency], ['Health notes', m.health], ['Notes', m.notes], ['Joined', nice(day(m.at))]].filter(x => x[1]).map(([l, v]) => `<div><dt class="soft" style="width:128px;flex:none">${l}</dt><dd class="grow">${esc(v)}</dd></div>`).join('')}</dl></section></div>`,
      visits: () => `<div class="stack">${figs([[ch.length, 'visits in total'], [me30, 'in the last 30 days'], [ch[0] ? when(ch[0].at) : 'Never', 'last visit']])}<section class="pane"><h2>Visits each week</h2>${chart(Array.from({ length: 12 }, (_, i) => { const a = addDays(t, -7 * (12 - i) + 1), b = addDays(a, 6); return [dt(a).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), ch.filter(c => day(c.at) >= a && day(c.at) <= b).length, i === 11]; }), v => `${v} visits`, 3)}</section>${table([['Date', c => nice(day(c.at))], ['In', c => clockT(c.at)], ['Out', c => c.out ? clockT(c.out) : ''], ['', c => c.forced ? '<span class="tag bad">No valid membership</span>' : '']], ch.slice(0, 60))}</div>`,
      money: () => { const ss = by('sales', 'member', id).slice().sort((a, b) => b.at - a.at); return ss.length ? salesTable(ss) : empty('No purchases yet.'); },
      progress: () => { const w = by('measures', 'member', id).slice().sort((a, b) => a.date < b.date ? 1 : -1), a = w[0], z = w[w.length - 1], diff = k => a && z && a !== z && a[k] && z[k] ? `${a[k] - z[k] > 0 ? '+' : ''}${r2(a[k] - z[k])}` : ''; return `<div class="stack"><div class="row">${btn('Add measurements', 'measure', id)}</div>${w.length ? figs([[a.weight ? a.weight + ' kg' : 'Not set', `weight ${diff('weight') && `(${diff('weight')} since start)`}`], [a.fat ? a.fat + '%' : 'Not set', `body fat ${diff('fat') && `(${diff('fat')})`}`], [a.waist ? a.waist + ' cm' : 'Not set', `waist ${diff('waist') && `(${diff('waist')})`}`]]) + table([['Date', x => nice(x.date)], ...[['weight', 'Weight kg'], ['fat', 'Fat %'], ['chest', 'Chest cm'], ['waist', 'Waist cm'], ['arms', 'Arms cm'], ['thighs', 'Thighs cm']].map(([k, l]) => [l, x => x[k] || '', 'r'])], w, { a: 'editMeasure' }) : empty('No measurements yet. Add the first to track progress.')}</div>`; },
      workout: () => { const w = by('workouts', 'member', id).slice().sort((a, b) => b.at - a.at); return `<div class="stack">${can('owner', 'manager', 'trainer') ? `<div class="row">${btn('Add workout plan', 'workout', id)}</div>` : ''}${w.map(x => `<section class="pane"><div class="row sp"><h2>${esc(x.title)}</h2><span class="row">${m.phone ? `<a class="btn line sm" target="_blank" rel="noopener" href="${esc(wa(m.phone, x.title + '\n\n' + x.text))}">Send on WhatsApp</a>` : ''}${can('owner', 'manager', 'trainer') ? btn('Edit', 'editWorkout', x.id, 'line sm') : ''}</span></div><p style="white-space:pre-line;margin-top:8px">${esc(x.text)}</p><p class="small soft" style="margin-top:8px">${esc(x.byName)}, ${nice(day(x.at))}</p></section>`).join('') || empty('No workout plan yet.')}</div>`; },
    };
    return `<section class="pane" style="margin-bottom:16px"><div class="row" style="gap:20px">${plate(id, m.name, 'l')}<div class="grow" style="min-width:230px"><h1>${esc(m.name)}</h1><p class="soft" style="margin:4px 0 8px">${m.no}${s.sub ? `, ${esc(s.sub.planName)}` : ''}</p>${tag(s)} ${d ? `<span class="tag bad">Owes ${money(d)}</span>` : ''}</div>${s.days ? `<div style="width:300px;max-width:100%">${bar(s.days)}</div>` : ''}</div>
      <div class="row" style="margin-top:14px">${sells() ? btn(s.sub ? 'Renew' : 'Sell membership', 'sellTo', id, 'go') + btn(by('checkins', 'member', id).some(isHere) ? 'Check out' : 'Check in', 'deskIn', id) : ''}${d ? btn('Collect payment', 'collect', id) : ''}${sells() ? btn('Edit', 'editMember', id, 'line') + btn('Photo', 'photo', id, 'line') : ''}${btn('Member card', 'card', id, 'line')}${boss() && s.sub && ['active', 'soon'].includes(s.s) ? btn('Freeze', 'freeze', s.sub.id, 'line') : ''}${boss() && s.s === 'frozen' ? btn('Unfreeze', 'unfreeze', s.sub.id) : ''}${m.phone ? `<a class="btn line" target="_blank" rel="noopener" href="https://wa.me/${phoneIntl(m.phone)}">WhatsApp</a>` : ''}</div></section>
      <div style="margin-bottom:14px">${picks('tab', tabs)}</div>${T[ui.tab]()}`;
  },

  classes() {
    const t = new Date().getDay();
    return head('Classes', boss() ? btn('Add class', 'editClass', '', 'go') : '') + `<div class="week">${[0, 1, 2, 3, 4, 5, 6].map(i => { const d = (t + i) % 7, date = addDays(day(), i); return `<div class="${i ? '' : 'today'}"><h3>${i ? DAYS[d] : 'Today'}</h3><span class="small soft">${dt(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>${all('classes').filter(c => +c.day === d).sort((a, b) => a.time < b.time ? -1 : 1).map(c => { const n = booked(c.id, date).length; return `<button data-a="class" data-v="${c.id}:${date}"><b class="num">${esc(c.time)}</b><br>${esc(c.name)}<br><span class="small ${n >= c.cap ? 'red b' : 'soft'}">${n >= c.cap ? 'Full' : `${n} of ${c.cap} booked`}</span></button>`; }).join('')}</div>`; }).join('')}</div>${all('classes').length ? '' : empty('Add your weekly classes. They repeat every week.')}`;
  },

  training() {
    const mine = me.role === 'trainer', subs = all('subs').filter(s => s.kind === 'pt' && !s.void && s.end >= day() && used(s) < s.sessions && (!mine || !s.trainer || s.trainer === me.id)), m0 = day().slice(0, 7);
    const logs = all('ptlog').filter(l => day(l.at).startsWith(m0) && (!mine || l.trainer === me.id)).sort((a, b) => b.at - a.at);
    return head('Personal training') + `<div class="two"><section class="pane"><h2>Clients with sessions left</h2><div class="list">${subs.map(s => { const m = get('members', s.member); return m ? `<div>${plate(m.id, m.name)}<span class="grow"><button class="lk" data-a="go" data-v="member/${m.id}">${esc(m.name)}</button><br><span class="small soft">${esc(s.planName)}, until ${nice(s.end)}${s.trainer ? `, ${esc(userName(s.trainer))}` : ''}</span></span><span class="tag">${s.sessions - used(s)} left</span>${can('owner', 'manager', 'trainer') ? btn('Record session', 'ptlog', s.id, 'sm') : ''}</div>` : ''; }).join('') || empty('No active training packages.')}</div></section>
      <section class="pane"><h2>Sessions this month: ${logs.length}</h2><div class="list">${logs.slice(0, 20).map(l => `<div><span class="grow"><b>${esc(l.name)}</b><br><span class="small soft">${esc(userName(l.trainer))}</span></span><span class="small">${when(l.at)}</span></div>`).join('') || empty('None recorded yet.')}</div></section></div>`;
  },

  leads() {
    ui.lf ||= 'open'; const rows = all('leads').filter(l => l.stage === ui.lf).sort((a, b) => (a.follow || '9') < (b.follow || '9') ? -1 : 1);
    return head('Enquiries', btn('Add enquiry', 'editLead', '', 'go')) + `<div class="stack">${picks('lf', [['open', 'To follow up'], ['won', 'Joined'], ['lost', 'Not interested']])}${rows.length ? table([['Name', l => `<b>${esc(l.name)}</b>`], ['Follow up', l => l.follow ? `<span class="tag ${l.follow <= day() && l.stage === 'open' ? 'warn' : ''}">${nice(l.follow)}</span>` : ''], ['Phone', l => esc(l.phone)], ['Found us by', l => esc(l.source)], ['Notes', l => esc(l.notes)], ['', l => l.stage === 'open' ? btn('Make member', 'convert', l.id, 'line sm') : '', 'r']], rows, { a: 'editLead' }) : empty('Nothing here. Write down everyone who asks about joining, then call them back.')}</div>`;
  },

  sales() {
    const [a, b] = range(), q = (ui.sq || '').toLowerCase(), rows = all('sales').filter(s => { const d = day(s.at); return d >= a && d <= b && (!q || `${s.no} ${s.memberName}`.toLowerCase().includes(q)); }).sort((x, y) => y.at - x.at);
    return head('Sales') + `<div class="stack">${rangePick()}<div class="row">${search('sq', 'Receipt number or name')}</div>${figs([[money(sum(rows.filter(s => !s.void), s => s.total)), 'sold'], [rows.filter(s => !s.void).length, 'sales'], [money(sum(rows, dueOf)), 'not yet paid']])}${rows.length ? salesTable(rows.slice(0, 300)) : empty('No sales in this period.')}</div>`;
  },

  drawer() {
    const sh = myShift(), past = all('shifts').filter(s => s.closed).sort((a, b) => b.closed - a.closed), others = all('shifts').filter(s => !s.closed && s !== sh); let top;
    if (sh) { const d = drawerSum(sh); top = `<section class="pane"><div class="row sp"><div><h2>Open since ${when(sh.at)}</h2><p class="soft">Opened by ${esc(sh.byName)}</p></div>${btn('Count and close', 'closeShift', sh.id, 'go')}</div></section>${figs([[money(sh.float), 'starting cash'], [money(d.cash), 'cash taken'], [money(d.out), 'paid out'], [money(d.expect), 'should be in the drawer']])}`; }
    else top = `<section class="pane">${empty('The cash drawer on this device is closed. Open it to take cash.', btn('Open drawer', 'openShift', '', 'go'))}</section>`;
    return head('Cash drawer', sh ? btn('Pay out cash', 'editExpense', 'drawer', 'line') : '') + `<div class="stack">${top}${others.length ? `<section class="pane"><h2>Open on other devices</h2><div class="list">${others.map(s => `<div><span class="grow">${esc(s.byName)}, since ${when(s.at)}</span>${boss() ? btn('Close', 'closeShift', s.id, 'line sm') : ''}</div>`).join('')}</div></section>` : ''}<h2>Closed drawers</h2>${past.length ? table([['Closed', s => when(s.closed)], ['Difference', s => { const x = r2(s.counted - s.expected); return `<b class="${x ? 'red' : 'green'}">${x ? (x > 0 ? '+' : '−') + money(Math.abs(x)) : 'Exact'}</b>`; }], ['Opened by', s => esc(s.byName)], ['Expected', s => money(s.expected), 'r'], ['Counted', s => money(s.counted), 'r'], ['', s => btn('Print', 'zreport', s.id, 'line sm'), 'r']], past.slice(0, 60)) : empty('None yet.')}</div>`;
  },

  expenses() {
    const [a, b] = range(), rows = all('expenses').filter(e => e.date >= a && e.date <= b).sort((x, y) => x.date < y.date ? 1 : -1), cats = [...group('expenses', 'cat').keys()].map(c => [c || 'Other', sum(rows.filter(e => e.cat === c), e => e.amount)]).filter(c => c[1]).sort((x, y) => y[1] - x[1]);
    return head('Expenses', btn('Add expense', 'editExpense', '', 'go')) + `<div class="stack">${rangePick()}${figs([[money(sum(rows, e => e.amount)), 'spent']])}<div class="two">${rows.length ? table([['Date', e => nice(e.date)], ['Amount', e => `<b>${money(e.amount)}</b>`, 'r'], ['For', e => esc(e.name)], ['Type', e => esc(e.cat)], ['Added by', e => esc(e.byName)]], rows, boss() ? { a: 'editExpense' } : {}) : empty('No expenses in this period.')}<section class="pane"><h2>By type</h2><div style="margin-top:12px">${bars(cats, money)}</div></section></div></div>`;
  },

  reports() {
    const [a, b] = range(), inR = t => { const d = day(t); return d >= a && d <= b; };
    const pays = all('payments').filter(p => inR(p.at)), sales = all('sales').filter(s => !s.void && inR(s.at)), ex = all('expenses').filter(e => e.date >= a && e.date <= b), sal = all('salaries').filter(s => s.date >= a && s.date <= b), vis = all('checkins').filter(c => inR(c.at));
    const got = sum(pays, p => p.amount), spent = r2(sum(ex, e => e.amount) + sum(sal, e => e.amount)), cat = new Map(), top = new Map();
    for (const s of sales) for (const i of s.items) { const k = i.type === 'plan' ? { gym: 'Memberships', pt: 'Personal training', day: 'Day passes' }[i.kind] : i.cat || 'Other', v = i.price * i.qty * (s.sub ? (s.sub - s.disc) / s.sub : 1); cat.set(k, (cat.get(k) || 0) + v); const o = top.get(i.name) || [0, 0]; top.set(i.name, [o[0] + i.qty, o[1] + v]); }
    const n = gap(a, b) + 1, days = Array.from({ length: Math.min(n, 366) }, (_, i) => addDays(a, i)), key = n > 62 ? d => d.slice(0, 7) : d => d, m = new Map(); days.forEach(d => m.set(key(d), 0)); pays.forEach(p => { const k = key(day(p.at)); m.set(k, (m.get(k) || 0) + p.amount); });
    const lab = k => k.length === 7 ? dt(k + '-01').toLocaleDateString('en-GB', { month: 'short' }) : dt(k).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), pts = [...m].map(([k, v]) => [lab(k), r2(v), k === key(day())]);
    const hrs = Array.from({ length: 18 }, (_, i) => i + 5).map(h => [`${h % 12 || 12}${h < 12 ? 'am' : 'pm'}`, vis.filter(c => new Date(c.at).getHours() === h).length]);
    const joined = all('members').filter(x => inR(x.at)).length, ended = all('members').filter(x => { const s = stat(x.id); return s.s === 'expired' && s.last.end >= a && s.last.end <= b; }).length;
    return head('Reports', btn('Download for Excel', 'csvReport', '', 'line')) + `<div class="stack">${rangePick()}${figs([[money(got), 'money in'], [money(spent), 'money out, with salaries'], [money(got - spent), 'left over', got < spent ? 'red' : 'green'], [joined, 'members joined'], [ended, 'left without renewing']])}
      <section class="pane"><h2>Money in${n > 62 ? ' by month' : ' by day'}</h2>${chart(pts, money, Math.ceil(pts.length / (innerWidth < 820 ? 4 : 10)))}</section>
      <div class="even"><section class="pane"><h2>What sold</h2><div style="margin-top:12px">${bars([...cat].sort((x, y) => y[1] - x[1]), money)}</div></section><section class="pane"><h2>How people paid</h2><div style="margin-top:12px">${bars(Object.entries(METHODS).map(([k, l]) => [l, sum(pays.filter(p => p.method === k), p => p.amount)]).filter(x => x[1]).sort((x, y) => y[1] - x[1]), money)}</div></section></div>
      <section class="pane"><h2>Busy hours: ${vis.length} check-ins</h2>${chart(hrs, v => `${v} check-ins`, 3)}</section>
      <div class="even"><section><h2 style="margin-bottom:8px">Best sellers</h2>${table([['Item', x => esc(x[0])], ['Sales', x => money(x[1][1]), 'r'], ['Sold', x => x[1][0], 'r']], [...top].sort((x, y) => y[1][1] - x[1][1]).slice(0, 10), { id: x => x[0] })}</section><section><h2 style="margin-bottom:8px">Personal training by trainer</h2>${table([['Trainer', x => esc(x.name)], ['Sessions', x => x.n, 'r'], ['Commission', x => money(x.com), 'r']], commissions(a, b))}</section></div></div>`;
  },

  plans() {
    const g = [['gym', 'Memberships'], ['pt', 'Personal training packages'], ['day', 'Day passes']];
    return head('Plans', btn('Add plan', 'editPlan', '', 'go')) + `<div class="stack">${g.map(([k, l]) => { const r = all('plans').filter(p => p.kind === k).sort((a, b) => a.price - b.price); return r.length ? `<section><h2 style="margin-bottom:8px">${l}</h2>${table([['Plan', p => `<span class="row" style="flex-wrap:nowrap"><span class="plate" style="--p:${PLATES[p.color]};width:26px;height:26px;border-width:8px"></span><b>${esc(p.name)}</b></span>`], ['Price', p => money(p.price), 'r'], ['Length', planLength], ['Current', p => k === 'day' ? '' : all('subs').filter(s => s.plan === p.id && !s.void && s.start <= day() && s.end >= day()).length + ' people', 'r'], ['', p => p.off ? '<span class="tag">Not for sale</span>' : '']], r, { a: 'editPlan' })}</section>` : ''; }).join('') || empty('Add what you sell: monthly memberships, training packages and day passes.')}</div>`;
  },

  stock() {
    const q = ui.sq.toLowerCase(), rows = all('products').filter(p => !q || `${p.name} ${p.code}`.toLowerCase().includes(q)).sort((a, b) => a.name.localeCompare(b.name)), t = rows.filter(p => p.track);
    return head('Stock', boss() ? btn('Add product', 'editProduct', '', 'go') : '') + `<div class="stack">${figs([[t.filter(p => stock(p.id) <= (p.min || 0)).length, 'running low'], ...(boss() ? [[money(sum(t, p => Math.max(0, stock(p.id)) * (p.cost || 0))), 'stock value at cost']] : [])])}<div class="row">${search('sq', 'Name or barcode')}</div>${rows.length ? table([['Product', p => `<b>${esc(p.name)}</b>${p.off ? ' <span class="tag">Hidden</span>' : ''}`], ['In stock', p => p.track ? `<span class="tag ${stock(p.id) <= (p.min || 0) ? 'bad' : 'ok'}">${stock(p.id)}</span>` : 'Not counted', 'r'], ['Type', p => esc(p.cat)], ['Price', p => money(p.price), 'r'], ['', p => p.track && boss() ? btn('Add stock', 'stockIn', p.id, 'line sm') + ' ' + btn('Correct', 'stockFix', p.id, 'line sm') : '', 'r']], rows, boss() ? { a: 'editProduct' } : {}) : empty('No products yet. Add drinks, supplements and merchandise here.')}</div>`;
  },

  lockers() {
    const L = all('lockers').sort((a, b) => String(a.no).localeCompare(String(b.no), 'en', { numeric: true })), late = l => l.member && l.until && l.until < day();
    return head('Lockers', boss() ? btn('Add lockers', 'addLockers', '', 'go') : '') + (L.length ? `<p class="soft" style="margin-bottom:12px">${L.filter(l => !l.member).length} of ${L.length} free. Solid is in use, red is past its date.</p><div class="lock">${L.map(l => `<button data-a="locker" data-v="${l.id}" class="${late(l) ? 'late' : l.member ? 'used' : ''}"><b>${esc(l.no)}</b><span class="small">${l.member ? esc(get('members', l.member)?.name || 'In use') : 'Free'}</span></button>`).join('')}</div>` : empty('Add your lockers to give them to members.'));
  },

  equipment() {
    const S = { ok: ['Working', 'ok'], repair: ['Out of order', 'bad'] }, r = all('equipment').sort((a, b) => (a.next || '9') < (b.next || '9') ? -1 : 1);
    return head('Equipment', boss() ? btn('Add equipment', 'editEquip', '', 'go') : '') + (r.length ? table([['Item', e => `<b>${esc(e.name)}</b>`], ['Status', e => `<span class="tag ${S[e.status][1]}">${S[e.status][0]}</span>`], ['Next service', e => e.next ? `<span class="${e.next <= day() ? 'red b' : ''}">${nice(e.next)}</span>` : ''], ['Notes', e => esc(e.notes)]], r, { a: 'editEquip' }) : empty('List your machines to track servicing and repairs.'));
  },

  staff() {
    const open = all('clock').find(c => c.user === me.id && !c.out), t = day(), m0 = t.slice(0, 8) + '01', com = boss() ? commissions(m0, t) : [];
    const hours = u => r2(all('clock').filter(c => c.user === u && c.out && day(c.at) >= m0).reduce((n, c) => n + (c.out - c.at) / 36e5, 0));
    return head('Staff', btn(open ? `End shift (since ${clockT(open.at)})` : 'Start my shift', 'clock', '', open ? '' : 'go') + (can('owner') ? btn('Add staff', 'editUser', '', 'line') : '')) + (boss() ? `<div class="stack">${table([['Name', u => `<b>${esc(u.name)}</b>${u.active ? '' : ' <span class="tag">Switched off</span>'}`], ['Now', u => all('clock').some(c => c.user === u.id && !c.out) ? '<span class="tag ok">Working</span>' : ''], ['Role', u => ROLE_NAMES[u.role]], ['Hours this month', u => hours(u.id), 'r'], ['Basic pay', u => money(get('payroll', u.id)?.salary), 'r'], ['Commission', u => money(com.find(c => c.id === u.id)?.com), 'r'], ['', u => btn('Pay', 'paySalary', u.id, 'line sm') + ' ' + btn('Pay rate', 'payRate', u.id, 'line sm'), 'r']], users, can('owner') ? { a: 'editUser' } : {})}
      <section><h2 style="margin-bottom:8px">Salaries paid</h2>${all('salaries').length ? table([['Date', s => nice(s.date)], ['Amount', s => money(s.amount), 'r'], ['To', s => esc(s.name)], ['Note', s => esc(s.note)]], all('salaries').sort((a, b) => b.at - a.at).slice(0, 30)) : '<p class="soft">None recorded yet.</p>'}</section></div>` : `<section class="pane"><h2>My hours this month: ${hours(me.id)}</h2><div class="list">${all('clock').filter(c => c.user === me.id).sort((a, b) => b.at - a.at).slice(0, 30).map(c => `<div><span class="grow">${nice(day(c.at))}</span><span class="num">${clockT(c.at)} to ${c.out ? clockT(c.out) : 'now'}</span></div>`).join('') || empty('No shifts yet.')}</div></section>`);
  },

  settings() {
    const c = cfg(), o = can('owner');
    return head('Settings') + `<div class="even">${o ? `<section class="pane"><div class="row sp"><h2>Gym details</h2>${btn('Edit', 'editSettings', '', 'line sm')}</div><dl class="list">${[['Name', c.gym], ['Phone', c.phone || 'Not set'], ['Address', c.address || 'Not set'], ['Currency', c.currency], [c.taxName, c.tax ? c.tax + '%' : 'None'], ['Receipt message', c.footer], ['Front desk discount limit', c.maxDisc + '%'], ['Warn before ending', c.soon + ' days']].map(([a, b]) => `<div><dt class="soft" style="width:150px;flex:none">${esc(a)}</dt><dd class="grow">${esc(b)}</dd></div>`).join('')}</dl></section>
      <section class="pane"><h2>Backup</h2><p style="margin:8px 0 12px">The server keeps a copy for each of the last 14 days used. Download your own copy every week and keep it somewhere safe.</p><div class="row">${btn('Download backup', 'backup')}${btn('Restore a backup', 'restore', '', 'line')}</div></section>` : ''}
      <section class="pane"><h2>Install on this device</h2><p style="margin:8px 0 12px">Puts Alpha Zone on the home screen or desktop with its own window.</p>${installEvt ? btn('Install app', 'install', '', 'go') : '<p class="soft small">Android and PC: open the browser menu and choose Install app. iPhone: tap Share, then Add to Home Screen.</p>'}</section>
      <section class="pane"><h2>Sounds</h2><p style="margin:8px 0 12px">A short tone for each check-in and sale on this device.</p>${btn(quiet ? 'Turn sounds on' : 'Turn sounds off', 'sound', '', 'line')}</section>
      ${DEMO ? '' : `<section class="pane"><h2>My password</h2><p style="margin:8px 0 12px">Signed in as ${esc(me.username)}.</p>${btn('Change password', 'password', '', 'line')}</section>`}
      ${boss() ? `<section class="pane"><h2>Activity log</h2><p style="margin:8px 0 12px">Voided sales, price changes, refused entries let in, and sign-ins.</p>${btn('View log', 'audit', '', 'line')}</section>` : ''}</div>`;
  },
};

/* ---------- shared by pages ---------- */
function range() {
  const t = day();
  return { today: [t, t], week: [addDays(t, -6), t], month: [t.slice(0, 8) + '01', t], last: [addMonths(t.slice(0, 8) + '01', -1), addDays(t.slice(0, 8) + '01', -1)], year: [t.slice(0, 5) + '01-01', t], custom: [ui.from || t, ui.to || t] }[ui.range];
}
const rangePick = () => `<div class="row">${picks('range', [['today', 'Today'], ['week', '7 days'], ['month', 'This month'], ['last', 'Last month'], ['year', 'This year'], ['custom', 'Dates']])}${ui.range === 'custom' ? `<input type="date" data-c="from" aria-label="From" style="width:160px" value="${range()[0]}"><input type="date" data-c="to" aria-label="To" style="width:160px" value="${range()[1]}">` : ''}</div>`;
const booked = (c, date) => by('bookings', 'cls', c).filter(b => b.date === date);
const commissions = (a, b) => users.filter(u => u.role === 'trainer' || all('ptlog').some(l => l.trainer === u.id)).map(u => { const l = all('ptlog').filter(x => x.trainer === u.id && day(x.at) >= a && day(x.at) <= b); return { id: u.id, name: u.name, n: l.length, com: r2(sum(l, x => x.value) * (get('payroll', u.id)?.commission || 0) / 100) }; });
const salesTable = rows => table([['Receipt', s => `<b>${esc(s.no)}</b>${s.flag ? ' <span class="tag bad">Check price</span>' : ''}`], ['Total', s => money(s.total), 'r'], ['Customer', s => esc(s.memberName || 'Walk-in')], ['Paid', s => s.void ? 'Voided' : dueOf(s) > 0 ? `<span class="tag bad">${money(dueOf(s))} due</span>` : '<span class="tag ok">Paid</span>'], ['When', s => when(s.at)], ['Items', s => esc(s.items.map(i => (i.qty > 1 ? i.qty + ' × ' : '') + i.name).join(', '))]], rows, { a: 'sale', off: s => s.void });
const remind = (m, s) => m.phone ? `<a class="btn line sm" target="_blank" rel="noopener" href="${esc(wa(m.phone, cfg().remind.replaceAll('{name}', m.name.split(' ')[0]).replaceAll('{plan}', s.sub.planName).replaceAll('{gym}', cfg().gym).replaceAll('{date}', nice(s.last.end))))}">Remind</a>` : '';
function totals() {
  const sub = sum(cart.items, i => i.price * i.qty), d = Math.max(0, Number(cart.disc) || 0), disc = Math.min(sub, r2(cart.dtype === '%' ? sub * Math.min(d, 100) / 100 : d)), tax = r2((sub - disc) * (cfg().tax || 0) / 100);
  return { sub, disc, tax, total: r2(sub - disc + tax) };
}
function receipt(s) {
  const c = cfg(), P = by('payments', 'sale', s.id), due = dueOf(s);
  return `<div class="receipt"><img src="${LOGO()}" alt=""><div class="c"><b>${esc(c.gym)}</b>${c.address ? `<br>${esc(c.address)}` : ''}${c.phone ? `<br>${esc(c.phone)}` : ''}</div><hr><div>Receipt ${esc(s.no)}<br>${nice(day(s.at))}, ${clockT(s.at)}<br>Served by ${esc(s.byName)}${s.memberName ? `<br>${esc(s.memberName)}` : ''}</div>${s.void ? '<div class="c b">VOIDED</div>' : ''}<hr><table>${s.items.map(i => `<tr><td>${esc(i.name)}${i.qty > 1 ? `<br>${i.qty} × ${money(i.price)}` : ''}</td><td class="r">${money(i.price * i.qty)}</td></tr>`).join('')}</table><hr><table>${s.disc ? `<tr><td>Discount</td><td class="r">−${money(s.disc)}</td></tr>` : ''}${s.tax ? `<tr><td>${esc(c.taxName)}</td><td class="r">${money(s.tax)}</td></tr>` : ''}<tr><td><b>Total</b></td><td class="r"><b>${money(s.total)}</b></td></tr>${P.map(p => `<tr><td>${p.amount < 0 ? 'Refund' : METHODS[p.method]}${p.given > p.amount ? ` (given ${money(p.given)})` : ''}</td><td class="r">${money(p.amount)}</td></tr>${p.given > p.amount ? `<tr><td>Change</td><td class="r">${money(p.given - p.amount)}</td></tr>` : ''}`).join('')}${due > 0 ? `<tr><td><b>Still to pay</b></td><td class="r"><b>${money(due)}</b></td></tr>` : ''}</table>${by('subs', 'sale', s.id).filter(x => !x.void).map(x => `<hr><div>${esc(x.planName)}<br>${nice(x.start)} to ${nice(x.end)}</div>`).join('')}<hr><div class="c">${esc(c.footer)}</div></div>`;
}
const receiptText = s => `${cfg().gym}\nReceipt ${s.no}, ${nice(day(s.at))}\n${s.items.map(i => `${i.qty > 1 ? i.qty + ' x ' : ''}${i.name}: ${money(i.price * i.qty)}`).join('\n')}\nTotal: ${money(s.total)}${dueOf(s) > 0 ? `\nStill to pay: ${money(dueOf(s))}` : ''}\n${cfg().footer}`;
function showSale(id, done) {
  const s = get('sales', id); if (!s) return;
  const m = get('members', s.member), due = dueOf(s), given = by('payments', 'sale', id).reduce((t, p) => t + (p.given > p.amount ? p.given - p.amount : 0), 0);
  modal(done ? 'Sale complete' : `Receipt ${s.no}`, `${done ? '<div class="done"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 6a44 44 0 110 88 44 44 0 010-88M30 52l14 14 27-31"/></svg></div>' : ''}${done && given ? `<div class="figs"><div><b>${money(given)}</b><span>change to give</span></div></div>` : ''}${s.flag ? `<p class="note bad">${esc(s.flag)}</p>` : ''}${receipt(s)}${s.void ? `<p class="red b" style="margin-top:12px">Voided by ${esc(s.voidBy)}: ${esc(s.voidWhy)}</p>` : ''}`,
    `${boss() && !s.void && !done ? btn('Void', 'voidSale', id, 'line red') : ''}${m?.phone ? `<a class="btn line" target="_blank" rel="noopener" href="${esc(wa(m.phone, receiptText(s)))}">WhatsApp</a>` : ''}${due > 0 ? btn('Collect', 'collectSale', id, 'line') : ''}${btn('Print', 'print', id, done ? 'line' : '')}${done ? btn('Next customer', 'close', '', 'go') : ''}`);
}
function needDrawer() { if (myShift()) return true; ACT.openShift(); toast('Open the cash drawer first.', true); return false; }

/* Payment window, used for new sales and for collecting what is owed */
function payBox(title, total, partial, done) {
  let pays = []; const left = () => r2(total - sum(pays, p => p.amount));
  const v = modal(title, '', '', { wide: false });
  const draw = () => {
    const l = left();
    $('.body', v).innerHTML = `<div class="stack"><div class="figs" style="margin:0"><div><b class="red">${money(l)}</b><span>${pays.length ? 'left to pay' : 'to pay'}</span></div></div>
      ${pays.length ? `<div class="list">${pays.map((p, i) => `<div><span class="grow">${METHODS[p.method]}</span><b class="num">${money(p.amount)}</b><button class="lk" data-x="${i}">Remove</button></div>`).join('')}</div>` : ''}
      ${l > 0 ? `<label class="f" for="amt">Amount received<input id="amt" type="number" min="0" step="any" inputmode="decimal" value="${l}"></label><div class="pick">${[...new Set([l, ...[100, 500, 1000, 5000].map(n => Math.ceil(l / n) * n)])].slice(0, 5).map(n => `<button type="button" data-n="${n}">${money(n)}</button>`).join('')}</div>
      <div class="pay">${Object.entries(METHODS).map(([k, n]) => `<button type="button" class="btn big ${k === 'cash' ? '' : 'line'}" data-m="${k}">${ico(k)}${n}</button>`).join('')}</div>${partial && !(l > 0 && total === 0) ? `<button type="button" class="btn line" data-later>${pays.length ? `Finish, ${money(l)} to pay later` : 'Pay everything later'}</button>` : ''}` : ''}<p class="red b" role="alert"></p></div>`;
    const a = $('#amt', v); if (a && innerWidth > 820) { a.focus(); a.select(); }
  };
  const finish = () => { closeModal(v); done(pays); };
  v.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.n) $('#amt', v).value = b.dataset.n;
    if (b.dataset.x) { pays.splice(b.dataset.x, 1); draw(); }
    if ('later' in b.dataset) finish();
    if (b.dataset.m) {
      const g = r2($('#amt', v).value), l = left(), k = b.dataset.m;
      if (!(g > 0)) return $('[role=alert]', v).textContent = 'Enter the amount received.';
      if (g > l && k !== 'cash') return $('[role=alert]', v).textContent = 'Only cash can be more than the amount due.';
      pays.push({ method: k, amount: Math.min(g, l), ...(g > l ? { given: g } : {}) });
      if (left() <= 0) finish(); else if (partial === 'debt') finish(); else draw();
    }
  });
  if (total <= 0) finish(); else draw();
}
const pay1 = (sale, p, at = Date.now()) => put('payments', null, { sale: sale.id, member: sale.member, at, shift: myShift()?.id || '', ...p });

function completeSale(pays) {
  const t = totals(), m = get('members', cart.member), at = Date.now(), id = uid();
  put('sales', id, { no: nextReceipt(), at, member: m?.id || '', memberName: m?.name || '', items: cart.items.map(i => ({ ...i })), ...t, shift: myShift()?.id || '' });
  pays.forEach(p => pay1(get('sales', id), p, at));
  for (const i of cart.items) {
    if (i.type === 'product') { if (get('products', i.ref)?.track) put('moves', null, { product: i.ref, name: i.name, qty: -i.qty, kind: 'sale', sale: id, at }); continue; }
    const p = get('plans', i.ref);
    if (p.kind === 'day') { for (let n = 0; n < i.qty; n++) put('checkins', null, { member: n ? '' : m?.id || '', name: !n && m ? m.name : 'Day pass guest', at, sub: 'day' }); continue; }
    const start = planStart(m.id, p.kind);
    put('subs', null, { member: m.id, plan: p.id, planName: p.name, kind: p.kind, color: p.color, start, end: planEnd(p.kind === 'pt' && !p.months && !p.days ? { months: 3 } : p, start), visits: p.visits || 0, sessions: p.sessions || 0, value: i.price, sale: id, at, trainer: m.trainer || '' });
  }
  cart = newCart(); ui.cartOpen = false; ui.sq = '';
  chime(true); render(); showSale(id, true);
}
function memberPicker(done) {
  const v = modal('Choose member', '<input placeholder="Name, number or phone" aria-label="Find member" autocomplete="off"><div class="hits"></div>'), i = $('input', v);
  const draw = () => { const r = i.value ? findMember(i.value) : all('members').sort((a, b) => b.at - a.at).slice(0, 6); $('.hits', v).innerHTML = r.map(m => `<button type="button" class="item" data-m="${m.id}">${plate(m.id, m.name)}<span class="grow"><b>${esc(m.name)}</b><br><span class="small soft">${m.no} ${esc(m.phone)}</span></span>${tag(stat(m.id))}</button>`).join('') || empty('No member matches.'); };
  i.oninput = draw; draw();
  v.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) { closeModal(v); done(b.dataset.m); } });
  i.onkeydown = e => { if (e.key === 'Enter') { const m = findMember(i.value)[0]; if (m) { closeModal(v); done(m.id); } } };
}
const memberFields = () => [{ k: 'name', l: 'Full name', req: 1, w: 1 }, { k: 'phone', l: 'Phone', t: 'tel', hint: 'Used for WhatsApp reminders' }, { k: 'email', l: 'Email', t: 'email' }, { k: 'nic', l: 'NIC number' }, { k: 'dob', l: 'Birthday', t: 'date' }, { k: 'gender', l: 'Gender', t: 'select', opts: [['', 'Not set'], ['Male', 'Male'], ['Female', 'Female'], ['Other', 'Other']] }, { k: 'trainer', l: 'Trainer', t: 'select', opts: [['', 'None'], ...trainers().map(t => [t.id, t.name])] }, { k: 'address', l: 'Address', w: 1 }, { k: 'emergency', l: 'Emergency contact', hint: 'Name and phone' }, { k: 'goal', l: 'Goal' }, { k: 'health', l: 'Health notes', t: 'area', hint: 'Injuries or conditions a trainer must know. All staff can see this.' }, { k: 'notes', l: 'Notes', t: 'area' }];
const show = r => { r.now = true; ui.result = r; chime(r.kind === 'in' || r.kind === 'out'); };
const doScan = code => { ui.q = ''; const m = /^az:/i.test(code) ? findMember(code)[0] : null; show(m ? checkIn(m.id) : { kind: 'unknown' }); go('desk'); };
const addItem = (type, ref) => {
  const x = get(type === 'plan' ? 'plans' : 'products', ref); if (!x) return;
  const i = cart.items.find(i => i.ref === ref), single = type === 'plan' && x.kind !== 'day';
  if (x.track && stock(ref) < (i?.qty || 0) + 1) return toast(`Only ${stock(ref)} in stock.`, true);
  if (i) { if (single) return toast('That plan is already in the sale.'); i.qty++; }
  else cart.items.push({ type, ref, name: x.name, price: x.price, qty: 1, ...(type === 'plan' ? { kind: x.kind } : { cat: x.cat || 'Other', cost: x.cost || 0 }) });
  ui.bump = ref; render(); ui.bump = '';
};

/* ---------- actions ---------- */
const ACT = {
  sound() { quiet = !quiet; try { localStorage.azQuiet = quiet ? '1' : '0'; } catch {} chime(true); render(); },
  /* One box that finds members, items, pages and common jobs */
  seek() {
    if (modals.some(m => m.classList.contains('seeker'))) return;
    const v = modal('Search', '<input type="search" placeholder="Member, product, page or job" aria-label="Search anything" autocomplete="off"><div class="res"></div>'); v.classList.add('seeker');
    const i = $('input', v); let at = 0, L = [];
    const jobs = [...(sells() ? [['add', 'Add member', () => ACT.addMember()], ['sell', 'New sale', () => ACT.go('sell')], ['expenses', 'Add expense', () => ACT.editExpense()], ['leads', 'Add enquiry', () => ACT.editLead()]] : []), ...nav().map(n => [n[3], `Go to ${n[1]}`, () => ACT.go(n[0])])];
    const draw = () => {
      const q = i.value.trim().toLowerCase();
      L = [...(q ? findMember(q).slice(0, 6).map(m => ({ h: `${plate(m.id, m.name)}<span class="grow"><b>${esc(m.name)}</b><br><span class="small soft">${m.no} ${esc(m.phone)}</span></span>${tag(stat(m.id))}`, f: () => ACT.member(m.id) })) : []), ...(q && sells() ? all('products').filter(p => !p.off && p.name.toLowerCase().includes(q)).slice(0, 4).map(p => ({ h: `${ico('stock')}<b class="grow">Sell ${esc(p.name)}</b><span class="num">${money(p.price)}</span>`, f: () => { ACT.go('sell'); addItem('product', p.id); } })) : []), ...jobs.filter(j => !q || j[1].toLowerCase().includes(q)).slice(0, q ? 5 : 8).map(j => ({ h: `${ico(j[0])}<b class="grow">${j[1]}</b>`, f: j[2] }))];
      at = Math.min(at, Math.max(0, L.length - 1));
      $('.res', v).innerHTML = L.map((x, k) => `<button type="button" class="item ${k === at ? 'sel' : ''}" data-k="${k}">${x.h}</button>`).join('') || empty('Nothing found. Try part of a name or phone number.');
    };
    const pickOne = k => { const x = L[k]; if (x) { v._back = null; closeModal(v); x.f(); } };
    i.oninput = () => { at = 0; draw(); }; draw(); i.focus();
    i.onkeydown = e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : L.length - 1)) % (L.length || 1); draw(); $('.sel', v)?.scrollIntoView({ block: 'nearest' }); } if (e.key === 'Enter') { e.preventDefault(); pickOne(at); } };
    v.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) pickOne(+b.dataset.k); else if (e.target === v) closeModal(v); });
  },
  async resetDemo() { if (await ask('Start over?', 'This removes your changes and brings back the sample data.', 'Start over')) { clearTimeout(saveT); await box.run('readwrite', s => s.delete('demo')).catch(() => {}); cart = newCart(); location.reload(); } },
  go(v) { ui.menu = false; ui.cartOpen = false; if (page()[0] !== v) { ui.sq = ''; ui.result = null; ui.q = ''; } go(v); if (v === 'desk' && innerWidth > 820) setTimeout(() => $('#gate')?.focus(), 30); },
  menu() { ui.menu = !ui.menu; render(); }, close(v, el) { closeModal(modals.find(m => m.contains(el))); }, set(v) { const i = v.indexOf(':'); ui[v.slice(0, i)] = v.slice(i + 1); render(); },
  member(v) { ui.tab = 'overview'; ACT.go('member/' + v); },
  async logout() { if (queue.length) { await sync(); if (queue.length) return toast('Some changes are not sent yet. Connect to the internet before signing out.', true); } await api('logout').catch(() => {}); me = null; await wipeLocal(); location.hash = ''; start(); },

  /* check in */
  checkin(v) { ui.q = ''; show(checkIn(v)); render(); $('#gate')?.focus({ preventScroll: true }); }, deskIn(v) { show(checkIn(v)); go('desk'); },
  async force(v) { if (await ask('Let in anyway?', 'This is recorded with your name.', 'Let in')) { show(checkIn(v, true)); render(); } },
  checkout(v) { const c = get('checkins', v); put('checkins', v, { out: Date.now() }); toast(`${c.name} checked out.`); render(); }, scanIn() { scan(doScan); },

  /* sell */
  add(v) { const i = v.indexOf(':'); addItem(v.slice(0, i), v.slice(i + 1)); }, cart() { ui.cartOpen = !ui.cartOpen; render(); }, dtype() { cart.dtype = cart.dtype === '%' ? 'amt' : '%'; render(); },
  qty(v) { const [k, n] = v.split(':').map(Number), i = cart.items[k]; if (n === 1 && i.type === 'product' && get('products', i.ref)?.track && stock(i.ref) <= i.qty) return toast(`Only ${stock(i.ref)} in stock.`, true); i.qty = n ? i.qty + n : 0; cart.items = cart.items.filter(x => x.qty > 0); if (!cart.items.length) ui.cartOpen = false; render(); },
  pick() { memberPicker(id => { cart.member = id; render(); }); }, unpick() { cart.member = ''; render(); }, sellTo(v) { cart.member = v; ui.cat = 'plans'; ui.sq = ''; go('sell'); },
  hold() { held.push(cart); cart = newCart(); ui.cartOpen = false; render(); toast('Sale held.'); }, unhold() { cart = held.pop(); render(); }, clearCart() { cart = newCart(); ui.cartOpen = false; render(); },
  scanSell() { scan(code => { const p = all('products').find(p => p.code === code && !p.off); if (p) addItem('product', p.id); else if (/^az:/i.test(code) && findMember(code)[0]) { cart.member = findMember(code)[0].id; render(); } else toast('No product has that barcode.', true); }); },
  pay() {
    const t = totals(), needs = cart.items.some(i => i.type === 'plan' && i.kind !== 'day');
    if (needs && !cart.member) { toast('A membership needs a member. Choose who it is for.', true); return ACT.pick(); }
    if (me.role === 'cashier' && t.disc > t.sub * cfg().maxDisc / 100 + .05) return toast(`You can give up to ${cfg().maxDisc}% discount. Ask a manager for more.`, true);
    if (!needDrawer()) return;
    payBox('Take payment', t.total, !!cart.member, completeSale);
  },
  sale(v) { showSale(v); }, print(v) { printOut(receipt(get('sales', v))); },
  collectSale(v, el) { closeModal(modals.find(m => m.contains(el))); if (!needDrawer()) return; const s = get('sales', v); payBox(`Collect for ${s.no}`, dueOf(s), 'debt', p => { p.forEach(x => pay1(s, x)); if (p.length) { render(); showSale(v, true); } }); },
  collect(v) { const s = by('sales', 'member', v).filter(s => dueOf(s) > 0).sort((a, b) => a.at - b.at); if (!needDrawer()) return; const total = sum(s, dueOf); payBox(`Collect from ${get('members', v).name}`, total, 'debt', ps => { for (const p of ps) { let a = p.amount, change = p.given ? p.given - p.amount : 0; for (const x of s) { const d = Math.min(a, dueOf(x)); if (d <= 0) continue; a = r2(a - d); pay1(x, { method: p.method, amount: d, ...(change && !a ? { given: r2(d + change) } : {}) }); } if (change) toast(`Change to give: ${money(change)}`); } if (ps.length) { render(); toast('Payment saved.'); } }); },
  voidSale(v, el) {
    closeModal(modals.find(m => m.contains(el))); const s = get('sales', v), back = sum(by('payments', 'sale', v), p => p.amount);
    form('Void this sale', [{ k: 'why', l: 'Reason', req: 1, w: 1 }], {}, o => {
      if (back > 0 && !needDrawer()) return false;
      const at = Date.now(), m = {}; by('payments', 'sale', v).forEach(p => m[p.method] = r2((m[p.method] || 0) + p.amount));
      put('sales', v, { void: true, voidAt: at, voidBy: me.name, voidWhy: o.why });
      for (const k in m) if (m[k] > 0) put('payments', null, { sale: v, member: s.member, method: k, amount: -m[k], at, shift: myShift()?.id || '' });
      by('moves', 'sale', v).filter(x => x.kind === 'sale').forEach(x => put('moves', null, { product: x.product, name: x.name, qty: -x.qty, kind: 'void', sale: v, at }));
      by('subs', 'sale', v).forEach(x => put('subs', x.id, { void: true })); toast('Sale voided.');
    }, { yes: 'Void sale', extra: `<p style="margin-top:12px">${back > 0 ? `Give back ${money(back)}. ` : ''}Stock returns to the shelf and any membership from this sale is cancelled.</p>` });
  },

  /* members */
  addMember(v) { form('Add member', memberFields(), { name: /[a-z]/i.test(v) ? v : '', phone: /^[\d\s+]+$/.test(v) ? v : '' }, o => { const same = o.phone && all('members').find(m => phoneIntl(m.phone) === phoneIntl(o.phone)); if (same && !confirmSame(same)) throw Error(`${same.name} (${same.no}) already has this phone number. Press Save again to add anyway.`); const id = put('members', null, { ...o, no: nextNo(), at: Date.now() }); ui.q = ''; cart.member = id; ui.tab = 'overview'; toast(`${o.name} added.`); if (page()[0] !== 'sell') go('member/' + id); }, { yes: 'Add member', wide: true }); },
  editMember(v) { const m = get('members', v); form('Edit member', memberFields(), m, o => { put('members', v, o); }, { wide: true, remove: boss() ? () => { del('members', v); go('members'); } : null }); },
  photo(v) {
    const m = modal('Photo', `<div class="stack"><label class="f">Take or choose a photo<input type="file" accept="image/*" capture="user"></label><div style="display:grid;place-items:center">${plate(v, get('members', v).name, 'xl')}</div></div>`, get('photos', v) && boss() ? btn('Remove photo', 'noPhoto', v, 'line') : '');
    $('input', m).onchange = async e => { try { put('photos', v, { src: await shrink(e.target.files[0]) }); closeModal(m); render(); } catch { toast('That file is not a photo this browser can open.', true); } };
  },
  noPhoto(v, el) { closeModal(modals.find(m => m.contains(el))); del('photos', v); render(); },
  card(v) { const m = get('members', v); modal('Member card', `${idCard(m)}<p class="small soft" style="margin-top:12px;text-align:center">Scan this at the desk to check in. Members can also keep a photo of it on their phone.</p>`, btn('Print card', 'printCard', v)); }, printCard(v) { printOut(idCard(get('members', v)), '85.6mm 54mm', '0'); },
  freeze(v) { form('Freeze membership', [{ k: 'from', l: 'Freeze from', t: 'date', req: 1, d: day() }], {}, o => { if (o.from > day()) throw Error('Choose today or an earlier date.'); if (o.from < get('subs', v).start) throw Error('That is before the membership started.'); put('subs', v, { frozen: o.from }); }, { yes: 'Freeze', extra: '<p style="margin-top:12px">The days stop counting and are added back when you unfreeze.</p>' }); },
  unfreeze(v) { const s = get('subs', v), n = Math.max(0, gap(s.frozen, day())); put('subs', v, { frozen: '', end: addDays(s.end, n) }); by('subs', 'member', s.member).filter(x => x.kind === 'gym' && !x.void && x.id !== v && x.start > s.end).forEach(x => put('subs', x.id, { start: addDays(x.start, n), end: addDays(x.end, n) })); toast(`${n} day${n === 1 ? '' : 's'} added back.`); ui.result = null; render(); },
  editSub(v) { form('Edit membership', [{ k: 'start', l: 'Starts', t: 'date', req: 1 }, { k: 'end', l: 'Ends', t: 'date', req: 1 }, { k: 'trainer', l: 'Trainer', t: 'select', opts: [['', 'None'], ...trainers().map(t => [t.id, t.name])] }], get('subs', v), o => { if (o.end < o.start) throw Error('The end date is before the start date.'); put('subs', v, o); }); },
  ptlog(v) { const s = get('subs', v), m = get('members', s.member), T = trainers(); form(`Record session for ${m.name}`, [...(me.role === 'trainer' ? [] : [{ k: 'trainer', l: 'Trainer', t: 'select', opts: T.length ? T.map(t => [t.id, t.name]) : [[me.id, me.name]], d: s.trainer }]), { k: 'note', l: 'What was trained', w: 1 }], {}, o => { put('ptlog', null, { trainer: me.id, ...o, sub: v, member: s.member, name: m.name, value: r2(s.value / s.sessions), at: Date.now() }); toast('Session recorded.'); }, { yes: 'Record session' }); },
  measure(v) { form('Add measurements', measureF, { date: day() }, o => { put('measures', null, { ...o, member: v }); }); }, editMeasure(v) { if (can('owner', 'manager', 'trainer')) form('Edit measurements', measureF, get('measures', v), o => { put('measures', v, o); }, { remove: () => del('measures', v) }); },
  workout(v) { form('Add workout plan', workoutF, { text: 'Day 1: Chest and triceps\nBench press, 4 x 10\n\nDay 2: Back and biceps\n\nDay 3: Legs' }, o => { put('workouts', null, { ...o, member: v, at: Date.now() }); }, { wide: true }); }, editWorkout(v) { form('Edit workout plan', workoutF, get('workouts', v), o => { put('workouts', v, o); }, { wide: true, remove: () => del('workouts', v) }); },
  csvMembers() { download(`members-${day()}.csv`, csv([['Number', 'Name', 'Phone', 'Email', 'Plan', 'Status', 'Ends', 'Owes', 'Joined'], ...all('members').map(m => { const s = stat(m.id); return [m.no, m.name, m.phone, m.email, s.sub?.planName, s.label, s.last?.end, owes(m.id), day(m.at)]; })])); },

  /* classes */
  editClass(v, el) { if (el && modals.length) closeModal(modals.find(m => m.contains(el))); form(v ? 'Edit class' : 'Add class', [{ k: 'name', l: 'Class', req: 1 }, { k: 'day', l: 'Every', t: 'select', opts: DAYS.map((d, i) => [i, d]) }, { k: 'time', l: 'Starts', t: 'time', req: 1 }, { k: 'mins', l: 'Minutes', t: 'num', d: 60, min: 1 }, { k: 'cap', l: 'Places', t: 'num', d: 15, min: 1, step: 1 }, { k: 'trainer', l: 'Trainer', t: 'select', opts: [['', 'None'], ...trainers().map(t => [t.id, t.name])] }], get('classes', v), o => { put('classes', v, o); }, { remove: v ? () => del('classes', v) : null }); },
  class(v) {
    const [id, date] = v.split(':'), c = get('classes', id); if (!c) return;
    const m = modal(c.name, '', (boss() ? btn('Edit class', 'editClass', id, 'line') : '') + '<button type="button" class="btn go bk">Book a member</button>', { done: render });
    const draw = () => { const b = booked(id, date); $('.body', m).innerHTML = `<p>${DAYS[c.day]} ${nice(date)}, ${esc(c.time)} for ${c.mins} minutes${c.trainer ? ` with ${esc(userName(c.trainer))}` : ''}. ${b.length} of ${c.cap} places booked.</p><div class="list" style="margin-top:10px">${b.map(x => `<div>${plate(x.member, x.name)}<b class="grow">${esc(x.name)}</b><label class="c"><input type="checkbox" data-b="${x.id}" ${x.came ? 'checked' : ''}>Came</label><button class="lk" data-un="${x.id}">Cancel</button></div>`).join('') || empty('Nobody is booked yet.')}</div>`; $('.bk', m).disabled = b.length >= c.cap; };
    draw();
    m.addEventListener('click', e => { if (e.target.dataset.un) { del('bookings', e.target.dataset.un); draw(); } if (e.target.closest('.bk')) memberPicker(x => { if (booked(id, date).some(b => b.member === x)) return toast('Already booked.', true); put('bookings', null, { cls: id, date, member: x, name: get('members', x).name }); draw(); }); });
    m.addEventListener('change', e => { if (e.target.dataset.b) put('bookings', e.target.dataset.b, { came: e.target.checked }); });
  },

  /* enquiries, plans, stock */
  editLead(v) { form(v ? 'Edit enquiry' : 'Add enquiry', [{ k: 'name', l: 'Name', req: 1 }, { k: 'phone', l: 'Phone', t: 'tel' }, { k: 'source', l: 'Found us by', t: 'select', opts: ['Walked in', 'Facebook', 'Instagram', 'WhatsApp', 'Friend', 'Google', 'Other'].map(x => [x, x]) }, { k: 'follow', l: 'Follow up on', t: 'date', d: v ? '' : addDays(day(), 2) }, { k: 'stage', l: 'Status', t: 'select', opts: [['open', 'To follow up'], ['won', 'Joined'], ['lost', 'Not interested']] }, { k: 'notes', l: 'Notes', t: 'area' }], get('leads', v), o => { put('leads', v, v ? o : { ...o, at: Date.now() }); }, { remove: v && boss() ? () => del('leads', v) : null }); },
  convert(v) { const l = get('leads', v), id = put('members', null, { name: l.name, phone: l.phone, notes: l.notes, no: nextNo(), at: Date.now() }); put('leads', v, { stage: 'won' }); cart.member = id; ui.cat = 'plans'; toast(`${l.name} is now a member. Choose a plan.`); go('sell'); },
  editPlan(v) {
    const m = form(v ? 'Edit plan' : 'Add plan', [{ k: 'kind', l: 'Type', t: 'select', opts: [['gym', 'Membership'], ['pt', 'Personal training package'], ['day', 'Day pass']] }, { k: 'name', l: 'Name', req: 1 }, { k: 'price', l: `Price (${cfg().currency})`, t: 'num', req: 1 }, { k: 'months', l: 'Months', t: 'num', step: 1, hint: 'Or use days below' }, { k: 'days', l: 'Days', t: 'num', step: 1 }, { k: 'visits', l: 'Visit limit', t: 'num', step: 1, hint: '0 means unlimited' }, { k: 'sessions', l: 'Training sessions', t: 'num', step: 1 }, { k: 'color', l: 'Plate colour', t: 'select', opts: [['red', 'Red'], ['blue', 'Blue'], ['yellow', 'Yellow'], ['green', 'Green'], ['black', 'Black'], ['grey', 'Grey']] }, { k: 'off', l: 'Stop selling this plan', t: 'check', w: 1 }], get('plans', v) || { months: 1 }, o => { if (o.kind === 'gym' && !o.months && !o.days) throw Error('Set how many months or days the membership lasts.'); if (o.kind === 'pt' && !(o.sessions > 0)) throw Error('Set how many sessions are in the package.'); put('plans', v, o); });
    const k = $('[name=kind]', m), show = () => ['months', 'days', 'visits', 'sessions'].forEach(f => $(`[name=${f}]`, m).closest('label').hidden = k.value === 'day' || (f === 'visits' && k.value !== 'gym') || (f === 'sessions' && k.value !== 'pt')); k.onchange = show; show();
  },
  editProduct(v) { const cats = ['Drinks', 'Supplements', 'Accessories', 'Clothing', 'Services']; form(v ? 'Edit product' : 'Add product', [{ k: 'name', l: 'Name', req: 1, w: 1 }, { k: 'cat', l: 'Type', t: 'select', opts: [...new Set([...cats, ...all('products').map(p => p.cat).filter(Boolean)])].map(c => [c, c]) }, { k: 'code', l: 'Barcode', hint: 'Click here and scan it' }, { k: 'price', l: `Selling price (${cfg().currency})`, t: 'num', req: 1 }, { k: 'cost', l: `Cost price (${cfg().currency})`, t: 'num' }, { k: 'min', l: 'Warn when stock reaches', t: 'num', step: 1, d: 5 }, ...(v ? [] : [{ k: 'start', l: 'In stock now', t: 'num', step: 1 }]), { k: 'track', l: 'Count stock (turn off for services)', t: 'check', w: 1, d: true }, { k: 'off', l: 'Hide from the Sell screen', t: 'check', w: 1 }], get('products', v), o => { if (o.code && all('products').some(p => p.code === o.code && p.id !== v)) throw Error('Another product already has this barcode.'); const n = o.start; delete o.start; const id = put('products', v, o); if (n > 0 && o.track) put('moves', null, { product: id, name: o.name, qty: n, kind: 'in', at: Date.now() }); }); },
  stockIn(v) { const p = get('products', v); form(`Add stock: ${p.name}`, [{ k: 'qty', l: 'How many arrived', t: 'num', req: 1, min: 1, step: 1 }, { k: 'paid', l: `Total paid (${cfg().currency})`, t: 'num', hint: 'Adds an expense. Leave 0 to skip.' }, { k: 'from', l: 'Supplier' }], {}, o => { put('moves', null, { product: v, name: p.name, qty: o.qty, kind: 'in', from: o.from, at: Date.now() }); if (o.paid) put('expenses', null, { date: day(), name: `Stock: ${o.qty} × ${p.name}`, cat: 'Stock', amount: o.paid, at: Date.now() }); }, { yes: 'Add stock' }); },
  stockFix(v) { const p = get('products', v), n = stock(v); form(`Correct stock: ${p.name}`, [{ k: 'n', l: 'Counted on the shelf', t: 'num', req: 1, step: 1, d: n }, { k: 'why', l: 'Reason', req: 1 }], {}, o => { if (o.n !== n) put('moves', null, { product: v, name: p.name, qty: r2(o.n - n), kind: 'adjust', why: o.why, at: Date.now() }); }); },

  /* money */
  openShift() { form('Open cash drawer', [{ k: 'float', l: `Cash in the drawer now (${cfg().currency})`, t: 'num', req: 1, w: 1 }], {}, o => { if (myShift()) return; put('shifts', null, { ...o, dev: devId, at: Date.now() }); toast('Drawer open.'); }, { yes: 'Open drawer' }); },
  closeShift(v) { const s = get('shifts', v), d = drawerSum(s); form('Count and close', [{ k: 'counted', l: `Cash counted (${cfg().currency})`, t: 'num', req: 1, w: 1 }, { k: 'note', l: 'Note', w: 1 }], {}, o => { put('shifts', v, { ...o, expected: d.expect, cash: d.cash, out: d.out, closed: Date.now(), closedBy: me.name, methods: Object.keys(METHODS).map(k => [k, sum(d.p.filter(p => p.method === k), p => p.amount)]) }); const x = r2(o.counted - d.expect); toast(x ? `Closed. ${money(Math.abs(x))} ${x > 0 ? 'over' : 'short'}.` : 'Closed. The cash is exact.', x < 0); }, { yes: 'Close drawer', extra: boss() ? `<p style="margin-top:12px">Expected: <b>${money(d.expect)}</b></p>` : '<p style="margin-top:12px">Count first. The difference shows after closing.</p>' }); },
  zreport(v) { const s = get('shifts', v); printOut(`<div class="receipt"><div class="c"><b>${esc(cfg().gym)}</b><br>Drawer report</div><hr>Opened ${when(s.at)} by ${esc(s.byName)}<br>Closed ${when(s.closed)} by ${esc(s.closedBy)}<hr><table>${(s.methods || []).map(([k, a]) => `<tr><td>${METHODS[k]}</td><td class="r">${money(a)}</td></tr>`).join('')}</table><hr><table>${[['Starting cash', s.float], ['Cash taken', s.cash], ['Paid out', -s.out], ['Expected', s.expected], ['Counted', s.counted], ['Difference', r2(s.counted - s.expected)]].map(([l, a]) => `<tr><td>${l}</td><td class="r">${money(a)}</td></tr>`).join('')}</table>${s.note ? `<hr>${esc(s.note)}` : ''}</div>`); },
  editExpense(v) { const drawer = v === 'drawer', old = drawer ? null : get('expenses', v), sh = myShift(); form(old ? 'Edit expense' : drawer ? 'Pay out cash' : 'Add expense', [{ k: 'name', l: 'What for', req: 1, w: 1 }, { k: 'amount', l: `Amount (${cfg().currency})`, t: 'num', req: 1 }, { k: 'cat', l: 'Type', t: 'select', opts: ['Rent', 'Electricity', 'Water', 'Internet', 'Repairs', 'Cleaning', 'Marketing', 'Stock', 'Other'].map(c => [c, c]) }, { k: 'date', l: 'Date', t: 'date', req: 1 }, ...(!old && sh ? [{ k: 'fromDrawer', l: 'Paid from the cash drawer', t: 'check', w: 1, d: drawer }] : [])], old || { date: day() }, o => { const f = o.fromDrawer; delete o.fromDrawer; put('expenses', old ? v : null, old ? o : { ...o, at: Date.now(), ...(f ? { shift: sh.id } : {}) }); }, { remove: old && boss() ? () => del('expenses', v) : null }); },
  csvReport() { const [a, b] = range(), ok = t => day(t) >= a && day(t) <= b; download(`sales-${a}-to-${b}.csv`, csv([['Receipt', 'Date', 'Time', 'Customer', 'Items', 'Subtotal', 'Discount', 'Tax', 'Total', 'Paid', 'Due', 'Voided', 'Staff'], ...all('sales').filter(s => ok(s.at)).sort((x, y) => x.at - y.at).map(s => [s.no, day(s.at), clockT(s.at), s.memberName || 'Walk-in', s.items.map(i => `${i.qty} x ${i.name}`).join('; '), s.sub, s.disc, s.tax, s.total, paid(s.id), dueOf(s), s.void ? 'Yes' : '', s.byName])])); },

  /* lockers, equipment */
  addLockers() { form('Add lockers', [{ k: 'a', l: 'From number', t: 'num', req: 1, step: 1, min: 1, d: all('lockers').length + 1 }, { k: 'b', l: 'To number', t: 'num', req: 1, step: 1, min: 1, max: 999, d: all('lockers').length + 20 }], {}, o => { if (o.b < o.a || o.b - o.a > 300) throw Error('Check the numbers. You can add up to 300 at once.'); const has = new Set(all('lockers').map(l => String(l.no))); for (let i = o.a; i <= o.b; i++) if (!has.has(String(i))) put('lockers', null, { no: String(i) }); }, { yes: 'Add lockers' }); },
  locker(v) { const l = get('lockers', v); form(`Locker ${l.no}`, [{ k: 'member', l: 'Member', t: 'member', w: 1, hint: 'Clear this to free the locker' }, { k: 'until', l: 'Until', t: 'date' }, { k: 'note', l: 'Note' }], l, o => { put('lockers', v, o.member ? o : { member: '', until: '', note: o.note }); }, { remove: boss() ? () => del('lockers', v) : null }); },
  editEquip(v) { form(v ? 'Equipment' : 'Add equipment', [...(boss() ? [{ k: 'name', l: 'Name', req: 1, w: 1 }, { k: 'serial', l: 'Serial number' }, { k: 'bought', l: 'Bought on', t: 'date' }] : []), { k: 'status', l: 'Status', t: 'select', opts: [['ok', 'Working'], ['repair', 'Out of order']] }, { k: 'next', l: 'Next service', t: 'date' }, { k: 'notes', l: 'Notes and repairs', t: 'area' }], get('equipment', v), o => { put('equipment', v, o); }, { remove: v && boss() ? () => del('equipment', v) : null }); },

  /* staff */
  clock() { const c = all('clock').find(c => c.user === me.id && !c.out); if (c) put('clock', c.id, { out: Date.now() }); else put('clock', null, { user: me.id, at: Date.now() }); toast(c ? 'Shift ended.' : 'Shift started.'); render(); },
  editUser(v) { if (!can('owner')) return; const u = users.find(u => u.id === v); form(u ? 'Edit staff' : 'Add staff', [{ k: 'name', l: 'Name', req: 1 }, { k: 'role', l: 'Role', t: 'select', opts: Object.entries(ROLE_NAMES), d: 'cashier' }, { k: 'username', l: 'Username', req: 1, auto: 'off' }, { k: 'password', l: u ? 'New password' : 'Password', t: 'password', min: 8, req: !u, auto: 'new-password', hint: u ? 'Leave empty to keep the current one' : 'At least 8 characters' }, ...(u ? [{ k: 'active', l: 'Can sign in', t: 'check', w: 1 }] : [])], u, async o => { if (DEMO) { if (u) Object.assign(u, o); else users.push({ id: uid(), ...o, active: true }); version++; if (SITE) saveDemo(); return; } users = (await api('user', { active: true, ...o, id: v || '' })).users; version++; }, { extra: '<p class="small soft" style="margin-top:12px">Manager: everything except staff logins and settings. Front desk: check-in, selling, members and cash. Trainer: members, classes, training and workouts, no money.</p>' }); },
  payRate(v) { form('Pay rate', [{ k: 'salary', l: `Monthly basic pay (${cfg().currency})`, t: 'num' }, { k: 'commission', l: 'Training commission %', t: 'num', max: 100, hint: 'Share of each personal training session' }], get('payroll', v), o => { put('payroll', v, o); }); },
  paySalary(v) { const u = users.find(u => u.id === v), t = day(), r = get('payroll', v) || {}, c = commissions(t.slice(0, 8) + '01', t).find(c => c.id === v)?.com || 0; form(`Pay ${u.name}`, [{ k: 'amount', l: `Amount (${cfg().currency})`, t: 'num', req: 1, d: r2((r.salary || 0) + c) }, { k: 'date', l: 'Date', t: 'date', req: 1, d: t }, { k: 'note', l: 'Note', w: 1, d: `Basic ${money(r.salary)}${c ? `, commission ${money(c)}` : ''}` }], {}, o => { put('salaries', null, { ...o, user: v, name: u.name, at: Date.now() }); toast('Payment recorded.'); }, { yes: 'Record payment', extra: '<p class="small soft" style="margin-top:12px">This only records the payment. It does not move money.</p>' }); },

  /* settings */
  editSettings() { form('Gym details', [{ k: 'gym', l: 'Gym name', req: 1, w: 1 }, { k: 'phone', l: 'Phone', t: 'tel' }, { k: 'address', l: 'Address' }, { k: 'currency', l: 'Currency sign', req: 1 }, { k: 'cc', l: 'Country code', hint: '94 for Sri Lanka, used for WhatsApp' }, { k: 'taxName', l: 'Tax name' }, { k: 'tax', l: 'Tax %', t: 'num', max: 100, hint: 'Added on top of prices. 0 for none.' }, { k: 'maxDisc', l: 'Front desk discount limit %', t: 'num', max: 100 }, { k: 'soon', l: 'Warn this many days before ending', t: 'num', step: 1 }, { k: 'footer', l: 'Message on receipts', w: 1 }, { k: 'remind', l: 'WhatsApp reminder', t: 'area', hint: '{name}, {plan}, {date} and {gym} are filled in for each member' }], cfg(), o => { put('settings', 'main', o); }, { wide: true }); },
  backup() { download(`alphazone-backup-${day()}.json`, JSON.stringify({ alphazone: 1, at: Date.now(), records: COLLS.flatMap(c => all(c).map(({ id, ...d }) => ({ c, id, d }))) }), 'application/json'); },
  restore() { if (DEMO) return toast('Restoring works in the full system, not in this demo.'); const m = modal('Restore a backup', '<p style="margin-bottom:12px">Puts back every record in the file, replacing newer versions of the same records. Staff logins are not changed.</p><input type="file" accept=".json" aria-label="Backup file">'); $('input', m).onchange = async e => { try { const j = JSON.parse(await e.target.files[0].text()); if (j.alphazone !== 1) throw Error('That is not an Alpha Zone backup.'); for (let i = 0; i < j.records.length; i += 400) await api('restore', { records: j.records.slice(i, i + 400) }); closeModal(m); toast(`${j.records.length} records restored.`); sync(); } catch (x) { toast(x instanceof SyntaxError ? 'That is not an Alpha Zone backup.' : x.message, true); } }; },
  password() { form('Change password', [{ k: 'old', l: 'Current password', t: 'password', req: 1, w: 1, auto: 'current-password' }, { k: 'password', l: 'New password', t: 'password', min: 8, req: 1, w: 1, auto: 'new-password' }], {}, async o => { await api('password', o); toast('Password changed.'); }); },
  async audit() { let r; try { r = DEMO ? all('sales').filter(s => s.void).map(s => ({ at: s.voidAt, user: s.voidBy, what: 'Voided sale', detail: `${s.no} ${s.voidWhy}` })) : (await api('audit')).rows; } catch (e) { return toast(e.message, true); } modal('Activity log', r.length ? table([['What', x => `<b>${esc(x.what)}</b>`], ['When', x => when(x.at)], ['Details', x => esc(x.detail)], ['Who', x => esc(x.user)]], r) : empty('Nothing recorded yet.'), '', { wide: true }); },
  async install() { installEvt.prompt(); await installEvt.userChoice; installEvt = null; render(); },
};
let sameWarned = ''; const confirmSame = m => { if (sameWarned === m.id) { sameWarned = ''; return true; } sameWarned = m.id; return false; };
const measureF = [{ k: 'date', l: 'Date', t: 'date', req: 1 }, ...[['weight', 'Weight (kg)'], ['height', 'Height (cm)'], ['fat', 'Body fat (%)'], ['chest', 'Chest (cm)'], ['waist', 'Waist (cm)'], ['arms', 'Arms (cm)'], ['thighs', 'Thighs (cm)']].map(([k, l]) => ({ k, l, t: 'num', blank: '' }))];
const workoutF = [{ k: 'title', l: 'Title', req: 1, w: 1 }, { k: 'text', l: 'Exercises', t: 'area' }];
const idCard = m => `<div class="idcard"><img class="lg" src="${LOGO()}" alt=""><div class="qr">${qr('AZ:' + m.id)}</div><div class="nm"><b>${esc(m.name)}</b>${m.no}</div></div>`;

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  if (el.tagName === 'TR' && e.target.closest('a,button')) return;
  ACT[el.dataset.a]?.(el.dataset.v || '', el, e);
});
document.addEventListener('input', e => {
  const k = e.target.dataset.i; if (!k) return;
  if (k === 'disc') cart.disc = e.target.value; else ui[k] = e.target.value;
  if (k === 'q') ui.result = null;
  clearTimeout(ui.t); ui.t = setTimeout(render, k === 'disc' ? 350 : 90);
});
document.addEventListener('change', e => { const k = e.target.dataset.c; if (k === 'role') { me = users.find(u => u.role === e.target.value); cart = newCart(); version++; go(nav()[0][0]); render(); } else if (k) { ui[k] = e.target.value; render(); } });
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && me) { e.preventDefault(); return ACT.seek(); }
  if (e.key === 'Escape' && modals.length) return closeModal();
  if (e.key === 'Enter' && e.target.matches?.('tr[data-a]')) return e.target.click();
  if (e.key === 'Enter' && e.target.dataset?.i === 'q') { clearTimeout(ui.t); const v = e.target.value.trim(); if (/^az:/i.test(v)) return doScan(v); const m = findMember(v)[0]; if (m) ACT.checkin(m.id); }
  if (e.key === 'Enter' && e.target.dataset?.i === 'sq' && page()[0] === 'sell') { clearTimeout(ui.t); const v = e.target.value.trim(), p = all('products').find(p => p.code && p.code === v && !p.off); ui.sq = v; if (p) { ui.sq = ''; addItem('product', p.id); } else { render(); const b = document.querySelectorAll('.goods button:not(:disabled)'); if (b.length === 1) { ui.sq = ''; b[0].click(); } } }
  if (e.key === 'Tab' && modals.length) { const f = [...modals[modals.length - 1].querySelectorAll('button,input,select,textarea,a[href]')].filter(x => !x.disabled && x.offsetParent); if (f.length && e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (f.length && !e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } }
});
addEventListener('hashchange', () => { ui.menu = false; render(); });
addEventListener('online', sync); addEventListener('offline', () => { online = false; render(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });
let wide = innerWidth > 820; addEventListener('resize', () => { if (wide !== innerWidth > 820) { wide = !wide; render(); } });
let installEvt = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (page()[0] === 'settings') render(); });
addEventListener('beforeunload', e => { if (cart.items.length && !DEMO) e.preventDefault(); });

/* ---------- start ---------- */
function door(setup) {
  const F = setup ? [{ k: 'name', l: 'Your name', req: 1, w: 1 }, { k: 'username', l: 'Choose a username', req: 1, w: 1, auto: 'username' }, { k: 'password', l: 'Choose a password', t: 'password', min: 8, req: 1, w: 1, auto: 'new-password', hint: 'At least 8 characters' }] : [{ k: 'username', l: 'Username', req: 1, w: 1, auto: 'username' }, { k: 'password', l: 'Password', t: 'password', req: 1, w: 1, auto: 'current-password' }];
  $('#root').innerHTML = `<div class="door"><div class="l"><img src="${LOGO()}" alt="Alpha Zone Fitness Center"></div><form><h1>${setup ? 'Set up your gym' : 'Sign in'}</h1>${setup ? '<p class="soft">This creates the owner login. Add your staff afterwards.</p>' : ''}${F.map(f => field(f)).join('')}<p class="red b" role="alert"></p><button class="btn go big">${setup ? 'Create owner login' : 'Sign in'}</button></form></div>`;
  $('form').onsubmit = async e => {
    e.preventDefault(); const b = $('form .btn'); b.disabled = true;
    try { const r = await api(setup ? 'setup' : 'login', readForm(e.target, F)); await enter(r); }
    catch (x) { $('[role=alert]').textContent = x.message; b.disabled = false; }
  };
}
async function enter(r) {
  const s = await box.run('readonly', x => x.get('state')).catch(() => null), q = await box.run('readonly', x => x.get('queue')).catch(() => null);
  if (s && s.me?.id === r.user.id && s.me.role === r.user.role) { for (const c of COLLS) for (const x of s.data[c] || []) DB[c].set(x.id, x); rev = s.rev; users = s.users; queue = q || []; for (const o of queue) local(o.c, o.id, o.del ? null : o.set); version++; }
  else await wipeLocal();
  me = r.user; devNo = r.devNo || s?.devNo || 0; saveLocal(); render(); await sync(); render();
}
async function start() {
  while (modals.length) closeModal();
  if (DEMO) { if (SITE) await loadDemo(); me = users.find(u => u.role === 'owner'); return render(); }
  try { const r = await api('status'); if (r.user) return enter(r); door(r.setup); }
  catch (e) {
    const s = await box.run('readonly', x => x.get('state')).catch(() => null);
    if (e.offline && s?.me) return enter({ user: s.me, devNo: s.devNo });
    door(false); $('[role=alert]').textContent = e.message;
  }
}
setInterval(() => { if (!document.hidden) sync(); const c = $('.clk'); if (c) c.textContent = clockT(Date.now()); }, 5000);
/* Launch animation, once each time the app is opened */
function launch() {
  try { if (sessionStorage.azSeen) return; sessionStorage.azSeen = 1; } catch { return; }
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const d = document.createElement('button'); d.className = 'launch'; d.setAttribute('aria-label', 'Skip intro');
  d.innerHTML = `<img src="${LOGO()}" alt="">${bar(75)}`; d.onclick = () => d.remove(); document.body.append(d); setTimeout(() => d.remove(), 2200);
}
launch();
if ((!DEMO || SITE) && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
start();
