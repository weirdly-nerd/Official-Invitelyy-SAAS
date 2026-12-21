"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "src");
const DIST = path.join(ROOT, "dist");

function rmDir(dir) {
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function copyRecursive(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) {
      copyRecursive(s, d);
    } else {
      let content = fs.readFileSync(s);
      const ext = path.extname(entry.name).toLowerCase();
      if (ext === ".css") {
        const text = content
          .toString("utf8")
          .replace(/\/\*[\s\S]*?\*\//g, "")
          .replace(/\s+/g, " ")
          .replace(/\s*([{};])\s*/g, "$1")
          .replace(/\s*([:,])\s+/g, "$1")
          .trim();
        content = Buffer.from(text, "utf8");
      } else if (ext === ".html") {
        const text = content
          .toString("utf8")
          .replace(/<!--[\s\S]*?-->/g, "")
          .replace(/\n\s+/g, "\n")
          .trim();
        content = Buffer.from(text, "utf8");
      }
      fs.writeFileSync(d, content);
    }
  }
}

function verifyWebpAssets() {
  const assetsDir = path.join(ROOT, "assets");
  const files = fs.readdirSync(assetsDir, { withFileTypes: true })
    .filter((d) => d.isFile())
    .map((d) => d.name);
  const nonWebp = files.filter((f) => !f.toLowerCase().endsWith(".webp"));
  if (nonWebp.length > 0) {
    throw new Error(`Non-webp image assets found in assets/: ${nonWebp.join(", ")}`);
  }
  return files.length;
}

rmDir(DIST);
copyRecursive(SRC, DIST);
copyRecursive(path.join(ROOT, "assets"), path.join(DIST, "assets"));
copyRecursive(path.join(ROOT, "fonts"), path.join(DIST, "fonts"));

const webpCount = verifyWebpAssets();
console.log(`Production build complete -> dist/ (${webpCount} .webp assets verified)`);
