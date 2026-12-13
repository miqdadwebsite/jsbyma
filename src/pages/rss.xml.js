import rss from "@astrojs/rss";
import { getAllPosts, getSiteSettings } from "../lib/sanity";

export async function GET(context) {
  const [posts, settings] = await Promise.all([
    getAllPosts(),
    getSiteSettings(),
  ]);

  return rss({
    title: settings.siteTitle,
    description: settings.siteDescription,
    site: context.site,
    items: posts.map((post) => ({
      title: post.title,
      description: post.description,
      pubDate: post.pubDate,
      link: `/blog/${post.slug}/`,
    })),
  });
}
