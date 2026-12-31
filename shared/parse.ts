export const TOGGLE_LANGUAGES = ["toggle", "toggle-open"] as const;

export const DEFAULT_TITLE = "Details";

export interface ToggleBlock {
  title: string;
  /** Markdown shown when the block is expanded. Empty when the block has only a title. */
  body: string;
  defaultOpen: boolean;
}

/** Splits the text of a `toggle` code block into its title line and Markdown body. */
export function parseToggle(code: string, language: string): ToggleBlock {
  const lines = code.replace(/\r\n?/g, "\n").split("\n");
  const titleIndex = lines.findIndex((line) => line.trim() !== "");
  const title =
    titleIndex === -1 ? "" : lines[titleIndex].trim().replace(/^#+\s*/, "").trim();
  const bodyLines = titleIndex === -1 ? [] : lines.slice(titleIndex + 1);
  while (bodyLines.length > 0 && bodyLines[0].trim() === "") bodyLines.shift();
  while (bodyLines.length > 0 && bodyLines[bodyLines.length - 1].trim() === "") bodyLines.pop();
  return {
    title: title || DEFAULT_TITLE,
    body: bodyLines.join("\n"),
    defaultOpen: language.toLowerCase() === "toggle-open",
  };
}
