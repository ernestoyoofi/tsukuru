import { NextResponse } from "next/server";
import { Fn_GetListArticleCard } from "@/lib/posts/globals";

export const dynamic = "force-static";

export async function GET() {
  const articles = await Fn_GetListArticleCard({ disabled_padpage: true });
  return NextResponse.json({
    posts: (articles || []).map((a) => ({
      image: a.image,
      title: a.title,
      description: a.description,
      category: a.category,
      tags: a.tags,
      author: a.author,
      date: a.date,
      slug: a.slug,
      showauthor: a.showauthor,
      reading_time: a.reading_time,
    })),
  });
}
