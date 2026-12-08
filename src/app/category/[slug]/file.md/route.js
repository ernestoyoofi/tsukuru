import { NextResponse } from "next/server";
import loadConfig from "@/lib/load-config";
import { buildCanonicalUrl } from "@/lib/metadata";
import {
  Fn_GetListArticleCard,
  Fn_GetListCategories,
} from "@/lib/posts/globals";

export const dynamic = "force-static";

export async function generateStaticParams() {
  const categories = await Fn_GetListCategories();
  return categories.length
    ? categories.map((category) => ({ slug: category.name }))
    : [{ slug: "no-generate" }];
}

export async function GET(_request, { params }) {
  const { slug } = await params;
  const articles = await Fn_GetListArticleCard({
    filter_by: "category",
    filter_value: slug,
  });

  if (!articles.length) {
    return new NextResponse("Category not found", { status: 404 });
  }

  const config = await loadConfig();
  const baseUrl = buildCanonicalUrl(config, "/") || "";
  const indexUrl = buildCanonicalUrl(config, "/llms-index.txt");
  const articleLinks = articles
    .map((article) => {
      const articleUrl = buildCanonicalUrl(config, `/${article.slug}`);
      const markdownUrl = buildCanonicalUrl(config, `/${article.slug}/file.md`);
      return `- [${article.title}](${markdownUrl}): ${article.description} ([HTML](${articleUrl}))`;
    })
    .join("\n");

  return new NextResponse(
    `# Category: ${slug}\n\n> Articles in the ${slug} category.\n\nBase URL: ${baseUrl}\n\nFull index: [llms-index.txt](${indexUrl})\n\n## Posts\n\n${articleLinks}\n`,
    {
      status: 200,
      headers: { "Content-Type": "text/markdown; charset=utf-8" },
    },
  );
}
