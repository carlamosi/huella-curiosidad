// Cerebro 3D con WebGL puro (sin librerías). Corteza real de SPM12, estructuras profundas como mallas del atlas
// Neuromorphometrics y grupos del análisis. No pinta ningún resultado: muestra dónde se miró.
// Generado por scripts/make-brain.py. Si WebGL falla, queda el esquema SVG.
import data from '../data/brain-regions.json';

type V3 = [number, number, number];
type V4 = [number, number, number, number];
type B3 = [V3, V3, V3];
type Group = { id: string; role: string; es: string; en: string; cov: Record<string, [number, number]> | null };
const root = document.querySelector<HTMLElement>('#cerebro');
const canvas = root?.querySelector<HTMLCanvasElement>('.brain__gl') ?? null;
const gl = canvas?.getContext('webgl', { antialias: true, alpha: true }) ?? null;

const BASES: Record<string, B3> = {
  lat: [[0, -1, 0], [0, 0, 1], [-1, 0, 0]],
  med: [[0, 1, 0], [0, 0, 1], [1, 0, 0]],
  dor: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
};
const PLAN: V3 = [0.94, 0.96, 1];
const AUD: V3 = [0.31, 0.455, 1];
const VIS: V3 = [1, 0.56, 0.18];
const CORTEX: V3 = [0.42, 0.46, 0.54];
const DEEP: V3 = [0.27, 0.31, 0.39];
const STRIPE_Z = -45; // la franja inferior (z de −60 a −45 mm) es donde la cobertura cae (results.md, RS3)
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const rot = (v: V3, axis: V3, ang: number): V3 => {
  const c = Math.cos(ang), s = Math.sin(ang), k = cross(axis, v), d = dot(axis, v) * (1 - c);
  return [v[0] * c + k[0] * s + axis[0] * d, v[1] * c + k[1] * s + axis[1] * d, v[2] * c + k[2] * s + axis[2] * d];
};
const clone = (b: B3): B3 => [[...b[0]], [...b[1]], [...b[2]]];
const mixc = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

async function init() {
  if (!root || !canvas || !gl) return;
  // La malla solo se pide cuando la sección está cerca.
  await new Promise<void>((ok) => {
    const io = new IntersectionObserver((es) => es[0].isIntersecting && (io.disconnect(), ok()), { rootMargin: '900px 0px' });
    io.observe(root);
  });
  const meta = await (await fetch('/brain/brain-meta.json')).json();
  const buf = await (await fetch('/brain/brain.bin')).arrayBuffer();
  const { nv, nvAll, nf, nfAll, scale } = meta as { nv: number; nvAll: number; nf: number; nfAll: number; scale: number };
  let o = 0;
  const pos = new Int16Array(buf, o, nvAll * 3); o += nvAll * 6;
  const fac = new Uint16Array(buf, o, nfAll * 3); o += nfAll * 6;
  const vreg = new Uint8Array(buf, o, nvAll);

  const P = new Float32Array(nvAll * 3);
  for (let i = 0; i < P.length; i++) P[i] = pos[i] / scale;
  const N = new Float32Array(P.length);
  for (let i = 0; i < nfAll; i++) {
    const a = fac[i * 3], b = fac[i * 3 + 1], c = fac[i * 3 + 2];
    const u: V3 = [P[b * 3] - P[a * 3], P[b * 3 + 1] - P[a * 3 + 1], P[b * 3 + 2] - P[a * 3 + 2]];
    const w: V3 = [P[c * 3] - P[a * 3], P[c * 3 + 1] - P[a * 3 + 1], P[c * 3 + 2] - P[a * 3 + 2]];
    const n = cross(u, w);
    for (const v of [a, b, c]) for (let k = 0; k < 3; k++) N[v * 3 + k] += n[k];
  }
  for (let i = 0; i < nvAll; i++) N.set(norm([N[i * 3], N[i * 3 + 1], N[i * 3 + 2]]), i * 3);
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (let i = 0; i < nv; i++)
    for (let k = 0; k < 3; k++) {
      lo[k] = Math.min(lo[k], P[i * 3 + k]);
      hi[k] = Math.max(hi[k], P[i * 3 + k]);
    }
  const C: V3 = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
  const R = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2;

  const sh = (t: number, s: string) => {
    const x = gl.createShader(t)!;
    gl.shaderSource(x, s);
    gl.compileShader(x);
    return x;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(
    prog,
    sh(
      gl.VERTEX_SHADER,
      `attribute vec3 aP; attribute vec3 aN; attribute vec4 aA; attribute vec4 aB; attribute float aI;
      uniform vec3 uR, uU, uB, uC; uniform float uS, uAsp, uMix, uClip;
      varying vec4 vC; varying vec3 vN; varying float vX; varying float vI; varying vec2 vS;
      void main(){
        vec3 d = aP - uC;
        gl_Position = vec4(dot(d,uR)*uS/uAsp, dot(d,uU)*uS, -dot(d,uB)/400.0, 1.0);
        vN = vec3(dot(aN,uR), dot(aN,uU), dot(aN,uB));
        vC = mix(aA, aB, uMix); vX = aP.x * uClip; vI = aI; vS = aP.yz;
      }`,
    ),
  );
  gl.attachShader(
    prog,
    sh(
      gl.FRAGMENT_SHADER,
      `precision mediump float;
      varying vec4 vC; varying vec3 vN; varying float vX; varying float vI; varying vec2 vS;
      uniform float uPick, uInside, uCortex, uStripe;
      void main(){
        if (vX > 0.5) discard;
        bool glass = uInside > 0.5 && uCortex > 0.5;
        if (glass && vN.z < 0.0) discard;
        if (uPick > 0.5) {
          if (glass && vC.a < 0.5) discard;
          if (abs(vI - floor(vI + 0.5)) > 0.06) discard;
          gl_FragColor = vec4(vI / 255.0, 0.0, 0.0, 1.0); return;
        }
        vec3 n = normalize(vN);
        float key = max(dot(n, normalize(vec3(-0.35,0.55,0.75))), 0.0);
        float rim = pow(1.0 - max(n.z, 0.0), 2.5);
        vec3 lit = vC.rgb * (0.32 + 0.78 * key) + rim * 0.22 * vec3(0.75,0.82,1.0);
        float a = glass ? vC.a : 1.0;
        if (uStripe > 0.5 && vS.y < ${STRIPE_Z.toFixed(1)} && vS.y > -60.0) {
          float st = step(0.5, fract((vS.y + vS.x) * 0.2));
          lit = mix(lit, vec3(0.97,0.98,1.0), 0.7 * st);
          a = max(a, st * 0.9);
        }
        gl_FragColor = vec4(lit * a, a);
      }`,
    ),
  );
  gl.linkProgram(prog);
  gl.useProgram(prog);
  const un = (n: string) => gl.getUniformLocation(prog, n);
  const mk = (data: ArrayBufferView, target: number = gl.ARRAY_BUFFER, usage: number = gl.STATIC_DRAW) => {
    const b = gl.createBuffer()!;
    gl.bindBuffer(target, b);
    gl.bufferData(target, data, usage);
    return b;
  };
  const bP = mk(P), bN = mk(N), bI = mk(fac, gl.ELEMENT_ARRAY_BUFFER);
  const colA = new Float32Array(nvAll * 4), colB = new Float32Array(colA.length);
  const bA = mk(colA, gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW), bB = mk(colB, gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW);
  const attr = (b: WebGLBuffer, n: string, size = 3) => {
    const l = gl.getAttribLocation(prog, n);
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.enableVertexAttribArray(l);
    gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0);
  };
  const ids = new Float32Array(nvAll);
  for (let i = 0; i < nvAll; i++) ids[i] = vreg[i];
  attr(bP, 'aP'); attr(bN, 'aN'); attr(bA, 'aA', 4); attr(bB, 'aB', 4); attr(mk(ids), 'aI', 1);
  gl.enable(gl.DEPTH_TEST);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); // la salida ya va premultiplicada

  const regs = data.regions as { id: number; name: string; deep: boolean; g: number }[];
  const groups = data.groups as Group[];
  let pilot = '00', layer = 'a', inside = true, mix = 1, clip = 0, raf = 0;
  const frac = (g: Group) => (g.cov ? g.cov[pilot][0] / g.cov[pilot][1] : 1);
  // Color y opacidad (solo con la corteza transparente) de cada región según la capa.
  const colorOf = (r: number): V4 => {
    const rg = regs[r];
    const g = groups[rg.g];
    const base: V3 = rg.deep ? DEEP : CORTEX;
    const dim = rg.deep ? 1 : 0.3;
    if (!g) return [...base, dim];
    if (layer === 'a') return g.role === 'plan' ? [...PLAN, 0.95] : [...base, dim];
    if (layer === 'b') return g.role === 'aud' ? [...AUD, 0.95] : g.role === 'vis' ? [...VIS, 0.95] : [...base, dim];
    // capa c: lo que se midió poco. Cuanto más tenue, menos vóxeles dentro de la zona medida.
    return g.cov ? [...mixc(DEEP, PLAN, frac(g)), 0.95] : [...base, dim];
  };
  const fill = (out: Float32Array) => {
    const cache = regs.map((_, r) => colorOf(r));
    for (let i = 0; i < nvAll; i++) out.set(vreg[i] === 255 ? [...CORTEX, 0.3] : cache[vreg[i]], i * 4);
  };
  let basis = clone(BASES.lat);
  let target: B3 | null = null;
  fill(colA); fill(colB);
  const upload = () => {
    gl.bindBuffer(gl.ARRAY_BUFFER, bA); gl.bufferSubData(gl.ARRAY_BUFFER, 0, colA);
    gl.bindBuffer(gl.ARRAY_BUFFER, bB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, colB);
  };
  upload();

  const draw = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3fv(un('uR'), basis[0]); gl.uniform3fv(un('uU'), basis[1]); gl.uniform3fv(un('uB'), basis[2]);
    gl.uniform3fv(un('uC'), C);
    gl.uniform1f(un('uS'), 1 / (R * 1.08)); gl.uniform1f(un('uAsp'), w / h);
    gl.uniform1f(un('uMix'), mix); gl.uniform1f(un('uClip'), clip);
    gl.uniform1f(un('uInside'), inside ? 1 : 0); gl.uniform1f(un('uStripe'), layer === 'c' ? 1 : 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bI);
    // 1) estructuras profundas, opacas; 2) corteza (transparente si se mira por dentro)
    gl.uniform1f(un('uCortex'), 0);
    gl.drawElements(gl.TRIANGLES, (nfAll - nf) * 3, gl.UNSIGNED_SHORT, nf * 3 * 2);
    gl.uniform1f(un('uCortex'), 1);
    if (inside && !picking) { gl.enable(gl.BLEND); gl.depthMask(false); }
    gl.drawElements(gl.TRIANGLES, nf * 3, gl.UNSIGNED_SHORT, 0);
    gl.disable(gl.BLEND); gl.depthMask(true);
  };
  const tip = root.querySelector<HTMLElement>('.brain__tip');
  const L = JSON.parse(root.dataset.tip ?? '{}') as Record<string, string>;
  const lang = document.documentElement.lang === 'en' ? 'en' : 'es';
  let picking = false;
  let pickBusy = false;
  const pick = (cx: number, cy: number) => {
    const r = canvas.getBoundingClientRect(), dpr = canvas.width / r.width;
    const x = Math.floor((cx - r.left) * dpr), y = Math.floor((r.bottom - cy) * dpr);
    gl.enable(gl.SCISSOR_TEST); gl.scissor(x, y, 1, 1);
    picking = true; gl.uniform1f(un('uPick'), 1); draw();
    const px = new Uint8Array(4); gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    picking = false; gl.disable(gl.SCISSOR_TEST); gl.uniform1f(un('uPick'), 0); draw();
    return px[3] === 255 && px[0] < regs.length ? px[0] : -1;
  };
  const tipText = (id: number) => {
    const rg = regs[id], g = groups[rg.g];
    if (!g) return rg.name;
    const side = rg.name.startsWith('Left') ? L.left : rg.name.startsWith('Right') ? L.right : '';
    const c = g.cov?.[pilot];
    const cov = c ? ` · ${c[0]} ${L.of} ${c[1]} ${L.vox} (${Math.round((100 * c[0]) / c[1])} %)` : '';
    return `${g[lang]}${side ? ` (${side})` : ''} · ${L[g.role]}${cov}`;
  };
  const showTip = (cx: number, cy: number) => {
    if (!tip || pickBusy) return;
    pickBusy = true;
    requestAnimationFrame(() => {
      pickBusy = false;
      const id = pick(cx, cy);
      if (id < 0) { tip.hidden = true; return; }
      tip.textContent = tipText(id);
      tip.hidden = false;
      const st = tip.offsetParent!.getBoundingClientRect();
      tip.style.left = `${cx - st.left + 14}px`; tip.style.top = `${cy - st.top + 14}px`;
    });
  };
  const orth = () => {
    const r = norm(basis[0]);
    const u = norm(cross(basis[2], r));
    basis = [r, u, cross(r, u)];
  };
  const tick = () => {
    raf = 0;
    let busy = false;
    if (target) {
      const f = reduce ? 1 : 0.14;
      const tg = target;
      basis = basis.map((v, i) => v.map((x, k) => x + (tg[i][k] - x) * f)) as B3;
      orth();
      const err = basis.reduce((s, v, i) => s + Math.hypot(v[0] - tg[i][0], v[1] - tg[i][1], v[2] - tg[i][2]), 0);
      if (err < 0.002) { basis = clone(tg); target = null; } else busy = true;
    }
    if (mix < 1) { mix = Math.min(1, mix + (reduce ? 1 : 0.08)); busy = busy || mix < 1; }
    draw();
    if (busy) raf = requestAnimationFrame(tick);
  };
  const render = () => { if (!raf) raf = requestAnimationFrame(tick); };

  const recolor = () => { colA.set(colB); fill(colB); mix = 0; upload(); render(); };
  const setView = (v: string) => {
    if (!BASES[v]) return;
    clip = v === 'med' ? 1 : 0;
    target = clone(BASES[v]);
    render();
  };
  root.addEventListener('change', (e) => {
    const i = e.target as HTMLInputElement;
    if (i.name === 'brain-view') setView(i.value);
    if (i.name === 'brain-layer') { layer = i.value; root.dataset.layer = layer; recolor(); }
    if (i.name === 'brain-pilot') { pilot = i.value; recolor(); }
    if (i.name === 'brain-inside') { inside = i.checked; render(); }
  });
  setView(root.querySelector<HTMLInputElement>('input[name="brain-view"]:checked')?.value ?? 'lat');

  const turn = (dx: number, dy: number) => {
    target = null;
    basis = basis.map((v) => rot(rot(v, basis[1], dx), basis[0], dy)) as B3;
    orth();
    render();
  };
  let drag: { x: number; y: number } | null = null;
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) { showTip(e.clientX, e.clientY); return; }
    if (tip) tip.hidden = true;
    turn((e.clientX - drag.x) * 0.008, (e.clientY - drag.y) * 0.008);
    drag = { x: e.clientX, y: e.clientY };
  });
  canvas.addEventListener('pointerup', () => (drag = null));
  canvas.addEventListener('pointerleave', () => { if (tip) tip.hidden = true; });
  canvas.addEventListener('keydown', (e) => {
    const s = 0.12;
    const m: Record<string, [number, number]> = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] };
    if (m[e.key]) { e.preventDefault(); turn(m[e.key][0], m[e.key][1]); }
  });
  new ResizeObserver(render).observe(canvas);
  root.classList.add('is-gl');
  draw();
}
init().catch(() => root?.classList.remove('is-gl'));
