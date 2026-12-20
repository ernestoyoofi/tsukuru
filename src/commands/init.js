import { promises as fsp } from "node:fs";
import path from "node:path";
import {
  DEFAULT_REPO,
  DEFAULT_STRUCTURE_BRANCH,
  getLatestSource,
  gitInit,
  hasGit,
  resolveRepo,
} from "../lib/git.js";
import { loadConfig } from "../lib/config.js";
import {
  ensureDir,
  isEmptyDirectory,
  isDirectory,
  pathExists,
  remove,
} from "../lib/fs.js";
import { sessionPath } from "../lib/platform.js";
import { canPrompt, promptText, promptYesNo } from "../lib/prompt.js";
import { log, color } from "../lib/log.js";

const PROJECT_NAME_PATTERN = /^[A-Za-z0-9_-]+$/;

// AI agent instruction files shipped in the structure template. Kept or
// removed together, depending on the answer at the end of init.
export const AI_AGENT_FILES = [
  "AGENT.md",
  "AGENTS.md",
  "CLAUDE.md",
  "GEMINI.md",
  "opencode.json",
  ".codex",
];
const WINDOWS_RESERVED =
  /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i;

export function validateProjectName(name) {
  if (!name) return "Project name cannot be empty.";
  if (name === "." || name === ".." || /^\.+$/.test(name)) {
    return "Project name cannot be '.' or '..'.";
  }
  if (!PROJECT_NAME_PATTERN.test(name)) {
    return "Use only A-Z, a-z, 0-9, underscore (_), and hyphen (-). No spaces, dots, or other symbols.";
  }
  if (name.startsWith("-") || name.endsWith("-")) {
    return "Project name cannot start or end with a hyphen (-).";
  }
  if (WINDOWS_RESERVED.test(name)) {
    return `"${name}" is a reserved name on Windows. Choose another name.`;
  }
  return null;
}

async function copyStructure(source, destination) {
  await ensureDir(destination);
  const entries = await fsp.readdir(source, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === ".git") continue;
    await fsp.cp(
      path.join(source, entry.name),
      path.join(destination, entry.name),
      { recursive: true, force: true },
    );
  }
}

export async function initCommand(options) {
  if (!options.name && !options.dir) {
    if (!canPrompt()) {
      throw new Error(
        "Missing project name.\nUsage: tsukuru init <name>\n       tsukuru --init --name <name>",
      );
    }

    log.info(
      "Project name is required. Use only letters, numbers, underscore (_), and hyphen (-).",
    );
    options.name = await promptText("Project name", {
      validate: validateProjectName,
    });
  }

  if (options.name) {
    const nameError = validateProjectName(options.name);
    if (nameError) {
      throw new Error(`Invalid project name "${options.name}": ${nameError}`);
    }
  }

  const { config } = await loadConfig();
  const repo = resolveRepo(
    options.repo || process.env.TSUKURU_REPO || config.repository || DEFAULT_REPO,
  );
  const branch =
    options.structureBranch ||
    process.env.TSUKURU_STRUCTURE_BRANCH ||
    config.structureBranch ||
    DEFAULT_STRUCTURE_BRANCH;

  const target = options.dir
    ? path.resolve(options.dir)
    : path.resolve(process.cwd(), options.name);

  if (await pathExists(target)) {
    if (!(await isDirectory(target))) {
      throw new Error(`Target exists and is not a directory: ${target}`);
    }
    if (!(await isEmptyDirectory(target)) && !options.force) {
      throw new Error(
        `Target directory is not empty: ${target}\n` +
          "Choose another name or pass --force to merge the structure into it.",
      );
    }
  }

  const temporary = sessionPath("init");
  let completed = false;

  try {
    log.step(`Fetching ${repo.raw} (${branch})…`);
    await getLatestSource(repo, branch, temporary);

    await copyStructure(temporary, target);
    completed = true;
  } finally {
    await remove(temporary);
  }

  if (!completed) {
    throw new Error("Could not create the project structure.");
  }

  // Ask before init finishes whether to keep the AI agent instruction
  // files (AGENT.md and friends). Default is no, matching "(y/N)".
  // --with-agent-files / --without-agent-files skip the prompt.
  const keepAgentFiles =
    options.agentFiles !== null && options.agentFiles !== undefined
      ? options.agentFiles
      : await promptYesNo(
          "The init script includes an AGENT.md file for AI agents. Do you need it?",
        );

  if (!keepAgentFiles) {
    for (const file of AI_AGENT_FILES) {
      await remove(path.join(target, file));
    }
    log.info("Removed the AI agent instruction files (AGENT.md and related files).");
  }

  let initializedGit = false;
  if (hasGit()) {
    if (!(await pathExists(path.join(target, ".git")))) {
      initializedGit = gitInit(target);
    }
  } else {
    log.warn("git was not found; skipping git repository initialization.");
  }

  const name = path.basename(target);
  log.blank();
  log.success(`Created ${color.bold(name)} at ${target}`);
  log.out(`  ${color.dim("posts/")}            your articles (*.mdx)`);
  log.out(`  ${color.dim("public/")}           images, icons, CNAME`);
  log.out(`  ${color.dim("tsukuru.config.js")}  site configuration`);
  if (keepAgentFiles) {
    log.out(`  ${color.dim("AGENT.md")}          instructions for AI agents`);
  }
  if (initializedGit) {
    log.out(`  ${color.dim(".git/")}             initialized repository (branch: main)`);
  }
  log.blank();
  log.info("Next steps:");
  const relative = path.relative(process.cwd(), target);
  if (relative && !relative.startsWith("..") && relative !== "") {
    log.out(`  cd ${relative}`);
  }
  log.out("  tsukuru serve       # preview the site (alias: tsukuru show)");
  log.out("  tsukuru validate    # check post metadata");
  log.out("  tsukuru publish     # commit and push to your repository");
}
