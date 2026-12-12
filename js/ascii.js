/* spillwise: the hero is a living ASCII portrait of the amber figure, covering the whole hero.
   Each glyph takes the colour of the pixels under it. Light areas get the faintest glyph, so no gaps show.
   The figure sways slightly. startHeroAscii(canvas) pauses off screen and draws once for reduced motion. */
(function () {
  const RAMP = ' .:-=+*#%@';                       // light to dark; the bright sky uses the faintest dot, never a blank
  const SRC = 'assets/hero-amber-sun.png';
  const CROP = [0, 120, 640, 400];                 // head, shoulders and marsh of the portrait
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let img = null, ready = null;
  const load = () => ready || (ready = new Promise(res => {
    img = new Image(); img.decoding = 'async';
    img.onload = () => res(img); img.onerror = () => res(null); img.src = SRC;
  }));

  window.startHeroAscii = async function (canvas) {
    if (!canvas || canvas.dataset.live) return;
    canvas.dataset.live = '1';
    const source = await load();
    if (!source || !canvas.isConnected) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let cols = 0, rows = 0, base = null, rgb = null, cellW = 6, cellH = 9, sway = 0.9;

    // Build the glyph grid for the current hero size: small cells, cover-fitted portrait.
    const build = () => {
      const w = canvas.clientWidth || 360, h = canvas.clientHeight || 560;
      cellW = w < 921 ? 5 : 6; cellH = cellW * 1.2;
      cols = Math.max(24, Math.floor(w / cellW)); rows = Math.max(24, Math.floor(h / cellH));
      const sample = document.createElement('canvas'); sample.width = cols; sample.height = rows;
      const sctx = sample.getContext('2d', { willReadFrequently: true });
      const sw = CROP[2], sh = CROP[3];
      const sp = Math.max((cols * cellW) / sw, (rows * cellH) / sh);   // cover in screen pixels, so the portrait is never stretched
      const dw = sw * sp / cellW, dh = sh * sp / cellH;                 // the same scale, in glyph cells
      sctx.drawImage(source, CROP[0], CROP[1], sw, sh, (cols - dw) / 2, (rows - dh) / 2, dw, dh);
      const px = sctx.getImageData(0, 0, cols, rows).data;
      base = new Float32Array(cols * rows); rgb = new Uint8Array(cols * rows * 3);
      for (let i = 0; i < cols * rows; i++) {
        const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2];
        base[i] = (0.3 * r + 0.59 * g + 0.11 * b) / 255;
        const m = (r + g + b) / 3, k = 2.2;            // lift saturation: ochre, yellow and brown read as colour
        rgb[i * 3] = Math.max(0, Math.min(255, 1.05 * (m + (r - m) * k)));
        rgb[i * 3 + 1] = Math.max(0, Math.min(255, 1.05 * (m + (g - m) * k)));
        rgb[i * 3 + 2] = Math.max(0, Math.min(255, 1.05 * (m + (b - m) * k)));
      }
    };
    const fit = () => {
      const w = canvas.clientWidth || 360, h = canvas.clientHeight || 560;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.textBaseline = 'top';
      build();
    };
    fit();
    let resizeTimer = 0;
    new ResizeObserver(() => { clearTimeout(resizeTimer); resizeTimer = setTimeout(fit, 120); }).observe(canvas);

    const draw = t => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      const cw = w / cols, ch = h / rows;
      ctx.clearRect(0, 0, w, h);
      ctx.font = `600 ${(cw / 0.6).toFixed(2)}px "DM Mono", monospace`;
      for (let y = 0; y < rows; y++) {
        const sx0 = Math.sin(t * 0.7 + y * 0.1) * sway;   // the figure breathes side to side, very gently
        for (let x = 0; x < cols; x++) {
          const sx = Math.max(0, Math.min(cols - 1, Math.round(x + sx0)));
          const i = y * cols + sx;
          const ripple = 0.05 * Math.sin(x * 0.28 - t * 1.2) * Math.sin(y * 0.2 + t * 0.5);
          const v0 = Math.max(0, Math.min(1, base[i] + ripple));
          const v = Math.pow(v0, 1.9);
          const idx = Math.max(1, Math.floor((1 - v) * (RAMP.length - 1)));   // never blank: gaps are filled with faint dots
          const yel = v > 0.4 ? 0.5 : 0;
          const R = rgb[i * 3] * (1 - yel) + 176 * yel, G = rgb[i * 3 + 1] * (1 - yel) + 98 * yel, B = rgb[i * 3 + 2] * (1 - yel) + 14 * yel;
          ctx.fillStyle = `rgb(${R | 0},${G | 0},${B | 0})`;
          ctx.fillText(RAMP[idx], x * cw, y * ch);
        }
      }
    };
    if (reduce) { draw(0); return; }
    let t = 0, last = 0, running = false, raf = 0;
    const loop = now => {
      if (!running) return;
      if (now - last > 80) { last = now; t += 0.1; draw(t); }     // about 12 frames a second
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting && !running) { running = true; raf = requestAnimationFrame(loop); }
      else if (!e.isIntersecting && running) { running = false; cancelAnimationFrame(raf); }
    }));
    io.observe(canvas);
  };
})();
