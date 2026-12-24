/* Moves the squares on a canvas. Each one is pulled to its place by a spring,
   and a moving pointer knocks it out of place. The loop stops once all rest. */
import { W } from "./scenes.js";

const BLEED = 48; // px around the plot, so a knocked square isn't cut off
export const GAP = 0.16; // empty share of each cell

export function createEngine(canvas) {
  const ctx = canvas.getContext("2d");
  let parts = [], picked = null, unit = 1, frame = 0, last = 0, until = 0;

  function size() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = canvas.offsetWidth, h = canvas.offsetHeight;
    if (canvas.width !== Math.round(w * dpr)) canvas.width = Math.round(w * dpr);
    if (canvas.height !== Math.round(h * dpr)) canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, BLEED * dpr, BLEED * dpr);
    unit = (w - BLEED * 2) / W;
  }

  function draw() {
    ctx.clearRect(-BLEED, -BLEED, canvas.width, canvas.height);
    const color = getComputedStyle(canvas).color; // follows the CSS color transition
    ctx.fillStyle = ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    for (const p of parts) {
      if (p.s < 0.05) continue;
      const w = p.s * (1 - GAP) * unit, x = (p.x + (p.s * GAP) / 2) * unit, y = (p.y + (p.s * GAP) / 2) * unit;
      const dim = picked !== null && p.col !== picked ? 0.35 : 1;
      if (p.f < 0.98) { ctx.globalAlpha = 0.75 * dim; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, w - 1); }
      if (p.f > 0.02) { ctx.globalAlpha = Math.min(1, p.f) * dim; ctx.fillRect(x, y, w, w); }
    }
    ctx.globalAlpha = 1;
  }

  function step(now) {
    const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
    last = now;
    let moving = false;
    for (const p of parts) {
      if (p.wait > 0) { p.wait -= dt; moving = true; continue; }
      for (let n = 0; n < 2; n++) { // two half steps keep the spring stable
        const h = dt / 2;
        p.vx += ((p.tx - p.x) * p.k - p.vx * p.c) * h; p.x += p.vx * h;
        p.vy += ((p.ty - p.y) * p.k - p.vy * p.c) * h; p.y += p.vy * h;
      }
      p.s += (p.ts - p.s) * Math.min(1, dt * 9);
      p.f += (p.tf - p.f) * Math.min(1, dt * 12);
      if (Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y) + Math.abs(p.ts - p.s) + Math.abs(p.tf - p.f) < 0.02 && Math.abs(p.vx) + Math.abs(p.vy) < 0.05) {
        p.x = p.tx; p.y = p.ty; p.s = p.ts; p.f = p.tf; p.vx = p.vy = 0;
      } else moving = true;
    }
    draw();
    frame = moving || now < until ? requestAnimationFrame(step) : 0;
  }
  function wake(ms = 0) {
    until = Math.max(until, performance.now() + ms);
    if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); }
  }

  const observer = new ResizeObserver(() => { size(); draw(); });
  observer.observe(canvas);
  size();

  return {
    /* Give every square a new place. Squares the scene doesn't need merge into
       one that it does, and split off again later. */
    show(squares, stagger) {
      const first = parts.length === 0;
      while (parts.length < squares.length) {
        const from = !first ? parts[Math.floor(Math.random() * parts.length)] : null;
        const t = squares[parts.length];
        parts.push({ x: from ? from.x : t.x, y: from ? from.y : t.y, s: first ? t.s : 0, f: t.on ? 1 : 0, vx: 0, vy: 0, wait: 0, k: 120 + Math.random() * 90, c: 15 + Math.random() * 5 });
      }
      parts.forEach((p, i) => {
        const used = i < squares.length;
        const t = squares[used ? i : i % squares.length];
        p.tx = t.x + (used ? 0 : t.s / 2); p.ty = t.y + (used ? 0 : t.s / 2);
        p.ts = used ? t.s : 0; p.tf = t.on ? 1 : 0; p.col = t.col;
        if (stagger) { p.wait = Math.random() * 0.28; p.vx += (Math.random() - 0.5) * 60; p.vy -= Math.random() * 60; }
      });
      wake(700); // long enough for the CSS color change
    },
    pick(col) { picked = col; wake(); },
    knock(px, py, dx, dy) {
      const x = px / unit, y = py / unit, power = Math.min(6, Math.hypot(dx, dy) / unit);
      if (power < 0.15) return;
      for (const p of parts) {
        const rx = p.x + p.s / 2 - x, ry = p.y + p.s / 2 - y, d = Math.hypot(rx, ry), reach = 2.6 + p.s / 2;
        if (d > reach) continue;
        const push = (1 - d / reach) * power * 16;
        p.vx += (rx / (d || 1)) * push + (dx / unit) * 4; p.vy += (ry / (d || 1)) * push + (dy / unit) * 4;
      }
      wake();
    },
    recolor: () => wake(500),
    destroy() { cancelAnimationFrame(frame); observer.disconnect(); },
  };
}
