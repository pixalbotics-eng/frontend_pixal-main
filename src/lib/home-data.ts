import { API_BASE_URL } from "@/api/config";
import type { Blog, Project, Testimonial } from "@/api";
import { getBlogFeed, toCard } from "@/lib/blog-feed";
import { normalizeBackendPagination, type PaginationMeta } from "@/lib/pagination";

/**
 * Server-side fetch for homepage sections so their content is present in the
 * initial HTML (crawlers / AI bots that don't run JS can see projects, blog
 * posts and testimonials). Revalidated every 10 minutes; fails soft to [].
 */
async function getList<T>(path: string, key: string): Promise<T[]> {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    const json = await res.json();
    const data = json?.data ?? json;
    const list = data?.[key];
    return Array.isArray(list) ? (list as T[]) : [];
  } catch {
    return [];
  }
}

export function getHomeProjects() {
  return getList<Project>("/api/projects?page=1&limit=6&sortBy=-createdAt", "projects");
}

/** One page of the portfolio for the first HTML. Null when the backend is slow or empty, then the browser loads the list. */
export async function getProjectsPage(
  page: number,
  limit: number
): Promise<{ projects: Project[]; pagination: PaginationMeta | null } | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/projects?page=${page}&limit=${limit}&sortBy=-createdAt`, {
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const json = await res.json();
    const projects = json?.data?.projects;
    if (!Array.isArray(projects) || projects.length === 0) return null;
    return { projects, pagination: normalizeBackendPagination(json.pagination, limit) };
  } catch {
    return null;
  }
}

export async function getHomeBlogs(): Promise<Blog[]> {
  const { blogs } = await getBlogFeed(8000);
  return blogs.slice(0, 3).map(toCard);
}

export function getHomeTestimonials() {
  return getList<Testimonial>("/api/testimonials", "testimonials");
}
