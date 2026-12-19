import { ArrowRight } from "@gravity-ui/icons";
import Image from "next/image";

export default function Footer({ data = {} }) {
  const currentYear = new Date().getFullYear();
  const footerTitle = data.footer?.title || "Tsukuru (/)";
  const footerTitleAs = data.footer?.title_as || "text";
  const footerImage = data.assets?.media?.footer;
  const showFooterImage =
    (footerTitleAs === "image" || footerTitleAs === "both") &&
    typeof footerImage === "string" &&
    footerImage.length > 0;
  const showFooterText = footerTitleAs !== "image" || !showFooterImage;
  const basePath = String(data.assets?.preload_dir || "")
    .trim()
    .replace(/\/+$/, "");
  const llmsUrl = `${basePath}/llms.txt`;
  const llmsIndexUrl = `${basePath}/llms-index.txt`;
  const footerLinks = [
    data.footer?.link0,
    data.footer?.link1,
    data.footer?.link2,
  ]
    .map((link, index) => ({ link, key: `link${index}` }))
    .filter(({ link }) => link?.label && link.list?.length);

  return (
    <footer className="w-full overflow-hidden">
      <div className="w-full max-w-7xl m-auto px-6 p-2 flex flex-wrap justify-between">
        <div className="w-full py-4 md:w-m-[700px] xl:flex-1 md:pr-6">
          {showFooterImage && (
            <Image
              alt={footerTitle}
              height={24}
              width={300}
              className="w-full h-auto max-w-49"
              src={`${data.assets.preload_dir}/assets/${footerImage}`}
            />
          )}
          {showFooterText && (
            <b className="font-semibold text-xl mb-2">{footerTitle}</b>
          )}
          <p className="text-sm text-neutral-600">
            {data.footer?.description ||
              "A highly customizable, aesthetic MDX blog template built with Next.js. (/)"}
          </p>
        </div>
        {footerLinks.map(({ link, key }) => (
          <div key={key} className="w-full sm:w-[180px] py-4">
            <b className="font-semibold text-xl mb-2">{link.label}</b>
            <ul className="list-none py-2">
              {link.list.map((item, indexing) => (
                <li key={`${item.label}-${indexing}`} className="w-full">
                  <a
                    href={item.href}
                    target="_blank"
                    title={item.label}
                    className="group flex items-center justify-start text-neutral-600 dark:text-neutral-400 hover:underline underline-offset-4 hover:text-black hover:dark:text-white duration-100 py-1"
                  >
                    <span className="text-sm">{item.label}</span>
                    <span className="mt-0.5 -ml-1 blur-xs opacity-0 rotate-45 group-hover:ml-1 group-hover:blur-none group-hover:opacity-100 group-hover:-rotate-45 duration-200">
                      <ArrowRight width={12} />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="w-full bg-neutral-50 text-[0.8rem] py-2 select-none text-neutral-600">
        <div className="w-full max-w-7xl m-auto px-6 p-2 gap-2 max-sm:flex-col flex items-center justify-between">
          <div className="w-full sm:w-[150px] flex gap-4">
            <a
              href={llmsUrl}
              className="text-neutral-600 hover:text-black dark:hover:text-white hover:underline underline-offset-4 duration-100"
            >
              llms.txt
            </a>
            <a
              href={llmsIndexUrl}
              className="text-neutral-600 hover:text-black dark:hover:text-white hover:underline underline-offset-4 duration-100"
            >
              llms-index.txt
            </a>
          </div>
          <p className="w-full sm:w-[calc(100%-150px)] sm:text-right">
            {`© ${data.footer?.fromyear ?? currentYear}${data.footer?.fromyear < currentYear ? ` - ${currentYear}` : ""}${data.footer?.yourname ? ` ${data.footer?.yourname}` : ""}. • `}
            <a
              className="ml-1 text-neutral-600 hover:text-black dark:hover:text-white hover:underline underline-offset-4 duration-100"
              href="https://github.com/ernestoyoofi/tsukuru"
              target="_blank"
              rel="noopener"
            >
              Powered by Tsukuru
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
