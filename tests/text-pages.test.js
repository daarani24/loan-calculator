const assert = require("assert");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const robots = fs.readFileSync(path.join(root, "robots.txt"), "utf8");
const base = robots.match(/Sitemap:\s*(\S+)/)[1].replace(/sitemap\.xml$/, "");

const FILES = ["about/index.html", "privacy-policy/index.html", "contact/index.html"];

FILES.forEach(function (file) {
  const html = fs.readFileSync(path.join(root, file), "utf8");

  const canon = html.match(/<link rel="canonical" href="[^"]+">/g) || [];
  assert.strictEqual(canon.length, 1, file + ": needs exactly one canonical tag");
  assert.strictEqual(
    canon[0].match(/href="([^"]+)"/)[1],
    base + file.replace(/index\.html$/, ""),
    file + ": wrong canonical address"
  );

  assert.ok(html.includes('<link rel="stylesheet" href="/assets/css/styles.css">'), file + ": stylesheet link is missing");

  const d = html.match(/<meta name="description" content="([^"]+)">/);
  assert.ok(d && d[1].length >= 70 && d[1].length <= 160, file + ": description should be 70 to 160 characters");
  assert.strictEqual((html.match(/<h1>/g) || []).length, 1, file + ": needs exactly one h1");

  assert.ok(!html.includes("YOUR-EMAIL"), file + ": placeholder email still in the page");
  assert.ok(!html.includes("example.com"), file + ": placeholder address still in the page");
});

console.log("All text page tests passed (" + FILES.length + " pages)");