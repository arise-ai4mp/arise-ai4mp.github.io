import { Resvg } from "@resvg/resvg-js";
import { mkdir, writeFile } from "node:fs/promises";

export const imageWidth = 1200;
export const imageHeight = 630;
const escapeXML = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[c]));
function wrap(title, max = 23) {
  const lines = [];
  for (const word of title.split(/\s+/)) {
    if (!lines.length || lines.at(-1).length + word.length + 1 > max) lines.push(word);
    else lines[lines.length - 1] += " " + word;
  }
  return lines;
}

// Same (2, 3) torus-knot motif as the site; rendered as vector paths into a PNG.
function knot() {
  function point(t, a) {
    const r = 1.4 + .56 * Math.cos(3*t) + .25 * Math.cos(a);
    const x = r * Math.cos(2*t), y = r * Math.sin(2*t), z = .62*Math.sin(3*t)+.25*Math.sin(a);
    return [935 + 77*(.79*x-.61*y), 315 + 77*.74*(.61*x+.79*y+1.25*z)];
  }
  function path(n, f) {
    const p = Array.from({length:n+1}, (_,i)=>f(i*2*Math.PI/n));
    return '<path d="M'+p.map(([x,y])=>x.toFixed(1)+","+y.toFixed(1)).join(" L")+'" />';
  }
  return Array.from({length:45}, (_,i)=>path(22,a=>point(i*2*Math.PI/45,a))).join("") +
    Array.from({length:8}, (_,i)=>path(150,t=>point(t,i*2*Math.PI/8))).join("");
}

export async function renderSocialImage(directory, slug, title, date) {
  const lines = wrap(title);
  const size = Math.min(51, Math.floor(260 / lines.length / 1.18), Math.floor(585 / (Math.max(...lines.map(line => line.length)) * .69)));
  const lineHeight = size * 1.18;
  const startY = 315 - (lines.length-1) * lineHeight / 2;
  const heading = lines.map((line,i)=>'<tspan x="68" y="'+(startY+i*lineHeight).toFixed(1)+'">'+escapeXML(line)+'</tspan>').join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="#141a14"/>
    <rect x="0" y="0" width="1200" height="12" fill="#d9f972"/>
    <rect x="712" y="12" width="488" height="618" fill="#202e1b"/>
    <g fill="none" stroke="#d9f972" stroke-opacity=".46" stroke-width="1.05">${knot()}</g>
    <rect x="68" y="62" width="42" height="42" fill="#d9f972"/>
    <text x="89" y="92" text-anchor="middle" font-size="28" font-family="DejaVu Sans" fill="#141a14">∴</text>
    <text x="125" y="92" font-size="27" font-weight="bold" font-family="DejaVu Sans" fill="#f8f8f1">AI4Math</text>
    <text x="68" y="143" font-size="18" letter-spacing="2" font-family="DejaVu Sans" fill="#d9f972">ARiSE AI4MP</text>
    <text font-family="DejaVu Sans" font-weight="bold" font-size="${size}" fill="#f8f8f1">${heading}</text>
    <path d="M68 523 H645" stroke="#4a5549"/>
    <text x="68" y="563" font-size="20" font-family="DejaVu Sans" fill="#d9f972">${date ? escapeXML(date) : "AI for mathematics"}</text>
    <text x="68" y="595" font-size="17" font-family="DejaVu Sans" fill="#b2c1aa">arise-ai4mp.github.io/ai4math/</text>
  </svg>`;
  const png = new Resvg(svg, { font: { defaultFontFamily: "DejaVu Sans", loadSystemFonts: true } }).render().asPng();
  await mkdir(directory, { recursive: true });
  await writeFile(new URL(slug + ".png", directory), png);
}
