import rss from "@astrojs/rss";
import { getPublishedNews } from "../lib/getPublishedNews";

export async function GET(context) {
  const posts = await getPublishedNews();

  return rss({
    title: "Nyheter – Ås Tennisklubb",
    description: "Siste nyheter fra Ås Tennisklubb",
    site: context.site,
    trailingSlash: false,
    customData: `<language>no</language>`,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.ingress ?? post.data.description,
      link: `/nyheter/${post.id}`,
    })),
  });
}
