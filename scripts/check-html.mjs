/** Checks shared by the blog and research posts: safe tags, closed tags and working internal links. */
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const VOID = new Set(["br", "hr", "img"]);
const ALLOWED = new Set(["p", "h2", "h3", "ul", "ol", "li", "strong", "em", "a", "code", "pre", "blockquote", "table", "thead", "tbody", "tr", "th", "td", "br", "hr", "img"]);
const pageExists = (p) =>
  p === "/" || ["page.tsx", "page.ts"].some((f) => existsSync(path.join(root, "src/app", p, f))) || /^\/research\/[a-z0-9-]+$/.test(p) || /^\/(blogs|projects)\/[a-z0-9-]*[0-9a-f]{24}$/.test(p) || /^\/services\/[a-z-]+$/.test(p);

export function checkHtml(html, fail) {
  if (/<[^>]*(\son\w+\s*=|javascript:)/i.test(html)) fail("contains script or an event handler");
  const open = [];
  for (const [, close, tag] of html.matchAll(/<(\/?)([a-z0-9]+)\b[^>]*>/gi)) {
    const t = tag.toLowerCase();
    if (!ALLOWED.has(t)) fail(`<${t}> is not allowed`);
    if (VOID.has(t)) continue;
    if (!close) open.push(t);
    else if (open.pop() !== t) { fail(`</${t}> does not match`); break; }
  }
  if (open.length) fail(`unclosed <${open.join(">, <")}>`);
  for (const [, href] of html.matchAll(/href="([^"]*)"/g)) {
    if (href.startsWith("/") ? !pageExists(href.split(/[?#]/)[0]) : !/^(https:\/\/|mailto:info@pixalbotic\.com$)/.test(href)) fail(`bad link ${href}`);
  }
}
