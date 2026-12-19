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
        className="w-full grid grid-cols-[112px_minmax(0,1fr)] sm:flex sm:items-start gap-x-3 sm:gap-4 py-4"
        data-cardpost-slug={data?.slug || ""}
        href={`/${data?.slug || "no-generate"}`}
      >
        <div className="w-28 sm:w-60 shrink-0">
          <ThumbnailPost
            url={data?.image || ""}
            alt={`Image of ${data?.title}`}
            priority={priority}
          />
        </div>
        <div className="contents sm:block sm:min-w-0 sm:flex-1 sm:pl-0">
          <h3
            className={cn(
              "min-w-0 self-center font-semibold text-lg sm:text-xl leading-tight mb-0 sm:mb-2 line-clamp-2",
              titleclass,
            )}
            data-cardpost-title={data?.title || ""}
          >
            {data?.title || ""}
          </h3>
          <p
            className={cn(
              "col-span-2 text-neutral-600 text-sm sm:col-span-1 sm:text-base line-clamp-2 mt-2.5 sm:mt-0",
              descriptionclass,
            )}
          >
            {data?.description || "..."}
          </p>
          <div className="col-span-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:col-span-1 sm:text-sm text-neutral-500 mt-2 sm:mt-2.5">
            <div
              className="flex items-center"
              title={data?.reading_time?.text || "Not A Time Format"}
            >
              <HourglassEnd
                width={13}
                height={13}
                className="rotate-6 shrink-0"
              />
              <span className="ml-1.5 whitespace-nowrap">
                {data?.reading_time?.text || "NaTF"}
              </span>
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
