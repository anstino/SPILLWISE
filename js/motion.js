/* spillwise: scroll motion. Elements ease in as they enter the view; the hero drifts a little
   against the scroll on desktop. Everything is off for reduced motion. */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const app = document.getElementById('app');
  if (!app || reduce || !('IntersectionObserver' in window)) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

  const tag = () => {
    app.querySelectorAll('.steps3 > div, .cta-card, .card, .tl-card, .fact, .use-list li').forEach((n, i) => {
      if (n.dataset.rv) return;
      n.dataset.rv = '1';
      n.classList.add('rv');
      n.style.transitionDelay = Math.min(i % 4, 3) * 70 + 'ms';
      io.observe(n);
    });
  };
  new MutationObserver(tag).observe(app, { childList: true, subtree: true });
  tag();

  const photo = () => {
    const p = app.querySelector('.hero-photo');
    if (!p || window.innerWidth < 921) return;
    const y = Math.max(0, Math.min(120, window.scrollY * 0.08));
    p.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)';
  };
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { photo(); ticking = false; });
  }, { passive: true });
})();
