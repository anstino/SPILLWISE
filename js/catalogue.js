/* Working plans for every product in the ring. Loaded after data.js and rail.js.
   The three original demo packs keep their full plans in data.js; the other nine get a category plan built here.
   Plans are general care guidance, not medical advice. Claims are kept to what the pack says. */
(function () {
  const CAT = [
    [/SPF|Sun/i,      'sun',     ['Apply generously 15 minutes before going out, on every exposed area.', 'Reapply every 2 to 3 hours, and after sweating or swimming.', 'If your skin reacts or stings, stop and check with a doctor.']],
    [/Shampoo/i,      'shampoo', ['Wet your hair and massage into the scalp, not just the lengths.', 'Leave for 2 minutes, then rinse well.', 'Use 2 to 3 times a week, or as the pack says.']],
    [/Wash/i,         'wash',    ['Use on wet skin in the shower, and lather gently.', 'Rinse thoroughly. Use once a day unless the pack says otherwise.', 'Stop if irritation lasts more than a day or two.']],
    [/Roll|Serum/i,   'roll',    ['Roll or apply to the area in thin, even strokes.', 'Use twice a day, after washing and drying the area.', 'Give it at least 8 to 12 weeks before judging the result.']],
    [/Lotion|Urea/i,  'lotion',  ['Apply to clean, slightly damp skin, once or twice a day.', 'Massage in until it sinks in.', 'Give it 2 to 4 weeks. Stop if you notice redness or burning.']],
    [/Gumm/i,         'gummy',   ['Take as directed on the pack, after a meal.', 'Same time every day, so no day gets missed.', 'Gummies support a diet. They do not replace it.']],
    [/./,             'other',   ['Use as directed on the pack.', 'Keep to the same routine every day.', 'Stop and check with a doctor if you have a reaction.']]
  ];
  const STAGES = [[1,4,'Settling in','Little to see yet. This is normal.'],[5,8,'Building up','Changes, if any, start to show around here.'],[9,12,'Month 3','Keep going. Consistency matters more than strength.'],[13,16,'After 3 months','Keep the routine if it is helping.']];
  const SHAPE = { roll:'roller', gummy:'jar', lotion:'bottle', wash:'bottle', shampoo:'bottle', serum:'bottle', sun:'bottle', other:'bottle' };
  RAIL.forEach(r => {
    if (BATCHES[r.c]) return;                               // the three demo packs are already complete
    const [, cat, use] = CAT.find(([re]) => re.test(r.n + ' ' + r.s)) || CAT[CAT.length - 1];
    const key = 'p_' + r.c;
    PRODUCTS[key] = {
      weeks: 12, packDays: 30, price: r.p, mrp: r.p, alt: null, shape: SHAPE[cat] || 'bottle', url: 'https://bebodywise.com/shop/all',
      en: { name: r.n, size: r.s, short: r.n.length > 26 ? r.n.slice(0, 24).trim() + '…' : r.n, use, stages: STAGES,
            claim: 'Directions taken from the general use guide for this product type. Check the pack for the exact directions.' }
    };
    BATCHES[r.c] = { pk: key, made: '2026-10-01', lab: 'Batch check on the pack', channel: 'site', story: 'Ordered on bebodywise.com', sample: false };
  });
})();
