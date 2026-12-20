import { ArrowLeft, Calendar, HourglassEnd, Pencil } from "@gravity-ui/icons";
import Link from "next/link";
import formatArticleDate from "@/lib/date-format";
import AskAI from "../ui/AskAI";
import CardPost from "../ui/CardPost";
import CategoryItem from "../ui/CategoryItem";
import Comment from "../ui/Comment";
import Reader from "../ui/Reader";
import TableOfContents from "../ui/TableOfContents";
import ThumbnailPost from "../ui/ThumbnailPost";

export default function ReadingArticle({ data = {} }) {
  const articleUrl = data.articleUrl || `/${data.slug || "no-generate"}`;
  const markdownUrl = data.markdownUrl || `${articleUrl}/file.md`;
  const articleTitle = data?.metadata?.title || "this article";
  return (
    <div className="w-full max-w-7xl m-auto px-6">
      <header className="w-full pb-5 pt-3">
        <Link
          href="/"
          className="text-sm font-mono inline-flex items-center py-2 text-neutral-600"
        >
          <ArrowLeft className="mr-2" width={14} height={14} />
          <span className="text-sm">Back Home</span>
        </Link>
        <h1
          data-section="title"
          className="font-semibold text-xl md:text-3xl my-4"
        >
          {data?.metadata?.title || "NoTitle"}
        </h1>
        <div
          data-section="box-info"
          className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm"
        >
          <AskAI
            articleUrl={articleUrl}
            markdownUrl={markdownUrl}
            title={articleTitle}
          />
          <div
            className="flex items-center text-neutral-500"
            title={data?.metadata?.reading_time?.text || "Not A Time Format"}
          >
            <HourglassEnd width={14} height={14} className="rotate-6" />
            <span className="ml-2">
              {data?.metadata?.reading_time?.text || "NaTF"}
            </span>
          </div>
          <div className="flex items-center text-neutral-500">
            <Calendar width={14} height={14} className="rotate-2" />
            <span className="ml-2">
              {formatArticleDate(data?.metadata?.date)}
            </span>
          </div>
          {formatArticleDate(data?.metadata?.update) && (
            <div className="flex items-center text-neutral-500">
              <Pencil width={14} height={14} />
              <span className="ml-2">
                Updated {formatArticleDate(data?.metadata?.update)}
              </span>
            </div>
          )}
        </div>
      </header>

      <div className="w-full flex flex-wrap justify-between">
        <div className="w-full xl:w-[calc(100%-400px)] pb-5">
          <ThumbnailPost
            className="mt-4"
            url={data?.metadata?.image || ""}
            priority
          />
          <TableOfContents
            className="my-5 rounded-md border border-neutral-300 px-3 py-2 dark:border-neutral-700 xl:hidden"
            mobile
          />
          <div className="my-5 border-b border-dashed border-neutral-300" />
          <div data-article-content>
            <Reader content={data?.content || ""} />
          </div>
          <div className="mt-9 mb-4 border-b border-dashed border-neutral-300" />
          {data && Object.keys(data)[0] && data?.repoId && (
            <Comment data={data?.giscus || {}} />
          )}
        </div>
        <div className="self-start sticky top-16.5 left-0 w-full xl:h-[calc(100dvh-80px)] xl:w-97.5 xl:border-dashed xl:pl-3 py-3 overflow-y-auto overflow-x-hidden">
          <TableOfContents className="mb-2 hidden xl:block" />
          <h4 className="font-semibold my-2">
            <span className="mr-1 font-bold text-neutral-600 dark:text-neutral-400 underline">
              #
            </span>
            Latest Posts
          </h4>
          <div className="w-full">
            {data?.recommend?.list_top_posts?.map((data) => (
              <div className="w-full" key={data.slug}>
                <CardPost
                  data={data}
                  forcestyle="no_image_cover"
                  titleclass="text-sm mb-1.5"
                  descriptionclass="text-sm"
                />
              </div>
            ))}
          </div>
          <h4 className="font-semibold my-2">
            <span className="mr-1 font-bold text-neutral-600 dark:text-neutral-400 underline">
              #
            </span>
            Categories
          </h4>
          <div className="w-full">
            {data?.recommend?.categories?.map((items) => (
              <CategoryItem {...items} key={items.name} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
