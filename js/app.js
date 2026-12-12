/* spillwise · app. Vanilla JS, hash routes, state in this browser only.
   Routes: #/  ·  #/p/CODE (start, then plan)  ·  #/p/CODE/check  ·  #/p/CODE/next */
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- state ---------- */
const KEY = 'batchkey-v2';
const ST = (() => { try { return Object.assign({ lang:'en', packs:{}, learned:[], notes:[], voice:null, last:null }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { return { lang:'en', packs:{}, learned:[], notes:[], voice:null, last:null }; } })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch {} };
if (ST.learned.length) trainReasonModel(ST.learned);

const T = () => S[ST.lang] || S.en;
const P = pk => PRODUCTS[pk][ST.lang] || PRODUCTS[pk].en;
const RN = r => REASONS[r][ST.lang] || REASONS[r].en;
const fmtDate = (d, long) => new Date(d).toLocaleDateString(ST.lang === 'hi' ? 'hi-IN' : 'en-IN', long ? { day:'numeric', month:'long' } : { day:'numeric', month:'short' });
const daysSince = (a, b) => Math.round((new Date(b).setHours(0,0,0,0) - new Date(a).setHours(0,0,0,0)) / DAY);
const vToday = pack => addDays(today0(), pack.offset || 0);
const useDays = pack => Math.max(0, daysSince(pack.opened, vToday(pack)) - (pack.missed || 0));
const weekOf = pack => Math.floor(useDays(pack) / 7) + 1;
const packFrac = pack => { const pd = PRODUCTS[pack.pk].packDays, u = useDays(pack); return clamp((u % pd) / pd, 0, 1); };
const runOut = pack => { const pd = PRODUCTS[pack.pk].packDays, u = useDays(pack); return addDays(vToday(pack), pd - (u % pd)); };
const packsLeft = pack => { const pr = PRODUCTS[pack.pk], pd = pr.packDays, end = (Math.floor(useDays(pack) / pd) + 1) * pd; return Math.max(0, Math.ceil((pr.weeks * 7 - end) / pd)); };
const calLink = (title, date, details, rrule) => {
  const d = iso(date).replace(/-/g, ''), e = iso(addDays(date, 1)).replace(/-/g, '');
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${d}/${e}&details=${encodeURIComponent(details)}${rrule ? '&recur=' + encodeURIComponent(rrule) : ''}`;
};
const vibrate = () => { try { navigator.vibrate && navigator.vibrate(6); } catch {} };

/* ---------- icons ---------- */
const ic = (p, w = 1.8) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I = {
  arrow: ic('<path d="M5 12h14M13 6l6 6-6 6"/>', 2).replace('<svg', '<svg class="arr"'),
  back: ic('<path d="M19 12H5M11 6l-6 6 6 6"/>', 2),
  check: ic('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.4),
  leaf: ic('<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l7-7"/>'),
  users: ic('<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.2c2.4.2 4 1.8 4.5 4.8"/>'),
  tag: ic('<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/>'),
  box: ic('<path d="M3 7.5L12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5l9 4.5 9-4.5M12 12v9"/>'),
  doc: ic('<path d="M12 21s-7-4.4-7-10.2A4.3 4.3 0 0 1 12 8a4.3 4.3 0 0 1 7 2.8C19 16.6 12 21 12 21z"/><path d="M12 11.5v4M10 13.5h4"/>'),
  stop: ic('<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.3v.2"/>', 2),
  cal: ic('<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/>'),
  edit: ic('<path d="M4 20h4L19 9l-4-4L4 16z"/>'),
  mic: ic('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>').replace('<svg', '<svg class="mic-ic"'),
  spark: ic('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>'),
  chev: ic('<path d="M6 9l6 6 6-6"/>', 2).replace('<svg', '<svg class="chev"'),
  go: ic('<path d="M9 6l6 6-6 6"/>', 2).replace('<svg', '<svg class="go"'),
  ext: ic('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>').replace('<svg', '<svg class="go"'),
  wa: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.5a9.4 9.4 0 0 0-8.1 14.2L2.6 21.5l4.9-1.3A9.4 9.4 0 1 0 12 2.5zm0 17.1a7.7 7.7 0 0 1-3.9-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A7.7 7.7 0 1 1 12 19.6zm4.3-5.8c-.2-.1-1.4-.7-1.6-.8s-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a6.3 6.3 0 0 1-3.1-2.7c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.7-1.7c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3z"/></svg>`
};

/* ---------- pack art: the pack is the interface ---------- */
let artN = 0;
function packArt(shape, o = {}) {
  const id = 'a' + (++artN), level = clamp(o.level ?? .7, 0, 1), code = o.code || 'BW26K0412';
  const name = o.name || '', words = name.split(' '), half = Math.ceil(words.length / 2);
  const l1 = words.slice(0, half).join(' '), l2 = words.slice(half).join(' ');
  const S = {
    roller: { body:'<rect x="46" y="96" width="108" height="210" rx="26"/>', top:96, h:210, cap:'<rect x="62" y="16" width="76" height="72" rx="14" fill="#343C39"/><rect x="72" y="84" width="56" height="14" rx="3" fill="#2A3A7E"/><rect x="74" y="26" width="10" height="52" rx="5" fill="#fff" opacity=".08"/>', label:[56, 140, 88, 128] },
    jar:    { body:'<rect x="28" y="112" width="144" height="194" rx="34"/>', top:112, h:194, cap:'<rect x="40" y="66" width="120" height="50" rx="12" fill="#343C39"/><path d="M52 80h96M52 92h96M52 104h96" stroke="#fff" stroke-opacity=".08" stroke-width="3"/>', label:[44, 150, 112, 120] },
    bottle: { body:'<path d="M70 78h60c0 18 24 26 24 52v150a26 26 0 0 1-26 26H72a26 26 0 0 1-26-26V130c0-26 24-34 24-52z"/>', top:78, h:228, cap:'<rect x="80" y="44" width="40" height="36" rx="7" fill="#343C39"/><rect x="94" y="14" width="12" height="32" rx="3" fill="#343C39"/><path d="M100 18h-30a6 6 0 0 0-6 6v4" fill="none" stroke="#343C39" stroke-width="8" stroke-linecap="round"/>', label:[60, 150, 80, 124] }
  }[shape] || {};
  const [lx, ly, lw, lh] = S.label, ty = S.top + (1 - level) * S.h;
  return `<svg class="pack-art" viewBox="0 0 200 320" role="img" aria-label="${esc(name || 'Pack')}${o.code ? ', batch ' + esc(code) : ''}">
    <defs><clipPath id="${id}">${S.body}</clipPath></defs>
    <g class="${o.float ? 'float' : ''}">
      ${S.cap}
      <g class="glass" stroke="#343C39" stroke-width="2.2">${S.body}</g><path class="sheen" d="M46 120 Q70 100 92 118 L84 300 Q66 306 54 292 Z" opacity=".5"/>
      <g clip-path="url(#${id})"><g class="liquid" data-top="${S.top}" data-h="${S.h}" style="transform:translateY(${ty}px)">
        <g class="wave"><path d="M-20 4 Q0 -4 20 4 T60 4 T100 4 T140 4 T180 4 T220 4 T260 4 T300 4 V400 H-20Z" fill="#7D8F7A" opacity=".55"/></g>
        <rect x="0" y="10" width="200" height="400" fill="#7D8F7A" opacity=".42"/></g></g>
      <g fill="none" stroke="#343C39" stroke-width="2.2">${S.body}</g>
      <rect x="${lx}" y="${ly}" width="${lw}" height="${lh}" rx="8" fill="#FBF7EF" stroke="#DDD5C6"/>
      <text x="${lx + lw / 2}" y="${ly + 30}" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-weight="800" font-size="13.5" fill="#343C39">${esc(l1)}</text>
      <text x="${lx + lw / 2}" y="${ly + 47}" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-weight="800" font-size="13.5" fill="#343C39">${esc(l2)}</text>
      <line x1="${lx + 14}" x2="${lx + lw - 14}" y1="${ly + 62}" y2="${ly + 62}" stroke="#DDD5C6"/>
      <rect x="${lx + 6}" y="${ly + lh - 34}" width="${lw - 12}" height="24" rx="5" fill="#E9E1D2"/>
      <text class="code-t" x="${lx + lw / 2}" y="${ly + lh - 18}" text-anchor="middle" font-size="${lw < 90 ? 8.6 : 9.5}" data-code>${esc(code)}</text>
      ${o.hl ? `<rect class="hl" x="${lx + 2}" y="${ly + lh - 38}" width="${lw - 4}" height="32" rx="7"/>` : ''}
    </g></svg>`;
}
const setLevel = (root, level) => $$('.liquid', root).forEach(g => { g.style.transform = `translateY(${+g.dataset.top + (1 - clamp(level, 0, 1)) * +g.dataset.h}px)`; });

const BLOB = (cls = '') => `<svg class="blob ${cls}" viewBox="0 0 200 260" aria-hidden="true"><path d="M110 10c30 30 70 60 70 110 0 40-30 60-30 90 0 20 14 26 14 38 0 10-16 12-20 0-6-16-4-30-24-34-26-6-40 30-70 20S10 180 20 140 70 110 80 70 90-10 110 10z"/></svg>`;
/* ---------- shell ---------- */
const view = (flow, stage, smStage) => `<div class="split"><div class="flow rise">${flow}</div>${stage ? `<aside class="stage${smStage ? ' show-sm' : ''}" aria-hidden="true">${stage}</aside>` : ''}</div>`;

let sheetFocus = null;
function openSheet(html, label) {
  sheetFocus = document.activeElement;
  const sc = $('#scrim'), sh = $('#sheet');
  sh.innerHTML = html; sh.setAttribute('aria-label', label || '');
  sc.hidden = false; document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => { sc.classList.add('open'); sh.scrollTop = 0; ($('[autofocus]', sh) || sh).focus({ preventScroll:true }); });
}
function closeSheet() {
  const sc = $('#scrim'); sc.classList.remove('open'); document.body.style.overflow = '';
  setTimeout(() => { sc.hidden = true; }, 220); sheetFocus?.focus?.({ preventScroll:true });
}
let toastT;
function toast(msg) { const t = $('#toast'); t.classList.remove('warn'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }

function countUp(el, to, ms = 700) {
  if (!el) return; if (REDUCED || to <= 1) { el.textContent = to; return; }
  const t0 = performance.now(); const step = t => { const k = clamp((t - t0) / ms, 0, 1); el.textContent = Math.max(1, Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
}
function bindSeg(seg, onPick) {
  const puck = document.createElement('span'); puck.className = 'puck'; seg.prepend(puck);
  const place = () => { const b = $('[aria-pressed="true"]', seg); if (!b) { puck.style.opacity = 0; return; } puck.style.opacity = 1; puck.style.left = b.offsetLeft + 'px'; puck.style.width = b.offsetWidth + 'px'; };
  $$('button', seg).forEach(b => b.addEventListener('click', () => { $$('button', seg).forEach(x => x.setAttribute('aria-pressed', x === b)); place(); vibrate(); onPick(b); }));
  requestAnimationFrame(place); addEventListener('resize', place);
}

/* ---------- router ---------- */
let curRoute = '';
/* The route lives in memory as well as in the URL: inside an embedded artifact frame the URL hash may not update, so the app must not depend on it. */
let HASH = (() => { try { return location.hash || ''; } catch { return ''; } })();
function route(opts = {}) {
  const parts = HASH.replace(/^#\/?/, '').split('/').filter(Boolean);
  let v;
  if (!parts.length) v = vHome();
  else if (parts[0] === 'p' && parts[1] && /^[A-Z0-9]{6,12}$/.test(parts[1])) {
    const code = parts[1];
    if (parts[2] === 'check') v = vCheck(code);
    else if (parts[2] === 'next') v = vNext(code);
    else if (!parts[2]) v = vPack(code);
  }
  v = v || v404();
  const paint = () => {
    $('#app').innerHTML = v.html; document.title = `${v.title ? v.title + ' · ' : ''}spillwise.`;
    v.bind && v.bind();
    if (!opts.keepScroll) window.scrollTo(0, 0);
  };
  const same = curRoute === HASH; curRoute = HASH;
  if (document.startViewTransition && !REDUCED && !same && !opts.instant) { const vt = document.startViewTransition(paint); [vt.ready, vt.finished, vt.updateCallbackDone].forEach(q => q && q.catch && q.catch(() => {})); } else paint();
  if (!same) setTimeout(() => $('#app').focus({ preventScroll:true }), 40);
}
const go = h => { if (HASH === h) { route(); return; } HASH = h; try { location.hash = h; } catch {} route(); };

/* ---------- 1. home ---------- */
function vHome() {
  const L = T(), last = null;
  const resume = last ? (() => { const pk = ST.packs[last], w = weekOf(pk), n = PRODUCTS[pk.pk].weeks, f = clamp(w / n, 0, 1);
    return `<a class="resume" href="#/p/${last}"><svg class="mini-ring" viewBox="0 0 44 44"><circle cx="22" cy="22" r="18" fill="none" stroke="#4C5550" stroke-width="4"/><circle cx="22" cy="22" r="18" fill="none" stroke="#B4BDAF" stroke-width="4" stroke-linecap="round" stroke-dasharray="${113 * f} 113" transform="rotate(-90 22 22)"/><text x="22" y="27" text-anchor="middle" fill="#F0EDE5" font-family="Bricolage Grotesque,sans-serif" font-weight="800" font-size="14">${w}</text></svg>
      <div><b>${esc(P(pk.pk).short)}</b><span>${esc(L.yourPacks)} · ${esc(L.weekOf(w, n))}</span></div>${I.arrow}</a>`; })() : '';
  const samples = Object.entries(BATCHES).filter(([, b]) => b.sample).map(([c, b]) => `<button class="sample" type="button" data-sample="${c}">${packArt(PRODUCTS[b.pk].shape, { name:'', level:.6 })}<div><b>${esc(P(b.pk).short)}</b><span>${esc(L.sample)} · ${esc(L.bought(CHANNELS[b.channel]))}</span></div></button>`).join('');
  const flow = `<section class="home"><span class="hero-chrome" aria-hidden="true"></span>${resume}
    
    <section class="hero" aria-label="spillwise">
      <img class="hero-canvas hero-art" src="assets/hero-amber-sun.png" alt="" aria-hidden="true" decoding="async">
      <div class="hero-text"><p class="hero-word" aria-hidden="true">spillwise<i>.</i></p>
      <h1 class="display"><span>${esc(L.homeH[0])}</span><span>${esc(L.homeH[1])}</span><span><em>${esc(L.homeH[2])}</em></span></h1></div>
      <p class="lede">${esc(L.homeL)}</p>
      <form class="batch-form" id="bf" novalidate>
        <label class="field" for="batch"><span>${esc(L.batchLbl)}</span></label>
        <div class="batch-row"><input class="input code" id="batch" name="batch" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12" placeholder="${esc(L.batchPh)}" aria-describedby="bhelp berr">
          <button class="btn accent" type="submit" aria-label="${esc(L.go)}">${I.arrow}</button></div>
        <p class="err" id="berr" hidden></p>
        <p class="help" id="bhelp">${esc(L.batchHelp)}</p>
      </form>
    </section>
    ${railHTML()}<div class="steps3">${L.steps.map(([b, s], i) => `<div><i>${i + 1}</i><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('')}</div>
    </section>`;
  const stage = '';
  return { title:'', html:view(flow, stage), bind() {
    bindRail(document.querySelector('#app'));
    
    const inp = $('#batch'), err = $('#berr');
    const show = v => $$('[data-code]').forEach(t => { t.textContent = v || '··········'; });
    show('');
    inp.addEventListener('input', () => { const v = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (v !== inp.value) inp.value = v; show(v); err.hidden = true; inp.removeAttribute('aria-invalid'); });
    $('#bf').addEventListener('submit', e => {
      e.preventDefault(); const v = inp.value.trim().toUpperCase();
      const bad = !v ? L.errEmpty : !/^[A-Z0-9]{6,12}$/.test(v) ? L.errShape : '';
      if (bad) { err.textContent = bad; err.hidden = false; inp.setAttribute('aria-invalid', 'true'); inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake'); inp.focus(); return; }
      go('#/p/' + v);
    });
    $$('[data-sample]').forEach(b => b.addEventListener('click', () => {
      const c = b.dataset.sample; if (REDUCED) return go('#/p/' + c);
      let i = 0; inp.value = ''; const tick = () => { inp.value = c.slice(0, ++i); show(inp.value); if (i < c.length) setTimeout(tick, 34); else setTimeout(() => go('#/p/' + c), 220); }; tick();
    }));
  }};
}

/* ---------- 2. pack: start, then plan ---------- */
function vPack(code) {
  const L = T(), b = BATCHES[code], pack = ST.packs[code] = ST.packs[code] || { pk:b?.pk || null, ch:b?.channel || null, missed:0, offset:0, checkins:[] };
  if (pack.opened) { ST.last = code; save(); return vPlan(code); }
  const pk = pack.pk, deliv = b?.deliveredDaysAgo != null ? addDays(today0(), -b.deliveredDaysAgo) : null;
  const opts = deliv ? [['d', L.yesThat], ['t', L.today], ['pick', L.pick]] : [['t', L.today], ['y', L.yesterday], ['pick', L.pick]];
  const top = b ? `<div class="card"><div class="verify"><span class="seal"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>
      <div><p class="eyebrow" style="color:var(--good)">${esc(L.genuine)}</p><h1 class="h2" style="margin-top:2px">${esc(P(pk).name)}</h1></div></div>
      <div class="kv"><span class="tag mono">${esc(code)}</span><span class="tag good">${I.check} ${esc(L.lab)}</span><span class="tag">${esc(L.made(fmtDate(b.made)))}</span><span class="tag">${esc(L.bought(CHANNELS[b.channel]))}</span><span class="tag acc">${esc(L.sample)}</span></div></div>`
    : `<div class="card"><p class="eyebrow">${esc(code)}</p><h1 class="h2" style="margin-top:4px">${esc(L.unknownH)}</h1><p class="small muted" style="margin-top:6px">${esc(L.unknownP)}</p>
      <div class="pick-p" role="group">${Object.keys(PRODUCTS).map(k => `<button type="button" data-pk="${k}" aria-pressed="${pk === k}">${packArt(PRODUCTS[k].shape, { level:.6 })}<span><b>${esc(P(k).short)}</b><br><span class="small muted">${esc(P(k).size)}</span></span></button>`).join('')}</div></div>`;
  const flow = `${top}
    <form class="card" id="of" novalidate><h2 class="h2">${esc(L.openedQ)}</h2><p class="small muted" style="margin-top:6px">${esc(deliv ? L.deliveredQ(fmtDate(deliv, true)) : L.openedHint)}</p>
      <div class="seg" id="oseg" style="margin-top:16px">${opts.map(([k, t], i) => `<button type="button" data-o="${k}" aria-pressed="${deliv && i === 0}">${esc(t)}</button>`).join('')}</div>
      <div id="pickW" hidden style="margin-top:12px"><label class="sr" for="pd">${esc(L.pick)}</label><input class="input" type="date" id="pd" max="${iso(today0())}" min="${b?.made || iso(addDays(today0(), -400))}"></div>
      <p class="err" id="oerr" hidden></p>
      <button class="btn full" style="margin-top:18px" ${pk ? '' : 'disabled'} id="ogo">${esc(L.showPlan)} ${I.arrow}</button></form>`;
  const stage = pk ? `${BLOB('wob')}${packArt(PRODUCTS[pk].shape, { name:P(pk).short, code, level:1, float:true })}` : '';
  return { title:pk ? P(pk).short : code, html:view(flow, stage), bind() {
    let chosen = deliv ? iso(deliv) : null; const pw = $('#pickW'), pd = $('#pd'), er = $('#oerr');
    bindSeg($('#oseg'), x => { er.hidden = true; const k = x.dataset.o; pw.hidden = k !== 'pick';
      chosen = k === 'd' ? iso(deliv) : k === 't' ? iso(today0()) : k === 'y' ? iso(addDays(today0(), -1)) : (pd.value || null); if (k === 'pick') pd.focus(); });
    pd.addEventListener('change', () => { chosen = pd.value; er.hidden = true; });
    $$('[data-pk]').forEach(x => x.addEventListener('click', () => { pack.pk = x.dataset.pk; save(); route({ instant:true, keepScroll:true }); }));
    $('#of').addEventListener('submit', e => { e.preventDefault();
      if (!pack.pk) return; if (!chosen || chosen > iso(today0())) { er.textContent = L.needDate; er.hidden = false; return; }
      pack.opened = chosen; pack.offset = 0; ST.last = code; save(); route(); });
  }};
}

function stageAt(pk, w) { const p = P(pk); return p.stages.find(s => w >= s[0] && w <= s[1]) || p.stages.at(-1); }
function vPlan(code) {
  const L = T(), pack = ST.packs[code], pr = PRODUCTS[pack.pk], p = P(pack.pk), w = weekOf(pack), n = pr.weeks, maxW = p.stages.at(-1)[1];
  const st = stageAt(pack.pk, w), last = pack.checkins.at(-1), C = 2 * Math.PI * 56, k = packsLeft(pack);
  const due = (!last || last.week < w - 2) && w >= 3;
  const pos = x => `${((x - 1) / (maxW - 1)) * 100}%`, wc = Math.min(w, maxW), edge = wc <= 2 ? '--tx:-14px;--ax:14px' : wc >= maxW - 1 ? '--tx:calc(-100% + 14px);--ax:calc(100% - 14px)' : '';
  const flow = `<section class="plan-hero"><div class="plan-art" aria-hidden="true">${railArt(RAIL[Math.max(0, RAIL.findIndex(x => x.c === code))], Math.max(0, RAIL.findIndex(x => x.c === code)))}</div>
      <div class="ring" role="img" aria-label="${esc(L.weekOf(w, n))}"><svg viewBox="0 0 132 132"><circle class="track" cx="66" cy="66" r="56" fill="none" stroke-width="9"/><circle class="fill" cx="66" cy="66" r="56" fill="none" stroke-width="9" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-to="${C * (1 - clamp(w / n, 0, 1))}"/></svg>
        <div class="in"><small>${esc(L.week)}</small><b class="num" id="wkn">${w}</b><span>${esc(L.of(n))}</span></div></div>
      <div><h1>${esc(p.short)}</h1><div class="meta"><span>${esc(L.openedOn(fmtDate(pack.opened), useDays(pack) + 1))}</span><button class="link" type="button" id="edit">${esc(L.edit)}</button></div></div>
    </section>
    <div class="card now-card"><p class="eyebrow">${esc(L.thisWeek)}</p><p class="stage-t">${esc(st[2])}</p><p class="ink2" style="margin-top:6px">${esc(st[3])}</p></div>
    <div class="card cta-card">${due ? `<p class="eyebrow" style="color:#B4BDAF"><span class="pulse-dot"></span>${esc(L.ciDue)}</p>` : ''}<h2 class="h2" style="margin-top:${due ? 8 : 0}px">${esc(L.ciH)}</h2><p class="muted" style="margin-top:6px">${esc(L.ciP)}</p>
      <a class="btn accent full" href="#/p/${code}/check">${esc(L.ciBtn)} ${I.arrow}</a>
      ${last ? `<p class="last">${esc(L.lastCi(last.week, last.reasons.map(RN).join(', ')))} · <a href="#/p/${code}/next">${esc(L.seeStep)}</a></p>` : ''}</div>
    <div class="card"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap"><h2 class="h2">${esc(L.tlH)}</h2><span class="tiny muted">${esc(L.tlHint)}</span></div>
      <div class="tl-wrap"><div class="tl-track"><div class="tl-done" id="tld" style="width:${pos(Math.min(w, maxW))}"></div><span class="tl-here" style="left:${pos(wc)};${edge}">${esc(L.here)}</span>${Math.abs(n - wc) > 2 ? `<span class="tl-goal" style="left:${pos(n)}">${esc(L.week)} ${n}</span>` : ''}</div>
        <label class="sr" for="tlr">${esc(L.tlH)}</label><input class="range" id="tlr" type="range" min="1" max="${maxW}" step="1" value="${Math.min(w, maxW)}" aria-valuetext="${esc(L.weekOf(Math.min(w, maxW), n))}"></div>
      <div class="tl-ticks">${[1, Math.round(maxW / 4), Math.round(maxW / 2), Math.round(maxW * 3 / 4), maxW].map(x => `<span style="left:${pos(x)}">${x}</span>`).join('')}</div>
      <div class="tl-card" id="tlc" aria-live="polite"></div></div>
    <div class="facts"><div class="fact"><small>${esc(L.runH)}</small><b>${esc(fmtDate(runOut(pack), true))}</b><span>${esc(L.runP(k))}</span></div>
      <div class="fact"><small>bebodywise.com</small><b class="num">₹${pr.price}</b><span>${pr.alt ? `${esc(pr.alt.by)} ₹${pr.alt.price}` : esc(p.size)}</span></div></div>
    <div class="card"><h2 class="h2">${esc(L.useH)}</h2><ol class="use-list">${p.use.map(u => `<li>${esc(u)}</li>`).join('')}</ol></div>
    <div class="card wa-card">${pack.optin
      ? `<div class="wa-head"><span class="wa-ic">${I.wa}</span><div><p class="h3">${esc(L.waOn)}</p><button class="link" type="button" id="wahow">${esc(L.waHow)}</button></div></div>`
      : `<div class="wa-head"><span class="wa-ic">${I.wa}</span><div><p class="h3">${esc(L.waH)}</p><p class="small ink2" style="margin-top:4px">${esc(L.waP)}</p></div></div>
         <button class="btn wa full" type="button" id="wabtn" style="margin-top:16px">${I.wa.replace('<svg', '<svg width="20" height="20"')} ${esc(L.waYes)}</button>
         <p style="text-align:center;margin-top:6px"><a class="link" target="_blank" rel="noopener" href="${esc(calLink(p.short + ' · check-in', addDays(runOut(pack), -4), 'spillwise: 15-second check-in. ' + location.href.split('#')[0] + '#/p/' + code + '/check'))}">${esc(L.cal)}</a></p>`}</div>
    <div class="demo"><div class="row"><span><b class="small">${esc(L.demoH)}</b> <span class="small muted">· ${esc(L.demoP)}</span></span></div>
      <div class="chips" style="margin-top:10px">${[0, 5, 10].map(x => { const off = x ? (x - 1) * 7 + 2 - daysSince(pack.opened, today0()) + (pack.missed || 0) : 0; return `<button class="chip" type="button" data-off="${off}" aria-pressed="${(pack.offset || 0) === off}">${esc(x ? L.wk(x) : L.now)}</button>`; }).join('')}</div></div>`;
  const stage = `${BLOB('wob')}${packArt(pr.shape, { name:p.short, code, level:1 - packFrac(pack), float:true })}<p class="cap" id="stcap">${esc(L.weekOf(w, n))}</p>`;
  return { title:p.short, html:view(flow, stage), bind() {
    requestAnimationFrame(() => requestAnimationFrame(() => { const f = $('.ring .fill'); f.style.strokeDashoffset = f.dataset.to; }));
    countUp($('#wkn'), w);
    const r = $('#tlr'), card = $('#tlc'), cap = $('#stcap');
    const show = x => { const s = stageAt(pack.pk, x), dw = x - w; const u = (x - 1) * 7 + 3, frac = 1 - (u % pr.packDays) / pr.packDays;
      card.innerHTML = `<div class="swap"><span class="wk">${esc(L.weekOf(x, n))}${dw > 0 ? ` · +${dw}` : ''}${x === n ? ` · ${esc(L.results)}` : ''}</span><b>${esc(s[2])}</b><p>${esc(s[3])}</p></div>`;
      r.setAttribute('aria-valuetext', L.weekOf(x, n)); $('#tld').style.width = `${((x - 1) / (maxW - 1)) * 100}%`;
      setLevel($('.stage'), x === Math.min(w, maxW) ? 1 - packFrac(pack) : frac); if (cap) cap.textContent = L.weekOf(x, n); };
    show(+r.value); let lastV = +r.value;
    r.addEventListener('input', () => { if (+r.value !== lastV) { lastV = +r.value; vibrate(); show(lastV); } });
    $('#edit').addEventListener('click', () => sheetDate(code));
    $('#wabtn')?.addEventListener('click', () => sheetWa(code)); $('#wahow')?.addEventListener('click', () => sheetWa(code));
    $$('[data-off]').forEach(x => x.addEventListener('click', () => { pack.offset = +x.dataset.off; save(); route({ keepScroll:true, instant:true }); }));
  }};
}

function sheetDate(code) {
  const L = T(), pack = ST.packs[code], made = BATCHES[code]?.made || iso(addDays(today0(), -400)); let m = pack.missed || 0;
  openSheet(`<h2 class="h2">${esc(L.openedQ)}</h2><p class="small muted" style="margin-top:6px">${esc(L.openedHint)}</p>
    <label class="sr" for="ed">${esc(L.pick)}</label><input class="input" type="date" id="ed" value="${pack.opened}" min="${made}" max="${iso(today0())}" style="margin-top:14px" autofocus>
    <p class="h3" style="margin-top:20px">${esc(L.missedQ)}</p>
    <div class="stepper" style="margin-top:10px"><button class="icon-btn" type="button" data-m="-1" aria-label="−1">−</button><output id="em" aria-live="polite">${esc(L.days(m))}</output><button class="icon-btn" type="button" data-m="1" aria-label="+1">+</button></div>
    <div style="display:flex;gap:10px;margin-top:24px"><button class="btn" type="button" id="es" style="flex:1">${esc(L.save)}</button><button class="btn ghost" type="button" data-close>${esc(L.cancel)}</button></div>
    <p style="text-align:center;margin-top:10px"><button class="link" type="button" id="eo">${esc(L.startOver)}</button></p>`, L.openedQ);
  $$('#sheet [data-m]').forEach(x => x.addEventListener('click', () => { m = clamp(m + +x.dataset.m, 0, 120); $('#em').textContent = L.days(m); vibrate(); }));
  $('#es').addEventListener('click', () => { const v = $('#ed').value; if (v && v >= made && v <= iso(today0())) pack.opened = v; pack.missed = m; save(); closeSheet(); toast(L.toastSaved); route({ keepScroll:true, instant:true }); });
  $('#eo').addEventListener('click', () => { delete ST.packs[code]; if (ST.last === code) ST.last = null; save(); closeSheet(); route(); });
}
function sheetWa(code) {
  const L = T(), pack = ST.packs[code], hi = ST.lang === 'hi', ci = `#/p/${code}/check`, host = esc(location.host || 'batchkey.app');
  const t = hi ? { h:'एक टैप, फिर आप फ़्री', s1:'WhatsApp पहले से लिखे मैसेज के साथ खुलेगा। भेजें दबाएं। बस।', me:`पैक खत्म होने से पहले याद दिलाएं: बैच ${code}`, s2:'उसी मैसेज से Bodywise को मिलता है:', g:['आपका नंबर (WhatsApp से सत्यापित)', 'आपका WhatsApp नाम', 'आपकी सहमति'], s3:`करीब ${fmtDate(addDays(runOut(pack), -4), true)} को सिर्फ़ एक मैसेज। लिंक सीधे चेक-इन खोलता है।`, r:'पैक खत्म होने वाला है? 15 सेकंड में बताइए कैसा चल रहा है →', demo:'डेमो: कुछ नहीं भेजा जाता, कोई नंबर नहीं लिया जाता।' }
    : { h:'One tap, then you’re done', s1:'WhatsApp opens with the message already typed. Press send. That’s it.', me:`Remind me before my pack runs out: batch ${code}`, s2:'That one send gives Bodywise:', g:['Your number (verified by WhatsApp)', 'Your WhatsApp name', 'Your opt-in'], s3:`Around ${fmtDate(addDays(runOut(pack), -4), true)}, one message. Its link opens your check-in.`, r:'Running low? Tell us how it’s going in 15 seconds →', demo:'Demo: nothing is sent and no number is collected.' };
  openSheet(`<h2 class="h2">${esc(t.h)}</h2><ol class="howid">
    <li><div>${esc(t.s1)}<div class="phone"><div class="bubble me">${esc(t.me)}</div></div></div></li>
    <li><div>${esc(t.s2)}<div class="kv" style="margin-top:8px">${t.g.map(x => `<span class="tag">${esc(x)}</span>`).join('')}</div></div></li>
    <li><div>${esc(t.s3)}<div class="phone"><div class="bubble">${esc(t.r)}<br><a href="${ci}" data-close>${host}/${esc(ci.slice(2))}</a><small>Bodywise</small></div></div></div></li></ol>
    ${pack.optin ? '' : `<button class="btn wa full" type="button" id="wy" style="margin-top:20px" autofocus>${I.wa.replace('<svg', '<svg width="20" height="20"')} ${esc(L.waYes)}</button>`}
    <p class="tiny muted" style="text-align:center;margin-top:10px">${esc(t.demo)}</p>
    <button class="btn ghost full" type="button" data-close style="margin-top:10px">${esc(L.cancel)}</button>`, 'WhatsApp');
  $('#wy')?.addEventListener('click', () => { pack.optin = true; save(); closeSheet(); toast(L.toastWa); route({ keepScroll:true, instant:true }); });
}

/* ---------- 3. check-in ---------- */
const drafts = {};
function vCheck(code) {
  const L = T(), pack = ST.packs[code];
  if (!pack?.opened) { setTimeout(() => go('#/p/' + code)); return { html:'' }; }
  const pr = PRODUCTS[pack.pk], p = P(pack.pk), w = weekOf(pack), chips = CHIPS_FOR[pack.pk];
  const d = drafts[code] = drafts[code] || { sel:[], heard:[], text:'', level:Math.round((1 - packFrac(pack)) * 20) * 5, miss:null, step:1 };
  d.step = 1;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const vlang = ST.voice || (ST.lang === 'hi' ? 'hi' : 'en'), exp = Math.round((1 - packFrac(pack)) * 100);
  const flow = `<div class="ci-top"><a class="icon-btn" href="#/p/${code}" aria-label="${esc(L.backPlan)}">${I.back}</a><div class="progress" aria-hidden="true"><i class="on"></i><i id="pg2"></i></div><span class="tiny muted num" id="stepL">${esc(L.step(1, 2))}</span></div>
    <div class="panes">
      <section class="pane" id="pane1" aria-labelledby="q1"><p class="eyebrow">${esc(L.nextEy(w))} · ${esc(p.short)}</p><h1 class="q" id="q1" style="margin-top:8px">${esc(L.q1)}</h1><p class="q-h">${esc(L.q1h)}</p>
        <div class="chips" id="chips" style="margin-top:20px" role="group" aria-label="${esc(L.q1)}">${chips.map(r => `<button class="chip" type="button" data-r="${r}" aria-pressed="${d.sel.includes(r)}"><span class="ck">${I.check}</span>${esc(RN(r))}<span class="dot" aria-hidden="true"></span></button>`).join('')}</div>
        <div class="words"><label class="field" for="wt"><span>${esc(L.wordsLbl)}</span></label><textarea class="textarea" id="wt" maxlength="400" placeholder="${esc(L.wordsPh)}">${esc(d.text)}</textarea>
          <div class="words-bar">${`<button class="mic" type="button" id="mic" aria-pressed="false">${I.mic}<span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span id="micL">${esc(L.speak)}</span></button>
            <label class="sr" for="vl">${esc(L.speakIn)}</label><select class="sel" id="vl">${Object.entries(LANGS).map(([k, x]) => `<option value="${k}" ${k === vlang ? 'selected' : ''}>${esc(x.native)}</option>`).join('')}</select>`}</div>
          <p class="tiny muted" style="margin-top:8px">${esc(SR ? L.voiceNote : L.noVoice)}</p>
          <div class="ai" id="ai" aria-live="polite"><div><div class="ai-in" id="aiIn"></div></div></div></div>
        <p class="err" id="e1" hidden></p>
        <div class="ci-foot"><button class="btn accent" type="button" id="n1">${esc(L.next)} ${I.arrow}</button></div></section>
      <section class="pane" id="pane2" hidden aria-labelledby="q2"><h1 class="q" id="q2">${esc(L.q2)}</h1><p class="q-h">${esc(L.q2h)}</p>
        <div class="bottle-step"><div id="bArt">${packArt(pr.shape, { name:'', code, level:d.level / 100 })}</div>
          <div><p class="level-read num"><span id="lv">${d.level}</span><small>%</small></p>
            <div class="lvl-wrap" style="--v:${d.level}%" id="lw"><div class="lvl-track"></div><span class="lvl-exp" style="left:calc(14px + (100% - 28px) * ${exp / 100})"></span><label class="sr" for="lvr">${esc(L.q2)}</label><input class="range" type="range" id="lvr" min="0" max="100" step="5" value="${d.level}" aria-valuetext="${d.level}%"></div>
            <p class="lvl-exp-l">${esc(L.expected)}: ~${exp}%</p></div></div>
        <p class="h3" style="margin-top:26px">${esc(L.missedQ)}</p><div class="seg" id="mseg" style="margin-top:10px">${L.missOpts.map(([t, v]) => `<button type="button" data-v="${v}" aria-pressed="${d.miss === v}">${esc(t)}</button>`).join('')}</div>
        <div id="nt"></div>
        <div class="ci-foot"><button class="btn ghost" type="button" id="b2">${I.back.replace('<svg', '<svg width="20" height="20"')}<span class="sr">${esc(L.back)}</span></button><button class="btn accent" type="button" id="n2">${esc(L.seeNext)} ${I.arrow}</button></div></section>
    </div>`;
  const stage = `${BLOB('wob')}${packArt(pr.shape, { name:p.short, code, level:d.level / 100 })}<p class="cap">${esc(L.nextEy(w))}</p>`;
  return { title:L.q1, html:view(flow, stage), bind() {
    let rec = null; const ta = $('#wt'), aiBox = $('#ai'), aiIn = $('#aiIn');
    const paintChips = () => $$('#chips .chip').forEach(c => { c.setAttribute('aria-pressed', d.sel.includes(c.dataset.r)); c.classList.toggle('heard', d.heard.includes(c.dataset.r)); });
    $$('#chips .chip').forEach(c => c.addEventListener('click', () => { const r = c.dataset.r;
      if (d.sel.includes(r)) d.sel = d.sel.filter(x => x !== r); else { if (d.sel.length >= 3) d.sel.shift(); d.sel.push(r); if (r === 'happy') d.sel = ['happy']; else d.sel = d.sel.filter(x => x !== 'happy'); }
      vibrate(); paintChips(); $('#e1').hidden = true; }));
    let tm; const think = () => { d.text = ta.value; clearTimeout(tm); tm = setTimeout(() => {
      const a = analyse(d.text, chips); d.ai = a;
      if (!a) { aiBox.classList.remove('open'); d.heard.forEach(r => { d.sel = d.sel.filter(x => x !== r || d.manual?.includes(r)); }); d.heard = []; paintChips(); return; }
      const auto = a.reasons.filter(([, v]) => v >= .55).map(([k]) => k).filter(k => chips.includes(k));
      d.sel = d.sel.filter(x => !d.heard.includes(x) || auto.includes(x)); d.heard = auto;
      auto.forEach(k => { if (!d.sel.includes(k) && d.sel.length < 3) d.sel.push(k); }); if (d.sel.includes('happy') && d.sel.length > 1) d.sel = d.sel.filter(x => x !== 'happy');
      paintChips();
      const lg = LANGS[a.lang], vs = $('#vl'); if (vs && !rec && a.langConf > .6 && vs.value !== a.lang) { vs.value = a.lang; ST.voice = a.lang; save(); }
      aiIn.innerHTML = `<p class="ai-head">${I.spark} ${ST.lang === 'hi' ? 'इसी फ़ोन पर समझा गया' : 'Understood on this phone'}</p>
        <div class="ai-row"><span>${esc(L.ai.lang)}</span><span><b>${esc(lg.native)}</b>${lg.native !== lg.name ? ` <span class="muted">· ${esc(lg.name)}</span>` : ''}${!a.script && a.lang !== 'en' ? ` <span class="muted">· ${esc(L.ai.roman)}</span>` : ''}</span></div>
        <div class="ai-row"><span>${esc(L.ai.reasons)}</span>${a.reasons.length ? `<div class="conf">${a.reasons.map(([k, v]) => `<div><b>${esc(RN(k))}</b><i style="--w:${Math.round(v * 100)}%"></i><em>${Math.round(v * 100)}%</em></div>`).join('')}</div>` : `<span class="muted">${esc(L.ai.none)}</span>`}</div>
        <div class="ai-row"><span>${esc(L.ai.mood)}</span><span class="mood"><i></i>${esc(L.moods[a.mood])}</span></div>`;
      aiBox.classList.add('open');
    }, 260); };
    ta.addEventListener('input', think); if (d.text) think();
    /* voice */
    const mic = $('#mic');
    if (mic) {
      const vl = $('#vl'); vl.addEventListener('change', () => { ST.voice = vl.value; save(); });
      mic.addEventListener('click', () => {
        if (!(window.SpeechRecognition || window.webkitSpeechRecognition)) { toast(L.noVoice); return; }
        if (rec) { rec.stop(); return; }
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition; rec = new SR(); rec.lang = LANGS[vl.value].sr; rec.interimResults = true; rec.continuous = false;
        const base = ta.value ? ta.value.trim() + ' ' : '';
        rec.onresult = e => { ta.value = base + [...e.results].map(r => r[0].transcript).join(' '); think(); };
        const reset = () => { rec = null; mic.classList.remove('on'); mic.setAttribute('aria-pressed', 'false'); $('#micL').textContent = L.speak; };
        rec.onerror = e => { const code = e && e.error, hi = ST.lang === 'hi'; let msg;
          if (code === 'not-allowed' || code === 'service-not-allowed') msg = hi ? 'माइक्रोफ़ोन बंद है। ब्राउज़र में अनुमति दें, या टाइप करें।' : 'Microphone is blocked. Allow it in your browser, or type your words. In a preview window, open the public link.';
          else if (code === 'network') msg = hi ? 'इस ब्राउज़र में voice सेवा उपलब्ध नहीं है। Chrome या Edge में बोलें, या टाइप करें।' : 'Voice needs the browser’s speech service. Brave blocks it by default, so use Chrome or Edge, or type your words.';
          else if (code === 'audio-capture') msg = hi ? 'माइक्रोफ़ोन नहीं मिला। डिवाइस जाँचें, या टाइप करें।' : 'No microphone was found. Check your device, or type your words.';
          else msg = hi ? 'कुछ सुनाई नहीं दिया। फिर से कोशिश करें या टाइप करें।' : 'I didn’t hear that. Try again, or type your words.';
          toast(msg); reset(); };
        rec.onend = reset;
        try { rec.start(); mic.classList.add('on'); mic.setAttribute('aria-pressed', 'true'); $('#micL').textContent = L.listening; vibrate(); } catch { rec = null; toast(L.noVoice); }
      });
    }
    /* steps */
    const toStep = (n, dir) => { d.step = n; const a = $('#pane1'), b = $('#pane2');
      a.hidden = n !== 1; b.hidden = n !== 2; const cur = n === 1 ? a : b; cur.classList.remove('in-r', 'in-l'); void cur.offsetWidth; cur.classList.add(dir > 0 ? 'in-r' : 'in-l');
      $('#pg2').classList.toggle('on', n === 2); $('#stepL').textContent = L.step(n, 2); window.scrollTo({ top:0, behavior:REDUCED ? 'auto' : 'smooth' }); cur.querySelector('h1').focus?.(); };
    $('#n1').addEventListener('click', () => { d.text = ta.value; d.ai = analyse(d.text, chips); if (!d.sel.length && !(d.ai && d.ai.known)) { const e = $('#e1'); e.textContent = L.needReason; e.hidden = false; return; } rec?.stop(); toStep(2, 1); });
    $('#b2').addEventListener('click', () => toStep(1, -1));
    const lvr = $('#lvr'), lw = $('#lw'), nt = $('#nt'), art = $('#bArt');
    const check = () => { const used = 1 - d.level / 100, expU = packFrac(pack); nt.innerHTML = '';
      if (d.mmOk) return;
      if (used - expU > .3) nt.innerHTML = `<div class="notice swap">${esc(L.moreUsed)}<div class="row"><button class="btn sm" type="button" id="cd">${esc(L.changeDate)}</button><button class="btn sm ghost" type="button" id="ok">${esc(L.fine)}</button></div></div>`;
      else if (expU - used > .3) nt.innerHTML = `<div class="notice swap">${esc(L.lessUsed)}<div class="row"><button class="btn sm" type="button" id="am">${esc(L.addMissed)}</button><button class="btn sm ghost" type="button" id="ok">${esc(L.fine)}</button></div></div>`;
      $('#cd')?.addEventListener('click', () => sheetDate(code)); $('#ok')?.addEventListener('click', () => { d.mmOk = true; check(); });
      $('#am')?.addEventListener('click', () => { pack.missed = (pack.missed || 0) + 4; save(); d.mmOk = true; toast(L.toastSaved); check(); }); };
    let lt; lvr.addEventListener('input', () => { d.level = +lvr.value; $('#lv').textContent = d.level; lw.style.setProperty('--v', d.level + '%'); lvr.setAttribute('aria-valuetext', d.level + '%'); setLevel(art, d.level / 100); setLevel($('.stage'), d.level / 100); clearTimeout(lt); lt = setTimeout(check, 350); });
    bindSeg($('#mseg'), x => { d.miss = +x.dataset.v; });
    $('#n2').addEventListener('click', () => submitCheck(code));
  }};
}
function submitCheck(code) {
  const pack = ST.packs[code], d = drafts[code], w = weekOf(pack), chips = CHIPS_FOR[pack.pk];
  const a = d.text ? analyse(d.text, chips) : null;
  let reasons = [...d.sel];
  if (a) { const order = a.reasons.map(([k]) => k); reasons.sort((x, y) => (order.indexOf(x) + 1 || 9) - (order.indexOf(y) + 1 || 9)); if (!reasons.length) reasons = order.filter(k => chips.includes(k) || k === 'site').slice(0, 3); }
  if (!reasons.length) reasons = ['early'];
  if (reasons.includes('reaction')) reasons = ['reaction'].concat(reasons.filter(r => r !== 'reaction'));
  const mood = a?.mood || MOOD_OF[reasons[0]], missed = d.miss ?? 0;
  if (d.miss != null && d.miss > 0) pack.missed = Math.max(pack.missed || 0, d.miss);
  const x = riskFeats(pack.pk, w, reasons[0], mood, missed, pack.ch);
  pack.checkins.push({ week:w, reasons, text:d.text || '', ai:a ? { lang:a.lang, script:a.script, reasons:a.reasons, mood:a.mood } : null, mood, risk:RISK.score(x), x, level:d.level, at:Date.now() });
  delete drafts[code]; save(); go(`#/p/${code}/next`);
}

/* ---------- 4. next step ---------- */
function vNext(code) {
  const L = T(), pack = ST.packs[code];
  if (!pack?.checkins?.length) { setTimeout(() => go('#/p/' + code)); return { html:'' }; }
  const ci = pack.checkins.at(-1), w = ci.week, pr = PRODUCTS[pack.pk], p = P(pack.pk), n = pr.weeks, main = ci.reasons[0];
  const v = L.v[main](p, w, n, pack.pk, code);
  const riskK = ci.risk < .35 ? 'low' : ci.risk < .6 ? 'mid' : 'high';
  const words = v.h.split(' ').map((x, i) => `<span class="w" style="animation-delay:${Math.min(i * 40, 320)}ms">${esc(x)}</span>`).join(' ');
  const href = h => h === 'cal-daily' ? calLink(p.short, vToday(pack), p.use.join(' '), 'RRULE:FREQ=DAILY;COUNT=84') : h;
  const act = ([icn, b, s, h]) => { const inner = `<span class="ic">${I[icn]}</span><span><b>${esc(b)}</b><span>${esc(s)}</span></span>`;
    if (!h) return `<div class="act">${inner}<span></span></div>`;
    if (h === 'report') return `<button class="act" type="button" data-report>${inner}${I.go}</button>`;
    if (h[0] === '#') return `<a class="act" href="${h}" data-jump="${h.slice(1)}">${inner}${I.go}</a>`;
    return `<a class="act" href="${esc(href(h))}" target="_blank" rel="noopener">${inner}${I.ext}</a>`; };
  const k = Math.max(1, packsLeft(pack)), dTot = k * pr.price, aTot = pr.alt ? k * pr.alt.price : 0, mx = Math.max(dTot, aTot);
  const packCard = main === 'reaction' ? '' : `<div class="card" id="pack"><h2 class="h2">${esc(L.packH)}</h2><p class="small ink2" style="margin-top:6px">${esc(L.packP(fmtDate(runOut(pack), true), k, n))}</p>
    <div class="compare"><div class="cmp best"><span>${esc(L.direct)}</span><span class="bar"><i data-w="${dTot / mx * 100}"></i></span><b>₹${dTot.toLocaleString('en-IN')}</b></div>
    ${pr.alt ? `<div class="cmp"><span>${esc(pr.alt.by)}</span><span class="bar"><i data-w="${aTot / mx * 100}"></i></span><b>₹${aTot.toLocaleString('en-IN')}</b></div>` : ''}</div>
    ${pr.alt && aTot > dTot ? `<p class="save-badge">${esc(L.save2((aTot - dTot).toLocaleString('en-IN')))}</p>` : ''}<p class="tiny muted" style="margin-top:6px">${esc(L.priceNote)}</p>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px"><a class="btn accent" style="flex:1" target="_blank" rel="noopener" href="${esc(pr.url)}">${esc(L.reorder)} ${I.arrow}</a>
      <a class="btn ghost" target="_blank" rel="noopener" href="${esc(calLink('Reorder ' + p.short, addDays(runOut(pack), -3), pr.url))}">${I.cal.replace('<svg', '<svg width="20" height="20"')}<span>${esc(L.remind)}</span></a></div></div>`;
  const notes = ST.notes.filter(x => x.pk === pack.pk).map(x => ({ ...x, mine:true })).concat(SAMPLE_REVIEWS.filter(r => r.pk === pack.pk).sort((a, b) => Math.abs(a.week - w) - Math.abs(b.week - w)).slice(0, 2));
  const stars = s => `<span class="stars-s" aria-label="${s}/5">${'★'.repeat(s)}<span class="off">${'★'.repeat(5 - s)}</span></span>`;
  const others = `<div class="card" id="others"><h2 class="h2">${esc(L.othersH(w))}</h2><p class="tiny muted" style="margin-top:4px">${esc(L.sampleRev)}</p>
    <div style="margin-top:8px">${notes.map(r => `<div class="rv"><div class="top"><span>${stars(r.stars)}</span><span>${r.mine ? esc(L.you) + ' · ' : ''}${esc(L.weekOf(r.week, n))}</span></div><p>${esc(r.t)}</p></div>`).join('')}</div>
    <form id="add" style="margin-top:14px;border-top:1px solid var(--line);padding-top:16px" novalidate><p class="h3">${esc(L.addH)}</p>
      <div class="star-in" role="radiogroup" aria-label="Stars" style="margin-top:6px">${[1, 2, 3, 4, 5].map(s => `<button type="button" role="radio" data-s="${s}" aria-label="${s}" aria-checked="${s === 3}" aria-pressed="${s <= 3}">★</button>`).join('')}</div>
      <label class="sr" for="nt2">${esc(L.addH)}</label><textarea class="textarea" id="nt2" maxlength="280" style="margin-top:8px;min-height:80px">${esc(ci.text)}</textarea>
      <button class="btn full" style="margin-top:10px">${esc(L.post)}</button></form></div>`;
  const top = RISK_FEATURES.map((f, j) => [f, RISK.W[j + 1] * (ci.x?.[j + 1] || 0)]).filter(([, c]) => c > 0).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const aiR = ci.ai?.reasons?.length ? ci.ai.reasons : ci.reasons.map(r => [r, 1]);
  const acc = { r:Math.round(REASON_ACC.acc * 100), rn:REASON_ACC.n, l:Math.round(LANG_ACC.lang * 100), ln:LANG_ACC.n };
  const why = `<details class="why"><summary>${I.spark} ${esc(L.whyH)} ${I.chev}</summary><div class="why-in">
      ${ci.ai ? `<div><span class="tiny muted">${esc(L.whyLang)}</span><br><b>${esc(LANGS[ci.ai.lang].native)}</b>${!ci.ai.script && ci.ai.lang !== 'en' ? ` <span class="muted small">· ${esc(L.ai.roman)}</span>` : ''}</div>` : ''}
      <div><span class="tiny muted">${esc(L.whyReason)}</span><div class="conf" style="margin-top:6px">${aiR.map(([k2, c]) => `<div><b>${esc(RN(k2))}</b><i style="--w:${Math.round(c * 100)}%"></i><em>${ci.ai ? Math.round(c * 100) + '%' : ''}</em></div>`).join('')}</div></div>
      <div><span class="tiny muted">${esc(L.whyMood)}</span><br><span class="mood"><i></i>${esc(L.moods[ci.mood] || '')}</span></div>
      <div><span class="tiny muted">${esc(L.whyRisk)}</span> · <b>${esc(L.riskLv[riskK])}</b> <span class="muted small num">${Math.round(ci.risk * 100)}%</span><div class="meter"><i data-w="${Math.round(ci.risk * 100)}"></i></div>
        ${top.length ? `<p class="small" style="margin-top:8px">${esc(L.whyTop)}:</p><ul class="small">${top.map(([f]) => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}</div>
      <div><span class="tiny muted">${esc(L.whyStep)}</span><br><b>${esc(v.a[0][1])}</b></div>
      <p class="tiny muted">${esc(L.whyNote(acc))}</p></div></details>`;
  const flow = `<p class="eyebrow">${esc(L.nextEy(w))} · ${esc(p.short)}</p>
    <section class="verdict ${v.tone || ''}" style="margin-top:12px"><p class="empathy">${esc(L.empathy[ci.mood] || '')}</p><h1>${words}</h1><p>${esc(v.p)}</p>
      <div class="acts">${v.a.map(act).join('')}</div></section>
    <div class="card"><p class="small muted" style="font-weight:600">${esc(L.heard)}</p><div class="heard-row">${ci.reasons.map(r => `<span class="tag ${REASONS[r].b === 'keep' ? 'good' : 'acc'}">${esc(RN(r))}</span>`).join('')}<button class="link" type="button" id="fix">${esc(L.notRight)}</button></div><div id="fixBox"></div>${why}</div>
    ${packCard}${others}
    <p class="back-row"><a class="btn ghost" href="#/p/${code}">${I.back.replace('<svg', '<svg width="20" height="20"')} ${esc(L.backPlan)}</a></p>`;
  const stage = `${BLOB('wob')}${packArt(pr.shape, { name:p.short, code, level:(ci.level ?? 50) / 100, float:true })}<p class="cap">${esc(L.nextEy(w))}</p>`;
  return { title:L.nextEy(w), html:view(flow, stage), bind() {
    requestAnimationFrame(() => requestAnimationFrame(() => $$('[data-w]').forEach(i => { i.style.width = i.dataset.w + '%'; })));
    $('.why').addEventListener('toggle', () => $$('.why [data-w]').forEach(i => { i.style.width = '0'; requestAnimationFrame(() => { i.style.width = i.dataset.w + '%'; }); }));
    $$('[data-jump]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); const t = $('#' + a.dataset.jump); t?.scrollIntoView({ behavior:REDUCED ? 'auto' : 'smooth', block:'start' }); if (a.dataset.jump === 'add') setTimeout(() => $('#nt2')?.focus({ preventScroll:true }), 400); }));
    $$('[data-report]').forEach(b => b.addEventListener('click', () => { b.querySelector('.ic').innerHTML = I.check; b.querySelector('b').textContent = L.reported; b.disabled = true; toast(L.reported); }));
    $('#fix').addEventListener('click', () => { const box = $('#fixBox'); if (box.innerHTML) { box.innerHTML = ''; return; }
      box.innerHTML = `<div class="swap" style="margin-top:12px"><p class="small" style="font-weight:600">${esc(L.fixIt)}</p><div class="chips" style="margin-top:8px">${CHIPS_FOR[pack.pk].map(r => `<button class="chip" type="button" data-fx="${r}">${esc(RN(r))}</button>`).join('')}</div></div>`;
      $$('[data-fx]').forEach(x => x.addEventListener('click', () => { const r = x.dataset.fx;
        if (ci.text) { ST.learned = (ST.learned || []).concat({ t:ci.text, r }).slice(-100); trainReasonModel(ST.learned); }
        ci.reasons = [r].concat(ci.reasons.filter(y => y !== r && r !== 'happy' && y !== 'happy')); ci.x = riskFeats(pack.pk, ci.week, r, ci.mood, pack.missed, pack.ch); ci.risk = RISK.score(ci.x);
        save(); toast(L.learned(RN(r))); route({ instant:true }); })); });
    let st = 3; const f = $('#add');
    $$('[data-s]', f).forEach(x => x.addEventListener('click', () => { st = +x.dataset.s; vibrate(); $$('[data-s]', f).forEach(y => { y.setAttribute('aria-pressed', +y.dataset.s <= st); y.setAttribute('aria-checked', +y.dataset.s === st); }); }));
    f.addEventListener('submit', e => { e.preventDefault(); const t = $('#nt2').value.trim(); if (t.length < 3) { $('#nt2').focus(); return; }
      ST.notes.unshift({ pk:pack.pk, stars:st, week:w, t:t.slice(0, 280), at:Date.now() }); save(); toast(L.posted); route({ instant:true, keepScroll:true }); });
  }};
}

function v404() { const L = T(); return { title:L.notFound, html:view(`<section class="home"><p class="eyebrow">404</p><h1 class="display" style="font-size:clamp(44px,7vw,72px);margin-top:12px">${esc(L.notFound)}</h1><p class="lede" style="margin-top:14px">${esc(L.notFoundP)}</p><p style="margin-top:24px"><a class="btn" href="#/">${esc(L.home)} ${I.arrow}</a></p></section>`,
  `${BLOB('wob')}${packArt('roller', { name:'', code:'404', level:0 })}<p class="cap">${esc(L.notFoundP)}</p>`) }; }

/* ---------- boot ---------- */
function applyLang() {
  const L = T(); document.documentElement.lang = ST.lang;
  const names = { en:'English', hi:'हिंदी', ta:'தமிழ்', ml:'മലയാളം', kn:'ಕನ್ನಡ', te:'తెలుగు' };
  const cur = $('#langToggle'); cur.textContent = names[ST.lang] || 'English'; cur.setAttribute('aria-label', L.langLabel);
  $$('#langMenu [data-lang]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.lang === ST.lang))); $('#foot').textContent = L.foot;
}
const setLangMenu = open => { $('#langMenu').hidden = !open; $('#langToggle').setAttribute('aria-expanded', String(open)); };
$('#langToggle').addEventListener('click', e => { e.stopPropagation(); setLangMenu($('#langMenu').hidden); });
$$('#langMenu [data-lang]').forEach(b => b.addEventListener('click', () => { ST.lang = b.dataset.lang; save(); setLangMenu(false); applyLang(); route({ keepScroll:true }); }));
document.addEventListener('click', e => { if (!e.target.closest('.lang-wrap')) setLangMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setLangMenu(false); });
document.addEventListener('click', e => { const hl = e.target.closest('a[href^="#/"]'); if (hl) { e.preventDefault(); go(hl.getAttribute('href')); return; } if (e.target.closest('[data-close]') || e.target.id === 'scrim') closeSheet(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#scrim').hidden) closeSheet(); });
addEventListener('scroll', () => $('.bar').classList.toggle('scrolled', scrollY > 4), { passive:true });
const netToast = on => {
  toast(ST.lang === 'hi' ? (on ? 'आप फिर से ऑनलाइन हैं।' : 'आप ऑफ़लाइन हैं। आपका प्लान चलता रहेगा, बोलकर बताने के लिए इंटरनेट चाहिए।') : (on ? 'You’re back online.' : 'You’re offline. Your plan still works; speaking needs a connection.')); $('#toast').classList.toggle('warn', !on); };
addEventListener('offline', () => netToast(false)); addEventListener('online', () => netToast(true));
addEventListener('hashchange', () => { let h = ''; try { h = location.hash; } catch {} if (h !== HASH) { HASH = h; route(); } });
applyLang(); route({ instant:true });
if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => {});
