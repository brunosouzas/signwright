/* The scroll tells the story. One engine for every scene on the page:
   a scene is an inline SVG whose elements name the steps they belong to. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 760px)'), stacked = matchMedia('(max-width: 1000px)'), low = matchMedia('(max-height: 520px)');
  const flat = matchMedia('(max-height: 520px), (max-width: 1000px) and (min-aspect-ratio: 1/1)'); // the walking text: no room for the drawing and the words
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const W = 960, H = 540, CROP = 560;

  function scene(svg, look, whole) {
    const has = (n, a, k) => n.getAttribute(a).split(' ').includes(String(k));
    const els = [...svg.querySelectorAll('[data-s]')], draw = [...svg.querySelectorAll('[data-draw]')];
    const slides = [...svg.querySelectorAll('.slide')], turns = [...svg.querySelectorAll('.turn')];
    const routes = Object.fromEntries([...svg.querySelectorAll('[data-path]')].map(n => [n.dataset.path, n]));
    const packets = [...svg.querySelectorAll('[data-packet]')];
    let cam = null, aim = W / 2, last = '', raf = 0, then = 0;
    const frame = now => {
      const dt = Math.min(then ? now - then : 16, 400);
      raf = 0;
      if (!narrow.matches || whole.matches) { cam = null; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); return; }
      const to = clamp(aim - CROP / 2, 0, W - CROP);
      cam = cam === null || still.matches ? to : cam + (to - cam) * (1 - Math.exp(-dt / 90));
      if (Math.abs(to - cam) < 0.5) cam = to;
      svg.setAttribute('viewBox', `${cam.toFixed(1)} 0 ${CROP} ${H}`);
      then = cam === to ? 0 : now;
      if (cam !== to) raf = requestAnimationFrame(frame);
    };
    const follow = () => { if (!raf) raf = requestAnimationFrame(frame); };
    narrow.addEventListener('change', follow); whole.addEventListener('change', follow);
    return (k, p) => {
      if (still.matches) p = 1;
      const key = k + ':' + p.toFixed(3);
      if (key === last) return;
      last = key;
      els.forEach(n => { n.style.display = has(n, 'data-s', k) ? '' : 'none'; });
      draw.forEach(n => {
        const l = n.firstElementChild, on = has(n, 'data-draw', k) && p < 1;
        l.style.strokeDasharray = on ? '1 1' : ''; l.style.strokeDashoffset = on ? 1 - p : ''; l.style.visibility = on && p < 0.01 ? 'hidden' : '';
      });
      slides.forEach(n => { n.style.transform = 'translate(' + n.dataset.m.split(' ')[k - 1].split(',').map(v => v + 'px').join(',') + ')'; });
      turns.forEach(n => { n.style.transform = `rotate(${n.dataset.a.split(' ')[k - 1]}deg)`; });
      packets.forEach(n => {
        const me = n.dataset.packet === String(k); n.style.display = me ? '' : 'none';
        if (me) { const r = routes[k], q = r.getPointAtLength(r.getTotalLength() * p); n.setAttribute('transform', `translate(${q.x} ${q.y})`); aim = q.x; }
      });
      if (!routes[k]) aim = look[k] ?? aim;
      follow();
    };
  }

  const jobs = [];

  /* 1. The pinned scene: the whole section is the timeline. */
  document.querySelectorAll('[data-pin]').forEach(box => {
    const steps = JSON.parse(box.querySelector('script').textContent);
    const paint = scene(box.querySelector('.scene svg'), steps.look, low), caps = [...box.querySelectorAll('.caps li')], ticks = [...box.querySelectorAll('.ticks button')];
    const n = steps.n;
    const travel = () => box.offsetHeight - innerHeight;
    let now = 0;
    jobs.push(() => {
      if (low.matches) { paint(n, 1); now = 0; return; }
      const r = box.getBoundingClientRect();
      const at = clamp(-r.top / travel(), 0, 0.9999) * n, k = Math.floor(at) + 1, f = at - k + 1;
      paint(k, clamp(f / 0.72, 0, 1));
      ticks.forEach((b, i) => b.style.setProperty('--f', i < k - 1 ? 1 : i === k - 1 ? f : 0));
      if (k !== now) { now = k; caps.forEach((c, i) => c.classList.toggle('on', i === k - 1)); ticks.forEach((b, i) => i === k - 1 ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')); }
    });
    ticks.forEach((b, i) => b.addEventListener('click', () => {
      const top = box.getBoundingClientRect().top + scrollY + travel() * ((i + 0.75) / n);
      scrollTo({ top, behavior: still.matches ? 'auto' : 'smooth' });
    }));
  });

  /* 2. The text walks, the drawing stays: each paragraph owns some steps. */
  document.querySelectorAll('[data-walk]').forEach(box => {
    const steps = JSON.parse(box.querySelector('script').textContent), paint = scene(box.querySelector('.scene svg'), steps.look, flat);
    const parts = [...box.querySelectorAll('[data-from]')];
    jobs.push(() => {
      if (flat.matches) { paint(steps.n, 1); parts.forEach(p => p.classList.add('on')); return; }
      const line = stacked.matches ? box.querySelector('.scene').getBoundingClientRect().bottom + (innerHeight - box.querySelector('.scene').getBoundingClientRect().bottom) * 0.55 : innerHeight * 0.55;
      let on = parts[0];
      for (const p of parts) if (p.getBoundingClientRect().top <= line) on = p;
      const r = on.getBoundingClientRect(), a = +on.dataset.from, b = +on.dataset.to, n = b - a + 1;
      const at = clamp((line - r.top) / r.height, 0, 0.9999) * n, k = Math.floor(at);
      paint(a + k, clamp((at - k) / 0.72, 0, 1));
      parts.forEach(p => p.classList.toggle('on', p === on));
    });
  });

  /* 3. A list of questions; the fixed picture answers the one being read. */
  document.querySelectorAll('[data-index]').forEach(box => {
    const items = [...box.querySelectorAll('.item')];
    jobs.push(() => {
      const line = innerHeight * 0.5; let on = items[0];
      for (const i of items) if (i.querySelector('.q').getBoundingClientRect().top <= line) on = i;
      items.forEach(i => i.classList.toggle('on', i === on));
    });
    items.forEach(i => i.querySelector('button').addEventListener('click', () => i.querySelector('.q').scrollIntoView({ block: 'center', behavior: still.matches ? 'auto' : 'smooth' })));
  });

  let tick = 0;
  const run = () => { tick = 0; jobs.forEach(j => j()); };
  const ask = () => { if (!tick) tick = requestAnimationFrame(run); };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  document.documentElement.classList.add('js');
  run();
})();
