// The drapes' cloth (#68): the launch film's own drapes, ported. Its fragment shader (DRAPE_FRAG in
// scripts/film/launch.html, branch 70-video-scenes) draws two panes of fluted, frosted glass hung by
// eyelets from a hem. The eyelets sit evenly along the hem, one on each fold; the folds are pinched
// tight there and fall freely lower down, each its own depth and lean, so the randomness grows
// towards the foot. The light comes from the folds' real slope (a height field).
//
// Painted once, closed, at rest (owner, #70: the cloth repainted every frame as its drape moved, a
// frame behind the compositor, and the drapes were never as smooth as the first CSS ones). Each drape
// keeps moving as its CSS moves it (a slide, a scroll timeline, a width), off the main thread, and
// carries its cloth with it; what's behind (a drape's frost layer, moved against it by the CSS) shows
// through the glass, composited by the shader's alpha. Painted again only when a drape's size, its
// box's or its colours change. One WebGL context draws every drape, each copied to its own canvas.
// Without WebGL2 the CSS drapes stay as they were.

type Kind = { sel: string; rib: number; fold?: number; per?: number; scaled?: boolean; closed?: number; over?: boolean; solid?: boolean; soft?: number; glass?: number };

/** Where drapes hang and their fold width when the element sets no --rib (`fold`, when given, sets
 *  how many folds, and rib then only their eyelets' and hem's size; `per` sizes the folds from the box's
 *  longer side, that many to a drape, so a screen on its side keeps the same eyelets, hem and wand
 *  as one the other way up, with fewer folds). `over` drapes have their
 *  frost, a picture the CSS moves against them, behind the glass: the cloth lets it through. `solid`
 *  drapes are fully opaque glass where the others are 90%. `scaled` drapes gather by scaleX (the menu's): the CSS
 *  squeezes their cloth. `closed` drapes part by width (the pages' heads): their cloth is painted at
 *  that fraction of the box, the width they start at, and shows from the leading edge. */
const KINDS: Kind[] = [
  { sel: ".sh-l,.sh-r", rib: 66, over: true, solid: true },
  { sel: ".close .cd", rib: 66, solid: true },
  // eyelets close together, as cloth drawn back to the sides is bunched
  { sel: ".head .hd", rib: 58, fold: 30, closed: 0.505, solid: true },
  { sel: ".mac-desk>.dl,.mac-desk>.dr", rib: 66, over: true, solid: true },
  // the ⌃⌥C desk's screens and their map tiles (#70, owner: they didn't match): a few folds on each,
  // whatever the screen's size; their --rib is in cqw and em, which the cloth can't read
  { sel: ".desk .scr .dl,.desk .scr .dr", rib: 0, per: 5, glass: 0.82 },
  { sel: ".desk .cm-t .dl,.desk .cm-t .dr", rib: 0, per: 2, soft: 0.42, glass: 0.62 },
  // the menu's: words sit on them (owner, #68), so their light and shade at under half the film's
  // (as the app's, Theme.Size.clothContrast) and the cloth clearer, crystal glass more than linen
  { sel: ".pmenu .dl,.pmenu .dr", rib: 0, scaled: true, soft: 0.42, glass: 0.62 },
  { sel: ".dl,.dr", rib: 0 },
];

const FRAG = `#version 300 es
precision highp float;
uniform vec2 res; uniform vec4 view;
uniform float p, t, sc, mov, side, over, N, alpha, soft, glass; uniform vec3 tintA, tintB; out vec4 o;
float h1(float n){ return fract(sin(n*127.1+.7)*43758.5453); }
float hh(vec2 q){ return fract(sin(dot(q, vec2(12.9898,78.233)))*43758.5453); }
float W(){ return .5*p; }
float H(float x, float y, float seed){
  float w = max(W()*res.x, 1.0), u = clamp(x / w, 0.0, 1.0), yy = y/res.y;
  float s = u*N;
  float i0 = floor(s);
  // how far the creases wander, against the film's: less on a drape short for its folds
  float wd = min(1.0, res.y / (res.x*.5/N*14.0));
  s += wd*.32*yy*sin(i0*1.7 + seed + yy*4.2 + t*.45) * (.5 + .5*h1(i0+seed)) + wd*.12*yy*sin(yy*11.0 + i0*2.3 + seed);
  float i = floor(s), f = fract(s);
  float a = .55 + .45*h1(i + seed*3.1);
  f = clamp(f + (h1(i+seed+5.0)-.5)*.35*(1.0-f)*f*4.0, 0.0, 1.0);
  float g = .5 - .5*cos(6.2831853*f);
  float pinch = 1.0 - smoothstep(0.0, 60.0*sc, y);
  g = mix(g, pow(g, .45), pinch);
  float crease = wd*.14*sin((s*.8 + yy*7.0*(h1(floor(s*.5)+seed)-.5))*6.2831853) * smoothstep(.15, 1.0, yy);
  float period = w / N;
  float depth = period * .3 * mix(1.8, 1.0, clamp(W()/.5, 0.0, 1.0));
  return (a*g + crease*a) * depth;
}
vec4 pane(float x, float y, float seed){
  float w = W()*res.x;
  float edge = w + sin(y/res.y*3.0 + t*1.7 + seed)*5.0*sc*mov + (y/res.y)*(y/res.y)*8.0*sc*mov;
  if (x > edge) return vec4(0.0);
  float e = 1.2;
  float hR = H(x+e,y,seed), hL = H(x-e,y,seed);   // reused below for the fold's depth: 4 H, not 6
  float dx = (hR - hL)/(2.0*e), dy = (H(x,y+e,seed) - H(x,y-e,seed))/(2.0*e);
  float rib = sin(x/(22.0*sc)*6.2831853);
  vec3 n = normalize(vec3(-dx*1.4 - rib*.18, -dy*1.4, 1.0));
  vec3 L = normalize(vec3(-.45, -.55, .7));
  float dif = clamp(dot(n, L), 0.0, 1.0);
  float spec = pow(clamp(dot(reflect(-L, n), vec3(0,0,1)), 0.0, 1.0), 26.0);
  vec2 suv = vec2(x/res.x, y/res.y);
  vec3 tint = mix(tintA, tintB, suv.y);
  // depth: each fold's valley in its own shade, deepest just under the eyelets where the cloth
  // bends hardest; the light comes on as the cloth falls free
  float hc = (hR + hL)*.5;
  float dmax = (w/N)*.3*mix(1.8, 1.0, clamp(W()/.5, 0.0, 1.0));
  float hn = clamp(hc/max(dmax, 1e-3), 0.0, 1.0);
  float zone = 1.0 - smoothstep(30.0*sc, 150.0*sc, y);
  float ao = mix(.62, 1.0, hn);
  ao = mix(ao, ao*mix(.5, 1.0, hn), zone);
  ao = mix(ao, 1.0, 1.0 - smoothstep(34.0*sc, 40.0*sc, y));   // the hem is flat, and lit
  float fall = mix(.88, 1.06, smoothstep(40.0*sc, .45*res.y, y));
  float sheen = pow(dif, 5.0)*.14;
  float shade = 1.0 + ((.56 + .58*dif) * ao * fall - 1.0) * soft;
  // The glass is A + B*behind: what's behind (the frost under the canvas, its own layer the CSS
  // moves) comes through at B, so the cloth composites over it exactly as the film's mix did,
  // without sampling it, and the canvas never has to be painted again as the drape moves.
  vec3 A = tint*(over > .5 ? .22 : .58)*shade + spec*.3 + (sheen + rib*.025) * soft;
  float B = (over > .5 ? .8 : .441)*shade;
  float m = 1.0 - .24*smoothstep(w-12.0*sc, w, x);
  A *= m; B *= m;
  A += (hh(vec2(x,y)) - .5)*.05;
  float hem = (1.0 - smoothstep(34.0*sc, 40.0*sc, y))*.7;
  A = A*(1.0 + .12*hem) + .04*hem; B *= 1.0 + .12*hem;
  m = 1.0 - .18*(smoothstep(36.0*sc, 38.0*sc, y) - smoothstep(39.0*sc, 41.0*sc, y));
  A *= m; B *= m;
  float al = glass;
  float s = x / max(w, 1.0) * N; float fi = floor(s);
  float ex = (fi + .5)/N * w, ey = 17.0*sc, d = length(vec2(x-ex, y-ey));
  if (d < 9.6*sc) {
    if (d < 4.6*sc) return vec4(0.0);
    float r = (d - 4.6*sc)/(5.0*sc); vec2 q = normalize(vec2(x-ex, y-ey));
    return vec4(mix(vec3(.94,.95,.97), vec3(.45,.48,.56), clamp(.5 + .6*q.y + .3*q.x, 0.0, 1.0)) * (1.0 - .35*abs(r-.5)), 1.0);
  }
  // with no frost behind (over is off), the tint stands in for it, as in the film
  if (over < .5) return vec4((A + B*tint)*al, al);
  return vec4(A*al, al*(1.0 - min(B, 1.0)));
}
void main(){
  float x = view.x + gl_FragCoord.x/view.z, y = view.y + (view.w - gl_FragCoord.y)/view.z;
  o = (side < .5 ? pane(x, y, 1.0) : pane(res.x - x, y, 71.0)) * alpha;   // premultiplied
}`;

interface Drape { el: HTMLElement; cv: HTMLCanvasElement; g: CanvasRenderingContext2D; left: boolean; mean: number; kind: Kind; key: string; gen: number }

const drapes: Drape[] = [];
const byEl = new WeakMap<Element, Drape>();
let gl: WebGL2RenderingContext, glCv: HTMLCanvasElement;
const U: Record<string, WebGLUniformLocation | null> = {};

/** Compiles the shader without holding the page up: where the browser compiles in the background
 *  (KHR_parallel_shader_compile), it's polled each frame and set up once done; elsewhere asking for
 *  the link status waits. Says whether the cloth can run. */
async function setup(): Promise<boolean> {
  glCv = document.createElement("canvas");
  const c = glCv.getContext("webgl2", { premultipliedAlpha: true, preserveDrawingBuffer: true, alpha: true, antialias: false });
  if (!c) return false;
  gl = c;
  const par = gl.getExtension("KHR_parallel_shader_compile");
  const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, "#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0,1);}"));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (par) while (!gl.getProgramParameter(prog, par.COMPLETION_STATUS_KHR)) await new Promise(requestAnimationFrame);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  for (const n of ["res", "view", "p", "t", "sc", "mov", "side", "over", "N", "alpha", "soft", "glass", "tintA", "tintB"]) U[n] = gl.getUniformLocation(prog, n);
  return true;
}

/** A CSS colour (hex or rgb) as 0..1 channels. */
function rgb(s: string): [number, number, number] {
  s = s.trim();
  const hex = s.match(/^#([0-9a-f]{6})$/i)?.[1];
  if (hex) return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
  const m = s.match(/[\d.]+/g)?.map(Number) ?? [];
  return m.length >= 3 ? [m[0] / 255, m[1] / 255, m[2] / 255] : [0.933, 0.945, 0.973];
}

const sized = new ResizeObserver(() => kick());

/** Hangs a cloth on every drape found that has none, reading what it needs from them all before
 *  changing any (a read after each change made the browser redo the page's styles every time:
 *  half a second on load). */
function hangAll(found: [HTMLElement, Kind][]) {
  const ribs = found.map(([el]) => parseFloat(getComputedStyle(el).getPropertyValue("--rib")));
  found.forEach(([el, kind], i) => {
    const cv = document.createElement("canvas");
    const g = cv.getContext("2d");
    if (!g) return;
    const left = /(^|\s)(dl|sh-l|cd-l|l)(\s|$)/.test(el.className.toString());
    // the cloth sits in a clip the drape's own size, held at the drape's leading edge, so a drape
    // that parts by width (a head's) shows less of it, as if it slid
    const clip = document.createElement("span");
    clip.className = "cloth"; clip.setAttribute("aria-hidden", "true");
    cv.style[left ? "right" : "left"] = "0";
    clip.append(cv); el.prepend(clip);
    const d: Drape = { el, cv, g, left, mean: kind.rib || (ribs[i] > 0 ? ribs[i] * 1.6 : 30), kind, key: "", gen: -1 };
    drapes.push(d); byEl.set(el, d);
    // a drape that parts by width changes size as it moves; its box is what counts
    if (!kind.closed) sized.observe(el);
    if (el.parentElement) sized.observe(el.parentElement);
  });
}

/** Paints a drape, closed, if its size, its box's or its colours changed since it was last painted.
 *  What it changes in the page is handed back, to be done once every drape has been read. */
function draw(d: Drape): (() => void) | void {
  const el = d.el, box = el.parentElement;
  if (!box) return;
  const bw = box.clientWidth, bh = box.clientHeight || el.offsetHeight;
  const W = d.kind.closed ? Math.round(bw * d.kind.closed) : el.offsetWidth, H = el.offsetHeight;
  if (!W || !H || !bw) return;
  const cs = getComputedStyle(el);
  const full = Math.min(devicePixelRatio || 1, W * H > 400_000 ? 1.25 : 2);
  const tintA = cs.getPropertyValue("--drape-a"), tintB = cs.getPropertyValue("--drape-b");
  const key = `${W}x${H}@${full}|${bw}x${bh}|${tintA}|${tintB}`;
  if (key === d.key) return;
  d.key = key;
  const p = Math.min(1, W / (bw * 0.5)), x0 = d.left ? 0 : bw - W;
  const mean = d.kind.per ? (Math.max(bw, bh) * 0.5) / d.kind.per : d.mean;
  const sc = mean / 66, N = Math.max(2, Math.round((bw * 0.5) / (d.kind.fold ?? mean)));
  const cw = Math.max(1, Math.round(W * full)), ch = Math.max(1, Math.round(H * full));
  if (glCv.width < cw || glCv.height < ch) { glCv.width = Math.max(glCv.width, cw); glCv.height = Math.max(glCv.height, ch); }
  gl.viewport(0, 0, cw, ch);
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  const a = rgb(tintA || "#EEF1F8"), b = rgb(tintB || "#D2D9EA");
  gl.uniform2f(U.res, bw, bh);
  // the drawn pixels, in the box's points: from the drape's left edge when closed, at full, ch tall
  gl.uniform4f(U.view, x0, 0, full, ch);
  gl.uniform1f(U.p, p); gl.uniform1f(U.t, 0); gl.uniform1f(U.sc, sc); gl.uniform1f(U.mov, 0);
  gl.uniform1f(U.side, d.left ? 0 : 1); gl.uniform1f(U.over, d.kind.over ? 1 : 0); gl.uniform1f(U.N, N);
  gl.uniform1f(U.alpha, d.kind.solid ? 1 : 0.9);
  gl.uniform1f(U.soft, d.kind.soft ?? 1); gl.uniform1f(U.glass, d.kind.glass ?? 0.95);
  gl.uniform3f(U.tintA, a[0], a[1], a[2]); gl.uniform3f(U.tintB, b[0], b[1], b[2]);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  d.cv.width = cw; d.cv.height = ch;
  // the viewport sits at the GL canvas's bottom-left
  d.g.drawImage(glCv, 0, glCv.height - ch, cw, ch, 0, 0, cw, ch);
  // the wand hangs from the leading eyelet, half a fold in from the leading edge
  const lead = `${((p * bw * 0.5) / N / 2).toFixed(1)}px`;
  return () => { d.cv.style.width = `${W}px`; el.setAttribute("data-cloth", ""); el.style.setProperty("--lead", lead); el.style.setProperty("--u", `${sc.toFixed(3)}px`); };
}

// Paint what changed: the drapes you can see (or nearly) in the next frame, the rest one at a time
// when the page is idle, so a drape out of sight (the Mac's, before the run) is ready before it
// slides in and never costs a frame while something moves.
let raf = 0, idle = 0, gen = 0;
const shown = (d: Drape) => {
  if (!d.el.checkVisibility?.({ visibilityProperty: true })) return false;
  const r = d.el.parentElement!.getBoundingClientRect();
  return r.bottom > -innerHeight && r.top < innerHeight * 2;
};
const frame = () => {
  raf = 0;
  let rest = false;
  const writes: (() => void)[] = [];
  for (const d of drapes) {
    if (d.gen === gen || !d.el.isConnected) continue;
    if (shown(d)) { d.gen = gen; const w = draw(d); if (w) writes.push(w); } else rest = true;
  }
  for (const w of writes) w();
  if (rest && !idle) idle = (window.requestIdleCallback ?? setTimeout)(later, { timeout: 3000 });
};
const later = () => {
  idle = 0;
  const d = drapes.find((d) => d.gen !== gen && d.el.isConnected);
  if (!d) return;
  d.gen = gen; draw(d)?.();
  idle = (window.requestIdleCallback ?? setTimeout)(later, { timeout: 3000 });
};
function kick() { gen++; if (!raf) raf = requestAnimationFrame(frame); }

function scan(root: ParentNode = document) {
  const found: [HTMLElement, Kind][] = [];
  const seen = new Set<Element>();
  for (const kind of KINDS) root.querySelectorAll<HTMLElement>(kind.sel).forEach((el) => { if (!byEl.has(el) && !seen.has(el)) { seen.add(el); found.push([el, kind]); } });
  if (found.length) hangAll(found);
}

export async function cloth() {
  if (!(await setup())) return document.documentElement.classList.add("draped");
  scan();
  gen++; frame();

  // painted: the drapes may part (src/styles/mac/drapes.css and page.css hold them closed on plain glass till now)
  document.documentElement.classList.add("draped");
  for (const ev of ["click", "keydown"]) addEventListener(ev, kick, { passive: true, capture: true });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", kick);
  // drapes added later (the menu, the HUD) get their cloth as they arrive; the theme changing repaints
  new MutationObserver((ms) => {
    let go = false;
    for (const m of ms) {
      if (m.type === "childList") {
        for (const n of m.addedNodes) if (n instanceof HTMLElement && !n.classList.contains("cloth")) { scan(n.parentNode ?? n); go = true; break; }
      } else go = true;
    }
    if (go) kick();
  }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-state", "data-real", "data-theme", "data-dark"] });
}
