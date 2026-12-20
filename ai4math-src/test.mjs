import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import { JSDOM } from "jsdom";
import { base, news, articlePath, origin } from "./site.jsx";
const root = new URL("./dist/", import.meta.url);
const paths = [base, base + "news/", ...news.map(articlePath)];
async function open(path) {
  return new JSDOM(await readFile(new URL(path.slice(1) + "index.html", root), "utf8")).window.document;
}
test("home retains three portraits, research, publications and old news anchor", async () => {
  const doc = await open(base);
  assert.equal(doc.querySelectorAll(".member img").length, 3);
  for (const id of ["research", "team", "updates", "publications", "lean-jl-arena-2026-12", "surface"]) assert.ok(doc.getElementById(id), id);
});
test("news listing and articles are complete, uniquely titled static pages", async () => {
  const list = await open(base + "news/");
  assert.equal(list.querySelectorAll("article").length, news.length);
  for (const article of news) {
    const path = articlePath(article);
    const doc = await open(path);
    assert.equal(doc.querySelector("h1").textContent, article.title);
    assert.equal(doc.querySelector("link[rel=canonical]").href, origin + path);
    assert.deepEqual([...doc.querySelectorAll(".article-body p")].map(p => p.textContent), article.paragraphs);
    for (const { url } of article.links) assert.ok([...doc.links].some(a => a.getAttribute("href") === url));
    assert.ok([...list.links].some(a => a.getAttribute("href") === path));
  }
});
test("every local page, asset and fragment link resolves", async () => {
  for (const path of paths) {
    const doc = await open(path);
    for (const el of doc.querySelectorAll("[href],[src]")) {
      const target = new URL(el.getAttribute("href") ?? el.getAttribute("src"), origin + path);
      if (target.origin !== origin) continue;
      const local = target.pathname;
      await access(new URL(local.slice(1) + (local.endsWith("/") ? "index.html" : ""), root));
      if (target.hash) assert.ok((await open(local)).getElementById(target.hash.slice(1)), target.href);
    }
  }
});

test("every route has absolute, unique OGP PNG and Twitter large card", async () => {
  const images = new Set();
  for (const path of paths) {
    const doc = await open(path);
    const get = (key, type = "property") => doc.querySelector('meta[' + type + '="' + key + '"]')?.content;
    for (const key of ["og:title", "og:description", "og:url", "og:type", "og:site_name", "og:image", "og:image:alt"]) assert.ok(get(key), key);
    assert.equal(get("og:url"), origin + path);
    const image = get("og:image");
    assert.ok(image.startsWith(origin + base + "assets/og/"));
    assert.ok(!images.has(image)); images.add(image);
    assert.equal(get("twitter:card", "name"), "summary_large_image");
    assert.equal(get("twitter:image", "name"), image);
    const png = await readFile(new URL(new URL(image).pathname.slice(1), root));
    assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
    assert.equal(png.readUInt32BE(16), 1200);
    assert.equal(png.readUInt32BE(20), 630);
    assert.equal(get("og:image:width"), "1200");
    assert.equal(get("og:image:height"), "630");
    if (get("og:type") === "article") assert.ok(get("article:published_time"));
  }
});

test("TOML content preserves paragraph boundaries and normalizes source wrapping", async () => {
  const { paragraphs } = await import("./content.mjs");
  assert.deepEqual(paragraphs("  First line\nwrapped here.\n\nSecond paragraph.\n"), [
    "First line wrapped here.", "Second paragraph."
  ]);
  assert.deepEqual(paragraphs("First\r\ncontinued\r\n \r\nSecond"), ["First continued", "Second"]);
});

test("the generated landing page links to AI4Math and archived evidence is preserved", async () => {
  const landing = await open("/");
  assert.ok(landing.querySelector('a[href="/ai4math/"]'));
  const evidence = "ai4math/evidence/alien-2026-12-06.md";
  assert.deepEqual(await readFile(new URL(evidence, root)), await readFile(new URL("../" + evidence, import.meta.url)));
});
