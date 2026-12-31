/**
 * A small, real world model. Nothing here is scripted.
 *
 * The world: a point agent in water. Hidden currents push it around.
 *   velocity' = control + push(position) - DRAG * velocity
 * The agent knows its own motors and the drag. It does NOT know push(), and has to learn it.
 *
 * The model: Bayesian linear regression on a grid of Gaussian bumps, updated online (recursive
 * least squares). Near places it has visited the posterior is tight; elsewhere it is still the prior.
 *
 * Planning: try many plans in imagination and keep the one that gets closest to the goal.
 * The futures you see: that one plan, rolled out in WORLDS different worlds drawn from the posterior.
 * Where the model knows the water they agree and the fan is narrow. Where it does not, the fan opens.
 */
export const DRAG = 1.6;
const MAX_U = 0.95;
const COLS = 9, ROWS = 6, M = COLS * ROWS;
const NOISE = 0.02;          // observation noise variance
const PRIOR = 0.09;          // prior variance of each weight
const WORLDS = 16;           // posterior samples
const GX = 25, GY = 16;      // lookup grid for fast rollouts
export const PLANS = 28;
export const HORIZON = 46;
const DT = 1 / 24;           // rollout step, seconds

export type Vec = { x: number; y: number };
export type Rollout = { path: Float32Array; cost: number };
type Vortex = { x: number; y: number; r: number; s: number };

const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.28318 * Math.random());

export class WorldModel {
  w: number;                                  // world width in units of its height
  pos: Vec; vel: Vec = { x: 0, y: 0 }; goal: Vec;
  vortices: Vortex[];
  rollouts: Rollout[] = [];
  surprise = 0;
  steps = 0;
  private bestKnots: Float64Array | null = null;
  private P = new Float64Array(M * M);        // posterior covariance (shared by both axes)
  private W = [new Float64Array(M), new Float64Array(M)];
  private grids: Float32Array[] = [];         // sampled push fields
  private phiGrid: Float64Array[] = [];
  private lx: number; private ly: number;

  constructor(width: number, start: Vec) {
    this.w = width;
    this.pos = { ...start }; this.goal = { ...start };
    this.lx = width / (COLS - 2); this.ly = 1 / (ROWS - 2);
    for (let i = 0; i < M; i++) this.P[i * M + i] = PRIOR;
    const W = width;
    this.vortices = [
      { x: W * 0.3, y: 0.3, r: 0.3, s: 1 },
      { x: W * 0.62, y: 0.62, r: 0.32, s: -1.1 },
      { x: W * 0.86, y: 0.24, r: 0.26, s: 1.1 },
      { x: W * 0.1, y: 0.8, r: 0.26, s: -0.8 },
    ];
    for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++)
      this.phiGrid.push(this.phi((i / (GX - 1)) * W, j / (GY - 1)));
    this.sampleWorlds();
  }

  /** The true current. The model never reads this directly. */
  current(x: number, y: number): Vec {
    let u = 0, v = 0;
    for (const k of this.vortices) {
      const dx = (x - k.x) / k.r, dy = (y - k.y) / k.r;
      const g = 0.42 * k.s * Math.exp(-(dx * dx + dy * dy));
      u -= dy * g; v += dx * g;
    }
    return { x: u, y: v };
  }

  private phi(x: number, y: number) {
    const f = new Float64Array(M);
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
      const dx = x / this.lx - (i - 0.5), dy = y / this.ly - (j - 0.5);
      f[j * COLS + i] = Math.exp(-0.62 * (dx * dx + dy * dy));
    }
    return f;
  }

  /** One recursive least-squares update from one observed transition. */
  private learn(x: number, y: number, tx: number, ty: number) {
    const f = this.phi(x, y), P = this.P, Pf = new Float64Array(M);
    for (let i = 0; i < M; i++) { let s = 0; for (let j = 0; j < M; j++) s += P[i * M + j] * f[j]; Pf[i] = s; }
    let q = NOISE, ex = tx, ey = ty;
    for (let i = 0; i < M; i++) { q += f[i] * Pf[i]; ex -= this.W[0][i] * f[i]; ey -= this.W[1][i] * f[i]; }
    const err = Math.hypot(ex, ey);
    this.surprise += (err - this.surprise) * 0.08;
    for (let i = 0; i < M; i++) {
      const k = Pf[i] / q;
      this.W[0][i] += k * ex; this.W[1][i] += k * ey;
      for (let j = 0; j < M; j++) P[i * M + j] -= k * Pf[j];
    }
    // The water can change. A large error where the model was confident reopens its uncertainty there.
    const add = err > 0.22 ? 0.006 : 0.00002;
    for (let i = 0; i < M; i++) P[i * M + i] = Math.min(PRIOR, P[i * M + i] + add * f[i]);
  }

  /** Draw whole worlds from the posterior: W + chol(P) z. */
  private sampleWorlds() {
    const L = new Float64Array(M * M), P = this.P;
    for (let i = 0; i < M; i++) for (let j = 0; j <= i; j++) {
      let s = P[i * M + j];
      for (let k = 0; k < j; k++) s -= L[i * M + k] * L[j * M + k];
      L[i * M + j] = i === j ? Math.sqrt(Math.max(s, 1e-9)) : s / L[j * M + j];
    }
    this.grids = [];
    for (let n = 0; n < WORLDS; n++) {
      const ws = [0, 1].map((a) => {
        const z = Float64Array.from({ length: M }, gauss), w = new Float64Array(M);
        for (let i = 0; i < M; i++) { let s = this.W[a][i]; for (let k = 0; k <= i; k++) s += L[i * M + k] * z[k]; w[i] = s; }
        return w;
      });
      const g = new Float32Array(GX * GY * 2);
      this.phiGrid.forEach((f, c) => {
        let u = 0, v = 0;
        for (let i = 0; i < M; i++) { u += f[i] * ws[0][i]; v += f[i] * ws[1][i]; }
        g[c * 2] = u; g[c * 2 + 1] = v;
      });
      this.grids.push(g);
    }
  }

  private lookup(g: Float32Array, x: number, y: number, out: Vec) {
    const fx = Math.max(0, Math.min(GX - 1.001, (x / this.w) * (GX - 1)));
    const fy = Math.max(0, Math.min(GY - 1.001, y * (GY - 1)));
    const i = fx | 0, j = fy | 0, a = fx - i, b = fy - j, c = (j * GX + i) * 2, d = c + GX * 2;
    out.x = (g[c] * (1 - a) + g[c + 2] * a) * (1 - b) + (g[d] * (1 - a) + g[d + 2] * a) * b;
    out.y = (g[c + 1] * (1 - a) + g[c + 3] * a) * (1 - b) + (g[d + 1] * (1 - a) + g[d + 3] * a) * b;
  }

  /** Score PLANS imagined plans, keep the best, then imagine it in every sampled world. */
  plan() {
    this.sampleWorlds();
    const K = 4;
    let best = Infinity, bestK: Float64Array | null = null;
    for (let n = 0; n < PLANS; n++) {
      const knots = new Float64Array(K * 2);
      const spread = n === 0 ? 0 : 0.35;
      for (let k = 0; k < K * 2; k++) knots[k] = spread * gauss() + (this.bestKnots ? this.bestKnots[k] * 0.5 : 0);
      const { cost } = this.imagine(this.grids[n % WORLDS], knots, K);
      if (cost < best) { best = cost; bestK = knots; }
    }
    this.bestKnots = bestK;
    this.rollouts = this.grids.map((g) => this.imagine(g, bestK!, K));
  }

  private imagine(g: Float32Array, knots: Float64Array, K: number): Rollout {
      let x = this.pos.x, y = this.pos.y, vx = this.vel.x, vy = this.vel.y, cost = 0;
      const path = new Float32Array(HORIZON * 2), push = { x: 0, y: 0 };
      for (let t = 0; t < HORIZON; t++) {
        const k = Math.min(K - 1, ((t * K) / HORIZON) | 0);
        const u = this.control(x, y, vx, vy, knots[k * 2], knots[k * 2 + 1]);
        this.lookup(g, x, y, push);
        vx += (u.x + push.x - DRAG * vx) * DT; vy += (u.y + push.y - DRAG * vy) * DT;
        x += vx * DT; y += vy * DT;
        path[t * 2] = x; path[t * 2 + 1] = y;
        cost += Math.hypot(x - this.goal.x, y - this.goal.y) + 0.02 * (u.x * u.x + u.y * u.y);
      }
      return { path, cost };
  }

  private control(x: number, y: number, vx: number, vy: number, bx: number, by: number): Vec {
    let ux = (this.goal.x - x) * 2.6 - vx * 0.7 + bx, uy = (this.goal.y - y) * 2.6 - vy * 0.7 + by;
    const m = Math.hypot(ux, uy);
    if (m > MAX_U) { ux *= MAX_U / m; uy *= MAX_U / m; }
    return { x: ux, y: uy };
  }

  /** Advance the real world by dt, then learn from what actually happened. */
  step(dt: number) {
    const b = this.bestKnots, u = this.control(this.pos.x, this.pos.y, this.vel.x, this.vel.y, b ? b[0] : 0, b ? b[1] : 0);
    const c = this.current(this.pos.x, this.pos.y), x0 = this.pos.x, y0 = this.pos.y;
    const ax = u.x + DRAG * c.x - DRAG * this.vel.x, ay = u.y + DRAG * c.y - DRAG * this.vel.y;
    // What the agent can measure: how much it accelerated beyond what its motors and drag explain.
    const seenX = ax - u.x + DRAG * this.vel.x + 0.05 * gauss(), seenY = ay - u.y + DRAG * this.vel.y + 0.05 * gauss();
    this.vel.x += ax * dt; this.vel.y += ay * dt;
    this.pos.x = Math.max(0.02, Math.min(this.w - 0.02, this.pos.x + this.vel.x * dt));
    this.pos.y = Math.max(0.03, Math.min(0.97, this.pos.y + this.vel.y * dt));
    if (++this.steps % 2 === 0) this.learn(x0, y0, seenX, seenY);
  }

  /** Average distance between imagined end points: how unsure the model is right now. */
  spread() {
    let mx = 0, my = 0; const e = (HORIZON - 1) * 2, r = this.rollouts;
    if (!r.length) return 0;
    for (const o of r) { mx += o.path[e]; my += o.path[e + 1]; }
    mx /= r.length; my /= r.length;
    return r.reduce((s, o) => s + Math.hypot(o.path[e] - mx, o.path[e + 1] - my), 0) / r.length;
  }

  /** Curiosity: of a few candidate places, the one the model knows least about. */
  leastKnown(xMin: number, xMax: number, yMin = 0.12, yMax = 0.88): Vec {
    let best = -1, at = { x: xMax, y: 0.5 };
    for (let n = 0; n < 14; n++) {
      const x = xMin + Math.random() * (xMax - xMin), y = yMin + Math.random() * (yMax - yMin), f = this.phi(x, y);
      let v = 0;
      for (let i = 0; i < M; i++) { let s = 0; for (let j = 0; j < M; j++) s += this.P[i * M + j] * f[j]; v += f[i] * s; }
      v += Math.random() * 0.02;
      if (v > best) { best = v; at = { x, y }; }
    }
    return at;
  }

  /** The visitor drops a new whirlpool. The model is not told. */
  stir(x: number, y: number) {
    const s = Math.random() < 0.5 ? -1.4 : 1.4;
    this.vortices.push({ x, y, r: 0.24, s });
    if (this.vortices.length > 7) this.vortices.splice(4, 1);
  }
}
