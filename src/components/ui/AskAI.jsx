"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  ChevronDown,
  Comment,
  CommentDot,
  Comments,
  Copy,
  CopyCheck,
  FileText,
  Globe,
  Magnifier,
  Sparkles,
} from "@gravity-ui/icons";

export default function AskAI({
  articleUrl = "",
  markdownUrl = "",
  title = "",
}) {
  const [open, setOpen] = useState(false);
  const [copyStatus, setCopyStatus] = useState("idle");
  const menuRef = useRef(null);
  const copyTimerRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const prompt = `Help me understand and discuss this article: ${title}. Use it as the primary source and answer questions related to this article. Article page: ${articleUrl}. Markdown source: ${markdownUrl}.`;
  const encodedPrompt = encodeURIComponent(prompt);

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (!menuRef.current?.contains(event.target)) setOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const copyMarkdown = async () => {
    try {
      const response = await fetch(markdownUrl);
      if (!response.ok) throw new Error("Unable to load Markdown");

      const markdown = await response.text();
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(markdown);
      } else {
        const area = document.createElement("textarea");
        area.value = markdown;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        document.body.removeChild(area);
      }

      setCopyStatus("copied");
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopyStatus("idle"), 1500);
    } catch {
      setCopyStatus("error");
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopyStatus("idle"), 1500);
    }
  };

  const items = [
    {
      label: "Open in ChatGPT",
      href: `https://chatgpt.com/?q=${encodedPrompt}`,
      icon: Comment,
    },
    {
      label: "Open in Claude",
      href: `https://claude.ai/new?q=${encodedPrompt}`,
      icon: CommentDot,
    },
    {
      label: "Open in Perplexity",
      href: `https://www.perplexity.ai/search?q=${encodedPrompt}`,
      icon: Globe,
    },
    {
      label: "Open in Gemini",
      href: `https://gemini.google.com/app?q=${encodedPrompt}`,
      icon: Sparkles,
    },
    {
      label: "Open in Copilot",
      href: `https://copilot.microsoft.com/?q=${encodedPrompt}`,
      icon: Comments,
    },
    {
      label: "Open in Grok",
      href: `https://grok.com/?q=${encodedPrompt}`,
      icon: Magnifier,
    },
  ];

  return (
    <div ref={menuRef} className="relative select-none">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="flex cursor-pointer items-center gap-1 rounded-md border border-neutral-300 px-2 py-1 text-xs text-neutral-700 hover:border-neutral-500 hover:text-black active:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-700 dark:border-neutral-700 dark:text-neutral-600 dark:hover:border-neutral-500 dark:hover:text-white dark:active:bg-neutral-800 duration-150"
      >
        <Sparkles width={11} height={11} />
        <span className="mx-1">Ask AI</span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.16 }}
        >
          <ChevronDown width={11} height={11} />
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={reduceMotion ? false : { opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }
            }
            transition={{ duration: reduceMotion ? 0 : 0.14, ease: "easeOut" }}
            className="absolute left-0 top-[calc(100%+6px)] z-30 w-56 origin-top-left rounded-md border border-neutral-200 bg-white p-1 shadow-lg dark:border-neutral-700 dark:bg-neutral-900"
          >
            {items.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                role="menuitem"
                href={href}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-7.5 items-center gap-2 rounded px-2 text-xs text-neutral-700 hover:bg-neutral-100 hover:text-black focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-neutral-700 dark:text-white dark:hover:bg-neutral-800 dark:hover:text-white"
              >
                <Icon width={14} height={14} className="shrink-0" />
                <span className="flex-1">{label}</span>
                <ArrowUpRight width={12} height={12} className="shrink-0" />
              </a>
            ))}
            <div className="my-1 border-t border-dashed border-neutral-200 dark:border-neutral-700" />
            <a
              role="menuitem"
              href={markdownUrl}
              target="_blank"
              rel="noreferrer"
              className="flex min-h-7.5 items-center gap-2 rounded px-2 text-xs text-neutral-700 hover:bg-neutral-100 hover:text-black focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-neutral-700 dark:text-white dark:hover:bg-neutral-800 dark:hover:text-white"
            >
              <FileText width={14} height={14} className="shrink-0" />
              <span className="flex-1">View Markdown</span>
              <ArrowUpRight width={12} height={12} className="shrink-0" />
            </a>
            <button
              type="button"
              role="menuitem"
              onClick={copyMarkdown}
              className="flex min-h-7.5 w-full cursor-pointer items-center gap-2 rounded px-2 text-xs text-neutral-700 hover:bg-neutral-100 hover:text-black focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-neutral-700 dark:text-white dark:hover:bg-neutral-800 dark:hover:text-white"
            >
              {copyStatus === "copied" ? (
                <CopyCheck width={14} height={14} className="shrink-0" />
              ) : (
                <Copy width={14} height={14} className="shrink-0" />
              )}
              <span className="flex-1 text-left">
                {copyStatus === "copied"
                  ? "Copied"
                  : copyStatus === "error"
                    ? "Copy failed"
                    : "Copy Markdown"}
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
