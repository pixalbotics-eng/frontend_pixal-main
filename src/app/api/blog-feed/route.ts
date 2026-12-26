import { NextResponse } from "next/server";
import { getBlogFeed, toCard } from "@/lib/blog-feed";

/** Blog cards from the backend and this repo, newest first: /api/blog-feed?page=1&limit=9 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = Math.min(Math.max(Number(searchParams.get("limit")) || 9, 1), 50);
  const page = Math.max(Math.floor(Number(searchParams.get("page")) || 1), 1);
  const { blogs, complete } = await getBlogFeed();
  const total = blogs.length;
  return NextResponse.json(
    {
      success: true,
      data: { blogs: blogs.slice((page - 1) * limit, page * limit).map(toCard) },
      pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    },
    { headers: { "Cache-Control": complete ? "public, s-maxage=300, stale-while-revalidate=3600" : "no-store" } }
  );
}
