import type { Blog } from "@/api/blogs";
import { POSTS } from "@/data/service-guides";
import { getBlogFeed } from "@/lib/blog-feed";
import { isOffTopicBlog } from "@/lib/off-topic";
import { blogPath } from "@/lib/slug";

export type RelatedPost = { name: string; href: string };

const STOP = new Set(
  "a an and the of for to in on with vs or your you how what why which is are it its do does can when before after business businesses 2026 2025 guide need should use using into from this that not so most actually".split(" "),
);
const words = (title: string) =>
  new Set(title.toLowerCase().replace(/[^a-z0-9]+/g, " ").split(" ").filter((w) => w.length > 1 && !STOP.has(w)));

/** Posts listed under the same service come first, then posts whose titles share the most words. */
export function relatedPosts(blog: Blog, all: Blog[], count = 4): RelatedPost[] {
  const clusters = Object.values(POSTS).filter((list) => list.some((p) => p._id === blog._id));
  const inCluster = new Set(clusters.flat().map((p) => p._id));
  const own = words(blog.name);
  return all
    .filter((b) => b._id !== blog._id && !isOffTopicBlog(b.name))
    .map((b) => ({ b, score: (inCluster.has(b._id) ? 10 : 0) + [...words(b.name)].filter((w) => own.has(w)).length }))
    .sort((x, y) => y.score - x.score)
    .slice(0, count)
    .map(({ b }) => ({ name: b.name, href: blogPath(b) }));
}

/** The posts published just after and just before this one, so every post is linked from at least two others. */
function neighbours(blog: Blog, all: Blog[]): RelatedPost[] {
  const list = all.filter((b) => !isOffTopicBlog(b.name));
  const i = list.findIndex((b) => b._id === blog._id);
  if (i < 0 || list.length < 3) return [];
  return [list[(i + list.length - 1) % list.length], list[(i + 1) % list.length]].map((b) => ({ name: b.name, href: blogPath(b) }));
}

/** Old articles link to /blogs/<id>, which redirects. Point them straight at the final address. */
export function directBlogLinks(html: string, all: Blog[]): string {
  const paths = new Map(all.map((b) => [b._id.toLowerCase(), blogPath(b)]));
  return html.replace(
    /href="(?:https?:\/\/(?:www\.)?pixalbotics?\.com)?\/blogs\/(?:[a-z0-9-]*-)?([0-9a-f]{24})"/gi,
    (match, id: string) => {
      const path = paths.get(id.toLowerCase());
      return path ? `href="${path}"` : match;
    },
  );
}

/** Outside links in older articles whose address is wrong or has moved: old address, then the working one. */
const MOVED_LINKS: [string, string][] = [
  [
    "https://techcrunch.com/2026/09/25/supabase-customers-exposing-data/",
    "https://techcrunch.com/2026/09/25/some-supabase-customers-are-publicly-exposing-reams-of-peoples-data-to-the-web/",
  ],
];

export function fixMovedLinks(html: string): string {
  return MOVED_LINKS.reduce((out, [from, to]) => out.replaceAll(`href="${from}"`, `href="${to}"`), html);
}

/** Never fails the article: if the list cannot be read, the post shows without related links. */
export async function linkedBlog(blog: Blog): Promise<{ blog: Blog; related: RelatedPost[] }> {
  const { blogs } = await getBlogFeed(8000);
  return {
    blog: { ...blog, content: fixMovedLinks(directBlogLinks(blog.content || "", blogs)) },
    related: [...relatedPosts(blog, blogs), ...neighbours(blog, blogs)].filter((r, i, list) => list.findIndex((x) => x.href === r.href) === i),
  };
}
