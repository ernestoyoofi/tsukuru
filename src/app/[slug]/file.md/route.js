import { NextResponse } from "next/server";
import loadConfig from "@/lib/load-config";
import { buildCanonicalUrl } from "@/lib/metadata";
import { MdxToMarkdown } from "@/lib/posts/content-parser";
import {
  Fn_GetContentArticles,
  Fn_GetListSlugArticles,
} from "@/lib/posts/globals";

export const dynamic = "force-static";

export async function generateStaticParams() {
  const slugs = await Fn_GetListSlugArticles();
  return slugs.length
    ? slugs.map((slug) => ({ slug }))
    : [{ slug: "no-generate" }];
}

export async function GET(_request, { params }) {
  const { slug } = await params;
  const article = await Fn_GetContentArticles({ slug });

  if (!article) {
    return new NextResponse("Article not found", { status: 404 });
  }

  const config = await loadConfig();
  const metadata = article.metadata;
  const canonical = buildCanonicalUrl(config, `/${slug}`);
  const content = await MdxToMarkdown(article.content);
  const metadataLines = [
    `- **Canonical:** ${canonical}`,
    `- **Published:** ${metadata.date}`,
    metadata.update ? `- **Updated:** ${metadata.update}` : null,
    metadata.author?.length
      ? `- **Author:** ${metadata.author.map((author) => author.label).join(", ")}`
      : null,
    `- **Reading time:** ${metadata.reading_time?.text || "Unknown"}`,
    `- **Category:** ${metadata.category}`,
    metadata.tags?.length ? `- **Tags:** ${metadata.tags.join(", ")}` : null,
  ].filter(Boolean);

  return new NextResponse(
    `# ${metadata.title}\n\n${metadata.description}\n\n${metadataLines.join("\n")}\n\n---\n\n${content}\n`,
    {
      status: 200,
      headers: { "Content-Type": "text/markdown; charset=utf-8" },
    },
  );
}
