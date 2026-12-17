// Curtain's page, curtain.saaquiblabs.com: Astro static output, no UI framework. Ported from
// D-Tox's site/astro.config.mjs (itself from the saaquiblabs studio site).
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { readFile, writeFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { minifySync } from "rolldown/utils"; // Vite's own bundler: no new dependency

// Inline scripts (is:inline, the theme's boot) ship as written, comments and all, and every byte
// counts toward the page's 50 KB of JS (tests/verify.mjs). Minify them in the built HTML; the
// source keeps its comments (#70). JSON-LD is data, left alone.
const minifyInline = {
  name: "minify-inline-scripts",
  hooks: {
    "astro:build:done": async ({ dir }) => {
      const root = fileURLToPath(dir);
      const files = [];
      for (const e of await readdir(root, { withFileTypes: true, recursive: true })) if (e.isFile() && e.name.endsWith(".html")) files.push(join(e.parentPath, e.name));
      for (const f of files) {
        const html = await readFile(f, "utf8");
        const out = html.replace(/(<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)(?![^>]*type="module")[^>]*>)([\s\S]*?)(<\/script>)/g, (all, open, js, close) => {
          if (!js.trim()) return all;
          const r = minifySync("inline.js", js, { compress: true, mangle: true });
          if (r.errors?.length) throw new Error(`minify-inline-scripts: ${f}: ${r.errors[0].message}`);
          return open + r.code.trim() + close;
        });
        if (out !== html) await writeFile(f, out);
      }
    },
  },
};

// GLSL ships inside a JS string, comments and indentation and all, which minifiers leave alone.
// Strip them from the drapes' shader at build (#68: the home page's 400 KB budget); the source keeps
// its notes. Only line comments and runs of spaces go: the code itself is untouched.
const minifyGlsl = {
  name: "minify-glsl",
  transform(code, id) {
    if (!id.endsWith("/src/cloth.ts")) return null;
    return code.replace(/`#version 300 es\n[\s\S]*?`/g, (src) =>
      src.split("\n").map((l) => l.replace(/\/\/.*$/, "").replace(/\s+/g, " ").trim()).filter(Boolean)
        .join("\n").replace(/^`#version 300 es/, "`#version 300 es"));
  },
};

export default defineConfig({
  site: "https://curtain.saaquiblabs.com",
  output: "static",
  // No dev toolbar: the local preview should look like the live page.
  devToolbar: { enabled: false },
  // Pages are addressed as the site links them: /privacy, not /privacy/.
  trailingSlash: "never",
  // Styles go inline in each page (they are small), so no stylesheet blocks the first paint.
  build: { format: "directory", inlineStylesheets: "always" },
  cacheDir: "./.turbo/cache/astro",
  // Keep /*! … */ licence comments in the bundles: the header lamp is MIT code (src/lamp, #41).
  vite: { plugins: [minifyGlsl], build: { rolldownOptions: { output: { comments: { legal: true } } } } },
  // Every page except the 404 page.
  integrations: [sitemap({ filter: (url) => !/\/404\/?$/.test(url) }), minifyInline],
});
