/* spillwise — machine learning that runs entirely in the browser. No server, no API, no cost.
   1. Reason model: multinomial Naive Bayes on words, word pairs and character n-grams (handles Hinglish spellings).
   2. Mood model: same method, five moods.
   3. Quit-risk model: logistic regression trained by gradient descent on 2,000 SIMULATED check-ins.
      In production it would be trained on real check-ins joined to “did she reorder within 30 days”. */

const TRAIN = {
  early:['5 weeks and nothing','zero difference so far','hair still thin','no new growth','still same as before','no change after 5 weeks','hair fall is still the same','not seeing any results yet','nothing is happening','it is not working for me','i dont see any difference','still losing hair','no improvement at all','koi fark nahi pada','abhi tak asar nahi','results are too slow','i expected faster results','kuch nahi hua','bumps still there','acne same as before'],
  price:['money is the issue','cost is too much','cheaper option available','too expensive for me','price is too high','not worth the money','cant afford it every month','its costly without results','i found something cheaper','bahut mehenga hai','budget is tight this month','paying so much for nothing yet','three bottles is a lot of money'],
  usage:['how many times a day','when should i apply','how often to use','do i wash it off','i miss days often','how much should i apply','i keep forgetting to use it','not sure how to use it','i missed many days','which one do i use first','can i use it with gummies','confused about the routine','instructions are not clear','kaise lagana hai','twice a day is hard'],
  reaction:['itchy scalp','rash on skin','burning sensation','red patches','breakouts started','allergy after use','my scalp started itching','got a rash after using','burning feeling on skin','redness on my scalp','more pimples after using it','irritation and flakes','khujli ho rahi hai','skin feels stinging','dandruff increased after this','skin is very dry and peeling'],
  smell:['strong smell','fragrance too much','bad smell','smells like chemicals','the smell is too strong','i dont like the fragrance','it smells weird','smell stays on my pillow','badbu aati hai','scent gives me a headache','smell is unpleasant'],
  texture:['too sticky','oily scalp','greasy hair','heavy feel','leaves my scalp sticky','hair looks oily and greasy','too heavy and thick','residue on my hair','chipchipa lagta hai','roll on is messy','feels greasy all day','too thick to spread'],
  taste:['taste is bad','very sweet','sugary taste','gummies taste too sweet','i dont like the taste','aftertaste is bad','too much sugar','swaad accha nahi','chewy and weird taste'],
  delivery:['late delivery','never delivered','damaged parcel','courier delayed','order came late','delivery was delayed','courier never came','package was damaged','bottle leaked in delivery','delivery not available in my area','shipping took two weeks','pack was squashed'],
  site:['website not working','payment issue','app crashed','cant login','payment failed on the website','site is so slow','money deducted but no order','coupon did not work','otp never came','checkout page not loading','website keeps lagging','page takes forever to load'],
  happy:['works great','loving the results','hair fall reduced','so good','i love it','seeing baby hair','less hair fall now','its working well','amazing results','very happy with it','bahut accha hai','my hair feels thicker','will reorder for sure','skin is clearer']
};
const KEYS = {
  early:/no (change|result|difference|improvement)|not (working|seeing|helping)|nothing|still (falling|losing|same|there)|don'?t see|no use|fark nahi|asar nahi|फ़र्क नहीं|असर नहीं/,
  price:/expensive|price|costly|cost|afford|worth|money|cheaper|budget|mehenga|mehnga|महंगा/,
  usage:/how (to|much|many|often)|confus|instruction|forget|forgot|miss|skip|routine|which one|twice|kaise/,
  reaction:/itch|rash|burn|irritat|redness|allerg|breakout|pimple|sting|peel|khujli|jalan|खुजली|जलन/,
  smell:/smell|odou?r|fragrance|stink|scent|badbu|गंध|बदबू/,
  texture:/sticky|oily|greasy|heavy|thick|residue|messy|chipchip|चिपचिप/,
  taste:/taste|sweet|sugar|chewy|swaad|स्वाद/,
  delivery:/deliver|late|delay|courier|shipping|arriv|damaged|leaked|squash|never came/,
  site:/website|site|\bapp\b|checkout|payment|otp|login|coupon|lag|slow to load|load/,
  happy:/love|great|working well|works|visible|happy|amazing|baby hair|thicker|clearer|accha|achha|अच्छा/
};
const MOODS = {
  worried:['scared','is this normal','afraid','itching and rash','burning','nervous','what if it gets worse','dar lag raha','concerned','redness','losing more hair'],
  frustrated:['so annoying','worst experience','again late','failed again','money deducted','never came','useless','fed up','irritating','waste of money','pathetic','so slow'],
  disappointed:['no change','nothing happened','expected more','not working','sad','same as before','koi fark nahi','still falling','gave up','no results'],
  hesitant:['not sure','maybe','thinking of stopping','expensive','cant decide','confused','dont know','should i continue','too costly','how to use'],
  hopeful:['love','happy','baby hair','working','better','great','thicker','accha','results','amazing','will reorder','excited']
};
const STOP = new Set(['the','a','an','is','it','i','my','to','of','and','me','for','this','on','in','am','so','was','be','its','im','after','with','at','but','very','too','all','yet','hai','ho','ka','ki','ke']);
const tok = s => {
  const w = String(s).toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9ऀ-ॿ\s]/g,' ').split(/\s+/).filter(x => x && !STOP.has(x));
  const o = [...w];
  for (let i = 0; i < w.length - 1; i++) o.push(w[i] + '_' + w[i+1]);
  for (const x of w) { const y = '<' + x.slice(0,6) + '>'; for (let i = 0; i + 4 <= y.length; i++) o.push('#' + y.slice(i, i+4)); }
  return o;
};
function NB() {
  let C = {}, V = new Set(), N = 0;
  const m = {
    train(data) { C = {}; V = new Set(); N = 0;
      for (const [t, y] of data) { const c = C[y] = C[y] || { n:0, w:{}, tot:0 }; c.n++; N++; for (const x of tok(t)) { c.w[x] = (c.w[x] || 0) + 1; c.tot++; V.add(x); } }
      return m; },
    predict(s) { const xs = tok(s), ks = Object.keys(C); if (!ks.length) return [];
      const lp = ks.map(k => { const c = C[k]; let l = Math.log(c.n / N); for (const x of xs) l += Math.log(((c.w[x] || 0) + 1) / (c.tot + V.size)); return l; });
      const mx = Math.max(...lp), e = lp.map(v => Math.exp(v - mx)), z = e.reduce((a,b) => a+b, 0);
      return ks.map((k,i) => [k, e[i]/z]).sort((a,b) => b[1]-a[1]); },
    vocab: () => V.size
  };
  return m;
}
const pairsOf = o => Object.entries(o).flatMap(([y,a]) => a.map(t => [t,y]));
const reasonModel = NB(), moodModel = NB();
function trainReasonModel(learned = []) { reasonModel.train(pairsOf(TRAIN).concat(learned.map(x => [x.t, x.r]))); }
moodModel.train(pairsOf(MOODS));

/* Honest accuracy: leave-one-out on the training phrases. */
const REASON_ACC = (() => {
  const d = pairsOf(TRAIN); let ok = 0;
  for (let i = 0; i < d.length; i++) {
    const m = NB().train(d.filter((_,j) => j !== i)), low = d[i][0].toLowerCase();
    const top = m.predict(low).map(([k,v]) => [k, v + (KEYS[k].test(low) ? .35 : 0)]).sort((a,b) => b[1]-a[1])[0][0];
    if (top === d[i][1]) ok++;
  }
  return { acc: ok / d.length, n: d.length };
})();

function understand(s, allowed) {
  const low = s.toLowerCase();
  let sc = reasonModel.predict(s).map(([k,v]) => [k, Math.min(1, v + (KEYS[k].test(low) ? .35 : 0))]);
  if (/not working|isn'?t working|not good|nahi/.test(low)) sc.forEach(x => { if (x[0] === 'happy') x[1] *= .2; });
  if (allowed) sc = sc.filter(([k]) => allowed.includes(k) || k === 'site');
  sc.sort((a,b) => b[1]-a[1]);
  const neg = /not working|isn'?t working|no change|nothing|nahi/.test(low);
  const kw = sc.map(x => x[0]).filter(k => KEYS[k].test(low) && !(k === 'happy' && neg));
  const hits = [...new Set([sc[0][0]].concat(kw, sc.slice(1).filter(([k,v]) => v > .42 && k !== 'happy').map(x => x[0])))].slice(0,3);
  const known = sc[0][1] > .5 || Object.values(KEYS).some(r => r.test(low));
  return { hits, conf: Math.round(Math.min(.99, sc[0][1]) * 100), mood: moodModel.predict(s)[0][0], known };
}
const MOOD_OF = { early:'disappointed', price:'hesitant', usage:'hesitant', reaction:'worried', smell:'hesitant', texture:'frustrated', taste:'hesitant', delivery:'frustrated', site:'frustrated', happy:'hopeful' };

/* Quit-risk: logistic regression. Features chosen to be explainable to a non-technical team. */
const RISK_FEATURES = ['Early in the timeline','A reason we can help with','Product feel','Delivery or website','A skin or scalp reaction','Upset tone','Missed more than 3 days','Bought on a marketplace'];
function riskFeats(pk, week, reason, mood, missed, ch) {
  const p = PRODUCTS[pk], b = REASONS[reason].b;
  return [1, week / p.weeks < .75 ? 1 : 0, b === 'save' ? 1 : 0, b === 'fixp' ? 1 : 0, b === 'fixo' ? 1 : 0, reason === 'reaction' ? 1 : 0,
    ['worried','frustrated','disappointed'].includes(mood) ? 1 : 0, missed > 3 ? 1 : 0, ch && ch !== 'site' ? 1 : 0];
}
const sig = z => 1 / (1 + Math.exp(-z));
const RISK = (() => {
  let seed = 42; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pks = Object.keys(PRODUCTS), rs = Object.keys(REASONS), chs = Object.keys(CHANNELS), moods = Object.keys(MOODS);
  const TW = [0, .9, .7, .6, 1.0, 1.2, .7, .8, .5], B = -.9;
  const rows = [];
  for (let i = 0; i < 2000; i++) {
    const p = pks[Math.floor(rnd()*3)], r = rs[Math.floor(rnd()*rs.length)], w = 1 + Math.floor(rnd()*14);
    const m = rnd() < .6 ? MOOD_OF[r] : moods[Math.floor(rnd()*5)], miss = Math.floor(rnd()*9), ch = chs[Math.floor(rnd()*chs.length)];
    const x = riskFeats(p, w, r, m, miss, ch); let z = B + (r === 'happy' ? -2.2 : 0); x.forEach((v,j) => { if (j) z += TW[j]*v; });
    rows.push([x, rnd() < sig(z) ? 1 : 0]);
  }
  const tr = rows.slice(0,1600), te = rows.slice(1600); let W = new Array(9).fill(0);
  for (let ep = 0; ep < 300; ep++) {
    const g = new Array(9).fill(0);
    for (const [x,y] of tr) { const e = sig(x.reduce((a,v,j) => a + v*W[j], 0)) - y; x.forEach((v,j) => g[j] += e*v); }
    W = W.map((w,j) => w - .8 * g[j] / tr.length);
  }
  const pr = te.map(([x,y]) => [sig(x.reduce((a,v,j) => a + v*W[j], 0)), y]);
  const acc = pr.filter(([p,y]) => (p > .5) === !!y).length / pr.length;
  const pos = pr.filter(x => x[1]).map(x => x[0]), neg = pr.filter(x => !x[1]).map(x => x[0]);
  let c = 0; for (const a of pos) for (const b of neg) c += a > b ? 1 : a === b ? .5 : 0;
  return { W, acc, auc: c / (pos.length * neg.length), n: rows.length, score: x => sig(x.reduce((a,v,j) => a + v*W[j], 0)) };
})();
