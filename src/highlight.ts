import { createHighlighterCoreSync } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import bash from "shiki/dist/langs/bash.mjs";
import c from "shiki/dist/langs/c.mjs";
import cpp from "shiki/dist/langs/cpp.mjs";
import css from "shiki/dist/langs/css.mjs";
import go from "shiki/dist/langs/go.mjs";
import html from "shiki/dist/langs/html.mjs";
import javascript from "shiki/dist/langs/javascript.mjs";
import json from "shiki/dist/langs/json.mjs";
import less from "shiki/dist/langs/less.mjs";
import rust from "shiki/dist/langs/rust.mjs";
import shellscript from "shiki/dist/langs/shellscript.mjs";
import typescript from "shiki/dist/langs/typescript.mjs";
import yaml from "shiki/dist/langs/yaml.mjs";
import githubDarkDimmed from "shiki/dist/themes/github-dark-dimmed.mjs";
import type { ThemedToken } from "shiki";
import type { ColorPalette } from "./logger";

const theme = "github-dark-dimmed";
let highlighter: ReturnType<typeof createHighlighterCoreSync> | null = null;

const languageAliases: Record<string, string> = {
  bash: "bash",
  c: "c",
  cc: "cpp",
  "c++": "cpp",
  cpp: "cpp",
  css: "css",
  go: "go",
  golang: "go",
  h: "c",
  hpp: "cpp",
  html: "html",
  sh: "shellscript",
  shell: "shellscript",
  shellscript: "shellscript",
  js: "javascript",
  javascript: "javascript",
  json: "json",
  less: "less",
  rs: "rust",
  rust: "rust",
  ts: "typescript",
  typescript: "typescript",
  yml: "yaml",
  yaml: "yaml",
};

export function highlightTerminalCode(
  code: string,
  language: string | undefined,
  colors: ColorPalette,
) {
  if (colors.level === 0) {
    return code;
  }

  const lang = normalizeLanguage(language);

  if (!lang) {
    return code;
  }

  try {
    const lines = getHighlighter().codeToTokensBase(code, {
      lang,
      theme,
    });

    return lines.map((line) => renderTokenLine(line, colors)).join("\n");
  } catch {
    return code;
  }
}

const normalizeLanguage = (language: string | undefined) => {
  if (!language) return null;
  return languageAliases[language.toLowerCase()] ?? null;
};

const getHighlighter = () => {
  highlighter ??= createHighlighterCoreSync({
    themes: [githubDarkDimmed],
    langs: [
      bash,
      c,
      cpp,
      css,
      go,
      html,
      javascript,
      json,
      less,
      rust,
      shellscript,
      typescript,
      yaml,
    ],
    engine: createJavaScriptRegexEngine(),
  });
  return highlighter;
};

const renderTokenLine = (tokens: Array<ThemedToken>, colors: ColorPalette) => {
  return tokens.map((token) => renderToken(token, colors)).join("");
};

const renderToken = (token: ThemedToken, colors: ColorPalette) => {
  let styled = token.content;

  if (token.color) {
    styled = colors.hex(token.color)(styled);
  }

  return applyFontStyle(styled, token.fontStyle, colors);
};

const applyFontStyle = (
  content: string,
  fontStyle: number | undefined,
  colors: ColorPalette,
) => {
  let styled = content;

  if (hasFontStyle(fontStyle, 1)) {
    styled = colors.italic(styled);
  }
  if (hasFontStyle(fontStyle, 2)) {
    styled = colors.bold(styled);
  }
  if (hasFontStyle(fontStyle, 4)) {
    styled = colors.underline(styled);
  }
  if (hasFontStyle(fontStyle, 8)) {
    styled = colors.strikethrough(styled);
  }
  return styled;
};

const hasFontStyle = (fontStyle: number | undefined, flag: number) => {
  return (
    fontStyle !== undefined && fontStyle > 0 && (fontStyle & flag) === flag
  );
};
