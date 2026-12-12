import { cn } from "@/lib/cn";
import CardPost from "../ui/CardPost";
import CategoryItem from "../ui/CategoryItem";

export default function ListArticle({
  data = {},
  categories = [],
  activeCategory = "",
  tag = "",
  heading = "",
  nongrid = false,
}) {
  const otherCategories = activeCategory
    ? categories.filter(
        (category) =>
          String(category.name).toLowerCase() !==
          String(activeCategory).toLowerCase(),
      )
    : categories;

  return (
    <div
      className={cn("w-full max-w-7xl m-auto", nongrid && "px-6")}
    >
      <div
        className={cn(
          "w-full py-4 capitalize",
          !nongrid && "px-6",
        )}
      >
        {String(tag || "")?.trim() && (
          <span className="w-full block mb-1 uppercase font-mono text-[0.7rem] text-neutral-600">
            {String(tag)}
          </span>
        )}
        <b className="font-semibold text-3xl w-full block">
          {String(heading || "Posts")}
        </b>
      </div>

      <div
        className={cn(
          "w-full flex flex-wrap justify-between",
          !nongrid && "px-2",
        )}
      >
        <div className={nongrid ? "w-full xl:w-[calc(100%-400px)]" : "w-full"}>
          <div
            className={cn("w-full flex flex-wrap", !nongrid && "px-2")}
          >
            {data?.map((items, i) => (
              <div
                key={`${items.slug}-${i}`}
                className={cn(
                  nongrid
                    ? "w-full"
                    : "w-full sm:w-[50%] xl:w-[calc(100%/3)] p-2 px-2",
                  nongrid && i !== 0
                    ? "border-dashed border-t border-neutral-300 dark:border-neutral-700"
                    : "",
                )}
              >
                <CardPost
                  data={items}
                  priority={i === 0}
                  forcestyle={nongrid ? "small_cover" : "basic"}
                />
              </div>
            ))}
          </div>
        </div>

        {nongrid && (
          <aside className="self-start sticky top-16.5 left-0 w-full xl:h-[calc(100dvh-80px)] xl:w-97.5 xl:border-dashed xl:pl-3 py-3 overflow-y-auto overflow-x-hidden">
            <h4 className="font-semibold my-2">
              <span className="mr-1 font-bold text-neutral-600 dark:text-neutral-400 underline">
                #
              </span>
              Other Categories
            </h4>
            <div className="w-full">
              {otherCategories.map((category) => (
                <CategoryItem {...category} key={category.name} />
              ))}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
