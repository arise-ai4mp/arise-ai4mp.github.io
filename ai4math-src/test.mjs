import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import { JSDOM } from "jsdom";
import { base, news, articlePath, origin } from "./site.mjs";
const root = new URL("../", import.meta.url);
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
