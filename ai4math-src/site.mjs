import { h } from "@nodefu/hut";
import members from "./members.json" with { type: "json" };
import entries from "./news.json" with { type: "json" };

export const base = "/ai4math/";
export const origin = "https://arise-ai4mp.github.io";
export const news = [...entries].sort((a, b) => b.date.localeCompare(a.date));
export const homeTitle = "AI4Math from ARiSE AI4MP";
export const homeDescription = "AI4Math explores how machine learning and formal reasoning can advance mathematical discovery.";
const cls = (className, extra = {}) => ({ className, ...extra });
const arrow = () => h("span", cls("arrow", { "aria-hidden": "true" }));
const link = (url, label, className = "profile-link") => h("a", cls(className, { href: url }), label, " ", arrow());
export const articlePath = article => base + "news/" + article.slug + "/";
const date = article => h("time", cls("affiliation d-block mb-2", { datetime: article.date }), new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(new Date(article.date + "T00:00:00Z")));
const section = (id, className, ...children) => h("section", cls(className, { id, "aria-labelledby": id + "-title" }), h("div", cls("container"), ...children));

function Header() {
  return h("header", h("nav", cls("navbar navbar-expand-md", { "aria-label": "Main navigation" }),
    h("div", cls("container"),
      h("a", cls("navbar-brand d-flex align-items-center", { href: base }), h("span", cls("brand-mark", { "aria-hidden": "true" }), "∴"), "AI4Math"),
      h("button", cls("navbar-toggler", { type: "button", "data-bs-toggle": "collapse", "data-bs-target": "#site-nav", "aria-controls": "site-nav", "aria-expanded": "false", "aria-label": "Toggle navigation" }), h("span", cls("navbar-toggler-icon"))),
      h("div", cls("collapse navbar-collapse", { id: "site-nav" }), h("ul", cls("navbar-nav ms-auto gap-md-3"),
        [["Research", base + "#research"], ["Team", base + "#team"], ["Publications", base + "#publications"], ["News", base + "news/"]].map(([label, href]) => h("li", cls("nav-item"), h("a", cls("nav-link", { href }), label))))))));
}

function Footer() {
  return h("footer", cls("site-footer py-4"), h("div", cls("container d-flex align-items-center justify-content-between gap-3"), h("span", cls("fw-bold"), "AI4Math"), link("https://github.com/arise-ai4mp", "GitHub", "")));
}

function Hero() {
  return h("section", cls("hero position-relative", { "aria-labelledby": "hero-title" }),
    h("div", cls("container"), h("div", cls("row align-items-center"), h("div", cls("col-md-8 col-lg-7 hero-copy"),
      h("p", cls("eyebrow"), "AI for mathematics"),
      h("h1", { id: "hero-title" }, "From conjecture to ", h("span", "proof.")),
      h("p", cls("lead mt-4 mb-4"), "We explore how machine learning can help discover mathematical ideas and how formal reasoning can verify them."),
      link("#team", "Meet the team", "btn btn-primary")))),
    h("div", cls("art", { "aria-hidden": "true" }), h("canvas", { id: "surface" })));
}

function Research() {
  const topics = [
    ["Machine learning", "Learning patterns that can guide mathematical search."],
    ["Mathematical discovery", "Exploring examples, structures, and conjectures."],
    ["Formal reasoning", "Expressing and checking mathematical proofs."]
  ];
  return section("research", "research", h("div", cls("row g-3 align-items-start"),
    h("h2", cls("eyebrow col-lg-2", { id: "research-title" }), "Research"),
    h("dl", cls("col-lg-10"), h("div", cls("row g-3"), topics.map(([title, description]) =>
      h("div", cls("col-md-4"), h("dt", title), h("dd", description)))))));
}

function Team() {
  return section("team", "section",
    h("h2", cls("mb-3", { id: "team-title" }), "The team"),
    h("p", cls("section-intro mb-4 mb-lg-5"), "Researchers in machine learning, mathematics, and formal reasoning."),
    h("div", cls("row g-3 g-lg-4"), members.map(member =>
      h("div", cls("col-md-4"), h("article", cls("card member"),
        h("img", cls("portrait", { src: base + "assets/" + member.portrait, alt: member.name, width: 600, height: 500, loading: "lazy" })),
        h("div", cls("card-body"), h("h3", cls("card-title"), member.name), h("p", cls("affiliation"), member.affiliation),
          h("p", cls("card-text"), member.bio), h("a", cls("profile-link", { href: member.profile, "aria-label": member.name + "’s profile" }), "Profile ", arrow())))))));
}

function NewsCard(article, index) {
  return h("article", cls(index ? "border-top pt-3 pb-4" : "pt-3 pb-4", { id: article.slug }),
    date(article), h("h3", cls("h5 news-headline mb-2"), h("a", { href: articlePath(article) }, article.title)),
    h("p", article.paragraphs[0]), h("div", cls("mt-3"), link(articlePath(article), "Read article")));
}

function Updates() {
  return section("updates", "section updates", h("h2", cls("mb-4 mb-lg-5", { id: "updates-title" }), "Publications & news"),
    h("div", cls("row g-4 g-lg-5"),
      h("div", cls("col-md-6"), h("div", cls("feed", { id: "publications" }), h("h3", "Publications"), h("p", "Publications will be listed here."))),
      h("div", cls("col-md-6"), h("div", cls("feed", { id: "news" }), h("h3", "News"), news.slice(0, 3).map(NewsCard), link(base + "news/", "All news")))));
}

function NewsIndex() {
  return section("news", "section", h("h1", cls("page-title mb-4", { id: "news-title" }), "News"),
    h("div", cls("feed reading-column"), news.map(NewsCard)));
}

function NewsArticle(article) {
  return section("article", "section",
    h("div", cls("reading-column"),
      h("nav", cls("mb-4", { "aria-label": "Breadcrumb" }), h("a", { href: base + "news/" }, "All news")),
      h("article", { "aria-labelledby": "article-title" }, date(article),
        h("h1", cls("page-title mb-4", { id: "article-title" }), article.title),
        h("div", cls("article-body"), article.paragraphs.map(p => h("p", p))),
        h("div", cls("d-flex flex-wrap gap-3 mt-4"), article.links.map(({ url, label }) => link(url, label)))),
      h("div", cls("border-top mt-5 pt-4"), link(base + "news/", "Back to news"))));
}

export function Page({ article, listing = false } = {}) {
  return [
    h("a", cls("visually-hidden-focusable position-absolute start-0 top-0 z-3 bg-white p-3", { href: "#main" }), "Skip to content"),
    Header(),
    h("main", { id: "main" }, article ? NewsArticle(article) : listing ? NewsIndex() : [Hero(), Research(), Team(), Updates()]),
    Footer()
  ];
}
