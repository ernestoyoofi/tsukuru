import { NextResponse } from "next/server";
import loadConfig from "@/lib/load-config";
import { buildCanonicalUrl } from "@/lib/metadata";
import {
  Fn_GetListArticleCard,
  Fn_GetListCategories,
} from "@/lib/posts/globals";

export const dynamic = "force-static";

export async function GET() {
  const config = await loadConfig();
  const articles = await Fn_GetListArticleCard({
    disabled_padpage: true,
    limit: 10,
  });
  const categories = await Fn_GetListCategories({
    disabled_padpage: true,
    limit: 3,
  });

  const baseUrl = buildCanonicalUrl(config, "/") || "";
  const indexUrl = buildCanonicalUrl(config, "/llms-index.txt");

  const articles_txt = articles
    .map(
      (data) =>
        `- [${data.title}](${data.slug}/file.md): ${data.description} ([HTML](${buildCanonicalUrl(config, `/${data.slug}`)}))`,
    )
    .join("\n");

  const categories_txt = categories
    .map(
      (data) =>
        `- [${data.name}](${`category/${data.name}/file.md`}): ${data.count} ${data.count === 1 ? "Article" : "Articles"} ([HTML](${buildCanonicalUrl(config, `/category/${data.name}`)}))`,
    )
    .join("\n");

  const optionalLinks = Object.entries(config.footer)
    .filter(
      ([key, value]) => key.startsWith("link") && Array.isArray(value?.list),
    )
    .flatMap(([_, group]) => group.list)
    .filter((item) => item?.label && item?.href && item.href !== "#")
    .map((item) => `- [${item.label}](${item.href})`);

  optionalLinks.push(
    "- [Tsukuru Engine](https://github.com/ernestoyoofi/tsukuru): Static page generator used to build this site (@ernestoyoofi/tsukuru).",
  );

  return new NextResponse(
    `# ${config.metadata.title.default}

> ${config.metadata.description}

Base URL: ${baseUrl}

Summary index: [llms-index.txt](${indexUrl})

## Category

${categories_txt}

## Posts

${articles_txt}

## Optional

${optionalLinks.join("\n")}`,
    {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
      },
    },
  );
}
