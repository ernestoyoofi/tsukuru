import { ArrowRight, Tray } from "@gravity-ui/icons";
import Link from "next/link";

export default function CategoryItem({ name = "", count = 0 }) {
  const nameSlug = String(name || "no-generate");
  const countNumber = Number(count) || 0;
  const countLabel = new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 2,
  })
    .format(countNumber)
    .toLowerCase();

  return (
    <Link
      href={`/category/${nameSlug}`}
      className="w-full flex items-center justify-between py-1 group text-neutral-600 dark:text-neutral-400 hover:text-black hover:dark:text-white overflow-hidden"
    >
      <div className="flex items-center">
        <span className="font-mono text-sm group-hover:underline underline-offset-4 duration-100">
          {nameSlug}
        </span>
        <ArrowRight
          className="-ml-1 blur-xs opacity-0 rotate-45 group-hover:ml-1 group-hover:blur-none group-hover:opacity-100 group-hover:-rotate-45 duration-200"
          width={12}
        />
      </div>
      <div className="flex items-center text-[0.8rem]">
        <span
          title={countNumber.toLocaleString("en-US")}
          className="text-black dark:text-white bg-neutral-100 dark:bg-neutral-100 group-hover:bg-black group-hover:text-white group-hover:dark:text-black group-hover:dark:bg-white p-0.5 px-1 rounded-md duration-100 font-semibold group-hover:px-2 flex items-center"
        >
          {countLabel}
          <span className="w-0 group-hover:w-full inline-flex items-center group-hover:ml-1.5 text-nowrap overflow-hidden">
            {countNumber === 1 ? "Post" : "Posts"}
            <Tray width={10} height={10} className="ml-1" />
          </span>
        </span>
      </div>
    </Link>
  );
}
