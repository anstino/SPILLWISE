/* spillwise — understands check-ins in six Indian languages, in the browser.
   1. Language: Unicode script first (हिंदी, தமிழ், മലയാളം, ಕನ್ನಡ, తెలుగు), then marker words for romanised text ("romba", "illa", "ledu").
   2. Reason: a phrase lexicon per language (native script + romanised) is combined with the Naive Bayes model in ml.js.
   3. Mood: lexicon + Naive Bayes, sets the tone of the reply.
   Lexicons and test phrases were written for this prototype. Accuracy below is measured on those test phrases, not on real customers. */

const LANGS = {
  en: { name:'English',   native:'English', sr:'en-IN' },
  hi: { name:'Hindi',     native:'हिंदी',     sr:'hi-IN' },
  ta: { name:'Tamil',     native:'தமிழ்',    sr:'ta-IN' },
  ml: { name:'Malayalam', native:'മലയാളം',  sr:'ml-IN' },
  kn: { name:'Kannada',   native:'ಕನ್ನಡ',    sr:'kn-IN' },
  te: { name:'Telugu',    native:'తెలుగు',   sr:'te-IN' }
};
const SCRIPTS = { hi:/[ऀ-ॿ]/g, ta:/[஀-௿]/g, te:/[ఀ-౿]/g, kn:/[ಀ-೿]/g, ml:/[ഀ-ൿ]/g };
const ROMAN = {
  hi:/\b(hai|nahi|nahin|bahut|kuch|accha|achha|lag raha|lagta|mujhe|mera|meri|abhi|hua|kaise|baal|jhad|ho raha|kya)\b/g,
  ta:/\b(romba|vilai|mudiyala|panna|enna|irukku|illai|theriyala|maaralai|vasanai|enakku|konjam|seri|mudi|kotta|aagudhu|pannala|eppadi|nalla irukku)\b/g,
  ml:/\b(valare|ente|enikku|aanu|undu|mudi|kozhiyunnu|manam|kollam|onnum|maattam|engane|vila kooduthal|sheri|cheyyan|illa|ille|aayi|aayittu|cheyyunnu|ayyo|pinne|ippol)\b/g,
  kn:/\b(tumba|ide|gottilla|nanage|koodalu|udurutte|aagilla|chennagide|yenu|hege|vaasane|jiddu|dubari|bele)\b/g,
  te:/\b(chala|ledu|undi|naaku|juttu|raaludu|vasana|bagundi|emi|ela|jiddu|khareedu|dhara|avvaledu|kanipinchaledu)\b/g
};

/* phrase → reason. Native script and common romanised spellings. */
const LEX = {
  early: {
    hi:['फ़र्क नहीं','फर्क नहीं','असर नहीं','कोई फ़र्क','कोई असर','बाल झड़','fark nahi','farak nahi','asar nahi','koi fark','baal jhad','kuch nahi hua'],
    ta:['மாற்றம் இல்லை','பலன் இல்லை','ஒன்றும் மாறல','முடி கொட்ட','maatram illai','maatram illa','palan illai','onnum maaralai','mudi kotta','result illa'],
    ml:['മാറ്റമില്ല','മാറ്റം ഇല്ല','ഫലമില്ല','മുടി കൊഴി','മാറ്റം ഒന്നും','mattamilla','maattam illa','onnum maattam','phalam illa','mudi kozhi'],
    kn:['ಬದಲಾವಣೆ ಇಲ್ಲ','ಫಲಿತಾಂಶ ಇಲ್ಲ','ಕೂದಲು ಉದುರ','ಏನೂ ಬದಲಾಗಿಲ್ಲ','badalavane illa','yenu badalagilla','koodalu udur','result aagilla'],
    te:['మార్పు లేదు','ఫలితం లేదు','జుట్టు రాల','ఏమీ మారలేదు','maarpu ledu','marpu ledu','phalitham ledu','juttu raal','emi maaraledu','result raaledu']
  },
  smell: {
    hi:['गंध','बदबू','महक','badbu','gandh','mahak'],
    ta:['வாசனை','நாற்றம்','vasanai','naatram'],
    ml:['മണം','ദുർഗന്ധം','manam','naatam','durgandham'],
    kn:['ವಾಸನೆ','ದುರ್ವಾಸನೆ','vaasane','vasane'],
    te:['వాసన','దుర్వాసన','vasana']
  },
  texture: {
    hi:['चिपचिपा','चिकना','तेल','chipchipa','chip chip','chikna'],
    ta:['பிசுபிசு','எண்ணெய்','ஒட்டு','pisupisu','pisu pisu','ennai pasai'],
    ml:['ഒട്ടുന്നു','ഒട്ടൽ','എണ്ണമയം','ottunnu','ennamayam','pasha'],
    kn:['ಜಿಡ್ಡು','ಅಂಟು','ಎಣ್ಣೆ','jiddu','antu'],
    te:['జిడ్డు','అంటుకు','నూనె','jiddu','antukuntundi','jiddugaa']
  },
  price: {
    hi:['महंगा','महँगा','कीमत','पैसे','mehenga','mehnga','mahanga','paise'],
    ta:['விலை அதிகம்','விலை','காசு','vilai adhigam','vilai jaasthi','vila jasthi','kaasu'],
    ml:['വില കൂടുതൽ','വില','കാശ്','vila kooduthal','vila koodi','kaash'],
    kn:['ದುಬಾರಿ','ಬೆಲೆ','dubari','bele jasti','bele hechchu'],
    te:['ఖరీదు','ధర ఎక్కువ','ధర','khareedu','dhara ekkuva']
  },
  reaction: {
    hi:['खुजली','जलन','लालपन','दाने','khujli','jalan','daane'],
    ta:['அரிப்பு','எரிச்சல்','சிவப்பு','arippu','erichal','sivappu'],
    ml:['ചൊറിച്ചിൽ','പുകച്ചിൽ','ചുവപ്പ്','chorichil','pukachil','chuvappu'],
    kn:['ತುರಿಕೆ','ಉರಿ','ಕೆಂಪು','turike','uri aagtide','kempu'],
    te:['దురద','మంట','ఎరుపు','durada','manta','erupu']
  },
  taste: {
    hi:['स्वाद','मीठा','swaad','swad','meetha'],
    ta:['சுவை','இனிப்பு','suvai','inippu'],
    ml:['രുചി','മധുരം','ruchi','madhuram'],
    kn:['ರುಚಿ','ಸಿಹಿ','ruchi','sihi'],
    te:['రుచి','తీపి','ruchi','teepi']
  },
  delivery: {
    hi:['डिलीवरी','देर से','टूटा','deri se','late aaya','toota'],
    ta:['டெலிவரி','தாமதம்','உடைந்','thamatham','late aachu'],
    ml:['ഡെലിവറി','വൈകി','പൊട്ടി','vaiki','late aayi'],
    kn:['ಡೆಲಿವರಿ','ತಡ','ಒಡೆದ','tada aaytu','late aaytu'],
    te:['డెలివరీ','ఆలస్యం','పగిలి','aalasyam','late ayyindi']
  },
  usage: {
    hi:['कैसे लगाएं','कैसे इस्तेमाल','भूल जाती','kaise lagaye','kaise use','bhool jati'],
    ta:['எப்படி பயன்படுத்த','மறந்து','eppadi use','eppadi poduradhu','marandhu'],
    ml:['എങ്ങനെ ഉപയോഗിക്ക','മറന്നു','engane use','engane upayogikkanam','marannu'],
    kn:['ಹೇಗೆ ಬಳಸ','ಮರೆತು','hege use','maretu'],
    te:['ఎలా వాడాలి','మర్చిపో','ela vaadali','ela use','marchipoyanu']
  },
  happy: {
    hi:['अच्छा लग','बढ़िया','फ़र्क दिख','accha lag','badhiya','fark dikh'],
    ta:['நல்லா இருக்கு','சூப்பர்','nalla irukku','super ah irukku'],
    ml:['കൊള്ളാം','നല്ല മാറ്റം','kollam','nalla maattam'],
    kn:['ಚೆನ್ನಾಗಿದೆ','ಒಳ್ಳೆಯ ಬದಲಾವಣೆ','chennagide','chennagi ide'],
    te:['బాగుంది','మంచి మార్పు','bagundi','manchi marpu']
  }
};
const NEG = /नहीं|nahi|illa|இல்லை|ഇല്ല|ಇಲ್ಲ|లేదు|ledu|gottilla|aagilla|maaralai|not|no |never/i;
const MOOD_LEX = {
  worried: /डर|chinta|dar lag|பயம்|bayam|payam|പേടി|pedi|ಭಯ|bhaya|భయం|bhayam|scared|worried|afraid/i,
  frustrated: /परेशान|pareshan|எரிச்சலா|கடுப்பு|kaduppu|ദേഷ്യം|deshyam|ಕೋಪ|kopa|కోపం|kopam|fed up|annoying|worst/i,
  hopeful: /उम्मीद|ummeed|நம்பிக்கை|nambikkai|പ്രതീക്ഷ|pratheeksha|ಭರವಸೆ|bharavase|ఆశ|aasha|hope/i
};

function detectLang(text) {
  const s = String(text || '');
  const counts = Object.entries(SCRIPTS).map(([k, re]) => [k, (s.match(re) || []).length]).sort((a, b) => b[1] - a[1]);
  if (counts[0][1] >= 2) return { lang: counts[0][0], script: true, conf: Math.min(.99, .7 + counts[0][1] / 40) };
  const low = s.toLowerCase();
  const rs = Object.entries(ROMAN).map(([k, re]) => [k, (low.match(re) || []).length]).sort((a, b) => b[1] - a[1]);
  if (rs[0][1] > 0 && rs[0][1] > rs[1][1]) return { lang: rs[0][0], script: false, conf: Math.min(.95, .5 + rs[0][1] * .15) };
  return { lang: 'en', script: false, conf: low.trim().split(/\s+/).length > 2 ? .8 : .5 };
}

function lexHits(text, lang) {
  const low = String(text).normalize('NFC').toLowerCase(), out = {};
  for (const [r, by] of Object.entries(LEX)) {
    const pools = lang && lang !== 'en' ? [by[lang] || [], ...Object.values(by).filter(v => v !== by[lang])] : Object.values(by);
    pools.forEach((list, i) => list.forEach(ph => { if (low.includes(ph.normalize('NFC').toLowerCase())) out[r] = Math.max(out[r] || 0, i === 0 ? .9 : .7); }));
  }
  if (out.happy && Object.keys(out).some(k => k !== 'happy')) delete out.happy;
  return out;
}

/* Main entry: language + reasons with confidence + mood. */
function analyse(text, allowed) {
  const t = String(text || '').trim();
  if (t.length < 3) return null;
  const L = detectLang(t), lex = lexHits(t, L.lang);
  const nb = understand(t, allowed);
  const nbScore = Object.fromEntries(reasonModel.predict(t).map(([k, v]) => [k, v]));
  const keys = new Set([...Object.keys(lex), ...(L.lang === 'en' || !L.script ? nb.hits : [])]);
  let scored = [...keys].filter(k => !allowed || allowed.includes(k) || k === 'site')
    .map(k => [k, Math.min(.98, Math.max(lex[k] || 0, (nbScore[k] || 0) + (KEYS[k] && KEYS[k].test(t.toLowerCase()) ? .35 : 0)))])
    .filter(([, v]) => v > .3).sort((a, b) => b[1] - a[1]).slice(0, 3);
  if (scored.length > 1 && NEG.test(t)) scored = scored.filter(([k]) => k !== 'happy');
  let mood = Object.entries(MOOD_LEX).find(([, re]) => re.test(t))?.[0];
  if (!mood) mood = scored.length ? (L.lang === 'en' ? nb.mood : MOOD_OF[scored[0][0]]) : 'hesitant';
  return { lang: L.lang, script: L.script, langConf: L.conf, reasons: scored, mood, known: scored.length > 0 };
}

/* Honest test: phrases written for this prototype, 6 languages, never used to build the lexicons' scoring. */
const LANG_TEST = [
  ['5 weeks and still no change in hair fall','en','early'], ['the smell is too strong for me','en','smell'], ['too sticky on my scalp','en','texture'], ['itching after two days','en','reaction'], ['parcel came very late','en','delivery'],
  ['5 हफ़्ते हो गए, कोई फ़र्क नहीं दिखा','hi','early'], ['इसकी गंध बहुत तेज़ है','hi','smell'], ['बहुत चिपचिपा लगता है','hi','texture'], ['सिर में खुजली हो रही है','hi','reaction'], ['bahut mehenga hai yaar','hi','price'],
  ['ஐந்து வாரம் ஆச்சு, மாற்றம் இல்லை','ta','early'], ['வாசனை பிடிக்கல','ta','smell'], ['romba pisupisu nu irukku','ta','texture'], ['தலையில் அரிப்பு இருக்கு','ta','reaction'], ['vilai adhigam, continue panna mudiyala','ta','price'],
  ['അഞ്ച് ആഴ്ച ആയി, ഒരു മാറ്റമില്ല','ml','early'], ['മണം ഇഷ്ടമല്ല','ml','smell'], ['തലയിൽ ചൊറിച്ചിൽ ഉണ്ട്','ml','reaction'], ['vila kooduthal aanu','ml','price'], ['delivery valare vaiki','ml','delivery'],
  ['ಐದು ವಾರ ಆಯ್ತು, ಬದಲಾವಣೆ ಇಲ್ಲ','kn','early'], ['ವಾಸನೆ ಇಷ್ಟ ಆಗಲಿಲ್ಲ','kn','smell'], ['tumba jiddu aagtide','kn','texture'], ['ತಲೆಯಲ್ಲಿ ತುರಿಕೆ','kn','reaction'], ['ಬೆಲೆ ತುಂಬಾ ದುಬಾರಿ','kn','price'],
  ['ఐదు వారాలు అయింది, మార్పు లేదు','te','early'], ['వాసన నచ్చలేదు','te','smell'], ['chala jiddu ga undi','te','texture'], ['తలలో దురద వస్తోంది','te','reaction'], ['dhara ekkuva undi','te','price']
];
trainReasonModel();
const LANG_ACC = (() => {
  let lang = 0, reason = 0;
  for (const [t, l, r] of LANG_TEST) { const a = analyse(t); if (a?.lang === l) lang++; if (a?.reasons[0]?.[0] === r) reason++; }
  return { lang: lang / LANG_TEST.length, reason: reason / LANG_TEST.length, n: LANG_TEST.length };
})();
