import { readFileSync, readdirSync } from "node:fs";
import { parse } from "smol-toml";

const read = url => parse(readFileSync(url, "utf8"));
const singleLine = value => value.trim().replace(/\s+/g, " ");
export const paragraphs = body => body.trim()
  .split(/\r?\n[\t ]*\r?\n(?:[\t ]*\r?\n)*/)
  .map(singleLine)
  .filter(Boolean);

export function loadNews(directory = new URL("./news/", import.meta.url)) {
  return readdirSync(directory, { withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name.endsWith(".toml"))
    .map(entry => {
      const file = entry.name;
      const slug = file.slice(0, -5);
      const article = read(new URL(file, directory));
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error("Invalid news filename: " + file);
      if (typeof article.title !== "string" || !article.title.trim() ||
          typeof article.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(article.date) ||
          typeof article.body !== "string" || !article.body.trim()) {
        throw new Error("Invalid title, quoted ISO date or body: " + file);
      }
      const links = article.links ?? [];
      if (!Array.isArray(links) || links.some(link => typeof link.label !== "string" ||
        !link.label.trim() || typeof link.url !== "string" || !/^https?:\/\//.test(link.url))) {
        throw new Error("Invalid links: " + file);
      }
      return { slug, date: article.date, title: article.title, paragraphs: paragraphs(article.body), links: links.map(({ label, url }) => ({ label, url })) };
    })
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

export function loadMembers() {
  const { members } = read(new URL("./members.toml", import.meta.url));
  return members.map(member => ({ ...member, bio: singleLine(member.bio) }));
}
