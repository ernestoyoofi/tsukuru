import { Calendar, HourglassEnd, Pencil } from "@gravity-ui/icons";
import Link from "next/link";
import { cn } from "@/lib/cn";
import formatArticleDate from "@/lib/date-format";
import ThumbnailPost from "./ThumbnailPost";

function ArticleDates({ date, update }) {
  const dateLabel = formatArticleDate(date);
  const updateLabel = formatArticleDate(update);

  return (
    <>
      {dateLabel && (
        <div className="flex items-center">
          <Calendar width={14} height={14} className="rotate-2" />
          <span className="ml-2">{dateLabel}</span>
        </div>
      )}
      {updateLabel && (
        <div className="flex items-center">
          <Pencil width={14} height={14} />
          <span className="ml-2">Updated {updateLabel}</span>
        </div>
      )}
    </>
  );
}

export default function CardPost({
  data = {},
  forcestyle = null,
  titleclass = "",
  descriptionclass = "",
  priority = false,
}) {
  const styleCard = String(forcestyle || data.cardtype || "basic");

  if (styleCard === "no_image_cover") {
    return (
      <Link
        className="w-full inline-block py-2"
        data-cardpost-slug={data?.slug || ""}
        href={`/${data?.slug || "no-generate"}`}
      >
        <h3
          className={cn("font-semibold text-xl mb-2 line-clamp-2", titleclass)}
          data-cardpost-title={data?.title || ""}
        >
          {data?.title || ""}
        </h3>
        <p className={cn("text-neutral-600 line-clamp-2", descriptionclass)}>
          {data?.description || "..."}
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-neutral-500 mt-2.5">
          <div
            className="flex items-center"
            title={data?.reading_time?.text || "Not A Time Format"}
          >
            <HourglassEnd width={14} height={14} className="rotate-6" />
            <span className="ml-2">{data?.reading_time?.text || "NaTF"}</span>
          </div>
          <ArticleDates date={data?.date} update={data?.update} />
        </div>
      </Link>
    );
  }

  if (styleCard === "small_cover") {
    return (
      <Link
        className="w-full inline-flex py-2 items-start"
        data-cardpost-slug={data?.slug || ""}
        href={`/${data?.slug || "no-generate"}`}
      >
        <div className="42.5[170px]">
          <ThumbnailPost
            url={data?.image || ""}
            alt={`Image of ${data?.title}`}
            priority={priority}
          />
        </div>
        <div className="w-[calc(100%-170px)] pl-4">
          <h3
            className={cn(
              "font-semibold text-xl mb-2 line-clamp-2",
              titleclass,
            )}
            data-cardpost-title={data?.title || ""}
          >
            {data?.title || ""}
          </h3>
          <p className={cn("text-neutral-600 line-clamp-2", descriptionclass)}>
            {data?.description || "..."}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-neutral-500 mt-2.5">
            <div
              className="flex items-center"
              title={data?.reading_time?.text || "Not A Time Format"}
            >
              <HourglassEnd width={14} height={14} className="rotate-6" />
              <span className="ml-2">{data?.reading_time?.text || "NaTF"}</span>
            </div>
            <ArticleDates date={data?.date} update={data?.update} />
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link className="w-full" href={`/${data?.slug || "no-generate"}`}>
      <ThumbnailPost url={data?.image || ""} priority={priority} />
      <div className="py-4">
        <h3
          className={cn("font-semibold text-xl mb-2 line-clamp-2", titleclass)}
        >
          {data?.title}
        </h3>
        <p className={cn("text-neutral-600 line-clamp-2", descriptionclass)}>
          {data?.description}
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-neutral-500 mt-2.5">
          <div
            className="flex items-center"
            title={data?.reading_time?.text || "Not A Time Format"}
          >
            <HourglassEnd width={14} height={14} className="rotate-6" />
            <span className="ml-2">{data?.reading_time?.text || "NaTF"}</span>
          </div>
          <ArticleDates date={data?.date} update={data?.update} />
        </div>
      </div>
    </Link>
  );
}
