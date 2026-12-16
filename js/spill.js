/* spillwise · the story layer: home sections, the gap chart, the back of the pack,
   the spill ticket (what the brand receives), the batch radar and the one-tap demo.
   Uses helpers from app.js (esc, I, packArt, go, route, ST, save ...) at call time. */
'use strict';

const X = {
  en: {
    kicker: 'The week-5 problem',
    h: [['Results show at ', 'week 12', '.'], ['The pack runs out at ', 'week 5', '.']],
    p: 'That’s where people quietly stop, mostly people who bought on <b>Nykaa, Amazon or Myntra</b>, and the brand never hears why. <b>spillwise</b> turns the batch number already printed on every pack into a 15-second check-in, in your own language, that reaches the people who make it.',
    demo: 'Watch it work', demoT: '30 sec', have: 'I have a pack',
    note: 'A working prototype. Sample packs and numbers are labelled.',
    gap: { pack:'YOUR PACK', res:'RESULTS SHOW', next:'WHAT HAPPENS', gapL:'THE GAP', empty:'empty', with:'with spillwise → week 12', without:'stops · no reason heard', ci:'15-sec check-in', wk:'WK',
      cap:'Pack length is the roll-on’s (about 5 weeks). The 12 weeks come from the pack itself: “3 months to see results”.' },
    tryH: 'Got a pack? Type its batch number.', tryP: 'It’s on the back, next to MRP and expiry. No app, no login, wherever you bought it.',
    howH: 'Three steps. The pack is the login.',
    how: [
      ['01', 'The batch number is the key', 'Every pack already carries one. It opens a week-by-week plan for that exact pack. No account, no app, no marketplace in the way.'],
      ['02', 'Say it your way', 'Tap, type or speak in English, Hindi, Tamil, Malayalam, Kannada or Telugu. The meaning is worked out on the phone itself.'],
      ['03', 'The brand finally hears it', 'Each note lands as a ticket tagged to batch, week and where it was bought. One bad batch shows up in days, not in star ratings.']
    ],
    oneEy: 'What it costs the brand', oneH: 'One printed line on the pack.', oneP: 'The batch lookup already exists on the brand’s Honest Reports page. spillwise only asks for one more line beside the batch number.',
    one: ['No QR code, no new app, no login.', 'Works for every marketplace buyer the brand can’t see today.', 'Turns week 5 from a silent exit into a conversation.'],
    packLine: 'How’s it going? Spill it at spillwise',
    resume: (d, n) => d <= 0 ? 'Your pack runs out today' : `${d} day${d === 1 ? '' : 's'} left in your pack`,
    resumeS: (w, n) => `Week ${w} of ${n} · check in`,
    left: 'days left', leftP: (w, n) => `in this pack. You’re at week ${w}; results come at week ${n}.`, leftS: (d, k, n) => `Runs out ${d} · ${k} more pack${k === 1 ? '' : 's'} to week ${n}`,
    tk: { cap:'What the brand team receives', live:'live', to:'TO: product, care and quality teams', batch:'Batch', bought:'Bought on', week:'Week', left:'Pack left', said:'Said', heard:'Heard', tone:'Tone', risk:'Stop chance', route:'Routed to', sent:'SENT', wait:'waiting…', radar:'Batch radar', sample:'sample numbers', notes:'notes this week', alert:(r, x, c) => `“${r}” notes are ${x}× the usual on batch ${c}. Flagged to quality.`, alertS:(c) => `Several buyers of batch ${c} are at the week-5 dip. Care team sends week-5 notes.`, alertO:(c) => `Delivery notes cluster on batch ${c}. Ops checks the seller.`, sampleN:'Radar counts are sample numbers for the demo. In production they come from real check-ins.' },
    route: { save:'Care team · help her finish 12 weeks', fixp:'Product team · batch watch', fixo:'Operations · delivery and site', keep:'Marketing · happy at this week', reaction:'Doctor team · free consult, today' },
    steps: [
      'A customer who bought on Nykaa types the batch number from her pack. No app, no login.',
      'Week 5 of 12. Her pack runs out in 4 days. This is exactly where people quietly stop.',
      'She checks in by speaking Malayalam: “The smell is too strong, no change yet.”',
      'Understood on the phone itself: Malayalam, smell, unsure tone.',
      'She drags the bottle to show what’s left. It cross-checks missed days.',
      'She gets one honest next step. The team gets this ticket, tagged to her batch.'
    ],
    end: 'That’s spillwise. The batch number is the key, and the customer’s voice finally reaches the brand.',
    demoL: 'Demo', stop: 'Stop', replay: 'Replay', own: 'Try it yourself'
  },
  hi: {
    kicker: 'हफ़्ता-5 की समस्या',
    h: [['असर दिखता है ', 'हफ़्ता 12 में', '।'], ['पैक खत्म होता है ', 'हफ़्ता 5 में', '।']],
    p: 'यहीं लोग चुपचाप छोड़ देते हैं, ज़्यादातर वे जो <b>Nykaa, Amazon या Myntra</b> से खरीदते हैं, और ब्रांड को कभी पता नहीं चलता क्यों। <b>spillwise</b> पैक पर छपे बैच नंबर को 15 सेकंड के चेक-इन में बदलता है, आपकी भाषा में, जो बनाने वालों तक पहुँचता है।',
    demo: 'देखें कैसे चलता है', demoT: '30 सेकंड', have: 'मेरे पास पैक है',
    note: 'काम करता प्रोटोटाइप। सैंपल पैक और नंबर चिह्नित हैं।',
    tryH: 'पैक है? उसका बैच नंबर लिखें।', tryP: 'पीछे, MRP और एक्सपायरी के पास। कोई ऐप नहीं, कोई लॉगिन नहीं, कहीं से भी खरीदा हो।',
    howH: 'तीन कदम। पैक ही लॉगिन है।',
    resume: (d) => d <= 0 ? 'आपका पैक आज खत्म' : `आपके पैक में ${d} दिन बाकी`,
    resumeS: (w, n) => `हफ़्ता ${w} / ${n} · चेक-इन करें`,
    left: 'दिन बाकी', leftP: (w, n) => `इस पैक में। आप हफ़्ता ${w} पर हैं; असर हफ़्ता ${n} तक।`, leftS: (d, k, n) => `${d} को खत्म · हफ़्ता ${n} तक ${k} और पैक`,
    steps: [
      'Nykaa से खरीदने वाली ग्राहक पैक का बैच नंबर लिखती है। कोई ऐप नहीं, कोई लॉगिन नहीं।',
      'हफ़्ता 5 / 12। पैक 4 दिन में खत्म। ठीक यहीं लोग चुपचाप छोड़ते हैं।',
      'वह मलयालम में बोलकर बताती है: “गंध बहुत तेज़ है, अभी कोई फ़र्क नहीं।”',
      'फ़ोन पर ही समझा गया: मलयालम, गंध, उलझन भरा लहजा।',
      'वह बोतल खींचकर बताती है कितना बचा है।',
      'उसे एक सच्चा अगला कदम मिलता है। टीम को उसके बैच से जुड़ा यह टिकट मिलता है।'
    ],
    end: 'यही है spillwise। बैच नंबर चाबी है, और ग्राहक की आवाज़ आखिरकार ब्रांड तक पहुँचती है।',
    demoL: 'डेमो', stop: 'रोकें', replay: 'फिर से', own: 'खुद आज़माएं'
  }
};
const XL = () => { const b = X.en, o = X[ST.lang] || {}; const r = { ...b, ...o }; r.gap = { ...b.gap, ...(o.gap || {}) }; r.tk = { ...b.tk, ...(o.tk || {}) }; r.route = { ...b.route, ...(o.route || {}) }; return r; };

/* ---------- the gap chart: pack runs out at week 5, results at week 12 ---------- */
function gapChart() {
  const g = XL().gap, x = w => 40 + (w - 1) * 42, ink = '#1B2A6B', pink = '#FF4FA3', pinkInk = '#C8136E';
  const lvl = [58, 46, 34, 22, 9];
  const packBars = lvl.map((h, i) => `<rect class="drain" style="animation-delay:${200 + i * 110}ms" x="${x(i + 1) - 13}" y="${96 - h}" width="26" height="${h}" rx="3" fill="${i === 4 ? pink : ink}" stroke="${ink}" stroke-width="2"/>`).join('')
    + [6, 7, 8, 9, 10, 11, 12].map(w => `<rect x="${x(w) - 13}" y="88" width="26" height="8" rx="3" fill="none" stroke="${ink}" stroke-opacity=".3" stroke-width="1.5" stroke-dasharray="3 3"/>`).join('');
  const dots = Array.from({ length: 12 }, (_, i) => { const w = i + 1, r = w < 8 ? 2.2 : 4 + (w - 8) * 3.2;
    return `<circle class="${w >= 8 ? 'pop' : ''}" style="animation-delay:${900 + (w - 8) * 120}ms" cx="${x(w)}" cy="150" r="${r}" fill="${w >= 8 ? pink : ink}" ${w >= 8 ? `stroke="${ink}" stroke-width="2"` : 'opacity=".35"'}/>`; }).join('');
  const ticks = Array.from({ length: 12 }, (_, i) => { const w = i + 1, hot = w === 5, end = w === 12;
    return `<text x="${x(w)}" y="332" text-anchor="middle" class="t-mono" font-size="${hot || end ? 15 : 13}" font-weight="${hot || end ? 700 : 400}" fill="${hot ? pinkInk : ink}" ${hot || end ? '' : 'opacity=".6"'}>${w}</text>`; }).join('');
  const lab = (y, t) => `<text x="0" y="${y}" class="t-mono" font-size="12.5" letter-spacing="1.2" fill="${ink}" opacity=".75">${esc(t)}</text>`;
  return `<figure class="gap" aria-label="Chart: the pack runs out around week 5, results show from week 8 to 12. Without a check-in people stop at week 5; with spillwise they reach week 12.">
  <svg viewBox="-4 -6 548 350" role="img" aria-hidden="true">
    <defs><pattern id="gapHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#FFD9EB"/><line x1="0" y1="0" x2="0" y2="8" stroke="${pink}" stroke-width="3" opacity=".55"/></pattern>
      <marker id="gapArr" viewBox="0 0 10 10" refX="5" refY="5" markerUnits="userSpaceOnUse" markerWidth="18" markerHeight="18" orient="auto"><path d="M0 0L10 5 0 10z" fill="${pink}" stroke="${ink}" stroke-width="1"/></marker></defs>
    <rect x="${x(4) - 21}" y="0" width="${x(6) - x(4) + 42}" height="312" rx="10" fill="url(#gapHatch)" stroke="${ink}" stroke-width="2" stroke-dasharray="6 5"/>
    <rect x="${x(5) - 34}" y="-6" width="68" height="20" rx="10" fill="${ink}"/><text x="${x(5)}" y="8" text-anchor="middle" class="t-mono" font-size="10.5" letter-spacing="1.2" fill="#FFFDF8">${esc(g.gapL)}</text>
    ${lab(14, g.pack)}${packBars}
    <text x="${x(6) - 8}" y="76" class="t-sans" font-size="15" font-weight="800" fill="${pinkInk}">${esc(g.empty)} ↓</text>
    ${lab(122, g.res)}${dots}
    ${lab(190, g.next)}
    <path class="draw" style="--len:100" pathLength="100" d="M${x(1)} 258 H${x(5)} C ${x(5) + 26} 258, ${x(5) + 30} 300, ${x(6) + 14} 300" fill="none" stroke="${ink}" stroke-width="3" stroke-dasharray="6 6" opacity=".75"/>
    <circle cx="${x(6) + 14}" cy="300" r="5" fill="${ink}" class="pop" style="animation-delay:1.3s"/>
    <text x="${x(6) + 26}" y="304" class="t-mono pop" style="animation-delay:1.4s" font-size="12" fill="${ink}">${esc(g.without)}</text>
    <path class="draw d2" style="--len:100" pathLength="100" d="M${x(1)} 230 H${x(12) - 4}" fill="none" stroke="${pink}" stroke-width="7" stroke-linecap="round" marker-end="url(#gapArr)"/>
        <g class="pop" style="animation-delay:1.7s"><rect x="${x(5) - 64}" y="190" width="128" height="26" rx="13" fill="#FFFDF8" stroke="${ink}" stroke-width="2"/><path d="M${x(5) - 6} 215 l6 9 6-9" fill="#FFFDF8" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/><path d="M${x(5) - 7} 214.5 h14" stroke="#FFFDF8" stroke-width="3"/>
      <text x="${x(5)}" y="207" text-anchor="middle" class="t-mono" font-size="12" font-weight="500" fill="${ink}">${esc(g.ci)}</text></g>
    <text x="${x(12)}" y="212" text-anchor="end" class="t-sans pop" style="animation-delay:2.2s" font-size="15" font-weight="800" fill="${ink}">${esc(g.with)}</text>
    <text x="0" y="332" class="t-mono" font-size="10.5" letter-spacing="1.2" fill="${ink}" opacity=".7">${esc(g.wk)}</text>${ticks}
  </svg><figcaption>${esc(g.cap)}</figcaption></figure>`;
}

/* ---------- the back of the pack, with the batch number (and optionally the one new line) ---------- */
function packBack(o = {}) {
  const ink = '#1B2A6B', code = o.code || 'BW26K0412', live = o.live ? 'data-code' : '';
  const bars = Array.from({ length: 34 }, (_, i) => { const w = [2, 1, 3, 1, 2, 1, 1, 3][i % 8]; return `<rect x="${236 + i * 3.4}" y="196" width="${w}" height="40" fill="${ink}"/>`; }).join('');
  const lines = [0, 1, 2, 3].map(i => `<rect x="24" y="${72 + i * 13}" width="${[300, 280, 310, 190][i]}" height="5" rx="2.5" fill="${ink}" opacity=".18"/>`).join('');
  return `<svg viewBox="0 0 360 ${o.line ? 300 : 256}" role="img" aria-label="Back of a pack. The batch number is printed next to MRP and expiry.">
    <rect x="2" y="2" width="356" height="${o.line ? 296 : 252}" rx="16" fill="#FFFDF8" stroke="${ink}" stroke-width="3"/>
    <text x="24" y="40" font-family="Bricolage Grotesque,sans-serif" font-weight="800" font-size="19" fill="${ink}">Hair Growth Roll-On</text>
    <text x="24" y="58" font-family="DM Mono,monospace" font-size="10.5" fill="${ink}" opacity=".6">25 ml · back label</text>
    ${lines}
    <text x="24" y="146" font-family="DM Mono,monospace" font-size="12" fill="${ink}">MRP ₹599 (incl. of all taxes)</text>
    <text x="24" y="166" font-family="DM Mono,monospace" font-size="12" fill="${ink}">MFD 10/2026   EXP 09/2028</text>
    <g class="bk-code"><rect x="18" y="182" width="196" height="40" rx="8" fill="#FF4FA3" stroke="${ink}" stroke-width="2.5"/>
      <text x="30" y="207" font-family="DM Mono,monospace" font-size="12" fill="${ink}">BATCH</text>
      <text x="80" y="208" font-family="DM Mono,monospace" font-size="17" font-weight="500" letter-spacing="1.5" fill="${ink}" ${live}>${esc(code)}</text></g>
    <path d="M116 232 q-6 10 -20 14" fill="none" stroke="${ink}" stroke-width="2"/><text x="20" y="${o.line ? 250 : 246}" font-family="DM Mono,monospace" font-size="10.5" fill="${ink}">↑ type this</text>
    ${bars}<text x="236" y="248" font-family="DM Mono,monospace" font-size="9" fill="${ink}" opacity=".6">8 906 1 2 3456 7</text>
    ${o.line ? `<g><rect x="18" y="258" width="324" height="28" rx="14" fill="${ink}"/><path d="M36 266c-3 3.5-6 7-6 10.2a6 6 0 0 0 6 5.9c.8 0 1.5-.2 2.2-.4l3.5 1.3-1-3.2a5.8 5.8 0 0 0 1.3-3.6c0-3.2-3-6.7-6-10.2z" fill="#FF4FA3"/>
      <text x="50" y="277" font-family="DM Mono,monospace" font-size="11.5" fill="#FFFDF8">${esc(XL().packLine)}</text></g>` : ''}
  </svg>`;
}

/* ---------- home ---------- */
function homeHTML() {
  const L = T(), H = XL();
  const lastCode = ST.last && ST.packs[ST.last]?.opened ? ST.last : null;
  let resume = '';
  if (lastCode) { const pk = ST.packs[lastCode], n = PRODUCTS[pk.pk].weeks, w = weekOf(pk), d = Math.max(0, daysSince(vToday(pk), runOut(pk)));
    resume = `<a class="resume" href="#/p/${lastCode}/check"><span class="left num">${d}</span><div><b>${esc(P(pk.pk).short)} · ${esc(H.resume(d, n))}</b><span>${esc(H.resumeS(w, n))}</span></div>${I.arrow}</a>`; }
  const hl = H.h.map(([a, b, c], i) => `<span class="l">${esc(a)}${i ? `<mark>${esc(b)}</mark>` : `<u>${esc(b)}</u>`}${esc(c)}</span>`).join('');
  return `<div class="home">
    <section class="hx" aria-labelledby="hxh">
      <div class="hx-copy">${resume}
        <p class="kicker"><span class="dot"></span>${esc(H.kicker)}</p>
        <h1 class="hx-h" id="hxh">${hl}</h1>
        <p class="hx-p">${H.p}</p>
        <div class="hx-cta"><button class="btn pink big" type="button" id="demoBtn"><span class="play"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 1l9 5-9 5z" fill="currentColor"/></svg></span>${esc(H.demo)} <span class="mono" style="font-weight:400;font-size:14px">· ${esc(H.demoT)}</span></button>
          <a class="btn line big" href="#try" id="haveBtn">${esc(H.have)}</a></div>
        <p class="hx-note">${esc(H.note)}</p>
      </div>
      ${gapChart()}
    </section>
    <section class="try" id="try" aria-labelledby="tryh">
      <div><h2 class="try-h" id="tryh">${esc(H.tryH)}</h2><p class="lede">${esc(H.tryP)}</p>
        <form class="batch-form" id="bf" novalidate>
          <label class="field" for="batch">${esc(L.batchLbl)}</label>
          <div class="batch-row"><input class="input code" id="batch" name="batch" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12" placeholder="${esc(L.batchPh)}" aria-describedby="bhelp berr">
            <button class="btn accent" type="submit" aria-label="${esc(L.go)}">${I.arrow}</button></div>
          <p class="err" id="berr" hidden></p>
          <p class="help" id="bhelp">${esc(L.batchHelp)}</p>
        </form></div>
      <div class="packback">${packBack({ live:true })}</div>
    </section>
    ${railHTML()}
    <section aria-labelledby="howh"><h2 class="how-h" id="howh">${esc(H.howH)}</h2>
      <div class="how">
        <div><span class="n">${H.how[0][0]}</span><h3>${esc(H.how[0][1])}</h3><p>${esc(H.how[0][2])}</p><div class="viz"><span class="codechip">BW26<b>K</b>0412</span><span class="got">→ <b>week 5 of 12</b> · 4 days left</span></div></div>
        <div><span class="n">${H.how[1][0]}</span><h3>${esc(H.how[1][1])}</h3><p>${esc(H.how[1][2])}</p><div class="viz"><span class="bub" lang="ml">മണം വളരെ കൂടുതലാണ്<small>Malayalam · spoken</small></span><span class="bub">smell romba strong<small>Tamil · typed in English letters</small></span><span class="got">heard: <b>smell 90%</b> · unsure</span></div></div>
        <div><span class="n">${H.how[2][0]}</span><h3>${esc(H.how[2][1])}</h3><p>${esc(H.how[2][2])}</p><div class="viz"><div class="mini-tk"><span class="st">SENT</span><b>BATCH</b> BW26K0412<br><b>BOUGHT</b> Nykaa · <b>WEEK</b> 5<br><b>HEARD</b> smell · unsure<br><b>TO</b> product team · batch watch</div></div></div>
      </div></section>
    <section class="oneline" aria-labelledby="oneh">
      <div><p class="eyebrow">${esc(H.oneEy)}</p><h2 id="oneh">${esc(H.oneH)}</h2><p>${esc(H.oneP)}</p><ul>${H.one.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <div class="packback">${packBack({ line:true })}</div>
    </section>
  </div>`;
}

/* ---------- spill ticket ---------- */
const hashN = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
function radar(code, pk, main) {
  const rs = CHIPS_FOR[pk].filter(r => r !== 'happy'), h = hashN(code);
  const rows = rs.map((r, i) => [r, 2 + ((h >> (i * 3)) % 4)]);
  if (main && main !== 'happy') { const row = rows.find(([r]) => r === main); if (row) row[1] += 5; }
  rows.sort((a, b) => b[1] - a[1]);
  return rows.slice(0, 4);
}
function ticketHTML(code, t, o = {}) {
  const K = XL().tk, R = XL().route, pack = ST.packs[code], b = BATCHES[code], pr = PRODUCTS[pack.pk];
  const reasons = t.reasons || [], main = reasons[0]?.[0];
  const bucket = main ? (main === 'reaction' ? 'reaction' : REASONS[main].b) : null;
  const pend = `<span class="pend">${esc(K.wait)}</span>`;
  const row = (k, lab, val) => `<div class="tk-row" data-k="${k}"><span>${esc(lab)}</span><span>${val}</span></div>`;
  const lg = t.lang && LANGS[t.lang];
  const rad = radar(code, pack.pk, main), mx = Math.max(...rad.map(r => r[1]));
  const others = rad.slice(1), usual = others.length ? (rad[0][1] / (others.reduce((a, r) => a + r[1], 0) / others.length)).toFixed(1) : '2.0';
  const alert = !main || main === 'happy' ? '' : bucket === 'fixp' ? K.alert(RN(main), usual, code) : bucket === 'fixo' ? K.alertO(code) : K.alertS(code);
  const no = String(1000 + hashN(code + (t.week || 0)) % 9000);
  return `<div class="ticket${o.sent ? ' sent print' : ''}" role="group" aria-label="${esc(K.cap)}">
    <div class="tk-head"><b>spill<i>.</i> #${no}</b><span>${o.sent ? esc(new Date().toLocaleDateString('en-IN', { day:'numeric', month:'short' })) : `● ${esc(K.live)}`}</span></div>
    <p class="tk-to">${esc(K.to)}</p>
    <div class="tk-rows">
      ${row('b', K.batch, `<b>${esc(code)}</b>${b?.made ? ` · ${esc(fmtDate(b.made))}` : ''}`)}
      ${row('c', K.bought, `<b>${esc(CHANNELS[pack.ch] || CHANNELS.other)}</b>`)}
      ${row('w', K.week, `<b>${t.week}</b> of ${pr.weeks}`)}
      ${row('l', K.left, t.level != null ? `<b>${t.level}%</b>` : pend)}
      ${row('s', K.said, t.text ? `<span class="q" ${lg ? `lang="${t.lang}"` : ''}>“${esc(t.text.length > 90 ? t.text.slice(0, 88) + '…' : t.text)}”</span>${lg ? `<br><span style="font-size:11px;opacity:.7">${esc(lg.name)}</span>` : ''}` : pend)}
      ${row('h', K.heard, reasons.length ? reasons.map(([r, c]) => `<b>${esc(RN(r))}</b>${c < 1 ? ` ${Math.round(c * 100)}%` : ''}`).join(', ') : pend)}
      ${row('t', K.tone, t.mood ? `<b>${esc((T().moods || {})[t.mood] || t.mood)}</b>` : pend)}
      ${row('r', K.risk, t.risk != null ? `<b>${Math.round(t.risk * 100)}%</b>` : pend)}
    </div>
    ${bucket ? `<div class="tk-route">${esc(K.route)}: <b>${esc(R[bucket])}</b></div>` : ''}
    ${o.radar ? `<div class="tk-radar"><h4>${esc(K.radar)} · ${esc(code)} <span>${esc(K.sample)}</span></h4>
      <div class="tk-bars">${rad.map(([r, n], i) => `<div class="${r === main ? 'hot' : ''}"><span>${esc(RN(r))}</span><i data-w="${Math.round(n / mx * 100)}" style="width:0"></i><em>${n}</em></div>`).join('')}</div>
      ${alert ? `<p class="tk-alert">${esc(alert)}</p>` : ''}</div>` : ''}
    <span class="tk-stamp" aria-hidden="true">${esc(K.sent)}</span>
  </div>`;
}
function ticketWrap(code, t, o = {}) {
  const K = XL().tk;
  return `<div class="tk-wrap"><p class="tk-cap">↓ <b>${esc(K.cap)}</b></p>${ticketHTML(code, t, o)}${o.radar ? `<p class="tk-sample" style="max-width:400px">${esc(K.sampleN)}</p>` : ''}</div>`;
}
const prevTk = {};
function paintTicket(root, code, t) {
  if (!root) return; const old = root.querySelector('.ticket'); if (!old) return;
  const tmp = document.createElement('div'); tmp.innerHTML = ticketHTML(code, t); const nu = tmp.firstElementChild;
  nu.querySelectorAll('.tk-row').forEach(r => { const k = r.dataset.k, v = r.textContent; if (prevTk[k] !== undefined && prevTk[k] !== v) r.classList.add('flash'); prevTk[k] = v; });
  old.replaceWith(nu);
}
const growBars = root => requestAnimationFrame(() => requestAnimationFrame(() => (root || document).querySelectorAll('.tk-bars i[data-w]').forEach(i => { i.style.width = i.dataset.w + '%'; })));

/* ---------- one-tap demo ---------- */
const DEMO = { run:0 };
const DEMO_CODE = 'BW26K0412', DEMO_TEXT = 'മണം വളരെ കൂടുതലാണ്, ഇതുവരെ ഒരു മാറ്റവും ഇല്ല';
function demoSay(i, ms) {
  const H = XL(), pl = $('#player'), N = H.steps.length;
  pl.hidden = false;
  pl.innerHTML = `<div class="pl-top"><span class="rec"></span>${esc(H.demoL)} · ${i + 1}/${N}<button type="button" id="plStop">${esc(H.stop)} ✕</button></div>
    <p class="pl-say">${esc(H.steps[i])}</p><div class="pl-bar">${H.steps.map((_, j) => `<i class="${j < i ? 'done' : j === i ? 'now' : ''}" style="--d:${ms}ms"></i>`).join('')}</div>`;
  $('#plStop').addEventListener('click', stopDemo);
}
function stopDemo() { DEMO.run++; document.body.classList.remove('demo-on'); $$('.demo-ring').forEach(n => n.classList.remove('demo-ring')); $('#player').hidden = true; }
async function playDemo() {
  const run = ++DEMO.run, H = XL();
  const alive = () => DEMO.run === run;
  const wait = ms => new Promise((res, rej) => setTimeout(() => alive() ? res() : rej('stop'), REDUCED ? Math.min(ms, 900) : ms));
  const ring = el => { $$('.demo-ring').forEach(n => n.classList.remove('demo-ring')); if (el) { el.classList.add('demo-ring'); el.scrollIntoView({ behavior:REDUCED ? 'auto' : 'smooth', block:innerWidth > 960 ? 'center' : 'start' }); } };
  const typeIn = async (el, text, per) => { el.focus({ preventScroll:true }); el.value = ''; for (const ch of [...text]) { el.value += ch; el.dispatchEvent(new Event('input', { bubbles:true })); await wait(per); } };
  document.body.classList.add('demo-on');
  try {
    ST.packs[DEMO_CODE] = { pk:'rollon', ch:'nykaa', missed:0, offset:0, checkins:[], opened:iso(addDays(today0(), -31)) };
    delete drafts[DEMO_CODE]; save();
    if (HASH !== '#/' && HASH !== '') { go('#/'); await wait(350); }
    demoSay(0, 3600); ring($('#try')); await wait(700);
    await typeIn($('#batch'), DEMO_CODE, 70); await wait(600);
    ring(null); go('#/p/' + DEMO_CODE); await wait(500);
    demoSay(1, 4400); ring($('.countdown')); await wait(4400);
    go('#/p/' + DEMO_CODE + '/check'); await wait(400);
    demoSay(2, 5600); const vl = $('#vl'); if (vl) { vl.value = 'ml'; vl.dispatchEvent(new Event('change')); }
    ring($('#wt')); await typeIn($('#wt'), DEMO_TEXT, REDUCED ? 0 : 55); await wait(900);
    demoSay(3, 3600); ring(innerWidth > 960 ? $('.stage .ticket') : $('#ai')); await wait(3600);
    $('#n1').click(); await wait(500);
    demoSay(4, 3200); ring($('.bottle-step'));
    const lvr = $('#lvr'); for (let v = +lvr.value; v >= 10; v -= 5) { lvr.value = v; lvr.dispatchEvent(new Event('input', { bubbles:true })); await wait(90); }
    await wait(1600); ring(null); $('#n2').click(); await wait(600);
    demoSay(5, 6000); ring(innerWidth > 960 ? $('.stage .ticket') : $('.only-sm .ticket')); await wait(6000);
    ring(null);
    const pl = $('#player');
    pl.innerHTML = `<div class="pl-top"><span class="rec"></span>${esc(H.demoL)}<button type="button" id="plStop">✕</button></div><p class="pl-say">${esc(H.end)}</p>
      <div class="pl-end"><button class="btn pink sm" type="button" id="plRe">↺ ${esc(H.replay)}</button><button class="btn line sm" type="button" id="plOwn">${esc(H.own)}</button></div>`;
    $('#plStop').addEventListener('click', stopDemo);
    $('#plRe').addEventListener('click', () => playDemo());
    $('#plOwn').addEventListener('click', () => { stopDemo(); go('#/'); setTimeout(() => { $('#try')?.scrollIntoView({ behavior:'smooth' }); $('#batch')?.focus({ preventScroll:true }); }, 300); });
    document.body.classList.remove('demo-on');
  } catch (e) { if (e !== 'stop') { console.error(e); stopDemo(); } }
}
