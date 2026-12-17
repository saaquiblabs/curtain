// The drapes' cloth (#68): the launch film's own drapes, ported. Its fragment shader (DRAPE_FRAG in
// scripts/film/launch.html, branch 70-video-scenes) is used here as it is there: two panes of fluted,
// frosted glass hung by eyelets from a hem. The eyelets sit evenly along the hem, one on each fold;
// the folds are pinched tight there and fall freely lower down, each its own depth and lean, so the
// randomness grows towards the foot. The light comes from the folds' real slope (a height field), and
// what's behind is bent through each fold and each rib. Bunched while a drape is drawn back,
// spreading as it closes; a breath of sway while it moves.
//
// Every drape keeps moving as its CSS moves it (a slide, a width, a scroll timeline); this paints
// its cloth on a canvas inside it, in its parent's coordinates, so the glass stays put over what's
// behind while the drape slides. One WebGL context draws every drape and each is copied to its own
// canvas. It paints while something moves and stops a few still frames later, never off screen.
// Without WebGL2 the CSS drapes stay as they were.

type Kind = { sel: string; rib: number; scaled?: boolean; parted?: boolean; frost?: (el: HTMLElement) => string; soft?: number; glass?: number };

/** The picture behind a drape (its frost), as a url, when it has one. */
const urlOf = (bg: string) => bg.match(/url\("?([^")]+)"?\)/)?.[1] ?? "";
const child = (q: string) => (el: HTMLElement) => { const f = el.querySelector<HTMLElement>(q); return f ? urlOf(getComputedStyle(f).backgroundImage) : ""; };

/** Where drapes hang, their fold width when the element sets no --rib, and their frost. `scaled`
 *  drapes gather by scaleX (the menu's): their cloth is painted closed and the CSS squeezes it. */
const KINDS: Kind[] = [
  { sel: ".sh-l,.sh-r", rib: 66, frost: child(".sh-frost") },
  { sel: ".close .cd", rib: 66, frost: child(".cd-frost") },
  { sel: ".head .hd", rib: 58, parted: true, frost: (el) => urlOf(getComputedStyle(el, "::after").backgroundImage) },
  { sel: ".mac-desk>.dl,.mac-desk>.dr", rib: 66, frost: child(".d-frost") },
  // the menu's: words sit on them (owner, #68), so their light and shade at under half the film's
  // (as the app's, Theme.Size.clothContrast) and the cloth clearer, crystal glass more than linen
  { sel: ".pmenu .dl,.pmenu .dr", rib: 0, scaled: true, soft: 0.42, glass: 0.62 },
  { sel: ".dl,.dr", rib: 0 },
];

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D tx; uniform vec2 res; uniform vec4 box; uniform vec4 view;
uniform float p, t, sc, mov, side, hasTx, lod, N, alpha, soft, glass; uniform vec3 tintA, tintB; out vec4 o;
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
  if (seed > 50.0) suv.x = 1.0 - suv.x;
  vec2 ruv = suv + n.xy*vec2(.05, .03) + vec2(rib*.007, 0.0);
  ruv = clamp(ruv, vec2(.002), vec2(.998));
  vec3 tint = mix(tintA, tintB, suv.y);
  // frosted: what's behind, well blurred, bent through each fold and rib
  vec3 img = hasTx > .5 ? textureLod(tx, box.xy + vec2(ruv.x, 1.0 - ruv.y)*box.zw, lod + 1.3).rgb : tint;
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
  vec3 col = mix(img*1.05, tint, .58) * shade + spec*.3 + (sheen + rib*.025) * soft;
  col *= 1.0 - .24*smoothstep(w-12.0*sc, w, x);
  col += (hh(vec2(x,y)) - .5)*.05;
  float hem = 1.0 - smoothstep(34.0*sc, 40.0*sc, y);
  col = mix(col, col*1.12 + .04, hem*.7);
  col *= 1.0 - .18*(smoothstep(36.0*sc, 38.0*sc, y) - smoothstep(39.0*sc, 41.0*sc, y));
  float al = glass;
  float s = x / max(w, 1.0) * N; float fi = floor(s);
  float ex = (fi + .5)/N * w, ey = 17.0*sc, d = length(vec2(x-ex, y-ey));
  if (d < 9.6*sc) {
    if (d < 4.6*sc) { al = 0.0; col = vec3(0.0); }
    else { float r = (d - 4.6*sc)/(5.0*sc); vec2 q = normalize(vec2(x-ex, y-ey));
      col = mix(vec3(.94,.95,.97), vec3(.45,.48,.56), clamp(.5 + .6*q.y + .3*q.x, 0.0, 1.0)) * (1.0 - .35*abs(r-.5)); al = 1.0; }
  }
  return vec4(col, al);
}
void main(){
  float x = view.x + gl_FragCoord.x/view.z, y = view.y + (view.w - gl_FragCoord.y)/view.z;
  vec4 c = side < .5 ? pane(x, y, 1.0) : pane(res.x - x, y, 71.0);
  o = vec4(c.rgb*c.a, c.a) * alpha;
}`;

interface Drape { el: HTMLElement; cv: HTMLCanvasElement; g: CanvasRenderingContext2D; left: boolean; mean: number; kind: Kind; n: number; key: string; geo: string; since: number; seen: boolean }

const drapes: Drape[] = [];
const byEl = new WeakMap<Element, Drape>();
let gl: WebGL2RenderingContext, glCv: HTMLCanvasElement;
const U: Record<string, WebGLUniformLocation | null> = {};
const texs = new Map<string, { tx: WebGLTexture; w: number; h: number } | null>();

/** Compiles the shader without holding the page up: where the browser compiles in the background
 *  (KHR_parallel_shader_compile), it's polled each frame and set up once done; elsewhere asking for
 *  the link status waits, as it always did. Says whether the cloth can run. */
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
  for (const n of ["tx", "res", "box", "view", "p", "t", "sc", "mov", "side", "hasTx", "lod", "N", "alpha", "soft", "glass", "tintA", "tintB"]) U[n] = gl.getUniformLocation(prog, n);
  gl.uniform1i(U.tx, 0);
  return true;
}

/** The frost picture as a texture, loaded once per url (null while it loads or if it fails). */
function texture(url: string) {
  if (!url) return null;
  if (texs.has(url)) return texs.get(url)!;
  texs.set(url, null);
  const img = new Image();
  img.onload = () => {
    const tx = gl.createTexture()!; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    texs.set(url, { tx, w: img.naturalWidth, h: img.naturalHeight });
    for (const d of drapes) d.key = "";
    kick();
  };
  img.src = url;
  return null;
}

/** A CSS colour (hex or rgb) as 0..1 channels. */
function rgb(s: string): [number, number, number] {
  s = s.trim();
  const hex = s.match(/^#([0-9a-f]{6})$/i)?.[1];
  if (hex) return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
  const m = s.match(/[\d.]+/g)?.map(Number) ?? [];
  return m.length >= 3 ? [m[0] / 255, m[1] / 255, m[2] / 255] : [0.933, 0.945, 0.973];
}

function hang(el: HTMLElement, kind: Kind) {
  if (byEl.has(el)) return;
  const cv = document.createElement("canvas");
  const g = cv.getContext("2d");
  if (!g) return;
  cv.className = "cloth"; cv.setAttribute("aria-hidden", "true");
  el.prepend(cv);
  const left = /(^|\s)(dl|sh-l|cd-l|l)(\s|$)/.test(el.className.toString());
  const rib = parseFloat(getComputedStyle(el).getPropertyValue("--rib"));
  // Drapes that stay parted (the pages' heads) have as many folds as fit at rest with their eyelets
  // just apart, as eyelets stack when cloth is drawn back; the others, as many as fill them closed.
  let n = 0;
  if (kind.parted) { const a = el.style.animation; el.style.animation = "none"; n = Math.max(2, Math.round(el.offsetWidth / 30)); el.style.animation = a; }
  const d: Drape = { el, cv, g, left, mean: kind.rib || (rib > 0 ? rib * 1.6 : 30), kind, n, key: "", geo: "", since: 99, seen: false };
  el.setAttribute("data-cloth", "");
  drapes.push(d); byEl.set(el, d); seen.observe(el);
}

/** The most pixels a moving drape is painted at (see draw). */
const MOVING = 640_000;
let t = 0;
/** Paints a drape if anything about it changed since it was last painted. Says whether it's still
 *  settling (it moved, or its sway is easing out). */
function draw(d: Drape): boolean {
  const el = d.el, box = el.parentElement;
  const W = el.offsetWidth, H = el.offsetHeight;
  if (!box || !W || !H) return false;
  const bw = box.clientWidth, bh = box.clientHeight || H;
  // where it sits in its parent, and how much of it shows (a slide, or a narrower drape)
  let x0 = d.left ? 0 : bw - W, shown = W;
  if (!d.kind.scaled) {
    const r = el.getBoundingClientRect(), b = box.getBoundingClientRect(), s = r.width / W || 1;
    x0 = (r.left - b.left) / s;
    shown = Math.max(0, Math.min(W, d.left ? x0 + W : bw - x0));
  }
  const p = d.kind.scaled ? 1 : Math.min(1, shown / (bw * 0.5));
  if (p <= 0.002) return false;
  const cs = getComputedStyle(el);
  const url = d.kind.frost?.(el) ?? "", tex = texture(url);
  const sc = d.mean / 66, N = d.n || Math.max(2, Math.round((bw * 0.5) / d.mean));
  // the sway (the film's mov) runs while the drape moves and eases out over half a second after
  const geo = `${x0.toFixed(1)}|${p.toFixed(4)}`;
  if (geo !== d.geo) { if (d.geo) d.since = 0; d.geo = geo; } else d.since++;
  const live = Math.max(0, 1 - d.since / 30), k = live * live * (3 - 2 * live);
  // Sharp at rest; while it moves, at most MOVING pixels (a window-wide drape on a big monitor is
  // 2.7 million at full detail, every frame: it stuttered, owner #70). Soft cloth hides the
  // difference in motion, and it's painted sharp again the frame it settles.
  const full = Math.min(devicePixelRatio || 1, W * H > 400_000 ? 1.25 : 2);
  const dpr = live > 0 ? Math.min(full, Math.sqrt(MOVING / (W * H))) : full;
  const tintA = cs.getPropertyValue("--drape-a"), tintB = cs.getPropertyValue("--drape-b");
  const key = `${W}x${H}@${dpr}|${bw}x${bh}|${geo}|${url}|${!!tex}|${tintA}|${k ? t.toFixed(3) : "s"}`;
  if (key === d.key) return live > 0;
  d.key = key;
  // the drape's canvas stays at its sharp size; a moving frame is painted smaller and scaled up
  // into it, so going between moving and still never reallocates a canvas mid-motion
  const cw = Math.max(1, Math.round(W * dpr)), ch = Math.max(1, Math.round(H * dpr));
  const fw = Math.max(1, Math.round(W * full)), fh = Math.max(1, Math.round(H * full));
  if (glCv.width < fw || glCv.height < fh) { glCv.width = Math.max(glCv.width, fw); glCv.height = Math.max(glCv.height, fh); }
  gl.viewport(0, 0, cw, ch);
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  // the frost covers the parent, as its CSS does (centred)
  let bx = [0, 0, 1, 1], lod = 0;
  if (tex) {
    const ia = tex.w / tex.h, ca = bw / bh;
    bx = ia > ca ? [(1 - ca / ia) * 0.5, 0, ca / ia, 1] : [0, (1 - ia / ca) * 0.5, 1, ia / ca];
    bx = [bx[0], 1 - bx[1] - bx[3], bx[2], bx[3]];
    lod = Math.max(0, Math.min(8, 5.4 + Math.log2(tex.w / bw)));
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.tx);
  }
  const a = rgb(tintA || "#EEF1F8"), b = rgb(tintB || "#D2D9EA");
  gl.uniform2f(U.res, bw, bh); gl.uniform4f(U.box, bx[0], bx[1], bx[2], bx[3]);
  // the drawn pixels, in the parent's points: from its left edge, top, at dpr, ch pixels tall
  gl.uniform4f(U.view, x0, 0, dpr, ch);
  gl.uniform1f(U.p, p); gl.uniform1f(U.t, t); gl.uniform1f(U.sc, sc); gl.uniform1f(U.mov, k);
  gl.uniform1f(U.side, d.left ? 0 : 1); gl.uniform1f(U.hasTx, tex ? 1 : 0); gl.uniform1f(U.lod, lod); gl.uniform1f(U.N, N);
  gl.uniform1f(U.alpha, d.kind.frost ? 1 : 0.9);
  gl.uniform1f(U.soft, d.kind.soft ?? 1); gl.uniform1f(U.glass, d.kind.glass ?? 0.95);
  gl.uniform3f(U.tintA, a[0], a[1], a[2]); gl.uniform3f(U.tintB, b[0], b[1], b[2]);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  if (d.cv.width !== fw || d.cv.height !== fh) { d.cv.width = fw; d.cv.height = fh; }
  d.g.clearRect(0, 0, fw, fh);
  // the viewport sits at the GL canvas's bottom-left
  d.g.drawImage(glCv, 0, glCv.height - ch, cw, ch, 0, 0, fw, fh);
  // the wand hangs from the leading eyelet, half a fold in from the leading edge
  el.style.setProperty("--lead", `${((p * bw * 0.5) / N / 2).toFixed(1)}px`);
  return live > 0;
}

// Paint while something moves, every drape on screen; stop a few still frames later.
const seen = new IntersectionObserver((es) => { for (const e of es) { const d = byEl.get(e.target); if (d) d.seen = e.isIntersecting; } kick(); });
let raf = 0, still = 0, last = 0;
const frame = (now: number) => {
  raf = 0;
  if (last) t += Math.min(0.05, (now - last) / 1000);
  last = now;
  let moved = false;
  for (const d of drapes) if (d.seen && d.el.isConnected) moved = draw(d) || moved;
  still = moved ? 0 : still + 1;
  if (still < 12) raf = requestAnimationFrame(frame); else last = 0;
};
function kick() { still = 0; if (!raf) raf = requestAnimationFrame(frame); }

function scan(root: ParentNode = document) {
  for (const kind of KINDS) root.querySelectorAll<HTMLElement>(kind.sel).forEach((el) => hang(el, kind));
}

export async function cloth() {
  if (!(await setup())) return;
  scan();
  for (const ev of ["scroll", "resize", "transitionrun", "animationstart", "pointerover", "click", "keydown"]) addEventListener(ev, kick, { passive: true, capture: true });
  // drapes added later (the menu, the HUD) get their cloth as they arrive
  new MutationObserver((ms) => {
    for (const m of ms) for (const n of m.addedNodes) if (n instanceof HTMLElement && !(n instanceof HTMLCanvasElement)) { scan(n.parentNode ?? n); break; }
    kick();
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-state", "data-real", "style"] });
  kick();
}
