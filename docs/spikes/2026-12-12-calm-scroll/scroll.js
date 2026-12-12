/* Exploration only (DIV-2). The three scroll behaviours of ADR 0019 on plain HTML: the page's markup names the steps,
   this script plays them. Until it takes a box over (`data-live`) the box is an ordinary block with its final drawing. */
const ARRIVES = 0.72; // the message arrives at 72% of a step; the rest is time to read
const CROP = 7 / 12; // the width of the board a phone shows
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function scrollStories(root = document) {
  const still = matchMedia("(prefers-reduced-motion: reduce)"), phone = matchMedia("(max-width: 760px)"), stacked = matchMedia("(max-width: 1000px)");
  const low = matchMedia("(max-height: 520px)"), flat = matchMedia("(max-height: 520px), (max-width: 1000px) and (min-aspect-ratio: 1/1)");
  const jobs = [], undo = [];

  function scene(box, count) {
    const frame = box.querySelector(".ds-scroll-scene"), svg = frame.querySelector("svg"), whole = svg.getAttribute("viewBox");
    const [x0, y0, W, H] = whole.split(/[ ,]+/).map(Number);
    const parts = [...svg.querySelectorAll("[data-from]")].map((node) => {
      const from = Number(node.dataset.from), to = node.dataset.to === undefined ? count : Number(node.dataset.to);
      if (!Number.isInteger(from) || !Number.isInteger(to) || from < 1 || to < from || to > count) throw new RangeError(`steps ${node.dataset.from} to ${node.dataset.to ?? "the end"} are not inside 1 to ${count}`);
      const lines = node.hasAttribute("data-draw") ? [...node.querySelectorAll("path")].map((path) => ({ path, length: path.getTotalLength() })) : [];
      let way = null;
      if (node.dataset.along) { way = document.createElementNS("http://www.w3.org/2000/svg", "path"); way.setAttribute("d", node.dataset.along); }
      return { node, from, to, lines, way, length: way ? way.getTotalLength() : 0 };
    });
    let cam = null, aim = x0 + W / 2, raf = 0, then = 0, last = "";
    const look = (now) => {
      raf = 0;
      if (!phone.matches) { cam = null; svg.setAttribute("viewBox", whole); frame.style.removeProperty("--ds-scroll-ratio"); return; }
      const w = W * CROP, to = clamp(aim - w / 2, x0, x0 + W - w), dt = Math.min(then ? now - then : 16, 400);
      cam = cam === null || still.matches ? to : cam + (to - cam) * (1 - Math.exp(-dt / 140));
      if (Math.abs(to - cam) < 0.5) cam = to;
      svg.setAttribute("viewBox", `${cam.toFixed(1)} ${y0} ${w} ${H}`);
      frame.style.setProperty("--ds-scroll-ratio", `${w} / ${H}`);
      then = cam === to ? 0 : now;
      if (cam !== to) raf = requestAnimationFrame(look);
    };
    return {
      clear() {
        cancelAnimationFrame(raf); raf = 0; last = ""; cam = null;
        svg.setAttribute("viewBox", whole); frame.style.removeProperty("--ds-scroll-ratio");
        for (const p of parts) { p.node.style.removeProperty("display"); if (p.way) p.node.removeAttribute("transform"); for (const { path } of p.lines) { path.style.removeProperty("stroke-dasharray"); path.style.removeProperty("stroke-dashoffset"); } }
      },
      /** Step `k` (from 1), `f` of it done (0 to 1). */
      paint(k, f, focus) {
        const p = still.matches ? 1 : clamp(f / ARRIVES, 0, 1), key = `${k}:${p.toFixed(3)}:${phone.matches}`;
        if (key === last) return;
        last = key;
        let mover = null;
        for (const part of parts) {
          const on = k >= part.from && k <= part.to;
          part.node.style.display = on ? "inline" : "none";
          for (const { path, length } of part.lines) {
            const drawing = on && k === part.from && p < 1;
            path.style.strokeDasharray = drawing ? `${length * p} ${length + 20}` : "";
            path.style.visibility = drawing && p < 0.01 ? "hidden" : "";
          }
          if (on && part.way) { const at = part.way.getPointAtLength(part.length * p); part.node.setAttribute("transform", `translate(${at.x} ${at.y})`); mover = at.x; }
        }
        aim = mover ?? focus ?? aim;
        if (!raf) raf = requestAnimationFrame(look);
      },
    };
  }

  const focusOf = (node) => (node.dataset.look === undefined ? undefined : Number(node.dataset.look));
  /** Take the box over while the window has room for it; give it back as it was when it has not. */
  const live = (box, tight, take, release) => {
    let on = false;
    const reset = () => { delete box.dataset.live; for (const n of box.querySelectorAll("[data-current]")) n.removeAttribute("data-current"); };
    jobs.push(() => {
      if (tight?.matches) { if (on) { on = false; release(); reset(); } return; }
      if (!on) { on = true; box.dataset.live = ""; }
      take();
    });
    undo.push(() => { if (on) release(); reset(); });
  };

  const KINDS = {
    /* The box is the timeline: `--steps` gives its height, the stage sticks, the scroll plays. */
    pinned(box) {
      const stage = box.querySelector(".ds-scroll-stage"), steps = [...box.querySelectorAll(".ds-scroll-steps > li")], n = steps.length;
      const { paint, clear } = scene(box, n);
      const ticks = document.createElement("div"); ticks.className = "ds-scroll-ticks";
      const travel = () => box.offsetHeight - stage.offsetHeight;
      const buttons = steps.map((step, i) => {
        const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", step.textContent.trim()); b.append(document.createElement("i"));
        b.addEventListener("click", () => scrollTo({ top: box.getBoundingClientRect().top + scrollY + (travel() * (i + 0.8)) / n, behavior: still.matches ? "auto" : "smooth" }));
        return b;
      });
      ticks.append(...buttons); stage.append(ticks); box.style.setProperty("--steps", n);
      undo.push(() => { ticks.remove(); box.style.removeProperty("--steps"); });
      live(box, low, () => {
        const at = clamp((stage.getBoundingClientRect().top - box.getBoundingClientRect().top) / travel(), 0, 0.9999) * n, i = Math.floor(at);
        paint(i + 1, at - i, focusOf(steps[i]));
        steps.forEach((s, j) => s.toggleAttribute("data-current", j === i));
        buttons.forEach((b, j) => { b.style.setProperty("--done", j < i ? 1 : j === i ? (at - i).toFixed(3) : 0); if (j === i) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
      }, clear);
    },
    /* The paragraphs pass, the drawing stays: each section owns the next `data-steps` steps. */
    walk(box) {
      let sum = 0;
      const texts = [...box.querySelectorAll("[data-steps]")].map((node) => { const n = Number(node.dataset.steps), first = sum + 1; if (!Number.isInteger(n) || n < 1) throw new RangeError(`data-steps must be a whole number from 1, found ${node.dataset.steps}`); sum += n; return { node, first, n }; });
      const { paint, clear } = scene(box, sum), frame = box.querySelector(".ds-scroll-scene");
      live(box, flat, () => {
        const top = stacked.matches ? frame.getBoundingClientRect().bottom : 0, line = top + (innerHeight - top) * 0.55;
        let now = texts[0];
        for (const t of texts) if (t.node.getBoundingClientRect().top <= line) now = t;
        const r = now.node.getBoundingClientRect(), at = clamp((line - r.top) / r.height, 0, 0.9999) * now.n, i = Math.floor(at);
        paint(now.first + i, at - i, focusOf(now.node));
        texts.forEach((t) => t.node.toggleAttribute("data-current", t === now));
      }, clear);
    },
    /* The list passes, the fixed picture answers the question being read. */
    index(box) {
      const items = [...box.children];
      live(box, stacked, () => {
        let now = items[0];
        for (const i of items) if (i.firstElementChild.getBoundingClientRect().top <= innerHeight * 0.5) now = i;
        items.forEach((i) => i.toggleAttribute("data-current", i === now));
      }, () => {});
    },
  };

  for (const box of root.querySelectorAll("[data-scroll]")) {
    try { KINDS[box.dataset.scroll](box); } catch (error) { console.error("scrollStories: this box stays still", box, error); }
  }
  let tick = 0;
  const run = () => { tick = 0; for (const job of jobs) job(); };
  const ask = () => { if (!tick) tick = requestAnimationFrame(run); };
  addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); still.addEventListener("change", ask);
  run();
  return () => { cancelAnimationFrame(tick); removeEventListener("scroll", ask); removeEventListener("resize", ask); still.removeEventListener("change", ask); for (const back of undo) back(); };
}
