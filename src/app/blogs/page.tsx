import type { Metadata } from "next";
import { BRAND_NAME, SITE_URL } from "@/lib/seo";
import { getBlogFeed, toCard } from "@/lib/blog-feed";
import BlogsPageContent from "./BlogsPageContent";
import { BLOGS_PAGE_SIZE } from "./page-size";

type Props = { searchParams: Promise<{ page?: string | string[] }> };

const pageNumber = async (searchParams: Props["searchParams"]) =>
  Math.max(1, parseInt(String((await searchParams).page ?? "1"), 10) || 1);

/** Page 2 and up list different posts, so each one is its own page for search engines. */
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const requested = await pageNumber(searchParams);
  if (requested === 1) return {};
  const { blogs, complete } = await getBlogFeed(8000);
  const page = complete ? Math.min(requested, Math.max(1, Math.ceil(blogs.length / BLOGS_PAGE_SIZE))) : requested;
  if (page === 1) return {};
  return {
    title: { absolute: `Software, AI & Automation Blog, Page ${page} | ${BRAND_NAME}` },
    description: `Page ${page} of the ${BRAND_NAME} blog: more guides on custom software, AI, automation, app security and what it costs to build and run them.`,
    alternates: { canonical: `${SITE_URL}/blogs?page=${page}` },
  };
}

/** The first list is rendered on the server, so crawlers see real links to every post on the page. */
export default async function BlogsPage({ searchParams }: Props) {
  const requested = await pageNumber(searchParams);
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
