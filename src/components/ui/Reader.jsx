import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import rehypePrettyCode from "rehype-pretty-code";
import remarkGfm from "remark-gfm";
import mdxComponents from "@/components/mdx";
import PreBlock from "@/components/ui/PreBlock";
import { cn } from "@/lib/cn";
import loadConfig from "@/lib/load-config";

const linkClassName =
  "underline decoration-neutral-400 dark:decoration-neutral-700 underline-offset-4";

function isInternalLink(href, siteUrl) {
  if (typeof href !== "string") return false;
  if (!/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(href)) return true;

  try {
    const linkUrl = new URL(href);
    return (
      ["http:", "https:"].includes(linkUrl.protocol) &&
      linkUrl.origin === new URL(siteUrl).origin
    );
  } catch {
    return false;
  }
}

function getTextContent(node) {
  if (typeof node.value === "string") return node.value;
  return node.children?.map(getTextContent).join("") || "";
}

function rehypeHeadingData() {
  return (tree) => {
    const slugCounts = new Map();
    const usedSlugs = new Set();

    function visit(node) {
      if (node.type === "element" && /^h[1-6]$/.test(node.tagName)) {
        const slug = getTextContent(node)
          .trim()
          .toLowerCase()
          .normalize("NFKD")
          .replace(/\p{M}/gu, "")
          .replace(/[^\p{L}\p{N}_\s-]/gu, "")
          .replace(/\s+/g, "-")
          .replace(/-+/g, "-");
        const baseSlug = slug || "heading";
        let suffix = slugCounts.get(baseSlug) || 0;
        let uniqueSlug = suffix === 0 ? baseSlug : `${baseSlug}-${suffix}`;

        while (usedSlugs.has(uniqueSlug)) {
          suffix += 1;
          uniqueSlug = `${baseSlug}-${suffix}`;
        }

        slugCounts.set(baseSlug, suffix + 1);
        usedSlugs.add(uniqueSlug);
        node.properties ||= {};
        node.properties.id = uniqueSlug;
        node.properties[`data-markdowncontent-header-${node.tagName}`] =
          uniqueSlug;
      }

      for (const child of node.children || []) visit(child);
    }

    visit(tree);
  };
}

const baseComponents = {
  h1: (props) => (
    <h1
      className="mt-8 text-3xl font-bold tracking-tight first:mt-0"
      {...props}
    />
  ),
  h2: (props) => (
    <h2
      className="mt-8 scroll-mt-24 pb-2 text-2xl font-bold tracking-tight"
      {...props}
    />
  ),
  h3: (props) => (
    <h3 className="mt-6 scroll-mt-24 text-xl font-semibold" {...props} />
  ),
  h4: (props) => (
    <h4 className="mt-5 scroll-mt-24 text-lg font-semibold" {...props} />
  ),
  h5: (props) => (
    <h5 className="mt-4 scroll-mt-24 text-base font-semibold" {...props} />
  ),
  h6: (props) => (
    <h6
      className="mt-4 scroll-mt-24 text-sm font-semibold uppercase tracking-wide text-zinc-500"
      {...props}
    />
  ),
  p: (props) => <p className="mt-4 leading-7 text-zinc-950" {...props} />,
  ul: ({ className, ...props }) => (
    <ul
      {...props}
      className={cn(
        "mt-4 space-y-2",
        className?.includes("contains-task-list")
          ? "list-none pl-0"
          : "list-disc pl-6",
        className,
      )}
    />
  ),
  ol: ({ className, ...props }) => (
    <ol
      {...props}
      className={cn("mt-4 list-decimal space-y-2 pl-6", className)}
    />
  ),
  li: ({ className, ...props }) => (
    <li
      {...props}
      className={cn(
        "leading-6 text-zinc-950",
        className?.includes("task-list-item") && "list-none",
        className,
      )}
    />
  ),
  input: ({ className, type, ...props }) => {
    if (type === "checkbox") {
      return (
        <label className="task-checkbox-wrapper mr-2 inline-flex align-middle">
          <input
            type={type}
            {...props}
            className={cn("peer sr-only", className)}
          />
          <span
            className="task-checkbox border border-neutral-400 bg-neutral-50 dark:border-neutral-500 dark:bg-neutral-100 peer-checked:border-blue-600 peer-checked:bg-blue-600"
            aria-hidden="true"
          />
        </label>
      );
    }

    return (
      <input
        type={type}
        {...props}
        className={cn(
          "mr-2 align-middle accent-sky-600 disabled:cursor-default",
          className,
        )}
      />
    );
  },
  blockquote: (props) => (
    <blockquote
      className="mt-4 border-l-4 border-zinc-300 pl-4 italic text-zinc-700"
      {...props}
    />
  ),
  pre: PreBlock,
  // pre: (props) => (
  //   <div className="mt-4 w-full overflow-x-auto rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-sm leading-relaxed text-zinc-900 [&_pre]:m-0 [&_pre]:bg-transparent [&_pre]:p-0">
  //     {props.children}
  //   </div>
  // ),
  code: ({ className, ...props }) => (
    <code
      className={
        className ||
        "rounded bg-zinc-200/70 px-1.5 py-0.5 font-mono text-[0.85em] text-zinc-800"
      }
      {...props}
    />
  ),
  table: (props) => (
    <div className="mt-4 overflow-x-auto rounded-xl border border-zinc-200">
      <table className="w-full text-left text-sm" {...props} />
    </div>
  ),
  thead: (props) => <thead className="bg-zinc-100 text-zinc-800" {...props} />,
  th: (props) => <th className="px-4 py-2 font-semibold" {...props} />,
  td: (props) => (
    <td className="border-t border-zinc-200 px-4 py-2" {...props} />
  ),
  hr: (props) => <hr className="my-8 border-zinc-200" {...props} />,
  img: (props) => (
    // biome-ignore lint/performance/noImgElement: MDX image src is dynamic, next/image needs fixed dimensions
    // biome-ignore lint/a11y/useAltText: alt comes from markdown syntax via props spread
    <img
      className="mt-4 h-auto max-w-full rounded-xl"
      loading="lazy"
      {...props}
    />
  ),
  strong: (props) => <strong className="font-semibold" {...props} />,
  em: (props) => <em className="italic" {...props} />,
  del: (props) => <del className="line-through opacity-70" {...props} />,
};

export default async function Reader({ content = "" }) {
  if (!String(content || "").trim()) return null;
  const { metadata } = await loadConfig();
  const components = {
    ...baseComponents,
    ...mdxComponents,
    a: ({ href, className, rel, ...props }) =>
      isInternalLink(href, metadata.url) ? (
        <Link href={href} className={className || linkClassName} {...props} />
      ) : (
        <a
          href={href}
          className={className || linkClassName}
          {...props}
          target="_blank"
          rel={[rel, "noopener", "noreferrer"].filter(Boolean).join(" ")}
        />
      ),
  };

  return (
    <MDXRemote
      source={content}
      components={components}
      options={{
        mdxOptions: {
          rehypePlugins: [
            rehypeHeadingData,
            [
              rehypePrettyCode,
              {
                theme: { light: "github-light", dark: "github-dark" },
                keepBackground: false,
              },
            ],
          ],
          remarkPlugins: [remarkGfm],
        },
      }}
    />
  );
}
