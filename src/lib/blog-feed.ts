import type { Blog } from "@/api/blogs";
import { API_BASE_URL } from "@/api/config";
import { LOCAL_BLOGS } from "@/content/blogs";
import { SITE_URL } from "@/lib/seo";

/**
 * One list of blog posts from both places they live: the backend (admin panel)
 * and this repo (src/content/blogs). Server only: it imports every repo post.
 */
const time = (b: Blog) => new Date(b.createdAt).getTime() || 0;

/** Repo images are site paths, so give them the full site address. */
const withSiteImage = (b: Blog): Blog => {
  const imageUrl = (b as Blog & { imageUrl?: string }).imageUrl;
  return imageUrl?.startsWith("/") ? ({ ...b, imageUrl: `${SITE_URL.replace(/\/$/, "")}${imageUrl}` } as Blog) : b;
};

export const localBlogs: Blog[] = LOCAL_BLOGS.map(withSiteImage);

export function getLocalBlog(id: string): Blog | null {
  return localBlogs.find((b) => b._id === id.toLowerCase()) ?? null;
}

/** Throws if the backend cannot be read, so callers never cache half a list by accident. */
async function getBackendBlogs(timeoutMs: number): Promise<Blog[]> {
  const all: Blog[] = [];
  for (let page = 1; page <= 20; page++) {
    const res = await fetch(`${API_BASE_URL.replace(/\/$/, "")}/api/blogs?limit=100&page=${page}&sortBy=-createdAt`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) throw new Error(`API ${res.status} for blogs`);
    const json = await res.json();
    const list = json?.data?.blogs ?? json?.blogs;
    if (!Array.isArray(list)) break;
    all.push(...list);
    if (list.length < 100) break;
  }
  return all;
}

export async function getBlogFeed(timeoutMs = 25000): Promise<{ blogs: Blog[]; complete: boolean }> {
  let backend: Blog[] = [];
  let complete = true;
  try {
    backend = await getBackendBlogs(timeoutMs);
  } catch {
    complete = false;
  }
  return { blogs: [...localBlogs, ...backend].sort((a, b) => time(b) - time(a)), complete };
}

/** Cards only need the start of the text, not the whole article. */
export const toCard = (b: Blog): Blog => ({
  ...b,
  content: (b.content || "").slice(0, 1500).replace(/<[^>]*>?/g, " ").replace(/\s+/g, " ").trim().slice(0, 300),
});
