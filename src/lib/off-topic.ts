/**
 * Blog posts left over from the old packaging business. They stay reachable
 * but are kept out of the sitemap and marked noindex so they don't dilute the
 * site's software / AI topical focus.
 */
const OFF_TOPIC = /\bpackaging\b/i;

export function isOffTopicBlog(title: string | undefined | null): boolean {
  return !!title && OFF_TOPIC.test(title);
}
