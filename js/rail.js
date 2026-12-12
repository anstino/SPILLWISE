/* Product ring: an infinite 3D coverflow. Centre product is front and largest; neighbours recede left and right.
   No buttons. Drag, trackpad / wheel scroll, touch swipe and arrow keys move it; it settles on the nearest product.
   Original pack art only (no Be Bodywise logo or photos). Names and prices are from the public shop listing. */
const RAIL = [
  { n:'Biotin Hair Gummies', s:'30 pcs', p:499, c:'BW26J1187', k:'gum' },
  { n:'Advanced Hair Growth Serum', s:'25 ml roll-on', p:569, c:'BW26K0412', k:'roll' },
  { n:'20% Urea Foot Roll-On', s:'75 ml', p:519, c:'BW26L0208', k:'roll' },
  { n:'10% Urea Body Lotion', s:'300 ml', p:499, c:'BW26L0315', k:'lot' },
  { n:'1% Salicylic Ceramide Body Wash', s:'250 ml', p:549, c:'BW26K0930', k:'wash' },
  { n:'5% AHA BHA Exfoliating Body Wash', s:'700 ml', p:649, c:'BW26L0422', k:'wash' },
  { n:'6% AHA BHA Underarm Roll-On', s:'75 ml', p:499, c:'BW26L0519', k:'roll' },
  { n:'De-Tan SPF 50+ Sunscreen Lotion', s:'175 ml', p:549, c:'BW26L0633', k:'lot' },
  { n:'Frizz Control Hair Serum', s:'100 ml', p:569, c:'BW26L0740', k:'serum' },
  { n:'1% ZPTO Anti-Dandruff Shampoo', s:'200 ml', p:499, c:'BW26L0851', k:'shampoo' },
  { n:'Anti-Stretch Mark Roll-On', s:'50 ml', p:599, c:'BW26L0966', k:'roll' },
  { n:'Sun Care Duo, Face and Body', s:'Kit of 2', p:949, c:'BW26M0104', k:'lot' }
];
const RAIL_TONE = { gum:['#F4C95A','#B9691F'], roll:['#F7E7C4','#C8903A'], lot:['#FBF3E0','#B98A4E'], wash:['#E9B872','#7A4A22'], serum:['#F3D28B','#A8552A'], shampoo:['#F6DFA6','#6B4426'] };

/* What each bottle says on its label, so the pack reads at a glance. */
const RAIL_TYPE = { BW26J1187:'Gummies', BW26K0412:'Hair serum', BW26L0208:'Foot roll-on', BW26L0315:'Body lotion', BW26K0930:'Body wash', BW26L0422:'Body wash', BW26L0519:'Underarm roll-on', BW26L0633:'SPF lotion', BW26L0740:'Frizz serum', BW26L0851:'Shampoo', BW26L0966:'Stretch roll-on', BW26M0104:'Sun care' };
/* Original pack drawings: each product has its own warm pigment, cap, body and label, with a bled edge and a highlight. */
const RAIL_PIGMENT = ['#E9B42F','#C97A2B','#8A4B12','#F2C14E','#A8552A','#6B3E1F','#D9962B','#F0C36A','#B5652A','#E3B66B','#9C5A2A','#7A6A2A'];
const RAIL_SHAPE = { gum:'jar', roll:'roll', lot:'pump', wash:'tall', serum:'dropper', shampoo:'flip' };
let RAIL_UID = 0;

function railArt(p, idx = 0) {
  const id = 'rg' + (++RAIL_UID);
  const base = RAIL_PIGMENT[idx % RAIL_PIGMENT.length];
  const shape = RAIL_SHAPE[p.k] || 'roll';
  const ink = '#2A1A0E';
  const defs = `<defs>
    <linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="#FFF6DC" stop-opacity=".9"/><stop offset=".22" stop-color="${base}"/><stop offset=".78" stop-color="${base}"/><stop offset="1" stop-color="#2A1A0E" stop-opacity=".78"/></linearGradient>
    <linearGradient id="${id}c" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3B2415"/><stop offset="1" stop-color="#1F130A"/></linearGradient>
    <filter id="${id}f" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="${(idx % 9) + 2}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4"/></filter>
  </defs>`;
  const body = {
    jar:     `<rect x="34" y="62" width="112" height="132" rx="12" fill="url(#${id})"/><rect x="34" y="62" width="112" height="34" rx="10" fill="url(#${id}c)"/><path d="M48 104 h84" stroke="#FFF6DC" stroke-opacity=".5" stroke-width="2"/>`,
    roll:    `<rect x="62" y="96" width="56" height="104" rx="26" fill="url(#${id})"/><rect x="62" y="96" width="56" height="34" rx="16" fill="url(#${id}c)"/><rect x="76" y="50" width="28" height="48" rx="8" fill="url(#${id}c)"/><ellipse cx="90" cy="60" rx="9" ry="3" fill="#FFF6DC" opacity=".5"/>`,
    pump:    `<rect x="54" y="96" width="72" height="104" rx="18" fill="url(#${id})"/><rect x="54" y="96" width="72" height="26" rx="12" fill="url(#${id}c)"/><rect x="84" y="50" width="12" height="46" fill="url(#${id}c)"/><rect x="70" y="40" width="40" height="18" rx="6" fill="url(#${id}c)"/><rect x="62" y="104" width="6" height="80" rx="3" fill="#FFF6DC" opacity=".35"/>`,
    tall:    `<rect x="52" y="54" width="76" height="166" rx="22" fill="url(#${id})"/><rect x="52" y="54" width="76" height="40" rx="18" fill="url(#${id}c)"/><rect x="66" y="110" width="8" height="90" rx="4" fill="#FFF6DC" opacity=".4"/>`,
    dropper: `<rect x="64" y="92" width="52" height="114" rx="14" fill="url(#${id})"/><rect x="64" y="92" width="52" height="28" rx="10" fill="url(#${id}c)"/><rect x="78" y="46" width="24" height="50" rx="10" fill="url(#${id}c)"/><circle cx="90" cy="46" r="8" fill="url(#${id}c)"/>`,
    flip:    `<rect x="56" y="70" width="68" height="142" rx="20" fill="url(#${id})"/><rect x="56" y="70" width="68" height="30" rx="14" fill="url(#${id}c)"/><rect x="80" y="44" width="20" height="30" rx="6" fill="url(#${id}c)"/><path d="M66 128 v70" stroke="#FFF6DC" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>`
  }[shape];
  const veins = `<g fill="none" stroke="#FFF6DC" stroke-opacity=".38" stroke-width="1"><path d="M90 110 C76 136 76 170 90 200"/><path d="M90 128 q-12 6 -18 18 M90 146 q-14 6 -20 18 M90 128 q12 6 18 18 M90 146 q14 6 20 18"/></g>`;
  const mono = p.n.replace(/[^A-Za-z ]/g, ' ').split(' ').filter(w => w.length > 2 && !/^(ml|pcs|kit|of|and|for|with|roll|face|body|hair)$/i.test(w)).slice(0, 2).map(w => w[0].toUpperCase()).join('') || 'BW';
  const t = RAIL_TYPE[p.c] || 'Skin care', two = t.length > 10 && t.includes(' ');
  const tl = two ? [t.split(' ')[0], t.split(' ').slice(1).join(' ')] : [t];
  const label = `<rect x="46" y="${two ? 136 : 150}" width="88" height="${two ? 42 : 28}" rx="9" fill="#FBF3E0" opacity=".94"/>` + tl.map((s, k) => `<text x="90" y="${two ? 152 + k * 14 : 168}" text-anchor="middle" font-family="DM Mono,monospace" font-size="${two ? 10 : 10.5}" font-weight="600" fill="${ink}">${esc(s)}</text>`).join('');
  const sun = `<circle cx="132" cy="66" r="7" fill="#FBE38A" opacity=".9"/>`;
  return `<svg viewBox="0 0 180 230" aria-hidden="true" focusable="false" class="rail-art">${defs}<g filter="url(#${id}f)">${body}${veins}</g>${label}${sun}<ellipse cx="90" cy="214" rx="58" ry="7" fill="#2A1A0E" opacity=".24"/></svg>`;
}

function railHTML() {
  const cards = RAIL.map((p, i) => `<li class="rail-card" data-i="${i}" data-rcode="${p.c}" role="button" tabindex="-1" aria-label="${esc(p.n)}, try code ${p.c}">${railArt(p, i)}</li>`).join('');
  return `<section class="rail" aria-label="Be Bodywise range"><div class="rail-panel" aria-hidden="true"></div>
    <h2 class="h2 rail-h">${esc((S[ST.lang] || S.en).pickSample || S.en.pickSample)}</h2>
    <p class="eyebrow">Also on the shelf</p>
    <ul class="rail-ring" tabindex="0" aria-label="Products. Scroll sideways, drag, or use the left and right arrow keys.">${cards}</ul>
    <p class="rail-name" aria-live="polite"></p></section>`;
}

function bindRail(root) {
  const ring = root.querySelector('.rail-ring'); if (!ring) return;
  const cards = [...ring.querySelectorAll('.rail-card')], N = cards.length, name = root.querySelector('.rail-name');
  let pos = 0, target = 0, raf = 0, drag = null, lastCentre = -1;
  const wrap = x => ((x % N) + N) % N;
  const sep = () => Math.min(ring.clientWidth * 0.36, 300);
  function paint() {
    const S = sep();
    cards.forEach((c, i) => {
      let r = wrap(i - pos); if (r > N / 2) r -= N;              // -N/2 .. N/2
      const a = Math.abs(r), k = Math.max(0, 1 - a);             // 1 at centre, 0 at ±1
      const scale = 0.7 + 0.6 * k, x = r * S * 0.92, rot = -r * 26, z = k * 90 - (a > 1 ? 40 : 0);
      const op = a >= 1.6 ? 0 : a > 1 ? (1.6 - a) / 0.6 * 0.5 : 0.5 + 0.5 * k;
      c.style.transform = `translate3d(${x.toFixed(1)}px,0,${z.toFixed(1)}px) rotateY(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      c.style.opacity = op.toFixed(3);
      c.style.zIndex = String(Math.round(100 - a * 10));
      c.style.filter = `drop-shadow(0 ${Math.round(6 + k * 22)}px ${Math.round(6 + k * 16)}px rgba(52,60,57,${(0.12 + k * 0.24).toFixed(2)}))`;
    });
    const centre = wrap(Math.round(pos));
    if (centre !== lastCentre && name) { lastCentre = centre; name.innerHTML = `${esc(RAIL[centre].n)} · ${RAIL[centre].s} · ₹${RAIL[centre].p}<br><b class="rail-code">${RAIL[centre].c}</b>`; }
  }
  function settle() {
    cancelAnimationFrame(raf);
    const tick = () => {
      const d = target - pos;
      if (Math.abs(d) < 0.0005) { pos = target; paint(); return; }
      pos += d * 0.14; paint(); raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }
  const nudge = d => { target = Math.round(target) + d; settle(); };
  // drag: pointer and touch (pan-y lets the page scroll vertically)
  ring.addEventListener('pointerdown', e => { drag = { x: e.clientX, p: pos, moved: false }; cancelAnimationFrame(raf); });
  ring.addEventListener('pointermove', e => {
    if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 6) drag.moved = true;
    pos = drag.p - dx / sep() * 1.1; target = pos; paint();
  });
  const end = () => { if (!drag) return; drag = null; target = Math.round(pos); settle(); };
  ring.addEventListener('pointerup', end); ring.addEventListener('pointercancel', end); ring.addEventListener('pointerleave', end);
  // trackpad and mouse wheel: horizontal and vertical wheel both move the ring
  let wheelT = 0;
  ring.addEventListener('wheel', e => {
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(d) < 2) return; e.preventDefault();
    pos += d / 140; target = pos; paint();
    clearTimeout(wheelT); wheelT = setTimeout(() => { target = Math.round(pos); settle(); }, 120);
  }, { passive: false });
  ring.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); nudge(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); nudge(-1); } });
  // tap a side product to bring it forward
  cards.forEach((c, i) => c.addEventListener('click', () => { if (drag && drag.moved) return; let r = wrap(i - Math.round(pos)); if (r > N / 2) r -= N; if (r) { target = Math.round(pos) + r; settle(); return; } go('#/p/' + RAIL[i].c); }));
  window.addEventListener('resize', paint);
  paint();
}
