import seoContent from "@/data/seo-content.json";

export const SITE_URL =
  process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || seoContent.site.defaultUrl;

/** Same company / same site; different hostnames point to the official Pixalbotics property. */
export const OFFICIAL_SITE_ORIGINS: string[] = seoContent.site.officialDomains?.length
  ? seoContent.site.officialDomains.map((u) => u.replace(/\/$/, ""))
  : [SITE_URL.replace(/\/$/, "")];

export const BRAND_NAME = seoContent.brand.primary;
export const BRAND_ALTERNATE = seoContent.brand.alternate;

export const GLOBAL_TITLE = seoContent.seo.globalTitle;
export const GLOBAL_DESCRIPTION = seoContent.seo.globalDescription;

export const CORE_KEYWORDS = seoContent.seo.coreKeywords;

export const SERVICE_PAGES = seoContent.seo.servicePages;

export const SEO_BLOG_POSTS = seoContent.seo.seoBlogPosts;

export const HOME_FAQS = seoContent.seo.homeFaqs;

/**
 * Old packaging-business blog posts (backend ids). Pixalbotics no longer sells
 * packaging, so these off-topic pages are 301-redirected to /blogs and kept out
 * of the sitemap and blog lists. Deleting them in the admin panel is also fine.
 */
export const RETIRED_BLOG_IDS = new Set<string>([
  "69b5d3efd323407832779eba", // Different Types of Packaging and Their Uses
  "69b5d1ffd323407832779e6b", // The Importance of Packaging in Modern Business
]);

export const isRetiredBlog = (blog: { _id?: string } | null | undefined) =>
  !!blog?._id && RETIRED_BLOG_IDS.has(blog._id);
