/* spillwise: scroll reveal. Blocks ease up as they enter the view. Off for reduced motion. */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const app = document.getElementById('app');
  if (!app || reduce || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
  const tag = () => {
    app.querySelectorAll('.how > div, .try, .oneline, .rail, .card, .fact, .countdown').forEach((n, i) => {
      if (n.dataset.rv) return;
      n.dataset.rv = '1';
      const r = n.getBoundingClientRect();
      if (r.top < innerHeight * .94) return; /* already on screen: no fade, no flicker */
      n.classList.add('rv-in');
      n.style.transitionDelay = Math.min(i % 3, 2) * 80 + 'ms';
      io.observe(n);
    });
  };
  new MutationObserver(tag).observe(app, { childList: true, subtree: true });
  tag();
})();
