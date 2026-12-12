/* spillwise — product facts, sample batches and sample reviews.
   Everything marked SAMPLE is written for this demo. It is not real customer data. */

const DAY = 864e5;
const today0 = () => { const d = new Date(); d.setHours(0,0,0,0); return d; };
const addDays = (d, n) => new Date(+d + n * DAY);
const iso = d => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`; };

/* Product facts come from the public Bodywise product pages (checked 12 Dec 2026).
   packDays = about how long one pack lasts at the directed dose (estimate). */
const PRODUCTS = {
  rollon: {
    weeks: 12, packDays: 35, price: 569, mrp: 599, alt: { by:'Nykaa', price:599 }, shape:'roller', url: 'https://bebodywise.com/product/hair-growth-serum-roll-on',
    en: {
      name: 'Advanced Hair Growth Serum', size: 'Roll-on · 25 ml', short: 'Hair Growth Roll-On',
      use: ['Roll it over your whole scalp, not the lengths of your hair.', 'Massage for 2 minutes, twice a day.', 'Keep going for 3 months. That is when the pack says results show.'],
      stages: [[1,4,'Settling in','No visible change yet. This is normal, not failure.'],[5,8,'Month 2','Baby hairs may start to show near the hairline.'],[9,12,'Month 3','Thinning starts to look less visible.'],[13,16,'Month 4 and after','Volume builds if you keep going.']],
      claim: 'Bodywise says: “Do this consistently for 3 months to see results.”'
    },
    hi: {
      name: 'एडवांस्ड हेयर ग्रोथ सीरम', size: 'रोल-ऑन · 25 ml', short: 'हेयर ग्रोथ रोल-ऑन',
      use: ['पूरे स्कैल्प पर लगाएं, बालों की लंबाई पर नहीं।', 'दिन में दो बार, 2 मिनट मसाज करें।', '3 महीने लगातार लगाएं। पैक के हिसाब से तभी असर दिखता है।'],
      stages: [[1,4,'शुरुआत','अभी कोई फ़र्क न दिखना आम बात है।'],[5,8,'दूसरा महीना','हेयरलाइन के पास छोटे नए बाल दिख सकते हैं।'],[9,12,'तीसरा महीना','पतलापन कम दिखने लगता है।'],[13,16,'चौथा महीना और आगे','लगातार इस्तेमाल से घनापन बढ़ता है।']],
      claim: 'Bodywise के अनुसार: “3 महीने लगातार इस्तेमाल करें।”'
    }
  },
  gummies: {
    weeks: 12, packDays: 30, price: 499, mrp: 549, alt: { by:'Flipkart', price:549 }, shape:'jar', url: 'https://bebodywise.com/product/hair-health-gummies',
    en: {
      name: 'Biotin Hair Gummies', size: 'Pack of 30', short: 'Biotin Hair Gummies',
      use: ['Take them as directed on the pack, after a meal.', 'Same time every day, so no day gets missed.', 'Eat enough protein. Gummies support a diet, they do not replace it.'],
      stages: [[1,4,'Settling in','Nothing visible yet. Nutrition works slowly.'],[5,8,'Building up','Some people notice less shedding first.'],[9,12,'Month 3','Hair fall changes become easier to see.'],[13,16,'After 3 months','Keep the habit if it is working for you.']],
      claim: 'A Bodywise customer story on its homepage mentions results after 3.5 months.'
    },
    hi: {
      name: 'बायोटिन हेयर गमीज़', size: '30 का पैक', short: 'बायोटिन हेयर गमीज़',
      use: ['पैक पर लिखे अनुसार, खाने के बाद लें।', 'रोज़ एक ही समय पर, ताकि कोई दिन न छूटे।', 'खाने में पूरा प्रोटीन लें। गमीज़ डाइट की मदद करती हैं, उसकी जगह नहीं लेतीं।'],
      stages: [[1,4,'शुरुआत','अभी कुछ न दिखना आम है। पोषण धीरे काम करता है।'],[5,8,'असर बनना','कुछ लोगों को पहले कम बाल झड़ते दिखते हैं।'],[9,12,'तीसरा महीना','बाल झड़ने में फ़र्क साफ़ दिखने लगता है।'],[13,16,'3 महीने के बाद','अगर असर है तो आदत जारी रखें।']],
      claim: 'Bodywise होमपेज की एक ग्राहक कहानी में 3.5 महीने बाद असर का ज़िक्र है।'
    }
  },
  bodywash: {
    weeks: 8, packDays: 40, price: 549, mrp: 549, alt: null, shape:'bottle', url: 'https://bebodywise.com/shop/body-care',
    en: {
      name: '1% Salicylic Ceramide Body Wash', size: 'Body wash', short: 'Salicylic Body Wash',
      use: ['Lather on damp skin where you get breakouts.', 'Leave it on for about a minute, then rinse.', 'Moisturise after. Skip harsh scrubs on the same day.'],
      stages: [[1,2,'Settling in','Skin is adjusting. Mild dryness can happen.'],[3,4,'Calmer skin','Active bumps often start to settle.'],[5,8,'Marks and texture','Smoother feel and fading marks take longer.'],[9,12,'Maintenance','Use it as needed to keep skin clear.']],
      claim: 'Timeline is a general estimate for salicylic washes, not a Bodywise claim.'
    },
    hi: {
      name: '1% सैलिसिलिक सेरामाइड बॉडी वॉश', size: 'बॉडी वॉश', short: 'सैलिसिलिक बॉडी वॉश',
      use: ['गीली त्वचा पर जहां दाने होते हैं, वहां झाग बनाएं।', 'करीब एक मिनट रखें, फिर धो लें।', 'बाद में मॉइस्चराइज़र लगाएं। उसी दिन स्क्रब न करें।'],
      stages: [[1,2,'शुरुआत','त्वचा ढल रही है। हल्का रूखापन हो सकता है।'],[3,4,'शांत त्वचा','दाने अक्सर कम होने लगते हैं।'],[5,8,'निशान और टेक्सचर','चिकनापन और निशान हल्के होने में समय लगता है।'],[9,12,'देखभाल','त्वचा साफ़ रखने के लिए ज़रूरत के हिसाब से इस्तेमाल करें।']],
      claim: 'यह आम अनुमान है, Bodywise का दावा नहीं।'
    }
  }
};

const CHANNELS = { nykaa:'Nykaa', amazon:'Amazon', myntra:'Myntra', site:'bebodywise.com', other:'Somewhere else' };

/* SAMPLE batches for the demo. In production this is Bodywise's existing batch database (the one behind “Honest Reports”). */
const BATCHES = {
  BW26K0412: { pk:'rollon',   made:'2026-10-14', lab:'Passed · heavy metals & microbial limits', channel:'nykaa',  story:'Bought on Nykaa', sample:true },
  BW26J1187: { pk:'gummies',  made:'2026-09-20', lab:'Passed · heavy metals & aflatoxins',       channel:'site',   story:'Ordered on bebodywise.com', deliveredDaysAgo: 9, sample:true },
  BW26K0930: { pk:'bodywash', made:'2026-10-30', lab:'Passed · microbial limits',                channel:'amazon', story:'Bought on Amazon', sample:true }
};

/* Reasons a customer can give. b = bucket: save (we can help her continue), fixp (product team), fixo (operations), keep (happy). */
const REASONS = {
  early:    { b:'save', en:'No results yet',          hi:'अभी तक कोई असर नहीं' },
  usage:    { b:'save', en:'Not sure I’m using it right', hi:'सही इस्तेमाल का पता नहीं' },
  price:    { b:'save', en:'Feels expensive',         hi:'महंगा लग रहा है' },
  reaction: { b:'save', en:'Itching or redness',      hi:'खुजली या लालपन' },
  texture:  { b:'fixp', en:'Too sticky or thick',     hi:'बहुत चिपचिपा या गाढ़ा' },
  smell:    { b:'fixp', en:'Don’t like the smell',    hi:'गंध पसंद नहीं' },
  taste:    { b:'fixp', en:'Don’t like the taste',    hi:'स्वाद पसंद नहीं' },
  delivery: { b:'fixo', en:'Delivery problem',        hi:'डिलीवरी की दिक्कत' },
  site:     { b:'fixo', en:'Website was slow or failed', hi:'वेबसाइट धीमी थी या चली नहीं' },
  happy:    { b:'keep', en:'Loving it',               hi:'पसंद आ रहा है' }
};
const CHIPS_FOR = {
  rollon:   ['early','usage','texture','smell','price','reaction','delivery','happy'],
  gummies:  ['early','usage','taste','price','reaction','delivery','happy'],
  bodywash: ['early','usage','smell','price','reaction','delivery','happy']
};

/* SAMPLE reviews, written for the demo. Every star level is shown on purpose. */
const SAMPLE_REVIEWS = [
  { pk:'rollon', stars:2, week:3,  ch:'nykaa',  batch:'BW26K0412', t:'Week 3 and honestly nothing yet. The roll-on feels a bit sticky on my roots. Keeping going because the pack says 3 months.' },
  { pk:'rollon', stars:4, week:7,  ch:'site',   batch:'BW26J0233', t:'Tiny baby hairs at my temples around week 6. Twice a day is hard, I manage once on most days.' },
  { pk:'rollon', stars:1, week:5,  ch:'amazon', batch:'BW26H0871', t:'Itchy scalp from week 2. Stopped, and the free doctor told me to patch test first. Should have been told earlier.' },
  { pk:'rollon', stars:5, week:12, ch:'nykaa',  batch:'BW26F0150', t:'Month 3 is when I finally saw it. Parting looks less wide. Almost quit at week 5.' },
  { pk:'rollon', stars:3, week:6,  ch:'myntra', batch:'BW26K0412', t:'Less hair fall maybe? Hard to tell. Price adds up if I need three bottles.' },
  { pk:'rollon', stars:2, week:4,  ch:'nykaa',  batch:'BW26K0412', t:'The smell stays on my pillow. Not bad, just strong. Results too early to say.' },
  { pk:'gummies', stars:3, week:4, ch:'site',   batch:'BW26J1187', t:'Too sweet for me. Nails look better. Hair fall same so far.' },
  { pk:'gummies', stars:5, week:14, ch:'amazon', batch:'BW26E0402', t:'3.5 months in and the hair fall in the shower is clearly less. Took the full course.' },
  { pk:'gummies', stars:1, week:2, ch:'nykaa',  batch:'BW26J1187', t:'Pack arrived late and a little squashed. Gummies stuck together.' },
  { pk:'gummies', stars:4, week:8, ch:'site',   batch:'BW26H0300', t:'Week 8 and shedding is down a bit. Wish there was a bigger pack, I reorder every month.' },
  { pk:'bodywash', stars:4, week:3, ch:'amazon', batch:'BW26K0930', t:'Back bumps calmer by week 3. A little drying, I moisturise after.' },
  { pk:'bodywash', stars:2, week:2, ch:'amazon', batch:'BW26K0930', t:'Made my skin dry at first. Not sure if I should continue.' },
  { pk:'bodywash', stars:5, week:8, ch:'site',   batch:'BW26G0711', t:'Two months, chest acne mostly gone. Marks still fading.' }
];
