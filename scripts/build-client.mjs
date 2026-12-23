import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import esbuild from "esbuild";

const root = path.resolve(import.meta.dirname, "..");
const srcDir = path.join(root, "client");
const outDir = path.join(root, "public");

fs.mkdirSync(outDir, { recursive: true });

// Remove legacy unbundled pixel-cat.js from public/ so only minified artifacts ship
const legacyPixelCat = path.join(outDir, "pixel-cat.js");
if (fs.existsSync(legacyPixelCat)) fs.unlinkSync(legacyPixelCat);

// 1. Bundle & minify pixel-cat.js + app.js into a single compact public/app.js
const combinedJs =
  fs.readFileSync(path.join(srcDir, "pixel-cat.js"), "utf8") +
  "\n;" +
  fs.readFileSync(path.join(srcDir, "app.js"), "utf8");

const appOut = await esbuild.transform(combinedJs, {
  loader: "js",
  minify: true,
  target: ["es2020"],
  legalComments: "none",
});
fs.writeFileSync(path.join(outDir, "app.js"), appOut.code, "utf8");

// 2. Minify deferred qrcode.js
const qrSrc = fs.readFileSync(path.join(srcDir, "qrcode.js"), "utf8");
const qrOut = await esbuild.transform(qrSrc, {
  loader: "js",
  minify: true,
  target: ["es2020"],
  legalComments: "none",
});
fs.writeFileSync(path.join(outDir, "qrcode.js"), qrOut.code, "utf8");

// 3. Minify style.css
const cssSrc = fs.readFileSync(path.join(srcDir, "style.css"), "utf8");
const cssOut = await esbuild.transform(cssSrc, {
  loader: "css",
  minify: true,
  target: ["safari14", "chrome90"],
});
fs.writeFileSync(path.join(outDir, "style.css"), cssOut.code, "utf8");

// 4. Minify index.html (strip HTML comments & inter-tag whitespace safely)
const htmlSrc = fs.readFileSync(path.join(srcDir, "index.html"), "utf8");
const htmlMin = htmlSrc
  .replace(/<!--[\s\S]*?-->/g, "")
  .replace(/>\s+</g, "><")
  .replace(/\s{2,}/g, " ")
  .trim();
fs.writeFileSync(path.join(outDir, "index.html"), htmlMin, "utf8");

// Print exact before/after size + Brotli wire size report
const files = [
  { name: "app.js (pixel-cat+app)", raw: Buffer.byteLength(combinedJs), min: Buffer.byteLength(appOut.code), buf: Buffer.from(appOut.code) },
  { name: "qrcode.js", raw: Buffer.byteLength(qrSrc), min: Buffer.byteLength(qrOut.code), buf: Buffer.from(qrOut.code) },
  { name: "style.css", raw: Buffer.byteLength(cssSrc), min: Buffer.byteLength(cssOut.code), buf: Buffer.from(cssOut.code) },
  { name: "index.html", raw: Buffer.byteLength(htmlSrc), min: Buffer.byteLength(htmlMin), buf: Buffer.from(htmlMin) },
];

let totalRaw = 0;
let totalMin = 0;
let totalBr = 0;
for (const f of files) {
  const br = zlib.brotliCompressSync(f.buf).length;
  totalRaw += f.raw;
  totalMin += f.min;
  totalBr += br;
  console.log(
    `  ${f.name.padEnd(24)} ${(f.raw / 1024).toFixed(1).padStart(6)} KB -> ${(f.min / 1024).toFixed(1).padStart(6)} KB min | ${(br / 1024).toFixed(1).padStart(5)} KB brotli`
  );
}
console.log(
  `  ${"TOTAL".padEnd(24)} ${(totalRaw / 1024).toFixed(1).padStart(6)} KB -> ${(totalMin / 1024).toFixed(1).padStart(6)} KB min | ${(totalBr / 1024).toFixed(1).padStart(5)} KB brotli (-${Math.round((1 - totalMin / totalRaw) * 100)}% raw)`
);
