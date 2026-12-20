"use client";

import { ChevronDown } from "@gravity-ui/icons";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

const headingSelector = [2, 3, 4, 5, 6]
  .map((level) => `h${level}[data-markdowncontent-header-h${level}]`)
  .join(",");

export default function TableOfContents({ className = "", mobile = false }) {
  const [headings, setHeadings] = useState([]);
  const [expanded, setExpanded] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [listHeight, setListHeight] = useState(null);
  const listRef = useRef(null);
  const closingTimerRef = useRef(null);
  const isClosingRef = useRef(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const article = document.querySelector("[data-article-content]");
    if (!article) return;

    const updateHeadings = () => {
      setHeadings(
        Array.from(article.querySelectorAll(headingSelector))
          .map((heading) => ({
            id: heading.id,
            level: Number(heading.tagName.slice(1)),
            text: heading.textContent.trim(),
          }))
          .filter((heading) => heading.id && heading.text),
      );
    };

    updateHeadings();
    const observer = new MutationObserver(updateHeadings);
    observer.observe(article, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    return () => observer.disconnect();
  }, []);

  const maxVisibleHeadings = mobile ? 3 : 6;
  const canExpand = headings.length > maxVisibleHeadings;
  const visibleHeadings =
    canExpand && !expanded && !isClosing
      ? headings.slice(0, maxVisibleHeadings)
      : headings;
  const shouldShowFade = canExpand && (!expanded || isClosing);
  const listId = mobile
    ? "mobile-table-of-contents"
    : "desktop-table-of-contents";

  useLayoutEffect(() => {
    if (!headings.length) return;
    const list = listRef.current;
    if (!list) return;

    const measureHeight = () => {
      if (!isClosingRef.current) {
        setListHeight(list.getBoundingClientRect().height);
      }
    };
    const frameId = window.requestAnimationFrame(measureHeight);

    const observer = new ResizeObserver(measureHeight);
    observer.observe(list);
    return () => {
      window.cancelAnimationFrame(frameId);
      observer.disconnect();
    };
  }, [headings.length]);

  useEffect(() => {
    return () => {
      if (closingTimerRef.current) {
        window.clearTimeout(closingTimerRef.current);
      }
    };
  }, []);

  const toggleExpanded = () => {
    if (expanded) {
      isClosingRef.current = true;
      setIsClosing(true);
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          const list = listRef.current;
          if (!list) return;

          const visibleRows = Array.from(list.querySelectorAll("li")).slice(
            0,
            maxVisibleHeadings,
          );
          const targetHeight =
            visibleRows.reduce(
              (total, row) => total + row.getBoundingClientRect().height,
              0,
            ) + (mobile ? 0 : 8);
          setListHeight(targetHeight);

          closingTimerRef.current = window.setTimeout(
            () => {
              isClosingRef.current = false;
              setExpanded(false);
              setIsClosing(false);
              window.requestAnimationFrame(() => {
                setListHeight(list.getBoundingClientRect().height);
              });
            },
            reduceMotion ? 0 : 280,
          );
        });
      });
      return;
    }

    isClosingRef.current = false;
    setExpanded(true);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const list = listRef.current;
        if (list) setListHeight(list.getBoundingClientRect().height);
      });
    });
  };

  if (!headings.length) return null;

  return (
    <nav
      aria-label="Table of contents"
      className={cn(
        "relative",
        mobile && canExpand && "mb-8 pb-6",
        !mobile && !canExpand && "pb-2",
        className,
      )}
    >
      <h4 className={cn("my-2 font-semibold", mobile && "text-lg")}>
        {!mobile && (
          <span className="mr-1 font-bold text-neutral-600 underline dark:text-neutral-400">
            #
          </span>
        )}
        {!mobile && " "}
        Table Of Contents
      </h4>
      <motion.div
        animate={{ height: listHeight ?? "auto" }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { type: "spring", stiffness: 360, damping: 28, mass: 0.65 }
        }
        className="relative overflow-hidden"
      >
        <ol
          ref={listRef}
          id={listId}
          className={cn("list-none", canExpand && !mobile && "pb-2")}
        >
          {visibleHeadings.map((heading) => (
            <motion.li
              key={heading.id}
              initial={reduceMotion ? false : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduceMotion ? 0 : 0.2,
                ease: "easeOut",
              }}
              className="flex items-start gap-2 py-px"
              style={{
                paddingInlineStart: `${(heading.level - 2) * 0.75}rem`,
              }}
            >
              <span aria-hidden="true" className="shrink-0 text-neutral-500">
                -
              </span>
              <a
                href={`#${encodeURIComponent(heading.id)}`}
                className="min-w-0 wrap-break-word text-sm leading-5 text-neutral-600 hover:text-black hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-700 dark:text-neutral-400 dark:hover:text-white"
              >
                {heading.text}
              </a>
            </motion.li>
          ))}
        </ol>
        <AnimatePresence>
          {shouldShowFade && (
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.18 }}
              className="pointer-events-none absolute inset-x-0 bottom-2 h-8"
              style={{
                background:
                  "linear-gradient(to top, var(--background), transparent)",
              }}
            />
          )}
        </AnimatePresence>
      </motion.div>
      {canExpand && (
        <button
          type="button"
          aria-expanded={expanded && !isClosing}
          aria-controls={listId}
          onClick={toggleExpanded}
          className={cn(
            "absolute z-10 flex h-8 w-fit cursor-pointer items-center gap-1 text-xs font-medium text-neutral-600 underline-offset-4 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-700 dark:text-neutral-400 dark:hover:text-white",
            mobile &&
              "inset-x-0 -bottom-4 mx-auto justify-center rounded-md border border-neutral-300 bg-background px-3 dark:border-neutral-700",
            !mobile &&
              "right-0 bottom-0 justify-end rounded-xl bg-background px-3 hover:underline",
          )}
        >
          {expanded ? "Show less" : "Show more"}
          <motion.span
            animate={{ rotate: expanded ? 180 : 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.18 }}
          >
            <ChevronDown width={14} height={14} />
          </motion.span>
        </button>
      )}
    </nav>
  );
}
