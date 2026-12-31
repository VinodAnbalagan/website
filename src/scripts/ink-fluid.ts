/**
 * Ink in water, on the GPU. A standard stable-fluids solver (advect, project, advect dye), with the
 * hidden currents added as a gentle force, so the ink drifts the same way the agent is pushed.
 */
type Target = { tex: WebGLTexture; fbo: WebGLFramebuffer; w: number; h: number };
type Pair = { read: Target; write: Target; swap(): void };

const VERT = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;
const HEAD = `#version 300 es
precision highp float; precision highp sampler2D; in vec2 uv; out vec4 o;`;
const F = {
  splat: `uniform sampler2D t; uniform vec2 a,b; uniform float r,asp; uniform vec3 v;
    void main(){ vec2 s=vec2(asp,1.),p=uv*s,q=a*s,d=b*s-q; float h=clamp(dot(p-q,d)/max(dot(d,d),1e-7),0.,1.);
    float l=length(p-q-d*h); o=vec4(texture(t,uv).xyz+v*exp(-pow(l/r,4.)),1.); }`,
  advect: `uniform sampler2D t,vel; uniform float dt,asp,keep,bleed; uniform vec2 px; uniform vec4 calm;
    void main(){ vec2 c=uv-dt*texture(vel,uv).xy/vec2(asp,1.); vec3 m=texture(t,c).xyz;
    vec3 n=(texture(t,c+vec2(px.x,0.)).xyz+texture(t,c-vec2(px.x,0.)).xyz+texture(t,c+vec2(0.,px.y)).xyz+texture(t,c-vec2(0.,px.y)).xyz)*.25;
    float inside=smoothstep(0.,.05,uv.x-calm.x)*smoothstep(0.,.05,calm.z-uv.x)*smoothstep(0.,.05,uv.y-calm.y)*smoothstep(0.,.05,calm.w-uv.y);
    o=vec4(mix(m,n,bleed)*mix(keep,keep*.955,inside),1.); }`,
  force: `uniform sampler2D t; uniform float asp,k; uniform int n; uniform vec4 vx[8];
    void main(){ vec2 p=vec2(uv.x*asp,1.-uv.y),c=vec2(0.); for(int i=0;i<n;i++){ vec2 d=(p-vx[i].xy)/vx[i].z; c+=vec2(-d.y,d.x)*.42*vx[i].w*exp(-dot(d,d)); }
    vec2 u=texture(t,uv).xy; o=vec4(mix(u,vec2(c.x,-c.y),k),0.,1.); }`,
  div: `uniform sampler2D t; uniform vec2 px; void main(){ float l=texture(t,uv-vec2(px.x,0.)).x,r=texture(t,uv+vec2(px.x,0.)).x,b=texture(t,uv-vec2(0.,px.y)).y,u=texture(t,uv+vec2(0.,px.y)).y; o=vec4(.5*(r-l+u-b),0.,0.,1.); }`,
  press: `uniform sampler2D t,d; uniform vec2 px; void main(){ float s=texture(t,uv-vec2(px.x,0.)).x+texture(t,uv+vec2(px.x,0.)).x+texture(t,uv-vec2(0.,px.y)).x+texture(t,uv+vec2(0.,px.y)).x; o=vec4((s-texture(d,uv).x)*.25,0.,0.,1.); }`,
  grad: `uniform sampler2D t,q; uniform vec2 px; void main(){ vec2 g=.5*vec2(texture(q,uv+vec2(px.x,0.)).x-texture(q,uv-vec2(px.x,0.)).x,texture(q,uv+vec2(0.,px.y)).x-texture(q,uv-vec2(0.,px.y)).x); o=vec4(texture(t,uv).xy-g,0.,1.); }`,
  show: `uniform sampler2D t; uniform vec2 px; uniform vec3 ink;
    float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
    float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
    void main(){ vec2 g=gl_FragCoord.xy; float fib=ns(g*.35)*.5+ns(g*.09)*.5;
    float d=texture(t,uv+(fib-.5)*px*2.2).x;
    float e=length(vec2(texture(t,uv+vec2(px.x,0.)).x-texture(t,uv-vec2(px.x,0.)).x,texture(t,uv+vec2(0.,px.y)).x-texture(t,uv-vec2(0.,px.y)).x));
    float s=smoothstep(.05,.42,d*(.7+.6*fib)); float a=mix(1.-exp(-d*.9),1.-exp(-(d*1.7+e*1.6)),s); a*=.96; o=vec4(ink*a,a); }`,
};

export class InkFluid {
  private gl: WebGL2RenderingContext;
  private prog: Record<string, { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> }> = {};
  private vel!: Pair; private pr!: Pair; private dv!: Target; private dye!: Pair;
  ink: [number, number, number] = [0.08, 0.08, 0.1];
  /** Rectangle (0..1, y up) behind the headline where ink clears quickly, so text stays readable. */
  calm: [number, number, number, number] = [0, 0, 0, 0];

  constructor(private canvas: HTMLCanvasElement, private dyeHeight = 640) {
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl || !gl.getExtension('EXT_color_buffer_float')) throw new Error('no float render targets');
    gl.getExtension('OES_texture_float_linear');
    this.gl = gl;
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
      return s;
    };
    const vs = sh(gl.VERTEX_SHADER, VERT);
    for (const [k, src] of Object.entries(F)) {
      const p = gl.createProgram()!; gl.attachShader(p, vs); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, HEAD + src));
      gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
      const u: Record<string, WebGLUniformLocation | null> = {};
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
        const n = gl.getActiveUniform(p, i)!.name; u[n.replace('[0]', '')] = gl.getUniformLocation(p, n);
      }
      this.prog[k] = { p, u };
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.resize();
  }

  get aspect() { return this.canvas.width / Math.max(1, this.canvas.height); }

  private target(w: number, h: number): Target {
    const gl = this.gl, tex = gl.createTexture()!, fbo = gl.createFramebuffer()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    return { tex, fbo, w, h };
  }
  private pair(w: number, h: number): Pair {
    return { read: this.target(w, h), write: this.target(w, h), swap() { [this.read, this.write] = [this.write, this.read]; } };
  }
  private free(...ts: (Target | undefined)[]) { for (const t of ts) if (t) { this.gl.deleteTexture(t.tex); this.gl.deleteFramebuffer(t.fbo); } }

  resize() {
    this.free(this.vel?.read, this.vel?.write, this.pr?.read, this.pr?.write, this.dv, this.dye?.read, this.dye?.write);
    const a = this.aspect, vh = 112, dh = Math.min(this.dyeHeight, this.canvas.height);
    this.vel = this.pair(Math.round(vh * a), vh); this.pr = this.pair(Math.round(vh * a), vh);
    this.dv = this.target(Math.round(vh * a), vh); this.dye = this.pair(Math.round(dh * a), dh);
  }

  private run(name: string, out: Target | null, set: Record<string, number | number[] | Target>) {
    const gl = this.gl, { p, u } = this.prog[name];
    gl.useProgram(p);
    let unit = 0;
    for (const [k, v] of Object.entries(set)) {
      const l = u[k]; if (!l) continue;
      if (typeof v === 'number') k === 'n' ? gl.uniform1i(l, v) : gl.uniform1f(l, v);
      else if (Array.isArray(v)) k === 'vx' ? gl.uniform4fv(l, v) : v.length === 2 ? gl.uniform2fv(l, v) : v.length === 3 ? gl.uniform3fv(l, v) : gl.uniform4fv(l, v);
      else { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v.tex); gl.uniform1i(l, unit++); }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.fbo : null);
    gl.viewport(0, 0, out ? out.w : this.canvas.width, out ? out.h : this.canvas.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /** Lay a brush segment from a to b (0..1, y down). */
  stroke(a: [number, number], b: [number, number], radius: number, amount: number) {
    this.run('splat', this.dye.write, { t: this.dye.read, a: [a[0], 1 - a[1]], b: [b[0], 1 - b[1]], r: radius, asp: this.aspect, v: [amount, 0, 0] });
    this.dye.swap();
  }
  push(a: [number, number], v: [number, number], radius: number) {
    const p = [a[0], 1 - a[1]];
    this.run('splat', this.vel.write, { t: this.vel.read, a: p, b: p, r: radius, asp: this.aspect, v: [v[0], -v[1], 0] });
    this.vel.swap();
  }

  step(dt: number, vortices: { x: number; y: number; r: number; s: number }[]) {
    const a = this.aspect, V = this.vel, px = [1 / V.read.w, 1 / V.read.h], none = [0, 0, 0, 0];
    this.run('advect', V.write, { t: V.read, vel: V.read, dt, asp: a, keep: 0.995, bleed: 0, px, calm: none }); V.swap();
    this.run('force', V.write, { t: V.read, asp: a, k: 0.05, n: Math.min(8, vortices.length), vx: vortices.slice(0, 8).flatMap((v) => [v.x, v.y, v.r, v.s]) }); V.swap();
    this.run('div', this.dv, { t: V.read, px });
    for (let i = 0; i < 14; i++) { this.run('press', this.pr.write, { t: this.pr.read, d: this.dv, px }); this.pr.swap(); }
    this.run('grad', V.write, { t: V.read, q: this.pr.read, px }); V.swap();
    const D = this.dye;
    this.run('advect', D.write, { t: D.read, vel: V.read, dt: dt * 0.55, asp: a, keep: 0.9972, bleed: 0.045, px: [1 / D.read.w, 1 / D.read.h], calm: this.calm }); D.swap();
  }

  draw() {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    this.run('show', null, { t: this.dye.read, px: [1 / this.dye.read.w, 1 / this.dye.read.h], ink: this.ink });
  }
}
