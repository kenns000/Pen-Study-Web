// Post-build step: inline the built CSS and JS into dist/index.html
// so the page also opens by double-clicking it (file://), where
// browsers block separate module scripts and stylesheets via CORS.
// The page still works identically from any static host.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dist = new URL("../dist/", import.meta.url).pathname;
let html = readFileSync(join(dist, "index.html"), "utf8");

html = html.replace(
  /<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/,
  (_m, href) => {
    const file = href.replace(/^\.\//, "");
    const css = readFileSync(join(dist, file), "utf8");
    return `<style>${css}</style>`;
  },
);

html = html.replace(
  /<script[^>]*type="module"[^>]*src="([^"]+)"[^>]*><\/script>/,
  (_m, src) => {
    const file = src.replace(/^\.\//, "");
    const js = readFileSync(join(dist, file), "utf8");
    return `<script type="module">${js}</script>`;
  },
);

writeFileSync(join(dist, "index.html"), html);
console.log(`inlined into dist/index.html (${html.length} bytes)`);
