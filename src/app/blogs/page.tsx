import { getBlogFeed, toCard } from "@/lib/blog-feed";
import BlogsPageContent from "./BlogsPageContent";
import { BLOGS_PAGE_SIZE } from "./page-size";

/** The first list is rendered on the server, so crawlers see real links to every post on the page. */
export default async function BlogsPage({ searchParams }: { searchParams: Promise<{ page?: string | string[] }> }) {
  const requested = Math.max(1, parseInt(String((await searchParams).page ?? "1"), 10) || 1);
  const { blogs } = await getBlogFeed(8000);
  const totalPages = Math.max(1, Math.ceil(blogs.length / BLOGS_PAGE_SIZE));
  const page = Math.min(requested, totalPages);

  return (
    <BlogsPageContent
      initial={{
        blogs: blogs.slice((page - 1) * BLOGS_PAGE_SIZE, page * BLOGS_PAGE_SIZE).map(toCard),
        pagination: { page, limit: BLOGS_PAGE_SIZE, total: blogs.length, totalPages },
      }}
    />
  );
}
