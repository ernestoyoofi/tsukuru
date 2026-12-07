import readingTime from "reading-time";
import { remark } from "remark";
import strip from "strip-markdown";
import { VFile } from "vfile";
import { matter as parseMatter } from "vfile-matter";

const RE_SLUG = /^[a-z0-9._-]+$/;
const RE_CODELINK = /^[a-zA-Z0-9]+$/;
const RE_AUTHOR_CHAR = /^[a-zA-Z0-9._\-@/:|<>\s]+$/;
const RE_TAG_CHAR = /^[a-zA-Z0-9._-]+$/;
const RE_CATEGORY_CHAR = /^[a-zA-Z0-9._-]+$/;
const RE_AUTHOR_PARSE = /^(@[^ ]+)\s*<([^/]+)\/([^>]+)>$/;
const RE_MDX_IMPORT = /^import\s+.*$/gm;
const RE_MDX_EXPORT = /^export\s+.*$/gm;
const RE_MDX_TAG = /<[^>]+\/?>/g;

const PLATFORM_PICTURE = {
  github: (u) => `https://github.com/${u}.png`,
  gitlab: (u) => `https://gitlab.com/${u}.png`,
  bitbucket: (u) => `https://bitbucket.org/${u}/avatar.png`,
  twitter: (u) => `https://unavatar.io/twitter/${u}`,
  x: (u) => `https://unavatar.io/twitter/${u}`,
};

function parseAuthor(raw) {
  const match = raw.match(RE_AUTHOR_PARSE);
  if (!match) return { label: raw, pict: null };
  const [, label, platform, username] = match;
  const genPict = PLATFORM_PICTURE[platform.toLowerCase()];
  return { label, pict: genPict ? genPict(username) : null };
}

export async function MdxToMarkdown(str) {
  const protectedCode = [];
  const source = String(str).replace(
    /(```[\s\S]*?```|~~~[\s\S]*?~~~|`[^`\n]*`)/g,
    (code) => {
      const index = protectedCode.length;
      protectedCode.push(code);
      return `TSUKURU_PROTECTED_CODE_${index}_`;
    },
  );
  const attributeValue = (attributes, name) =>
    attributes.match(new RegExp(`(?:^|\\s)${name}=["']([^"']+)["']`, "i"))?.[1];
  const dedent = (text) => {
    const lines = text.trim().split("\n");
    const indents = lines
      .filter((line) => line.trim())
      .map((line) => (line.match(/^\s*/) || [""])[0].length);
    const commonIndent = indents.length ? Math.min(...indents) : 0;
    return lines.map((line) => line.slice(commonIndent)).join("\n").trim();
  };

  let converted = source;

  converted = converted.replace(
        /<Callout\b([^>]*)>([\s\S]*?)<\/Callout>/gi,
        (_match, attributes, children) => {
          const title = attributeValue(attributes, "title")?.trim();
          const content = children.trim().replace(/^/gm, "> ");
          return title
            ? `> **${title}**\n>\n${content}`
            : content;
        },
      );

      converted = converted.replace(
        /<Badge\b([^>]*)>([\s\S]*?)<\/Badge>/gi,
        (_match, _attributes, children) => `**${children.trim()}**`,
      );

      converted = converted.replace(
        /<Tabs\b[^>]*>([\s\S]*?)<\/Tabs>/gi,
        (_match, children) => {
          const tabs = [...children.matchAll(/<Tab\b([^>]*)>([\s\S]*?)<\/Tab>/gi)]
            .map((tab) => {
              const label = attributeValue(tab[1], "label")?.trim() || "Tab";
              const content = dedent(tab[2]);
              return `### ${label}\n\n${content}`;
            });
          return tabs.join("\n\n");
        },
      );

      converted = converted.replace(
        /<Accordions\b[^>]*>([\s\S]*?)<\/Accordions>/gi,
        (_match, children) => {
          const items = [...children.matchAll(/<Accordion\b([^>]*)>([\s\S]*?)<\/Accordion>/gi)]
            .map((accordion) => {
              const title = attributeValue(accordion[1], "title")?.trim() || "Details";
              const content = dedent(accordion[2]).replace(/^[ \t]{4}/gm, "");
              return `**${title}**\n\n${content}`;
            });
          return items.join("\n\n");
        },
      );

      converted = converted.replace(
        /<Mermaid\b([^\n]*?)\/\s*>/gi,
        (_match, attributes) => {
          const chart = attributeValue(attributes, "chart")?.trim();
          return chart ? `\`\`\`mermaid\n${chart}\n\`\`\`` : "";
        },
      );

      converted = converted.replace(
        /<Mermaid\b([^>]*)>([\s\S]*?)<\/Mermaid>/gi,
        (_match, attributes, children) => {
          const chart = attributeValue(attributes, "chart")?.trim() || children.trim();
          return chart ? `\`\`\`mermaid\n${chart}\n\`\`\`` : "";
        },
      );

  converted = converted.replace(
    /<(?:Iframe|iframe)\b([^>]*?)\s*\/?>/gis,
    (_match, attributes) => {
      const src = attributeValue(attributes, "src");
      return src
        ? `[Embedding content](${src})`
        : "[Embedding content]()";
    },
  );

  converted = converted.replace(
    /TSUKURU_PROTECTED_CODE_(\d+)_/g,
    (_match, index) => protectedCode[Number(index)],
  );

  converted = converted.replace(
    /```([^\n]*)\n([\s\S]*?)```/g,
    (_match, language, code) => {
      const lines = code.replace(/\n$/, "").split("\n");
      const indents = lines
        .filter((line) => line.trim())
        .map((line) => (line.match(/^\s*/) || [""])[0].length);
      const commonIndent = indents.length ? Math.min(...indents) : 0;
      const normalized = lines
        .map((line) => line.slice(commonIndent))
        .join("\n")
        .trimEnd();
      return `\`\`\`${language}\n${normalized}\n\`\`\``;
    },
  );

  return converted
    .replace(RE_MDX_IMPORT, "")
    .replace(RE_MDX_EXPORT, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

async function stripMdxTags(str) {
  const markdown = await MdxToMarkdown(str);
  const noMdx = markdown.replace(RE_MDX_TAG, "");
  const file = await remark().use(strip).process(noMdx);
  return String(file).replace(/\s+/g, " ").trim();
}

function isValidDate(str) {
  if (typeof str !== "string") return false;
  const t = new Date(str).getTime();
  return !Number.isNaN(t);
}

function isValidStringArray(val) {
  if (!Array.isArray(val)) return false;
  for (let i = 0; i < val.length; i++) {
    if (typeof val[i] !== "string" || val[i].length === 0) return false;
  }
  return true;
}

function validateRequiredString(value, name, minLen) {
  if (typeof value !== "string" || value.length < minLen) {
    return `${name}: must be a string with minimum length ${minLen}`;
  }
  return null;
}

export default async function ContentParser(strFileMDX = "", fileName = "") {
  const readerStr = String(strFileMDX).trim();

  if (!readerStr.startsWith("---")) {
    return { unvalid: true, error: "Missing frontmatter delimiter" };
  }

  let data, content;
  try {
    const file = new VFile(readerStr);
    parseMatter(file, { strip: true });
    data = file.data.matter;
    content = String(file);
  } catch (e) {
    return { unvalid: true, error: `Frontmatter parse error: ${e.message}` };
  }

  const errors = [];

  const image =
    typeof data.image === "string" ? data.image.trim() : data.image;
  if (image !== undefined && image !== null && image !== "") {
    const imgErr = validateRequiredString(image, "image", 3);
    if (imgErr) errors.push(imgErr);
  }

  const titleErr = validateRequiredString(data.title, "title", 2);
  if (titleErr) errors.push(titleErr);

  const descErr = validateRequiredString(data.description, "description", 16);
  if (descErr) errors.push(descErr);

  if (typeof data.date !== "string" || !isValidDate(data.date)) {
    errors.push(
      "date: must be a valid date string (ISO/timestamp/date format)",
    );
  }

  if (errors.length > 0) {
    return { unvalid: true, errors };
  }

  const meta = {
    image: image || null,
    title: data.title,
    description: data.description,
    date: data.date,
    update: null,
    author: null,
    tags: [],
    category: "global",
    slug: null,
    codelink: null,
    draft: false,
    reading_time: null,
  };

  if (data.author !== undefined && data.author !== null) {
    if (typeof data.author === "string") {
      if (data.author.length < 2) {
        errors.push("author: string must have minimum length 2");
      } else if (!RE_AUTHOR_CHAR.test(data.author)) {
        errors.push(
          "author: string must only contain a-zA-Z0-9._-@/:|<> and spaces",
        );
      } else {
        meta.author = [parseAuthor(data.author)];
      }
    } else if (isValidStringArray(data.author)) {
      const parsed = [];
      let hasError = false;
      for (let i = 0; i < data.author.length; i++) {
        if (!RE_AUTHOR_CHAR.test(data.author[i])) {
          errors.push(
            "author: array items must only contain a-zA-Z0-9._-@/:|<> and spaces",
          );
          hasError = true;
          break;
        }
        parsed.push(parseAuthor(data.author[i]));
      }
      if (!hasError) meta.author = parsed;
    } else {
      errors.push(
        "author: must be a string (min length 2) or array of strings",
      );
    }
  }

  if (data.tags !== undefined && data.tags !== null) {
    if (isValidStringArray(data.tags)) {
      for (let i = 0; i < data.tags.length; i++) {
        if (!RE_TAG_CHAR.test(data.tags[i])) {
          errors.push("tags: array items must only contain a-zA-Z0-9._-");
          break;
        }
      }
      if (errors.length === 0) meta.tags = data.tags;
    } else {
      errors.push("tags: must be an array of strings");
    }
  }

  if (data.category !== undefined && data.category !== null) {
    if (typeof data.category === "string") {
      if (!RE_CATEGORY_CHAR.test(data.category)) {
        errors.push("category: must only contain a-zA-Z0-9._-");
      } else {
        meta.category = data.category;
      }
    } else {
      errors.push("category: must be a string");
    }
  }

  if (data.update !== undefined && data.update !== null) {
    if (typeof data.update === "string" && isValidDate(data.update)) {
      meta.update = data.update;
    } else {
      errors.push("update: must be a valid date string (ISO/timestamp/date format)");
    }
  }

  if (data.slug !== undefined && data.slug !== null) {
    if (typeof data.slug === "string" && RE_SLUG.test(data.slug)) {
      meta.slug = data.slug;
    } else {
      errors.push("slug: must match pattern a-z0-9._-");
    }
  } else {
    const fallback = fileName.replace(/\.mdx$/, "");
    if (RE_SLUG.test(fallback)) meta.slug = fallback;
  }

  if (data.codelink !== undefined && data.codelink !== null) {
    if (typeof data.codelink === "string" && RE_CODELINK.test(data.codelink)) {
      meta.codelink = data.codelink;
    } else {
      errors.push("codelink: must contain only a-zA-Z0-9");
    }
  }

  if (data.draft !== undefined && data.draft !== null) {
    if (typeof data.draft === "boolean") {
      meta.draft = data.draft;
    } else {
      errors.push("draft: must be a boolean (true/false)");
    }
  }

  const trimmedContent = content.trim();
  if (trimmedContent.length < 16) {
    errors.push("content: minimum content length is 16 characters");
  }

  if (errors.length > 0) {
    return { unvalid: true, errors };
  }

  const cleanContent = await stripMdxTags(trimmedContent);
  const stats = readingTime(cleanContent);
  meta.reading_time = {
    text: stats.text,
    minutes: stats.minutes,
    words: stats.words,
    time: stats.time,
  };

  return { metadata: meta, content: trimmedContent };
}
