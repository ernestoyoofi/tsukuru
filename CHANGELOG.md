# Changelog

All notable changes from Tsukuru `1.0.0` through `1.0.7` are documented here.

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
