"use client";

import { Magnifier, Moon, Sun } from "@gravity-ui/icons";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/cn";
import { useSearchMinisearchData, useThemeStore } from "@/lib/global/zustand";
import CardPost from "./CardPost";

export default function Header({ data = {} }) {
  const [opensearchbox, setopensearchbox] = useState(false);
  const { minisearch, status_fetch, fetchDataIndexing } =
    useSearchMinisearchData();
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const [searchQuery, setSearchQuery] = useState("");
  const searchQueryDef = useDeferredValue(searchQuery);
  const searchPanelRef = useRef(null);
  const searchResultsRef = useRef(null);
  const searchInputRef = useRef(null);
  const [searchResultsHeight, setSearchResultsHeight] = useState(0);

  const progressState = useMemo(() => {
    const progressMap = {
      idle: { opacity: 0, width: "0%" },
      working: { opacity: 1, width: "40%" },
      success: { opacity: 1, width: "100%" },
    };

    return progressMap[status_fetch] ?? progressMap.idle;
  }, [status_fetch]);

  useEffect(() => {
    fetchDataIndexing(data?.assets?.preload_dir);
  }, [fetchDataIndexing, data?.assets?.preload_dir]);

  useEffect(() => {
    const content = searchResultsRef.current;
    if (!content) return;

    const updateHeight = () =>
      setSearchResultsHeight(content.getBoundingClientRect().height);
    const observer = new ResizeObserver(updateHeight);

    updateHeight();
    observer.observe(content);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.ctrlKey && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setopensearchbox((isOpen) => !isOpen);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (!opensearchbox) return;

    const timeoutId = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 200);

    return () => window.clearTimeout(timeoutId);
  }, [opensearchbox]);

  const resultsSearch = useMemo(() => {
    if (!minisearch || !searchQueryDef.trim()) return [];
    return minisearch.search(searchQueryDef);
  }, [minisearch, searchQueryDef]);

  const handleThemeToggle = (event) => {
    if (
      !document.startViewTransition ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      toggleTheme();
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    const x = bounds.left + bounds.width / 2;
    const y = bounds.top + bounds.height / 2;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );
    const root = document.documentElement;
    root.style.setProperty("--theme-transition-x", `${x}px`);
    root.style.setProperty("--theme-transition-y", `${y}px`);
    root.style.setProperty("--theme-transition-radius", `${radius}px`);

    const transition = document.startViewTransition(() => {
      flushSync(toggleTheme);
    });
    const clearTransitionOrigin = () => {
      root.style.removeProperty("--theme-transition-x");
      root.style.removeProperty("--theme-transition-y");
      root.style.removeProperty("--theme-transition-radius");
    };
    transition.finished.then(clearTransitionOrigin, clearTransitionOrigin);
  };

  return (
    <>
      <div
        className="fixed w-full z-105 duration-200"
        style={{ opacity: progressState.opacity }}
      >
        <div
          className="bg-blue-500 h-[3px] shadow-xl shadow-blue-600 duration-400"
          style={{ width: progressState.width }}
        />
      </div>
      <div className="fixed top-0 left-0 w-full h-25 masking-gradation-top-to-bottom pointer-events-none z-101" />
      <header className="sticky top-0 left-0 w-full py-2 z-101 bg-gradient-to-b from-30% from-slate-50 dark:from-neutral-950 to-transparent">
        <div className="w-full max-w-7xl m-auto h-12.5 flex items-center justify-between p-2">
          <Link className="w-full" href="/">
            {data.assets?.media?.header ? (
              <div className="w-auto h-12.5 flex justify-start items-center pl-2.5">
                <Image
                  className="w-auto h-full object-contain"
                  height={35}
                  width={300}
                  alt={data.title || "Title Icon"}
                  src={`${data.assets.preload_dir}/assets/${data.assets.media.header}`}
                />
              </div>
            ) : (
              <p className="p-4 py-2 font-semibold">
                {data.title || "Tsukuru (/)"}
              </p>
            )}
          </Link>
          <button
            type="button"
            className="w-[50px] min-w-[50px] h-[50px] flex items-center cursor-pointer active:scale-95 duration-150 outline-none"
            aria-label="Click to search other articles"
            title="Click to search other articles"
            onClick={() => {
              setopensearchbox(true);
            }}
          >
            <span className="absolute -ml-[60px] text-[0.7rem] font-mono inline-block p-0.5 px-2 rounded-md border border-neutral-200 bg-white text-neutral-600 pointer-events-none duration-200 max-sm:opacity-0">
              ctrl+k
            </span>
            <div className="w-[50px] min-w-[50px] h-[50px] flex items-center justify-center">
              <Magnifier width={18} height={18} />
            </div>
          </button>
          <button
            type="button"
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            aria-pressed={theme === "dark"}
            title={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            onClick={handleThemeToggle}
            className="w-[50px] min-w-[50px] h-[50px] flex items-center justify-center cursor-pointer active:scale-95 duration-150 outline-none"
          >
            {theme === "dark" ? (
              <Sun width={18} height={18} />
            ) : (
              <Moon width={18} height={18} />
            )}
          </button>
        </div>
      </header>
      <motion.div
        initial={{
          opacity: 0,
          pointerEvents: "none",
        }}
        animate={{
          opacity: opensearchbox ? 1 : 0,
          pointerEvents: opensearchbox ? "auto" : "none",
        }}
        className="fixed top-0 left-0 w-full h-dvh bg-black/70 backdrop-blur-[2px] z-102 pt-14"
        transition={{ duration: 0.2, ease: "circIn" }}
        onPointerDown={(e) => {
          if (e.target === e.currentTarget) {
            setopensearchbox(false);
          }
        }}
      >
        <div className="w-full px-6 p-4 max-w-3xl m-auto">
          <motion.div
            ref={searchPanelRef}
            initial={{
              opacity: 0,
              scale: 0.95,
            }}
            animate={{
              opacity: opensearchbox ? 1 : 0,
              scale: opensearchbox ? 1 : 0.95,
              filter: opensearchbox ? "blur(0px)" : "blur(8px)",
            }}
            transition={{
              type: "spring",
              stiffness: 200,
              damping: 20,
              duration: 0.001,
            }}
            className="w-full h-12.5 bg-white rounded-xl flex items-center justify-center shadow-xl"
            onPointerDown={(e) => {
              e.stopPropagation();
            }}
            onClick={(e) => {
              e.stopPropagation();
            }}
          >
            <input
              ref={searchInputRef}
              className="w-full p-2 px-5 outline-none"
              placeholder="Type in here to search..."
              onChange={(e) => {
                setSearchQuery(e.target.value);
              }}
              onPointerDown={(e) => {
                e.stopPropagation();
              }}
              onClick={(e) => {
                e.stopPropagation();
              }}
              onFocus={(e) => {
                e.stopPropagation();
              }}
            />
          </motion.div>
          <motion.div
            initial={{
              opacity: 0,
              y: -8,
            }}
            animate={{
              opacity: opensearchbox ? 1 : 0,
              y: opensearchbox ? 0 : -8,
              filter: opensearchbox ? "blur(0px)" : "blur(4px)",
              height: searchResultsHeight,
            }}
            transition={{
              type: "spring",
              stiffness: 200,
              damping: 20,
              duration: 0.001,
              delay: 0.05,
              height: { duration: 0.25, ease: "easeInOut", delay: 0 },
            }}
            className="mt-6 max-h-[calc(100dvh-240px)] bg-white shadow-md rounded-xl anchored-top-center overflow-hidden overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            style={{ borderRadius: 12 }}
          >
            <div ref={searchResultsRef} className="relative p-2 px-4">
              <AnimatePresence initial={false} mode="popLayout">
                {!resultsSearch[0] && (
                  <motion.div
                    key="empty-search"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.15 }}
                    className="w-full py-4"
                  >
                    <p className="text-center w-full text-neutral-600 text-sm">
                      {!minisearch
                        ? "Data not fetched..."
                        : !searchQueryDef.trim()
                          ? "Try search some posts..."
                          : `No match for "${searchQueryDef}"`}
                    </p>
                  </motion.div>
                )}
                {resultsSearch.map((items, key) => (
                  <motion.div
                    key={items.slug}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.15 }}
                    className={cn(
                      "w-full border-dashed border-neutral-300 dark:border-neutral-700 hover:text-blue-600 duration-300",
                      key === 0 ? "" : "mt-1 pt-1 border-t",
                    )}
                    onPointerUp={() => {
                      setopensearchbox(false);
                    }}
                  >
                    <CardPost
                      data={items}
                      // forcestyle="small_cover"
                      forcestyle="no_image_cover"
                      titleclass="text-base mb-1"
                      descriptionclass="text-sm"
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </>
  );
}
