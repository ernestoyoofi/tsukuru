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
  const articles = await Fn_GetListArticleCard({ disabled_padpage: true });
  const categories = await Fn_GetListCategories({ disabled_padpage: true });

  const baseUrl = buildCanonicalUrl(config, "/") || "";
  const summaryUrl = buildCanonicalUrl(config, "/llms.txt");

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

  return new NextResponse(
    `# ${config.metadata.title.default}

> ${config.metadata.description}

Base URL: ${baseUrl}

Summary index: [llms.txt](${summaryUrl})

## Category

${categories_txt}

## Posts

${articles_txt}

## Optional

- [Tsukuru Engine](https://github.com/ernestoyoofi/tsukuru): Static page generator used to build this site (@ernestoyoofi/tsukuru).`,
    {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
      },
    },
  );
}
