# Tsukuru Content Structure

This repository holds the `setup/structure` branch of
[ernestoyoofi/tsukuru](https://github.com/ernestoyoofi/tsukuru). It is
not a standalone site. It is the starter content that
`tsukuru init <name>` copies into a new blog project, together with a
fresh git repository on the `main` branch.

## Contents

```txt
posts/              articles (*.mdx), including a get-started example
public/             static files: images, icons, CNAME
tsukuru.config.js   site configuration
.github/workflows/  deployment workflow for the generated project
AGENT.md            canonical instructions for AI agents
AGENTS.md           pointer to AGENT.md for Codex and OpenCode
CLAUDE.md           pointer to AGENT.md for Claude Code
GEMINI.md           pointer to AGENT.md for Antigravity
opencode.json       loads AGENT.md as an OpenCode instruction file
.codex/             Codex support note
```

## Create a project from this structure

Install the CLI with Bun (recommended):

```sh
bun install -g "github:ernestoyoofi/tsukuru#setup/script"
```

Or with Node.js as a fallback:

```sh
npm install -g "github:ernestoyoofi/tsukuru#setup/script"
```

Then create a project:

```sh
tsukuru init my-blog
cd my-blog
```

Project names may contain only `A-Z`, `a-z`, `0-9`, `_`, and `-`.

Before init finishes, it asks whether you need the AI agent files
(`AGENT.md` and related files). Answer `y`, `yes`, `ya`, or `yup` to
keep them, or anything else to remove them. `--with-agent-files` and
`--without-agent-files` skip the prompt.

## Writing articles

Create each article as an `.mdx` file in `posts/`. Every article starts
with YAML frontmatter between `---` lines. Required fields are `image`,
`title`, `description`, and `date` (ISO 8601). The `author` field must
always be an array, never a plain string. Each item is `"Name"` or
`"Name <github/yourusername>"`:

```yaml
---
image: "/images/my-article-cover.webp"
title: "A Clear and Helpful Article Title"
description: "A concise summary that tells readers what they will learn."
date: "2026-08-22T15:25:02.555Z"
author: ["Your Name <github/yourusername>"]
tags: ["tutorial", "writing"]
category: "guides"
slug: "clear-helpful-article"
draft: true
---
```

Use `draft: true` to keep an article out of production while it is a
work in progress. Put images in `public/` and reference them with an
absolute path such as `/images/cover.webp`.

Articles support standard Markdown plus MDX components such as
`Callout`, `Badge`, `Cards`, `Columns`, `Tabs`, `Accordions`,
`CodeBlock`, `Mermaid`, and `Iframe`, with no import statement needed.
See `AGENT.md` for the full component list with props and examples.

## Preview, validate, and publish

Always use the `tsukuru` CLI:

```sh
tsukuru validate   # check post metadata, required after every edit
tsukuru show       # preview the site (alias: tsukuru serve)
tsukuru publish    # commit and push posts and site changes
```

Run `tsukuru validate` after creating or editing an article and fix
every error it reports before publishing.

## For AI agents

Read `AGENT.md` before writing or editing articles in a project created
from this structure. It is the canonical instruction file, and
`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, and `opencode.json` point back
to it so every agent loads the same rules: write in English, never use
an em dash, use only the MDX components listed there, keep `author` as
an array, and validate every article with `tsukuru validate`.

## License

MIT
