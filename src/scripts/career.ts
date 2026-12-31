/** Career chart: one brush stroke through time. Height is the kind of work, and data comes from src/data/cv.ts. */
type Item = { id: string; kind: string; title: string; short: string; org: string; date: string; from: string; to?: string; day?: number; field: string; skills: string[]; points: string[]; links?: { label: string; href: string }[]; path?: string };
const host = document.querySelector<HTMLElement>('[data-career]');
if (host) {
  const { items, fields, next, between, today } = JSON.parse(document.getElementById('career-data')!.textContent!) as { items: Item[]; fields: string[]; next: string[]; between: { after: string; text: string[] }[]; today: string };
  const box = host.querySelector<HTMLElement>('.scroll')!, svg = box.querySelector('svg')!, aside = host.querySelector('aside')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
  const num = (d: string, end = false, day?: number) => { const [y, m] = d.split('-').map(Number); return y + (m - 1 + (day ? day / 31 : end ? 1 : 0)) / 12; };
  const now = num(today, true);
  const ruler = document.createElement('canvas').getContext('2d')!;
  const wide = (s: string, font = "500 14px Inter, system-ui, sans-serif") => { ruler.font = font; return ruler.measureText(s).width; };
  const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5; return v - Math.floor(v); };
  const wob = (s: number) => { const i = Math.floor(s), f = s - i, u = f * f * (3 - 2 * f); return rnd(i) * (1 - u) + rnd(i + 1) * u - 0.5; };
  let selected = 'riddles', skill = '', peek = '', shown = calm, w0 = 0;

  /** A closed shape around a centre line, with a hand-wavering width. */
  function brush(pts: number[][], seed: number) {
    const L: string[] = [], R: string[] = [];
    pts.forEach(([x, y, w], i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, p = i / 6 + seed * 50;
      const u = (w / 2) * (1 + 0.5 * wob(p)), v = (w / 2) * (1 + 0.5 * wob(p + 400));
      L.push(`${(x + nx * u).toFixed(1)} ${(y + ny * u).toFixed(1)}`); R.unshift(`${(x - nx * v).toFixed(1)} ${(y - ny * v).toFixed(1)}`);
    });
    return `M${[...L, ...R].join('L')}Z`;
  }
  const ease = (t: number) => t * t * t * (t * (6 * t - 15) + 10);
  function join(a: number[], b: number[], wa: number, wm: number, wb: number) {
    const n = Math.max(10, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 7)), out: number[][] = [];
    for (let i = 1; i < n; i++) { const t = i / n, e = Math.min(1, Math.min(t, 1 - t) * 5); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * ease(t), (t < 0.5 ? wa : wb) * (1 - e) + wm * e]); }
    return out;
  }

  function draw() {
    const w = Math.max(box.clientWidth, 1080), l = 6;
    const stops = [[2004.4, 0], [2021.6, 0.2], [2025, 0.35], [now, 0.79]];
    const X = (d: number) => { let i = 0; while (i < 2 && d > stops[i + 1][0]) i++; const [a, p] = stops[i], [b, q] = stops[i + 1]; return l + (w - l) * (p + ((d - a) / (b - a)) * (q - p)); };
    // Pack labels into lanes, row by row, so new entries find their own space.
    type Placed = Item & { x: number; x1: number; lane: number; left: boolean };
    const placed: Placed[] = []; const lanes: number[] = [];
    fields.forEach((f, r) => {
      const ends: [number, number][][] = [];
      for (const it of items.filter((i) => i.field === f && i.kind !== 'essay' && (i.path || i.kind === 'project')).sort((a, b) => +!!b.path - +!!a.path || num(b.from) - num(a.from))) {
        const span = it.kind !== 'project', x = span ? X(num(it.from)) + 10 : X((num(it.from) + num(it.to ?? today, true)) / 2);
        const x1 = X(it.to ? num(it.to, true) : now), tw = wide(it.short) + 18, left = !span && x > w * 0.6;
        const a = left ? x - tw - 6 : x - 10, b = left ? x + 12 : x + tw + 14;
        let k = 0; while (ends[k]?.some(([p, q]) => a < q && b > p)) k++;
        (ends[k] ??= []).push([a, b]); placed.push({ ...it, x, x1, lane: k, left });
      }
      // Roles or courses that ran alongside the main line get a thin stroke under it, labelled at its end.
      for (const it of items.filter((i) => i.field === f && i.kind !== 'essay' && i.kind !== 'project' && !i.path)) placed.push({ ...it, x: X(num(it.from)) + 10, x1: X(it.to ? num(it.to, true) : now), lane: 0, left: false });
      lanes[r] = Math.max(1, ends.length);
    });
    const side = (f: string) => placed.some((i) => i.field === f && i.kind !== 'project' && !i.path);
    const yc: number[] = []; let y = 14;
    fields.forEach((_, r) => { y += 26 * lanes[r] + 30; yc[r] = y; y += side(fields[r]) ? 62 : 46; });
    const h = y + 18, Y = (f: string) => yc[fields.indexOf(f)], out: string[] = [];

    for (let yr = 2005; yr <= Math.ceil(now); yr++) {
      if (yr < 2025 && yr % 5 && yr !== 2022) continue;
      if (yr > now + 0.01) break;
      out.push(`<line class="guide" x1="${X(yr)}" x2="${X(yr)}" y1="8" y2="${h - 24}"/><text class="soft" x="${X(yr) + 5}" y="${h - 8}">${yr}</text>`);
    }
    // Main line
    const line = items.filter((i) => i.path === 'line').sort((a, b) => num(a.from) - num(b.from));
    const pts: number[][] = []; let prev: number[] | null = null;
    line.forEach((it, i) => {
      const a = X(num(it.from)) + (i ? 18 : 0), after = line[i + 1], b = Math.min(it.to ? X(num(it.to, true)) - 12 : X(now), after ? X(num(after.from)) - 86 : w), yy = Y(it.field);
      if (prev) pts.push(...join(prev, [a, yy], 11, a - prev[0] > 110 ? 2.6 : 6, 11));
      for (let x = a; x <= b; x += 7) pts.push([x, yy + 3 * wob(x / 60), 12]);
      prev = [b, yy];
    });
    const notes = between.map((n) => {
      const i = line.findIndex((e) => e.id === n.after), a = line[i], b = line[i + 1]; if (!a?.to || !b) return '';
      const mx = (X(num(a.to, true)) + X(num(b.from))) / 2, my = (Y(a.field) + Y(b.field)) / 2;
      return `<path class="guide" d="M${mx + 6} ${my + 4}L${mx + 34} ${my + 22}"/>` + n.text.map((t, k) => `<text class="soft" x="${mx + 40}" y="${my + 27 + k * 18}">${esc(t)}</text>`).join('');
    });
    const strokes = [brush(pts, 1)];
    for (const it of items.filter((i) => i.path === 'branch')) {
      const x = X(num(it.from)), b = it.to ? X(num(it.to, true)) : X(now), yy = Y(it.field), p = [[x - 104, Y(fields[0]), 7], ...join([x - 104, Y(fields[0])], [x + 6, yy], 7, 6, 11)];
      for (let q = x + 6; q <= b; q += 7) p.push([q, yy + 3 * wob(q / 60), 11]);
      strokes.push(brush(p, 2));
    }
    for (const it of placed.filter((i) => i.kind !== 'project' && !i.path)) { const p: number[][] = []; for (let q = it.x - 10; q <= it.x1; q += 6) p.push([q, Y(it.field) + 17, 6]); strokes.push(brush(p, 3)); }

    // What comes next: many thin guesses that widen and pale with distance
    const sx = X(now), sy = Y(fields[0]), fans: string[] = [], room = w - sx;
    next.forEach((name, n) => {
      const ty = sy - 46 + n * 74;
      for (let k = 0; k < 9; k++) {
        const end = ty + (rnd(n * 20 + k) - 0.5) * 46, bend = (rnd(n * 31 + k) - 0.5) * 50;
        for (let s = 0; s < 5; s++) {
          const at = (t: number) => [sx + room * 0.4 * t, sy + (end - sy) * ease(t) + bend * Math.sin(t * 3.14) * t], a = at(s / 5), m = at((s + 0.5) / 5), b = at((s + 1) / 5);
          fans.push(`<path class="fan" d="M${a}Q${2 * m[0] - (a[0] + b[0]) / 2} ${2 * m[1] - (a[1] + b[1]) / 2} ${b}" stroke-width="${(1 + s * s * 0.55).toFixed(1)}" opacity="${(0.3 * (1 - s / 5) ** 1.7 + 0.012).toFixed(3)}"/>`);
        }
      }
      const words = name.split(' '), rows = ['']; for (const v of words) wide(rows.at(-1) + ' ' + v, "18px Newsreader, serif") > room * 0.57 ? rows.push(v) : (rows[rows.length - 1] = (rows.at(-1) + ' ' + v).trim());
      rows.forEach((s, i) => fans.push(`<text class="next" x="${sx + room * 0.42}" y="${ty + 6 + (i - (rows.length - 1) / 2) * 21}">${esc(s)}</text>`));
    });

    const ring = (x: number, yy: number, r: number) => `<path class="ring" pathLength="100" d="M${x + r * 0.5} ${yy - r * 0.87}A${r} ${r} 0 1 0 ${x + r * 0.94} ${yy - r * 0.34}"/>`;
    const marks = placed.map((it) => {
      const yy = Y(it.field), ly = yy - 26 - it.lane * 26, label = it.kind !== 'project' && !it.path ? `<text x="${it.x1 + 8}" y="${yy + 22}">${esc(it.short)}</text>` : `<text x="${it.left ? it.x - 13 : it.x + (it.kind === 'project' ? 13 : -8)}" y="${ly + 5}" ${it.left ? 'text-anchor="end"' : ''}>${esc(it.short)}</text>`;
      const body = it.kind === 'project'
        ? `<path class="mark" d="${brush(Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [it.x - 6.5 + 13 * t, ly, 13 * Math.sin(Math.PI * (0.08 + 0.84 * t))]; }), it.x)}"/>${ring(it.x, ly, 11)}<rect x="${it.x - 14}" y="${ly - 14}" width="28" height="28" fill="transparent"/>`
        : `<rect x="${it.x - 10}" y="${yy - (it.path ? 11 : -8)}" width="${Math.max(24, it.x1 - it.x + 10)}" height="${it.path ? 24 : 20}" fill="transparent"/><path class="ring" pathLength="100" d="M${it.x - 8} ${yy + (it.path ? 13 : 24)}L${it.x1} ${yy + (it.path ? 12 : 24)}"/>`;
      return `<g class="it" data-id="${it.id}" tabindex="0" role="button" aria-label="${esc(it.title)}, ${esc(it.date)}">${body}${label}</g>`;
    });
    const essays = items.filter((i) => i.kind === 'essay').map((it) => {
      const x = X(num(it.from, false, it.day)), yy = Y(it.field) + (side(it.field) ? 36 : 20);
      return `<g class="it" data-id="${it.id}" tabindex="0" role="button" aria-label="Essay: ${esc(it.title)}, ${esc(it.date)}"><path class="mark" d="M${x - 1.6} ${yy}l3 1l.6 14l-3.4 -1z"/>${ring(x, yy + 7, 11)}<rect x="${x - 9}" y="${yy - 4}" width="18" height="24" fill="transparent"/></g>`;
    });
    const names = fields.map((f, r) => `<text class="soft" x="${l}" y="${yc[r] + (placed.some((p) => p.field === f && p.x < 220) ? 36 : 5)}">${esc(f)}</text>`);
    svg.setAttribute('width', String(w)); svg.setAttribute('height', String(h)); svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.innerHTML = `<defs><filter id="wet" x="-2%" y="-10%" width="104%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".045 .16" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter>
      <clipPath id="wipe"><rect x="0" y="0" width="${w}" height="${h}"/></clipPath></defs>${names.join('')}<g clip-path="url(#wipe)"><g class="ink" filter="url(#wet)">${strokes.map((d) => `<path d="${d}"/>`).join('')}</g><g>${fans.join('')}</g></g>${notes.join('')}${marks.join('')}${essays.join('')}`;
    host!.style.setProperty('--free', `${yc[2] + (side(fields[2]) ? 74 : 50)}px`);
    paint(); if (box.scrollWidth > box.clientWidth) box.scrollLeft = w * 0.42;
  }

  function wipe() {
    if (shown) return; shown = true;
    const r = svg.querySelector<SVGRectElement>('#wipe rect'); if (!r) return;
    const W = svg.viewBox.baseVal.width, t0 = performance.now(), its = [...svg.querySelectorAll<SVGGElement>('.it')], at = its.map((g) => g.getBBox().x);
    its.forEach((g) => (g.style.opacity = '0'));
    const f = (t: number) => { const k = Math.min(1, (t - t0) / 2400), e = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2; r.setAttribute('width', String(W * e)); its.forEach((g, i) => { if (W * e > at[i]) g.style.opacity = ''; }); if (k < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }

  function paint() {
    svg.querySelectorAll<SVGGElement>('.it').forEach((g) => {
      const it = items.find((i) => i.id === g.dataset.id)!;
      g.classList.toggle('on', it.id === selected); g.classList.toggle('off', !!(peek || skill) && !it.skills.includes(peek || skill));
    });
    const it = items.find((i) => i.id === selected); if (!it) return;
    const links = (it.links ?? []).map((l) => `<a class="chip" href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join('');
    aside.innerHTML = `<h3>${esc(it.title)}</h3><p class="where">${esc(it.org)}<br>${esc(it.date)}</p>${it.points.length > 1 ? `<ul>${it.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` : it.points.map((p) => `<p>${esc(p)}</p>`).join('')}${links ? `<p class="links">${links}</p>` : ''}`;
    aside.classList.toggle('many', it.points.length > 2);
  }
  const choose = (e: Event) => { const g = (e.target as Element).closest<SVGGElement>('.it'); if (g) { selected = g.dataset.id!; paint(); } };
  svg.addEventListener('click', choose);
  svg.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(e); } });
  const bar = document.querySelector<HTMLElement>('[data-skillpick]')!;
  const over = (e: Event) => { const s = (e.target as Element).closest<HTMLElement>('[data-skill]')?.dataset.skill ?? ''; if (s !== peek) { peek = s; paint(); } };
  if (matchMedia('(hover: hover)').matches) { bar.addEventListener('pointerover', over); bar.addEventListener('pointerleave', () => { peek = ''; paint(); }); }
  bar.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-skill]');
    if (b) document.dispatchEvent(new CustomEvent('cv:skill', { detail: b.dataset.skill === skill ? '' : b.dataset.skill }));
  });
  document.addEventListener('cv:skill', (e) => {
    skill = (e as CustomEvent<string>).detail;
    bar.querySelectorAll<HTMLElement>('[data-skill]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.skill === skill))); paint();
  });
  document.addEventListener('cv:item', (e) => { selected = (e as CustomEvent<string>).detail; paint(); });

  document.fonts.ready.then(() => {
    new ResizeObserver(() => { if (box.clientWidth !== w0) { w0 = box.clientWidth; draw(); } }).observe(box);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { wipe(); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(box);
  });
}
