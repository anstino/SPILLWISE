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
/* Original pack drawings, riso style: navy line, one flat fill per pack, halftone shading. No logos, no photos. */
const RAIL_SHAPE = { gum:'jar', roll:'roll', lot:'pump', wash:'tall', serum:'dropper', shampoo:'flip' };
const RAIL_FILL = ['#FF4FA3', '#FFFDF8', '#1B2A6B'];
let RAIL_UID = 0;

function railArt(p, idx = 0) {
  const id = 'rg' + (++RAIL_UID), ink = '#1B2A6B';
  const fill = RAIL_FILL[idx % 3], dark = fill === ink, cap = dark ? '#FF4FA3' : ink, dot = dark ? '#FF4FA3' : ink;
  const shape = RAIL_SHAPE[p.k] || 'roll';
  const defs = `<defs><pattern id="${id}h" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.3" fill="${dot}" opacity="${dark ? .55 : .35}"/></pattern></defs>`;
  const B = {
    jar:     [`<rect x="34" y="62" width="112" height="140" rx="14"/>`, `<rect x="34" y="62" width="112" height="34" rx="10"/>`, `<rect x="112" y="100" width="30" height="98" rx="8"/>`],
    roll:    [`<rect x="60" y="92" width="60" height="112" rx="26"/>`, `<rect x="74" y="44" width="32" height="52" rx="10"/>`, `<rect x="98" y="104" width="18" height="96" rx="9"/>`],
    pump:    [`<rect x="52" y="94" width="76" height="110" rx="18"/>`, `<path d="M84 94V54h12v40zM68 40h44v16H68z"/>`, `<rect x="104" y="102" width="20" height="96" rx="9"/>`],
    tall:    [`<rect x="52" y="56" width="76" height="150" rx="22"/>`, `<rect x="66" y="36" width="48" height="24" rx="8"/>`, `<rect x="104" y="64" width="20" height="136" rx="10"/>`],
    dropper: [`<rect x="62" y="96" width="56" height="110" rx="14"/>`, `<path d="M78 98V60a12 12 0 0 1 24 0v38z"/>`, `<rect x="98" y="104" width="16" height="96" rx="8"/>`],
    flip:    [`<rect x="56" y="70" width="68" height="136" rx="20"/>`, `<rect x="72" y="44" width="36" height="30" rx="8"/>`, `<rect x="102" y="80" width="18" height="120" rx="9"/>`]
  }[shape];
  const t = RAIL_TYPE[p.c] || 'Skin care', two = t.length > 10 && t.includes(' ');
  const tl = two ? [t.split(' ')[0], t.split(' ').slice(1).join(' ')] : [t];
  const ly = two ? 128 : 140, lh = two ? 44 : 30;
  const label = `<rect x="44" y="${ly}" width="92" height="${lh}" rx="6" fill="#FFFDF8" stroke="${ink}" stroke-width="2"/>` + tl.map((s, k) => `<text x="90" y="${two ? ly + 18 + k * 15 : ly + 20}" text-anchor="middle" font-family="DM Mono,monospace" font-size="11" font-weight="500" fill="${ink}">${esc(s)}</text>`).join('');
  return `<svg viewBox="0 0 180 230" aria-hidden="true" focusable="false" class="rail-art">${defs}
    <ellipse cx="96" cy="212" rx="56" ry="7" fill="${ink}" opacity=".9"/>
    <g fill="${fill}" stroke="${ink}" stroke-width="3" stroke-linejoin="round">${B[0]}</g>
    <g fill="url(#${id}h)">${B[2]}</g>
    <g fill="${cap}" stroke="${ink}" stroke-width="3" stroke-linejoin="round">${B[1]}</g>
    ${label}</svg>`;
}

function railHTML() {
  const cards = RAIL.map((p, i) => `<li class="rail-card" data-i="${i}" data-rcode="${p.c}" role="button" tabindex="-1" aria-label="${esc(p.n)}, try code ${p.c}">${railArt(p, i)}</li>`).join('');
  return `<section class="rail" aria-label="Be Bodywise range"><div class="rail-panel" aria-hidden="true"></div>
    <h2 class="h2 rail-h">${esc((S[ST.lang] || S.en).pickSample || S.en.pickSample)}</h2>
    <p class="eyebrow">Drag the shelf · tap the one in front</p>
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
