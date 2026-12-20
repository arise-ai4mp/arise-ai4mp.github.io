import { JSDOM } from "jsdom";
import { mkdir, writeFile } from "node:fs/promises";
import { h } from "@nodefu/hut";
import { renderSocialImage, imageWidth, imageHeight } from "./ogp.mjs";
import { Page, base, origin, news, articlePath, homeTitle, homeDescription } from "./site.mjs";

const output = new URL("../ai4math/", import.meta.url);
const seen = new Set();
for (const article of news) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(article.slug) || seen.has(article.slug)) throw new Error("Invalid or duplicate slug: " + article.slug);
  seen.add(article.slug);
  if (!article.title || !article.paragraphs.length || !/^\d{4}-\d{2}-\d{2}$/.test(article.date)) throw new Error("Invalid article: " + article.slug);
}

async function render(path, options = {}) {
  const dom = new JSDOM("<!doctype html><html lang=en><head></head><body id=top></body></html>");
  globalThis.document = dom.window.document;
  globalThis.Node = dom.window.Node;
  globalThis.Element = dom.window.Element;
  const { article, listing } = options;
  const title = article ? article.title + " | AI4Math" : listing ? "News | AI4Math" : homeTitle;
  const description = article ? article.paragraphs[0] : listing ? "News from AI4Math, ARiSE AI4MP." : homeDescription;
  const socialTitle = article ? article.title : listing ? "News from AI4Math" : "From conjecture to proof.";
  const socialDescription = description.length <= 200 ? description : description.slice(0, 197).replace(/\s+\S*$/, "") + "…";
  const slug = article ? article.slug : listing ? "news" : "home";
  const socialImage = origin + base + "assets/og/" + slug + ".png";
  await renderSocialImage(new URL("assets/og/", output), slug, socialTitle, article?.date);
  document.head.append(
    h("meta", { charset: "utf-8" }),
    h("meta", { name: "viewport", content: "width=device-width, initial-scale=1" }),
    h("meta", { name: "description", content: description }),
    h("meta", { name: "theme-color", content: "#141a14" }),
    h("title", title),
    h("link", { rel: "canonical", href: origin + path }),
    h("meta", { property: "og:title", content: title }),
    h("meta", { property: "og:description", content: socialDescription }),
    h("meta", { property: "og:site_name", content: "AI4Math from ARiSE AI4MP" }),
    h("meta", { property: "og:locale", content: "en_US" }),
    h("meta", { property: "og:image", content: socialImage }),
    h("meta", { property: "og:image:secure_url", content: socialImage }),
    h("meta", { property: "og:image:type", content: "image/png" }),
    h("meta", { property: "og:image:width", content: imageWidth }),
    h("meta", { property: "og:image:height", content: imageHeight }),
    h("meta", { property: "og:image:alt", content: socialTitle + " — AI4Math" }),
    h("meta", { name: "twitter:card", content: "summary_large_image" }),
    h("meta", { name: "twitter:title", content: title }),
    h("meta", { name: "twitter:description", content: socialDescription }),
    h("meta", { name: "twitter:image", content: socialImage }),
    h("meta", { name: "twitter:image:alt", content: socialTitle + " — AI4Math" }),
    h("meta", { property: "og:url", content: origin + path }),
    h("meta", { property: "og:type", content: article ? "article" : "website" }),
    h("link", { rel: "stylesheet", href: "https://cdn.jsdelivr.net/npm/bootswatch@5.3.8/dist/lux/bootstrap.min.css" }),
    h("link", { rel: "stylesheet", href: base + "assets/site.css" })
  );
  if (article) document.head.append(h("meta", { property: "article:published_time", content: article.date }));
  document.body.append(...Page(options),
    h("script", { src: "https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/js/bootstrap.bundle.min.js", defer: true }));
  if (!article && !listing) document.body.append(h("script", { src: base + "assets/surface.js", defer: true }));
  const dir = new URL(path.slice(base.length), output);
  await mkdir(dir, { recursive: true });
  await writeFile(new URL("index.html", dir), dom.serialize() + "\n");
  dom.window.close();
}

await render(base);
await render(base + "news/", { listing: true });
for (const article of news) await render(articlePath(article), { article });
console.log("Generated " + (news.length + 2) + " pages with @nodefu/hut");
