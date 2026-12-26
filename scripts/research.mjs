#!/usr/bin/env node
/**
 * Research studies: one JSON file per study in src/content/research/.
 *   node scripts/research.mjs    check every study, then rewrite src/content/research/index.ts
 * Scripts and raw results go in public/research/<slug>/ so readers can repeat the work.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkHtml } from "./check-html.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "src/content/research");
const files = readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
const errors = [];
const slugs = new Set();

for (const file of files) {
  const fail = (m) => errors.push(`${file}: ${m}`);
  let s;
  try {
    s = JSON.parse(readFileSync(path.join(dir, file), "utf8"));
  } catch (e) {
    fail(`not valid JSON (${e.message})`);
    continue;
  }
  if (!/^[a-z0-9-]{5,70}$/.test(s.slug || "")) fail("slug must be lowercase words with dashes");
  if (file !== `${s.publishedAt}-${s.slug}.json`) fail("name the file <publishedAt>-<slug>.json");
  if (slugs.has(s.slug)) fail("slug is already used");
  slugs.add(s.slug);
  for (const k of ["title", "question", "finding", "area", "setup"]) if (!s[k]) fail(`${k} is missing`);
  if ((s.title || "").length > 90) fail("title is over 90 characters");
  for (const k of ["publishedAt", "updatedAt"]) if (!/^\d{4}-\d{2}-\d{2}$/.test(s[k] || "")) fail(`${k} must be YYYY-MM-DD`);
  if (!s.files?.length) fail("needs at least one file a reader can use to repeat the work");
  for (const f of s.files || []) if (!f.label || !f.href?.startsWith(`/research/${s.slug}/`) || !existsSync(path.join(root, "public", f.href))) fail(`missing file ${f.href}`);
  if (!(s.sources?.length >= 2)) fail("needs at least 2 sources");
  for (const x of s.sources || []) if (!x.title || !/^https:\/\//.test(x.url || "")) fail("bad source");
  if (!/<h2>Limits/.test(s.content || "")) fail('needs a "Limits" section');
  checkHtml(s.content || "", fail);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

writeFileSync(
  path.join(dir, "index.ts"),
  `// Written by scripts/research.mjs. Do not edit by hand.
import type { Study } from "@/lib/research";
${files.map((f, i) => `import s${i} from "./${f}";`).join("\n")}

export const STUDIES: Study[] = [${files.map((_, i) => `s${i}`).join(", ")}];
`
);
console.log(`${files.length} stud${files.length === 1 ? "y" : "ies"} OK`);
