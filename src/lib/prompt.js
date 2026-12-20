import { createInterface } from "node:readline/promises";
import process from "node:process";
import { color, log } from "./log.js";

export function canPrompt() {
  return Boolean(process.stdin.isTTY && process.stdout.isTTY);
}

export function isAffirmativeAnswer(answer) {
  return /^(y|yes|ya|yup)$/i.test(String(answer || "").trim());
}

// Ask a yes/no question. Default is "no" (shown as "(y/N)").
// Returns true only for y, yes, ya, or yup (case-insensitive).
// Any other answer, including empty, means no.
export async function promptYesNo(question) {
  if (!canPrompt()) return false;
  const answer = await promptText(`${question} (y/N)`, {});
  return isAffirmativeAnswer(answer);
}

export async function promptText(question, { defaultValue = "", validate } = {}) {
  if (!canPrompt()) {
    throw new Error(
      "Interactive input is required but no terminal is available. Pass the value as an option instead.",
    );
  }

  const readline = createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  readline.on("SIGINT", () => {
    readline.close();
    process.exit(130);
  });

  try {
    while (true) {
      const hint = defaultValue ? ` ${color.dim(`[${defaultValue}]`)}` : "";
      const answer =
        (await readline.question(`${color.cyan("?")} ${question}:${hint} `)).trim() ||
        defaultValue;

      const error = validate ? validate(answer) : null;
      if (!error) return answer;
      log.warn(error);
    }
  } finally {
    readline.close();
  }
}
