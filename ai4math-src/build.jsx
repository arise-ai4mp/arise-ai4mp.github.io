/** @jsxImportSource @nodefu/hut */
/** @jsxRuntime automatic */
import { JSDOM } from "jsdom";
import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { renderSocialImage, imageWidth, imageHeight } from "./ogp.mjs";
import { Page, base, origin, news, articlePath, homeTitle, homeDescription } from "./site.jsx";

const dist = new URL("./dist/", import.meta.url);
const output = new URL("ai4math/", dist);
const source = new URL("../ai4math/", import.meta.url);
const seen = new Set();
for (const article of news) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(article.slug) || seen.has(article.slug)) throw new Error("Invalid or duplicate slug: " + article.slug);
  seen.add(article.slug);
  if (!article.title || !article.paragraphs.length || !/^\d{4}-\d{2}-\d{2}$/.test(article.date)) throw new Error("Invalid article: " + article.slug);
}

await rm(dist, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(new URL("assets/", source), new URL("assets/", output), {
  recursive: true,
  filter: path => !path.endsWith("/assets/og")
});
await cp(new URL("evidence/", source), new URL("evidence/", output), { recursive: true });

function setupDOM() {
  const dom = new JSDOM("<!doctype html><html lang=en><head></head><body id=top></body></html>");
  globalThis.document = dom.window.document;
  globalThis.Node = dom.window.Node;
  globalThis.Element = dom.window.Element;
  return dom;
}

function Metadata({ article, path, title, description, socialTitle, socialDescription, socialImage }) {
  return (
    <>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="description" content={description} />
      <meta name="theme-color" content="#141a14" />
      <title>{title}</title>
      <link rel="canonical" href={origin + path} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={socialDescription} />
      <meta property="og:site_name" content="AI4Math from ARiSE AI4MP" />
      <meta property="og:locale" content="en_US" />
      <meta property="og:image" content={socialImage} />
      <meta property="og:image:secure_url" content={socialImage} />
      <meta property="og:image:type" content="image/png" />
      <meta property="og:image:width" content={imageWidth} />
      <meta property="og:image:height" content={imageHeight} />
      <meta property="og:image:alt" content={socialTitle + " — AI4Math"} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={socialDescription} />
      <meta name="twitter:image" content={socialImage} />
      <meta name="twitter:image:alt" content={socialTitle + " — AI4Math"} />
      <meta property="og:url" content={origin + path} />
      <meta property="og:type" content={article ? "article" : "website"} />
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootswatch@5.3.8/dist/lux/bootstrap.min.css" />
      <link rel="stylesheet" href={base + "assets/site.css"} />
      {article && <meta property="article:published_time" content={article.date} />}
    </>
  );
}

async function render(path, options = {}) {
  const dom = setupDOM();
  const { article, listing } = options;
  const title = article ? article.title + " | AI4Math" : listing ? "News | AI4Math" : homeTitle;
  const description = article ? article.paragraphs[0] : listing ? "News from AI4Math, ARiSE AI4MP." : homeDescription;
  const socialTitle = article ? article.title : listing ? "News from AI4Math" : "From conjecture to proof.";
  const socialDescription = description.length <= 200 ? description : description.slice(0, 197).replace(/\s+\S*$/, "") + "…";
  const slug = article ? article.slug : listing ? "news" : "home";
  const socialImage = origin + base + "assets/og/" + slug + ".png";
  await renderSocialImage(new URL("assets/og/", output), slug, socialTitle, article?.date);
  document.head.append(<Metadata {...{ article, path, title, description, socialTitle, socialDescription, socialImage }} />);
  document.body.append(<Page {...options} />,
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/js/bootstrap.bundle.min.js" defer={true} />);
  if (!article && !listing) document.body.append(<script src={base + "assets/surface.js"} defer={true} />);
  const dir = new URL(path.slice(base.length), output);
  await mkdir(dir, { recursive: true });
  await writeFile(new URL("index.html", dir), dom.serialize() + "\n");
  dom.window.close();
}

await render(base);
await render(base + "news/", { listing: true });
for (const article of news) await render(articlePath(article), { article });

const landing = setupDOM();
document.head.append(<meta charset="utf-8" />, <meta name="viewport" content="width=device-width, initial-scale=1" />, <title>ARiSE AI4MP</title>);
document.body.append(<a href={base}>AI4Math</a>);
await writeFile(new URL("index.html", dist), landing.serialize() + "\n");
landing.window.close();
console.log("Generated " + (news.length + 2) + " pages with @nodefu/hut JSX in dist/");
