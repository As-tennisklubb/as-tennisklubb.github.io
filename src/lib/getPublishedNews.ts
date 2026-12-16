import { getCollection } from "astro:content";

export async function getPublishedNews() {
  const posts = await getCollection("news", ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}
