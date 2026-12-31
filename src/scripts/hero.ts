import { WorldModel, HORIZON, type Vec } from './world-model';
import { InkFluid } from './ink-fluid';

const root = document.querySelector<HTMLElement>('[data-hero]');
if (root) start(root);

function start(root: HTMLElement) {
  const water = root.querySelector<HTMLCanvasElement>('.water')!;
  const lines = root.querySelector<HTMLCanvasElement>('.lines')!;
  const copy = root.querySelector<HTMLElement>('.copy')!;
  const status = root.querySelector<HTMLElement>('[data-status]')!;
  const pause = root.querySelector<HTMLButtonElement>('[data-pause]')!;
  const ctx = lines.getContext('2d')!;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let W = 0, H = 0, dpr = 1, wm: WorldModel, fluid: InkFluid | null = null;
  let ink = '20,22,31', seal = '#b2331b', driven = 0, visible = true, playing = !still.matches, raf = 0;
  let trail: Vec[] = [];

  const free = (): [number, number, number, number] =>
    W > 820 ? [0.42, 0.95, 0.12, 0.86] : [0.12, 0.88, 0.1, 0.44];   // where idle exploration happens

  function size() {
    W = root.clientWidth; H = root.clientHeight; dpr = Math.min(2, devicePixelRatio || 1);
    lines.width = W * dpr; lines.height = H * dpr;
    const fd = Math.min(dpr, 1.5); water.width = Math.round(W * fd); water.height = Math.round(H * fd);
    const f = free(), a = W / H;
    wm = new WorldModel(a, { x: a * f[0] * 1.05, y: (f[2] + f[3]) / 2 });
    wm.goal = { x: a * f[1] * 0.85, y: f[2] + 0.1 };
    trail = [];
    try { fluid ? fluid.resize() : (fluid = new InkFluid(water, W < 820 ? 480 : 720)); }
    catch { fluid = null; water.hidden = true; }
    const r = root.getBoundingClientRect(), c = copy.getBoundingClientRect();
    if (fluid) fluid.calm = [(c.left - r.left) / W - 0.05, 1 - (c.bottom - r.top) / H - 0.05, (c.right - r.left) / W + 0.04, 1 - (c.top - r.top) / H + 0.05];
    colours();
  }
  function colours() {
    const dark = document.documentElement.dataset.theme === 'dark';
    ink = dark ? '236,236,240' : '20,22,31'; seal = dark ? '#ec6a4a' : '#b2331b';
    if (fluid) fluid.ink = dark ? [0.9, 0.9, 0.92] : [0.075, 0.082, 0.115];
  }

  let last = 0, acc = 0, tick = 0, wander = 0;
  function advance(dt: number) {
    const p0 = { ...wm.pos };
    wm.step(dt); tick++;
    if (tick % 6 === 1) wm.plan();
    if (tick - driven > 300 && tick > wander) {           // idle: go and look where it knows least
      const f = free(), a = W / H; wm.goal = wm.leastKnown(a * f[0], a * f[1], f[2], f[3]); wander = tick + 170;
    }
    trail.push({ ...wm.pos }); if (trail.length > 46) trail.shift();
    if (fluid) {
      const a = W / H, sp = Math.hypot(wm.vel.x, wm.vel.y), q = 0.6 + 0.4 * Math.sin(tick * 0.045);
      const A: [number, number] = [p0.x / a, p0.y], B: [number, number] = [wm.pos.x / a, wm.pos.y];
      // Slow brush: wide and wet. Fast brush: thin and dry.
      const r = Math.max(0.006, 0.017 - 0.02 * sp) * (0.8 + 0.35 * q);
      const nx = -wm.vel.y / (sp || 1), ny = wm.vel.x / (sp || 1);
      for (let b = -3; b <= 3; b++) {                      // bristles, each running dry at its own pace
        const load = Math.max(0, 0.55 + 0.6 * Math.sin(tick * (0.021 + 0.006 * b) + b * 2.3)), o = (b / 3) * r;
        const ox = (nx * o) / a, oy = ny * o;
        fluid.stroke([A[0] + ox, A[1] + oy], [B[0] + ox, B[1] + oy], r * 0.34, 0.5 * load * (0.5 + 0.5 * q));
      }
      fluid.push(B, [wm.vel.x * 0.05, wm.vel.y * 0.05], 0.035);
      if (tick % 3 === 0 && wm.rollouts.length) {          // imagined endings bleed into the paper
        const o = wm.rollouts[(tick / 3) % wm.rollouts.length | 0].path, i = (22 + (Math.random() * 22 | 0)) * 2;
        const e: [number, number] = [o[i] / a, o[i + 1]];
        fluid.stroke(e, [o[i - 2] / a, o[i - 1]], 0.012, 0.016);
      }
      fluid.step(dt, wm.vortices);
    }
  }

  function draw() {
    fluid?.draw();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
    const bands = 6, costs = wm.rollouts.map((r) => r.cost), lo = Math.min(...costs), hi = Math.max(...costs, lo + 1e-6);
    for (const r of wm.rollouts) {
      const good = 1 - (r.cost - lo) / (hi - lo);
      for (let b = 0; b < bands; b++) {                    // fine at the brush, wide and pale far ahead
        const s = Math.floor((b * HORIZON) / bands), e = Math.min(HORIZON - 1, Math.floor(((b + 1) * HORIZON) / bands));
        const k = b / bands;
        ctx.beginPath();
        b === 0 ? ctx.moveTo(wm.pos.x * H, wm.pos.y * H) : ctx.moveTo(r.path[s * 2] * H, r.path[s * 2 + 1] * H);
        for (let t = s + 1; t <= e; t++) ctx.lineTo(r.path[t * 2] * H, r.path[t * 2 + 1] * H);
        ctx.strokeStyle = `rgba(${ink},${(0.36 * (1 - k) ** 1.5 + 0.02) * (0.55 + 0.45 * good)})`;
        ctx.lineWidth = 0.8 + k * k * 9; ctx.stroke();
      }
    }
    if (!fluid && trail.length > 1) {
      for (let i = 1; i < trail.length; i++) { ctx.beginPath(); ctx.moveTo(trail[i - 1].x * H, trail[i - 1].y * H); ctx.lineTo(trail[i].x * H, trail[i].y * H); ctx.lineWidth = 12 * (i / trail.length); ctx.strokeStyle = `rgba(${ink},.9)`; ctx.stroke(); }
    }
    ctx.fillStyle = `rgb(${ink})`; ctx.beginPath(); ctx.arc(wm.pos.x * H, wm.pos.y * H, 5.5, 0, 7); ctx.fill();
    ctx.fillStyle = seal; const g = 6; ctx.beginPath(); ctx.roundRect(wm.goal.x * H - g, wm.goal.y * H - g, g * 2, g * 2, 2.5); ctx.fill();
  }

  let said = '';
  function say() {
    const s = wm.surprise > 0.24 && wm.steps > 40 ? 'Surprised. This water does not move the way it expected.'
      : wm.spread() > 0.04 ? 'Unsure here, so its imagined futures spread out.'
      : 'It knows this water now, so its futures agree.';
    if (s !== said) status.textContent = said = s;
  }

  function frame(t: number) {
    raf = 0;
    if (!playing || !visible || document.hidden) return;
    acc = Math.min(0.05, acc + (t - (last || t)) / 1000); last = t;
    let n = 0;
    while (acc >= 1 / 60 && n++ < 3) { advance(1 / 60); acc -= 1 / 60; }
    draw(); if (tick % 45 === 0) say();
    raf = requestAnimationFrame(frame);
  }
  function go() { if (!raf && playing && visible) { last = 0; raf = requestAnimationFrame(frame); } }
  function settle(n = 420) { for (let i = 0; i < n; i++) advance(1 / 60); draw(); say(); }   // one still frame

  const at = (e: PointerEvent): Vec => { const r = root.getBoundingClientRect(); return { x: (e.clientX - r.left) / H, y: (e.clientY - r.top) / H }; };
  root.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch' && !e.isPrimary) return; const p = at(e); wm.goal = { x: p.x, y: Math.min(0.96, Math.max(0.04, p.y)) }; driven = tick; });
  root.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('a,button')) return;
    const p = at(e as PointerEvent); wm.goal = p; driven = tick; wm.stir(p.x, p.y);
    if (!playing) settle(90);
  });
  const label = () => { pause.textContent = playing ? 'Pause' : 'Play'; };
  pause.addEventListener('click', () => { playing = !playing; label(); go(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; go(); }).observe(root);
  document.addEventListener('visibilitychange', go);
  new MutationObserver(() => { colours(); draw(); }).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  let rz = 0, w0 = 0;
  new ResizeObserver(() => {
    if (root.clientWidth === w0) return;                   // ignore phone address-bar height changes
    w0 = root.clientWidth; clearTimeout(rz); rz = window.setTimeout(() => { size(); playing ? go() : settle(); }, W ? 150 : 0);
  }).observe(root);
  label();
}
