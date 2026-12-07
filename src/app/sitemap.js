import loadConfig from "@/lib/load-config";
import { buildCanonicalUrl } from "@/lib/metadata";
import {
  Fn_GetListArticleCard,
  Fn_GetListCategories,
} from "@/lib/posts/globals";

export const dynamic = "force-static";

export default async function sitemap() {
  const loadconfig = await loadConfig();
  const urlOrigin = loadconfig?.metadata?.url || "http://localhost";

  const listCategory = await Fn_GetListCategories({ limit: 60 }); // Get Category
  const listArticle = await Fn_GetListArticleCard({ limit: 60 }); // Get Article

  const listCategoryXML = listCategory.map((items) => {
    const categoryArticles = listArticle.filter(
      (article) => article.category === items.name,
    );
    const latestDate = categoryArticles.reduce((latest, article) => {
      const candidate = new Date(article.update || article.date);
      return Number.isNaN(candidate.getTime())
        ? latest
        : !latest || candidate > latest
          ? candidate
          : latest;
    }, null);

    return {
      url: buildCanonicalUrl(loadconfig, `/category/${items.name}`),
      lastModified: latestDate || new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    };
  });
  
  const listArticleXML = listArticle.map((items) => ({
    url: buildCanonicalUrl(loadconfig, `/${items.slug}`),
    lastModified: new Date(items.update || items.date),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [
    {
      url: buildCanonicalUrl(loadconfig, "/") || urlOrigin,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    ...listArticleXML,
    ...listCategoryXML,
  ];
}
