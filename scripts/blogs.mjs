#!/usr/bin/env node
/**
 * Blog posts that live in this repo: one JSON file per post in src/content/blogs/.
 *   node scripts/blogs.mjs id       print a new post id
 *   node scripts/blogs.mjs          check every post, then rewrite src/content/blogs/index.ts
 *
 * Post file: { "_id", "name", "createdAt", "updatedAt", "imageUrl", "content" (HTML) }
 */
import { randomBytes } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "src/content/blogs");

if (process.argv[2] === "id") {
  // Same shape as the backend's ids: 4-byte time + 8 random bytes.
  console.log(Math.floor(Date.now() / 1000).toString(16).padStart(8, "0") + randomBytes(8).toString("hex"));
  process.exit(0);
}

const errors = [];
const seen = { _id: new Map(), name: new Map() };
const files = readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
const VOID = new Set(["br", "hr", "img"]);
const ALLOWED = new Set(["p", "h2", "h3", "ul", "ol", "li", "strong", "em", "a", "code", "pre", "blockquote", "table", "thead", "tbody", "tr", "th", "td", "br", "hr", "img"]);
const pageExists = (p) =>
  p === "/" || ["page.tsx", "page.ts"].some((f) => existsSync(path.join(root, "src/app", p, f))) || /^\/(blogs|projects)\/[a-z0-9-]*[0-9a-f]{24}$/.test(p) || /^\/services\/[a-z-]+$/.test(p);

for (const file of files) {
  const fail = (m) => errors.push(`${file}: ${m}`);
  let post;
  try {
    post = JSON.parse(readFileSync(path.join(dir, file), "utf8"));
  } catch (e) {
    fail(`not valid JSON (${e.message})`);
    continue;
  }
  if (!/^\d{4}-\d{2}-\d{2}-[a-z0-9-]+\.json$/.test(file)) fail("name the file YYYY-MM-DD-short-topic.json");
  if (!/^[0-9a-f]{24}$/.test(post._id || "")) fail("_id must be 24 hex characters (node scripts/blogs.mjs id)");
  if (!post.name || post.name.length < 20 || post.name.length > 90) fail("name must be 20-90 characters");
  for (const k of ["createdAt", "updatedAt"]) if (isNaN(new Date(post[k]).getTime())) fail(`${k} must be an ISO date`);
  if (new Date(post.createdAt).getTime() > Date.now() + 3600e3) fail("createdAt is in the future");

  const img = path.join(root, "public", post.imageUrl || "missing");
  if (!/^\/images\/blog\/[a-z0-9-]+\.(jpg|webp|png)$/.test(post.imageUrl || "") || !existsSync(img)) fail("imageUrl must be an existing file under /images/blog/");
  else if (statSync(img).size > 300 * 1024) fail("cover image is over 300 KB");

  const html = post.content || "";
  const words = html.replace(/<[^>]*>/g, " ").split(/\s+/).filter(Boolean).length;
  if (words < 600) fail(`only ${words} words`);
  if ((html.match(/<h2/g) || []).length < 3) fail("needs at least 3 <h2> sections");
  if (!/href="\/services\/|href="\/hrms/.test(html)) fail("needs a link to a service page");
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
  for (const k of ["_id", "name"]) {
    const v = String(post[k]).trim().toLowerCase();
    if (seen[k].has(v)) fail(`same ${k} as ${seen[k].get(v)}`);
    seen[k].set(v, file);
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

const out = `// Written by scripts/blogs.mjs. Do not edit by hand.
import type { Blog } from "@/api/blogs";
${files.map((f, i) => `import p${i} from "./${f}";`).join("\n")}

export const LOCAL_BLOGS: Blog[] = [${files.map((_, i) => `p${i}`).join(", ")}];
`;
writeFileSync(path.join(dir, "index.ts"), out);
console.log(`${files.length} post(s) OK`);
