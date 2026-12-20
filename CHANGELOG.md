# Changelog

All notable changes from Tsukuru `1.0.0` through `1.1.0` are documented here.

## [1.1.1] - 2026-12-20

### Changed

- Refined table-of-contents spacing and responsive margins.
- Moved the desktop table-of-contents toggle from the center to the right.

### Fixed

- Fixed the comment section rendering when Giscus configuration is missing.

## [1.1.0] - 2026-12-20

### Added

- Added a responsive table of contents to article pages, below the thumbnail on mobile and above the latest posts in the desktop sidebar.
- Added a floating back-to-top button after scrolling more than 80 pixels.

### Changed

- Changed the mobile table of contents to show three headings initially, with a compact bordered and backgrounded toggle.
- Changed the desktop table of contents to show six headings initially and move closer to the latest-posts section.
- Changed table-of-contents expand and collapse transitions to use smooth spring height animation and reduced-motion support.
- Changed the back-to-top control to use a light appearance in light mode and a dark appearance with a neutral border in dark mode.

### Fixed

- Fixed search indexing requests when `base.dist` is configured by including the base path in the request URL.
- Fixed duplicate heading anchors and stable table-of-contents collapse behavior.

### Notes

- The table of contents follows article headings from `##` through `######`, with nested levels indented; mobile shows three items initially and desktop shows six.
- Both table-of-contents lists can expand and collapse when more headings are available.
- Duplicate heading titles receive unique anchor IDs, so each table-of-contents link targets the correct heading.
- Existing article content requires no changes; heading IDs are generated from heading text.
- Search indexing continues to use `/minisearch-feature/indexing.json` when `base.dist` is unset.

## [1.0.7] - 2026-12-12

### Added

- Added an `Ask AI` menu to article metadata.
- Added ChatGPT, Claude, Perplexity, Gemini, Microsoft Copilot, and Grok article discussion actions.
- Added article Markdown copy action with `Copied` and `Copy failed` feedback.
- Added direct links to the article Markdown source.
- Added responsive article and category layouts with a full-width header and left/right content panels.
- Added animated menu transitions and reduced-motion support for `Ask AI`.
- Added compact category post counts, such as `1.7k`.
- Added publication, update, and reading-time metadata to article cards.

### Changed

- Changed article cards and category cards for more consistent responsive behavior.
- Changed category pages to use the same panel proportions and gutters as article pages.
- Changed the root post list to preserve its original grid padding.
- Changed article sidebar recommendations and category navigation for clearer layout spacing.
- Changed footer spacing and compact UI behavior.
- Changed update dates to be generated from article `update` frontmatter.
- Changed article Markdown and LLMS links to use canonical absolute URLs.
- Changed the LLMS output to follow the LLMS.txt v2.1 structure.

### Fixed

- Fixed search animation, unstable search card sizing, and search result height retention.
- Fixed card distortion and inconsistent responsive card layouts.
- Fixed article and category layout differences.
- Fixed category sitemap modification dates.
- Fixed article canonical URL generation for configured base paths.
- Fixed footer links and Markdown/LLMS links with static export base paths.
- Fixed invalid frontmatter metadata parsing and article update date handling.

### Removed

- Removed support for canonical URLs declared directly in article frontmatter.

### Migration

- Replace frontmatter `canonical` with the central `metadata.url` and `base.dist` configuration in `tsukuru.config.js`.
- Add `update` frontmatter only when an article has a revision date:

  ```yaml
  ---
  title: Example
  description: Example description
  date: 2026-12-12
  update: 2026-12-12
  ---
  ```

- Canonical URLs are now generated for `/slug`, `/slug/file.md`, `/category/slug`, and `/category/slug/file.md` routes.
- Existing content does not need to rename its article or category slug format.

### Notes

- The static export now includes article Markdown, category Markdown, `llms.txt`, `llms-index.txt`, sitemap, and minisearch routes.
- `Ask AI` prompts include the article title, article page URL, and Markdown source URL.
- Copy Markdown requires clipboard permissions in browsers; a legacy textarea fallback is used when supported.

## [1.0.0] - Stable

### Added

- Added static Markdown routes for articles and category indexes.
- Added `llms.txt` as a concise AI-readable site index.
- Added `llms-index.txt` as a complete AI-readable article and category index.
- Added centralized canonical URL generation.
- Added article `update` metadata support.
- Added update dates to sitemap entries.
- Added Markdown-aware article reading routes and AI-friendly content conversion.

### Changed

- Changed article metadata handling to remove frontmatter canonical conflicts.
- Changed sitemap output to prefer article update dates and latest category dates.
- Changed responsive card and category presentation for stable static exports.

### Fixed

- Fixed sitemap category modification dates.
- Fixed canonical URL handling for configured static-export base paths.
- Fixed article metadata parsing where `update` was missing or invalid.
