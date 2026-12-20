# AGENT.md

Instructions for any AI agent helping write or edit articles in this
Tsukuru project. This file is the canonical instruction file. Related
files (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, and `opencode.json`) only
point back to this file so different agents load the same rules.

## Writing rules

- Write all documentation and article prose in English unless the user
  asks for another language.
- Never use an em dash character in articles, documentation, comments,
  or commit messages. Use a comma, a colon, parentheses, or a plain
  hyphen `-` with spaces instead.
- Do not invent components. Use only the MDX components listed below,
  which are registered for articles by the Reader component
  (`src/components/ui/Reader.jsx` in the template repository) through
  `src/components/mdx/index.jsx`.
- Prefer the components below for richer display instead of plain
  Markdown when the content is a note, a comparison, steps, or code.

## Required: use the tsukuru CLI

You must use the `tsukuru` CLI tools for support with this project. Do
not hand-check metadata, write your own validation script, or claim an
article is valid or ready to publish without running the CLI.

- After creating or editing any article, you must run `tsukuru validate`
  and fix every error it reports before you tell the user the work is
  done or ready to publish.
- Use `tsukuru show` (alias: `tsukuru serve`) to preview the rendered
  article, and `tsukuru publish` only when the user asks you to publish.

If the `tsukuru` command is not available, you must install it first:

1. Check which runtimes exist with `bun --version` and `node --version`.
2. If Bun is available, install the CLI with
   `bun install -g "github:ernestoyoofi/tsukuru#setup/script"`.
3. If only Node.js is available, install the CLI with
   `npm install -g "github:ernestoyoofi/tsukuru#setup/script"`.
   Node.js is a supported fallback, but Bun is recommended.
4. If neither Bun nor Node.js is available, you must ask the user which
   runtime they want to use, Bun (recommended) or Node.js, and wait for
   their answer. Do not choose for them.
5. After the user chooses, install that runtime, then install the
   `tsukuru` script with it using the global install command above.
   Verify the installation with `tsukuru --help` before continuing.

## Creating an article

1. Create the file in `posts/` with a URL friendly name, for example
   `posts/my-article.mdx`. Use lowercase letters, numbers, and hyphens.
2. Start the file with YAML frontmatter between `---` lines (see the
   frontmatter section below). The body starts after the closing `---`.
3. Write the article in MDX. Standard Markdown (headings, lists, links,
   tables, task lists, strikethrough) works, and the components below
   can be used directly in the body with no import statement.
4. Put images in `public/` and reference them with an absolute path
   such as `/images/cover.webp`.
5. Run `tsukuru validate` and fix every reported error (see "Required:
   use the tsukuru CLI" above). Preview with `tsukuru show` before
   publishing. With `draft: true` the post stays out of production.

## Frontmatter

| Field         | Type                | Required | Default    | Description                                      |
|---------------|---------------------|----------|------------|--------------------------------------------------|
| `image`       | string              | Yes      | -          | Cover image URL or path.                         |
| `title`       | string              | Yes      | -          | Post title, at least 2 characters.               |
| `description` | string              | Yes      | -          | Summary, at least 16 characters.                 |
| `date`        | string              | Yes      | -          | Publication date in ISO 8601 format.             |
| `author`      | string[]            | No       | `null`     | Author list. Each item is `"Name"` or `"Name <github/yourusername>"`. |
| `tags`        | string[]            | No       | `[]`       | Tags that help describe and group the post.      |
| `category`    | string              | No       | `"global"` | Category used to organize the post.              |
| `canonical`   | string              | No       | `null`     | Canonical URL when published elsewhere.          |
| `slug`        | string              | No       | filename   | URL friendly name for the post.                  |
| `codelink`    | string              | No       | `null`     | Optional short code associated with the post.    |
| `draft`       | boolean             | No       | `false`    | Set to `true` to keep the post out of production.|

Example:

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

Quote the ISO date and any text with punctuation. Keep list values in
square brackets.

The `author` field must always be an array, never a plain string. Each
item uses one of two formats: `"Name"` for a plain name, or
`"Name <github/yourusername>"` to also link the author to a GitHub
username. Examples: `author: ["Your Name"]` and
`author: ["Your Name <github/yourusername>", "Second Author"]`.

## Available MDX components

These components are available in every article body. No import is
needed. Props not listed here are ignored, so stick to these.

### Callout

A highlighted note box. `type` is one of `info` (default), `success`,
`warning`, or `danger`. `title` is optional.

```mdx
<Callout type="warning" title="Watch out">
This setting is easy to miss. Check it before you continue.
</Callout>
```

### Badge

A small pill label, usually inline in a paragraph. `variant` is one of
`default`, `info`, `success`, `warning`, or `danger`.

```mdx
Use <Badge variant="success">Stable</Badge> for production features.
```

### Cards and Card

A responsive grid of cards. Each `Card` takes an optional `title` and
an optional `href` that turns the whole card into a link.

```mdx
<Cards>
  <Card title="Getting started" href="/posts/get-started">
    Start here for the basics.
  </Card>
  <Card title="Advanced tips">
    Next, read the advanced guide.
  </Card>
</Cards>
```

### Columns and Column

Side by side layout on medium screens and up, stacked on small
screens. Use it for comparisons.

```mdx
<Columns>
  <Column>Left column content.</Column>
  <Column>Right column content.</Column>
</Columns>
```

### Tabs and Tab

Tabbed sections. Put a `label` prop on each `Tab` for the tab heading.

```mdx
<Tabs>
  <Tab label="npm">Run `npm install`.</Tab>
  <Tab label="Bun">Run `bun install`.</Tab>
</Tabs>
```

### Accordions and Accordion

Collapsible sections. `title` is required for a useful heading, and
`open` can be set to `true` to start expanded.

```mdx
<Accordions>
  <Accordion title="First question" open>
    The answer goes here.
  </Accordion>
  <Accordion title="Second question">
    Another answer goes here.
  </Accordion>
</Accordions>
```

### CodeBlock

A code block with a language label and a copy button. Optional props:
`language`, `title`, `highlight` (for example `"1,3-5"` to highlight
lines), and `highlighted`.

```mdx
<CodeBlock language="js" title="greet.js" highlight="2">
  {`function greet(name) {
  return "Hello, " + name + "!";
}`}
</CodeBlock>
```

Plain fenced code blocks with a language also work and get syntax
highlighting:

````md
```js
function greet(name) {
  return `Hello, ${name}!`;
}
```
````

### Mermaid

A diagram rendered from Mermaid syntax. Pass the chart with the
`chart` prop as a template string, or as the children.

```mdx
<Mermaid chart={`graph TD
  A[Start] --> B[Write]
  B --> C[Publish]`} />
```

### Iframe

An embedded page or video with a fixed aspect ratio. `src` is
required, `title` defaults to "Embedded content", and `ratio` is one
of `16:9` (default), `4:3`, or `1:1`. YouTube and Vimeo URLs default
to `16:9`.

```mdx
<Iframe src="https://www.youtube.com/embed/dQw4w9WgXcQ" title="Demo video" />
```

## Style guidance

- Use one `Callout` for the key takeaway of a section, not for every
  paragraph.
- Use `Cards` for lists of related articles or resources, `Columns`
  for honest side by side comparisons, and `Tabs` when the same steps
  differ by tool or operating system.
- Use `Accordions` for FAQs and for detail that most readers can skip.
- Use `CodeBlock` when the code needs a filename, a copy button, or
  highlighted lines. Otherwise use a normal fenced code block.
- Keep headings short. Heading anchors are generated automatically.
- Never use an em dash. This rule also applies inside component text.
