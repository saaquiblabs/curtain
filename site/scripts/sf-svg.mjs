// Turns the PDFs scripts/sf-symbols.swift wrote (one symbol each, as SwiftUI draws it: its outlines,
// in nested forms) into public/sf/<name>.svg: the filled paths in the symbol's own box, y flipped.
// Then removes the old raster masks. `npm run sf` runs both.
//   node scripts/sf-svg.mjs <dir of PDFs>
import { readFileSync, writeFileSync, readdirSync, unlinkSync, existsSync } from "node:fs";
import { inflateSync } from "node:zlib";

const src = process.argv[2], dir = new URL("../public/sf/", import.meta.url);
const n3 = (n) => String(+n.toFixed(2));

function svgOf(file) {
  const buf = readFileSync(file), txt = buf.toString("latin1"), objs = {};
  for (const m of txt.matchAll(/(\d+) 0 obj([\s\S]*?)endobj/g)) {
    const body = m[2], si = body.indexOf("stream"), dict = si >= 0 ? body.slice(0, si) : body;
    let data = "";
    if (si >= 0) {
      let at = m.index + m[0].indexOf("stream") + 6;
      at += txt[at] === "\r" ? 2 : 1;
      const raw = buf.subarray(at, at + +/\/Length (\d+)/.exec(dict)[1]);
      data = (/FlateDecode/.test(dict) ? inflateSync(raw) : raw).toString("latin1");
    }
    objs[m[1]] = { dict, data };
  }
  const [, , W, H] = /\/MediaBox \[([^\]]+)\]/.exec(txt)[1].trim().split(/\s+/).map(Number);
  const mul = (a, b) => [a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3], a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3], a[4] * b[0] + a[5] * b[2] + b[4], a[4] * b[1] + a[5] * b[3] + b[5]];
  // paths: [d, fill-rule, mask]. masks: a soft mask's shapes (drawn black on white: where it's
  // black, the fill under it is cut away), as a badge or a slash is cut out of what it sits on.
  const paths = [], masks = [];
  const run = (o, res, ctm, sink) => {
    const mat = /\/Matrix \[([^\]]+)\]/.exec(o.dict);
    if (mat) ctm = mul(mat[1].trim().split(/\s+/).map(Number), ctm);
    const r = /\/Resources\s+(\d+) 0 R/.exec(o.dict);
    if (r) res = objs[r[1]].dict;
    const P = (x, y, m) => `${n3(x * m[0] + y * m[2] + m[4])} ${n3(H - (x * m[1] + y * m[3] + m[5]))}`;
    const ref = (name) => new RegExp(`/${name.slice(1)} (\\d+) 0 R`).exec(res)?.[1];
    let st = [], d = "", g = { ctm, alpha: 1, mask: null }; const stack = [];
    const fill = (rule) => { if (d && g.alpha > .5) sink.push([d, rule, g.mask]); d = ""; };
    for (const t of o.data.match(/\/[^\s/[\]()<>]+|[-+]?\d*\.?\d+|[A-Za-z*'"]+|\[|\]/g) ?? []) {
      if (/^[-+]?\d*\.?\d+$/.test(t) || t.startsWith("/")) { st.push(t); continue; }
      const n = st.map(Number), m = g.ctm;
      switch (t) {
        case "q": stack.push({ ...g }); break;
        case "Q": g = stack.pop(); break;
        case "cm": g.ctm = mul(n.slice(-6), g.ctm); break;
        // a layer drawn see-through is a hierarchical symbol's secondary part: not in the outline
        case "gs": {
          const e = objs[ref(st[0])].dict, ca = /\/ca ([\d.]+)/.exec(e), sm = /\/SMask\s*<<[^>]*\/G (\d+) 0 R/.exec(e);
          if (ca) g.alpha = +ca[1];
          if (/\/SMask \/None/.test(e)) g.mask = null;
          if (sm) { const shapes = []; run(objs[sm[1]], res, g.ctm, shapes); masks.push(shapes); g.mask = masks.length - 1; }
          break;
        }
        case "m": d += `M${P(n[0], n[1], m)}`; break;
        case "l": d += `L${P(n[0], n[1], m)}`; break;
        case "c": d += `C${P(n[0], n[1], m)} ${P(n[2], n[3], m)} ${P(n[4], n[5], m)}`; break;
        case "v": case "y": throw new Error(`${file}: ${t} not handled`);
        case "h": d += "Z"; break;
        case "re": { const [x, y, w, h] = n; d += `M${P(x, y, m)}L${P(x + w, y, m)}L${P(x + w, y + h, m)}L${P(x, y + h, m)}Z`; break; }
        case "f": case "F": fill(""); break;
        case "f*": fill(' fill-rule="evenodd"'); break;
        case "n": d = ""; break; // a clip's path: the page's box, nothing to draw
        case "Do": { const x = ref(st[0]); if (x) run(objs[x], res, g.ctm, sink); break; }
        case "BI": case "sh": throw new Error(`${file}: ${t} (a picture or a shading) not handled`);
      }
      st = [];
    }
  };
  const page = Object.values(objs).find((o) => /\/Type \/Page\b/.test(o.dict));
  run(objs[/\/Contents (\d+) 0 R/.exec(page.dict)[1]], objs[/\/Resources (\d+) 0 R/.exec(page.dict)[1]].dict, [1, 0, 0, 1, 0, 0], paths);
  if (!paths.length) throw new Error(`${file}: no outlines`);
  const used = [...new Set(paths.map((p) => p[2]).filter((x) => x !== null))];
  const defs = used.map((i) => `<mask id="k${i}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/>${masks[i].map(([d, r]) => `<path d="${d}"${r}/>`).join("")}</mask>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${defs && `<defs>${defs}</defs>`}${paths.map(([d, r, k]) => `<path d="${d}"${r}${k === null ? "" : ` mask="url(#k${k})"`}/>`).join("")}</svg>\n`;
}

for (const f of readdirSync(src).filter((f) => f.endsWith(".pdf"))) {
  const name = f.replace(/\.pdf$/, ""), svg = svgOf(`${src}/${f}`);
  writeFileSync(new URL(`${name}.svg`, dir), svg);
  const old = new URL(`${name}.webp`, dir);
  if (existsSync(old)) unlinkSync(old);
  console.log(`${name}.svg`, svg.length, "bytes");
}
